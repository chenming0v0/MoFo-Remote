#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""独立复核 GitHub 构建产物；不生成或修正 SHA256SUMS。"""
import argparse
import hashlib
import json
import re
import struct
import zipfile
from pathlib import Path

COMPONENTS = {
    "Chenova-Oreach-app": (".apk",),
    "Chenova-Oreach-exe": (".exe",),
    "Chenova-Onexus": (".zip", ".tar.gz"),
    "Chenova-Ornova": (".zip", ".tar.gz"),
}


def digest(path):
    value = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            value.update(chunk)
    return value.hexdigest()


def inspect_binary(path):
    if path.suffix == ".exe":
        with path.open("rb") as stream:
            assert stream.read(2) == b"MZ", f"{path.name}: 非 PE 文件"
            stream.seek(0x3C)
            offset = struct.unpack("<I", stream.read(4))[0]
            stream.seek(offset)
            assert stream.read(4) == b"PE\0\0", f"{path.name}: PE 签名缺失"
    if path.suffix in (".zip", ".apk"):
        with zipfile.ZipFile(path) as archive:
            assert archive.testzip() is None, f"{path.name}: ZIP CRC 失败"
            names = archive.namelist()
            assert names, f"{path.name}: 空归档"
            if path.suffix == ".apk":
                for entry in ("AndroidManifest.xml", "classes.dex"):
                    assert entry in names, f"{path.name}: 缺少 {entry}"
                assert any(n.startswith("lib/arm64-v8a/") and n.endswith(".so") for n in names), f"{path.name}: 缺少 arm64 引擎"
    if path.name.endswith(".tar.gz"):
        import tarfile
        with tarfile.open(path, "r:gz") as archive:
            members = archive.getmembers()
            assert members, f"{path.name}: 空归档"
            for member in members:
                if member.isfile():
                    with archive.extractfile(member) as stream:
                        while stream.read(1024 * 1024):
                            pass


def verify_component(folder, suffixes, version):
    assert folder.is_dir(), f"缺少目录 {folder}"
    sums = folder / "SHA256SUMS"
    entries = {}
    for line in sums.read_text(encoding="utf-8-sig").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        match = re.fullmatch(r"([a-fA-F0-9]{64})\s+\*?(.+)", line.strip())
        assert match, f"{sums}: 无效 SHA256 行"
        expected, name = match.groups()
        assert name == Path(name).name and name not in (".", "..") and "\\" not in name, f"不安全资产名 {name}"
        assert name not in entries, f"重复资产名 {name}"
        entries[name] = expected.lower()
    assert entries, f"{sums}: 校验清单为空"
    files = {p.name for p in folder.iterdir() if p.is_file() and p.name != "SHA256SUMS"}
    assert files == set(entries), f"{folder}: 资产与清单不同，缺少 {set(entries)-files}，多余 {files-set(entries)}"
    assert any(name.endswith(suffixes) for name in files), f"{folder}: 缺少预期 {suffixes} 产物"
    records = folder / "杂项" / "构建记录"
    report = folder / "杂项" / "交付报告.md"
    assert report.is_file() and report.stat().st_size > 20, f"{folder}: 缺少交付报告"
    provenance = json.loads((records / "provenance.json").read_text(encoding="utf-8"))
    assert provenance["version"] == version, f"{folder}: 来源版本不符"
    assert provenance["conclusion"] == "success", f"{folder}: 构建未成功"
    assert provenance["branch"] == "main2", f"{folder}: 构建不来自 main2"
    assert re.fullmatch(r"[0-9a-f]{40}", provenance["head_sha"]), f"{folder}: 无效源码提交"
    assert provenance["release_target_sha"] == provenance["head_sha"], f"{folder}: Release 与构建提交不一致"
    required_runs = provenance["required_runs"]
    assert required_runs, f"{folder}: 没有完整 CI 记录"
    for run in required_runs:
        assert run["conclusion"] == "success", f"{folder}: {run['name']} 未成功"
        assert run["head_sha"] == provenance["head_sha"] and run["head_branch"] == "main2", f"{folder}: CI 提交或分支不一致"
    assets = {a["name"]: a for a in provenance["assets"]}
    for name, expected in entries.items():
        path = folder / name
        actual = digest(path)
        assert actual == expected, f"{path}: SHA256 不匹配"
        assert name in assets and assets[name]["size"] == path.stat().st_size, f"{path}: 云端资产记录不匹配"
        cloud_digest = assets[name].get("digest")
        if cloud_digest:
            assert cloud_digest == "sha256:" + actual, f"{path}: GitHub digest 不匹配"
        inspect_binary(path)
    assert (records / "build.log").is_file(), f"{folder}: 缺少构建日志"
    return len(entries)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("version")
    args = parser.parse_args()
    failures = []
    total = 0
    for component, suffixes in COMPONENTS.items():
        try:
            count = verify_component(args.root / component / args.version, suffixes, args.version)
            total += count
            print(f"[OK] {component}: {count} 个产物")
        except (AssertionError, OSError, ValueError, KeyError, struct.error, zipfile.BadZipFile) as error:
            failures.append(f"{component}: {error}")
    for failure in failures:
        print(f"[FAIL] {failure}")
    print(f"验证 {total} 个产物，{len(failures)} 个失败组件")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
