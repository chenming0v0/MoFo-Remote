#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""校验 .local/artifacts 下产物结构与 SHA256 哈希。

结构要求：
  artifacts/<仓库名>[-app|-exe]/<版本号>/<产物文件>...
  artifacts/<仓库名>[-app|-exe]/<版本号>/SHA256SUMS
  artifacts/<仓库名>[-app|-exe]/<版本号>/杂项/构建记录/
  artifacts/<仓库名>[-app|-exe]/<版本号>/杂项/交付报告.md

用法：python scripts/verify_artifacts.py [artifacts目录]，缺省 .local/artifacts
退出码：0 全部通过；1 存在问题。
"""

import hashlib
import sys
from pathlib import Path


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def parse_sums(sums_path: Path) -> dict[str, str]:
    entries: dict[str, str] = {}
    for raw_line in sums_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        expected, _, name = line.partition(" ")
        name = name.lstrip("*").strip()
        if not name:
            raise ValueError(f"SHA256SUMS 行无法解析: {raw_line!r}")
        entries[name] = expected.lower()
    return entries


def verify_version_dir(version_dir: Path, problems: list[str]) -> bool:
    ok = True
    misc_dir = version_dir / "杂项"
    build_log_dir = misc_dir / "构建记录"
    report_file = misc_dir / "交付报告.md"
    sums_file = version_dir / "SHA256SUMS"

    for required in (misc_dir, build_log_dir, report_file, sums_file):
        if not required.exists():
            problems.append(f"{version_dir.name}: 缺少 {required.relative_to(version_dir)}")
            ok = False
    if not ok:
        return False

    if not any(build_log_dir.iterdir()):
        problems.append(f"{version_dir.name}: 构建记录目录为空")
        ok = False

    try:
        entries = parse_sums(sums_file)
    except ValueError as error:
        problems.append(f"{version_dir.name}: {error}")
        return False
    if not entries:
        problems.append(f"{version_dir.name}: SHA256SUMS 为空")
        return False

    for name, expected in entries.items():
        artifact = version_dir / name
        if not artifact.is_file():
            problems.append(f"{version_dir.name}: 清单中的 {name} 不存在")
            ok = False
            continue
        actual = sha256(artifact)
        if actual != expected:
            problems.append(f"{version_dir.name}: {name} 哈希不符（清单 {expected} / 实际 {actual}）")
            ok = False

    extra_files = [
        item.name
        for item in version_dir.iterdir()
        if item.is_file() and item.name != "SHA256SUMS" and item.name not in entries
    ]
    for name in extra_files:
        problems.append(f"{version_dir.name}: {name} 不在 SHA256SUMS 清单中")
        ok = False
    return ok


def main() -> int:
    artifacts_root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".local/artifacts")
    if not artifacts_root.is_dir():
        print(f"[FAIL] 产物目录不存在: {artifacts_root}")
        return 1

    problems: list[str] = []
    checked: list[tuple[str, str]] = []
    for repo_dir in sorted(item for item in artifacts_root.iterdir() if item.is_dir()):
        version_dirs = [item for item in repo_dir.iterdir() if item.is_dir()]
        if not version_dirs:
            problems.append(f"{repo_dir.name}: 没有任何版本目录")
            continue
        for version_dir in sorted(version_dirs):
            if verify_version_dir(version_dir, problems):
                checked.append((repo_dir.name, version_dir.name))

    print(f"校验目录: {artifacts_root}")
    for repo_name, version_name in checked:
        print(f"  [OK] {repo_name} / {version_name}")
    for problem in problems:
        print(f"  [FAIL] {problem}")
    if problems:
        print(f"结果: {len(checked)} 个版本通过，{len(problems)} 个问题")
        return 1
    print(f"结果: {len(checked)} 个版本全部通过")
    return 0


if __name__ == "__main__":
    sys.exit(main())
