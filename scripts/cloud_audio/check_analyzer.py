"""仅在云端验证分析器的拒绝条件；合成夹具不计入真实音频验收。"""
import json
import math
from pathlib import Path
import sys

from analyze import analyze_samples, expected_tones, require_hosted


def fixture(challenge, *, gain=1.0, reverse=False, truncate=False):
    rate = 48000
    samples = [0.0] * int(rate * challenge["lead_seconds"])
    tones = challenge["tones"][::-1] if reverse else challenge["tones"]
    if truncate:
        tones = tones[:-1]
    for tone in tones:
        size = round(rate * tone["duration_seconds"])
        fade = round(rate * 0.01)
        samples.extend(gain * tone["peak_amplitude"] * min(1, i / fade, (size - 1 - i) / fade)
                       * math.sin(2 * math.pi * tone["frequency_hz"] * i / rate) for i in range(size))
        samples.extend([0.0] * int(rate * challenge["gap_seconds"]))
    samples.extend([0.0] * int(rate * challenge["tail_seconds"]))
    return [samples, samples.copy()]


def main():
    identity = require_hosted()
    challenge = {"nonce": bytes(range(32)).hex(), "lead_seconds": 0.75,
                 "tail_seconds": 0.75, "gap_seconds": 0.25}
    challenge["tones"] = expected_tones(challenge["nonce"])
    positive = fixture(challenge)
    cases = [
        ("valid-synthetic-signal", positive, True),
        ("silence", [[0.0] * len(positive[0])] * 2, False),
        ("wrong-order", fixture(challenge, reverse=True), False),
        ("missing-last-tone", fixture(challenge, truncate=True), False),
        ("attenuated", fixture(challenge, gain=0.1), False),
        ("missing-right-channel", [positive[0], [0.0] * len(positive[0])], False),
    ]
    reports = []
    for name, channels, expected in cases:
        result = analyze_samples(channels, 48000, challenge)
        reports.append({"case": name, "expected_passed": expected, "actual_passed": result["passed"],
                        "passed": result["passed"] == expected, "failures": result["failures"]})
    wrong = dict(challenge, nonce="ff" * 32)
    try:
        analyze_samples(positive, 48000, wrong)
        nonce_rejected = False
    except ValueError:
        nonce_rejected = True
    reports.append({"case": "nonce-schedule-mismatch", "passed": nonce_rejected})
    output = {"identity": identity, "scope": "synthetic-analyzer-checks-only",
              "passed": all(r["passed"] for r in reports), "cases": reports}
    Path(sys.argv[1]).write_text(json.dumps(output, indent=2), encoding="utf-8")
    return 0 if output["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
