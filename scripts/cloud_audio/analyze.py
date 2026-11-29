"""分析云端真实 WASAPI 回录；本机只能对本文件做 AST 静态解析。"""
from __future__ import annotations

import array
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sys
import wave

IDENTITY_KEYS = {
    "repository": "GITHUB_REPOSITORY", "git_sha": "GITHUB_SHA",
    "run_id": "GITHUB_RUN_ID", "run_attempt": "GITHUB_RUN_ATTEMPT",
    "ref": "GITHUB_REF", "runner_environment": "RUNNER_ENVIRONMENT",
    "runner_os": "RUNNER_OS", "runner_arch": "RUNNER_ARCH",
}


def require_hosted() -> dict:
    identity = {key: os.environ.get(env, "") for key, env in IDENTITY_KEYS.items()}
    if (sys.platform != "win32" or os.environ.get("GITHUB_ACTIONS") != "true"
            or identity["runner_environment"] != "github-hosted"
            or identity["runner_os"] != "Windows" or identity["runner_arch"] != "X64"
            or identity["repository"] != "chenming0v0/MoFo-Remote"
            or identity["ref"] != "refs/heads/dev2"
            or not re.fullmatch(r"[a-f0-9]{40}", identity["git_sha"])
            or not re.fullmatch(r"[0-9]+", identity["run_id"])
            or not re.fullmatch(r"[1-9][0-9]*", identity["run_attempt"])):
        raise RuntimeError("Only authorized dev2 GitHub-hosted Windows execution is allowed.")
    return identity


def rms(samples) -> float:
    return math.sqrt(sum(x * x for x in samples) / len(samples)) if samples else 0.0


def expected_tones(nonce: str) -> list[dict]:
    if not re.fullmatch(r"[a-f0-9]{64}", nonce):
        raise ValueError("Challenge nonce must contain 32 random bytes.")
    values = bytes.fromhex(nonce)
    return [{"index": i, "frequency_hz": 600 + values[i] * 5,
             "peak_amplitude": 0.18 + (values[6 + i] % 5) * 0.04,
             "duration_seconds": 0.60 + (values[12 + i] % 4) * 0.10}
            for i in range(6)]


def measure_tone(samples: list[float], rate: int, tone: dict) -> dict:
    mean = sum(samples) / len(samples)
    centered = [x - mean for x in samples]
    crossings = [i - 1 - centered[i - 1] / (centered[i] - centered[i - 1])
                 for i in range(1, len(centered)) if centered[i - 1] <= 0 < centered[i]]
    frequency = ((len(crossings) - 1) * rate / (crossings[-1] - crossings[0])
                 if len(crossings) > 2 else 0.0)
    level = rms(centered)
    omega = 2 * math.pi * frequency / rate
    sine = sum(x * math.sin(omega * i) for i, x in enumerate(centered))
    cosine = sum(x * math.cos(omega * i) for i, x in enumerate(centered))
    amplitude = 2 * math.hypot(sine, cosine) / len(centered)
    purity = min(1.0, amplitude * amplitude / (2 * level * level)) if level else 0.0
    expected_rms = tone["peak_amplitude"] / math.sqrt(2)
    return {
        "frequency_hz": frequency, "rms": level, "peak": max(map(abs, samples)),
        "sine_peak_amplitude": amplitude, "tone_power_ratio": purity,
        "frequency_ok": abs(frequency - tone["frequency_hz"]) <= 4.0,
        "amplitude_ok": abs(level - expected_rms) <= expected_rms * 0.20,
        "purity_ok": purity >= 0.90,
        "not_clipped": max(map(abs, samples)) < 0.98,
    }


def analyze_samples(channels: list[list[float]], rate: int, challenge: dict) -> dict:
    tones = expected_tones(challenge["nonce"])
    if len(challenge["tones"]) != 6:
        raise ValueError("Expected six nonce-derived tone segments.")
    for supplied, expected in zip(challenge["tones"], tones):
        if any(abs(supplied[k] - expected[k]) > 1e-8 for k in expected):
            raise ValueError("Tone schedule does not match the current nonce.")
    if len(channels) != 2 or rate != 48000 or not channels[0] or len(channels[0]) != len(channels[1]):
        raise ValueError("Expected nonempty 48 kHz stereo capture.")
    block = rate // 100
    levels = [rms(channels[0][i:i + block]) for i in range(0, len(channels[0]), block)]
    active = [value >= 0.04 for value in levels]
    runs = []
    start = None
    for i, value in enumerate(active + [False]):
        if value and start is None:
            start = i
        elif not value and start is not None:
            runs.append((start * block, min(i * block, len(channels[0]))))
            start = None
    failures = []
    measurements = []
    if len(runs) != 6:
        failures.append(f"Expected 6 distinct tones; recorded {len(runs)}.")
    for i, ((start, end), tone) in enumerate(zip(runs, tones)):
        duration = (end - start) / rate
        # 去掉淡入、淡出及分段边界，独立测量两个真实采集声道。
        trim = int(0.06 * rate)
        if end - start < 2 * trim + 100:
            failures.append(f"Tone {i} is too short to measure.")
            continue
        measured = [measure_tone(channel[start + trim:end - trim], rate, tone) for channel in channels]
        duration_ok = abs(duration - tone["duration_seconds"]) <= 0.06
        gap = None if i == 0 else (start - runs[i - 1][1]) / rate
        gap_ok = gap is None or abs(gap - challenge["gap_seconds"]) <= 0.05
        okay = duration_ok and gap_ok and all(
            m[k] for m in measured for k in ("frequency_ok", "amplitude_ok", "purity_ok", "not_clipped"))
        measurements.append({"index": i, "expected": tone, "start_seconds": start / rate,
                             "duration_seconds": duration, "gap_seconds": gap,
                             "duration_ok": duration_ok, "gap_ok": gap_ok,
                             "channels": measured, "passed": okay})
        if not okay:
            failures.append(f"Tone {i} frequency/amplitude/purity/duration/gap mismatch.")
    duration = len(channels[0]) / rate
    expected_duration = (challenge["lead_seconds"] + challenge["tail_seconds"]
                         + sum(t["duration_seconds"] + challenge["gap_seconds"] for t in tones))
    leading = runs[0][0] / rate if runs else 0.0
    trailing = duration - runs[-1][1] / rate if runs else 0.0
    if not expected_duration - 0.10 <= duration <= expected_duration + 4.0:
        failures.append("Recorded duration does not cover the complete playback within the capture budget.")
    if leading < 0.35 or leading > 3.0 or trailing < 0.35:
        failures.append("Missing quiet lead/tail or excessive capture latency.")
    quiet = [value for value, is_active in zip(levels, active) if not is_active]
    if not quiet or rms(quiet) > 0.01:
        failures.append("Quiet windows contain unexpected audio.")
    return {"passed": not failures, "failures": failures, "measured_tones": measurements,
            "recorded_duration_seconds": duration, "expected_playback_seconds": expected_duration,
            "leading_quiet_seconds": leading, "trailing_quiet_seconds": trailing,
            "detected_tone_count": len(runs), "sample_rate": rate, "channels": len(channels),
            "thresholds": {"frequency_error_hz": 4.0, "rms_relative_error": 0.20,
                           "min_tone_power_ratio": 0.90, "duration_error_seconds": 0.06,
                           "gap_error_seconds": 0.05, "max_quiet_rms": 0.01}}


def read_capture(path: Path) -> tuple[list[list[float]], int, int]:
    with wave.open(str(path), "rb") as reader:
        if reader.getsampwidth() != 2 or reader.getnchannels() != 2 or reader.getcomptype() != "NONE":
            raise ValueError("Actual capture must be PCM16 stereo WAV.")
        rate = reader.getframerate()
        frames = reader.getnframes()
        raw = reader.readframes(frames)
        if len(raw) != frames * 4:
            raise ValueError("Truncated captured WAV.")
    samples = array.array("h", raw)
    if sys.byteorder != "little":
        samples.byteswap()
    return [[value / 32768 for value in samples[c::2]] for c in range(2)], rate, len(raw)


def main() -> int:
    identity = require_hosted()
    directory = Path(sys.argv[1])
    result = {"schema_version": 1, "identity": identity, "status": "failed",
              "scope": "github-hosted-windows-vb-cable-wasapi-environment", "media_e2e": "not-run"}
    try:
        def load(name):
            data = json.loads((directory / name).read_text(encoding="utf-8-sig"))
            if data["identity"] != identity:
                raise ValueError(f"Run identity mismatch in {name}.")
            return data
        challenge = load("challenge.json")
        files = load("recording-files.json")
        log = load("capture-log.json")
        selected = load("selected-endpoints.json")
        if (files["nonce"] != challenge["nonce"] or selected["render"]["flow"] != "Render"
                or selected["capture"]["flow"] != "Capture"
                or selected["render"]["id"] == selected["capture"]["id"]
                or selected["loopback_endpoint"]["id"] != selected["render"]["id"]
                or selected["capture_mode"] != "WASAPI render-endpoint loopback (AUDCLNT_STREAMFLAGS_LOOPBACK)"):
            raise ValueError("Invalid recording nonce or WASAPI render-loopback endpoint.")
        for name in ("stimulus", "recorded"):
            actual = hashlib.sha256((directory / f"{name}.wav").read_bytes()).hexdigest()
            if files[f"{name}_sha256"] != actual:
                raise ValueError(f"Recording file hash mismatch: {name}.")
        if challenge["stimulus_sha256"] != files["stimulus_sha256"]:
            raise ValueError("Challenge stimulus hash mismatch.")
        channels, rate, byte_count = read_capture(directory / "recorded.wav")
        if (log["capture_api"] != "NAudio.WasapiLoopbackCapture"
                or log["capture_flag"] != "AUDCLNT_STREAMFLAGS_LOOPBACK"
                or log["total_bytes"] != byte_count or len(log["packets"]) < 10
                or log["capture_error"] or log["playback_error"] or log["session_error"]
                or log["playback_end_ms"] is None or log["playback_start_ms"] is None):
            raise ValueError("Missing or inconsistent real WASAPI capture/playback evidence.")
        measurements = analyze_samples(channels, rate, challenge)
        result.update({"nonce": challenge["nonce"], "files": files, "measurements": measurements})
        if not measurements["passed"]:
            raise ValueError("; ".join(measurements["failures"]))
        result["status"] = "passed"
    except Exception as error:
        result["error"] = f"{type(error).__name__}: {error}"
    (directory / "analysis.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps({"status": result["status"], "error": result.get("error")}))
    return 0 if result["status"] == "passed" else 1


if __name__ == "__main__":
    raise SystemExit(main())
