#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""读取产物、来源证据和字节数清单。"""

import argparse
import json
import re
import stat
import sys
from pathlib import Path, PurePosixPath

EXPECTED_REPOSITORIES = (
    "Chenova-Oreach-app",
    "Chenova-Oreach-exe",
    "Chenova-Onexus",
    "Chenova-Ornova",
)
COMPONENT_REPOSITORIES = {
    "Chenova-Oreach-app": "oreach",
    "Chenova-Oreach-exe": "oreach",
    "Chenova-Onexus": "onexus",
    "Chenova-Ornova": "ornova",
}
EVIDENCE_REPOSITORIES = {
    component: tuple(
        key for key in ("root", "oreach", "onexus", "ornova")
        if key == "root" or key == COMPONENT_REPOSITORIES[component]
        or (key == "ornova" and COMPONENT_REPOSITORIES[component] in ("oreach", "onexus"))
    )
    for component in EXPECTED_REPOSITORIES
}
SHA1_PATTERN = re.compile(r"[0-9a-f]{40}\Z")
DEFAULT_ARTIFACTS_ROOT = Path(__file__).resolve().parents[1] / "artifacts"


def _is_reparse_point(path: Path) -> bool:
    try:
        metadata = path.lstat()
    except OSError:
        return False
    if stat.S_ISLNK(metadata.st_mode):
        return True
    if getattr(metadata, "st_file_attributes", 0) & getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0x400):
        return True
    is_junction = getattr(path, "is_junction", None)
    if is_junction is not None:
        try:
            return bool(is_junction())
        except OSError:
            return True
    return False


def _safe_relative_path(name: str) -> tuple[str, ...]:
    """返回规范 POSIX 相对路径段；拒绝跨平台歧义和目录穿越。"""
    if not name or name.startswith("/") or "\\" in name:
        raise ValueError(f"不安全的清单路径: {name!r}")
    parts = tuple(name.split("/"))
    if any(
        not part
        or part in {".", ".."}
        or ":" in part
        or part.endswith((" ", "."))
        or any(ord(char) < 32 or ord(char) == 127 for char in part)
        for part in parts
    ):
        raise ValueError(f"不安全的清单路径: {name!r}")
    return parts


def parse_sizes(sums_path: Path) -> dict[str, int]:
    """解析发布收集器生成的 SIZES.txt，并拒绝重复及大小写冲突路径。"""
    try:
        lines = sums_path.read_text(encoding="utf-8").splitlines()
    except (OSError, UnicodeError) as error:
        raise ValueError(f"SIZES.txt 无法读取: {error}") from error

    entries: dict[str, int] = {}
    seen_paths: set[str] = set()
    for line_number, line in enumerate(lines, 1):
        expected, separator, name = line.partition("  ")
        if not separator or not name:
            raise ValueError(f"SIZES.txt 第 {line_number} 行格式无效")
        if not re.fullmatch(r"[1-9][0-9]{0,19}", expected):
            raise ValueError(f"SIZES.txt 第 {line_number} 行字节数必须为正整数")
        try:
            _safe_relative_path(name)
        except ValueError as error:
            raise ValueError(f"SIZES.txt 第 {line_number} 行 {error}") from error
        if name.casefold() in seen_paths:
            raise ValueError(f"SIZES.txt 第 {line_number} 行路径重复或大小写冲突: {name}")
        seen_paths.add(name.casefold())
        entries[name] = int(expected)

    if not entries:
        raise ValueError("SIZES.txt 为空")
    return entries


def _tree_manifest(root: Path) -> dict[str, str]:
    """递归枚举普通文件/目录，发现链接、junction 或特殊文件时停止。"""
    if _is_reparse_point(root):
        raise ValueError(f"不允许符号链接/junction/reparse point: {root}")
    if not root.is_dir():
        raise ValueError(f"目录不存在或不是目录: {root}")
    entries: dict[str, str] = {}
    pending = [root]
    while pending:
        parent = pending.pop()
        try:
            children = sorted(parent.iterdir(), key=lambda item: item.name)
        except OSError as error:
            raise ValueError(f"无法读取目录 {parent}: {error}") from error
        for child in children:
            relative = child.relative_to(root).as_posix()
            if _is_reparse_point(child):
                raise ValueError(f"不允许符号链接/junction/reparse point: {relative}")
            try:
                mode = child.lstat().st_mode
            except OSError as error:
                raise ValueError(f"无法读取路径 {relative}: {error}") from error
            if stat.S_ISDIR(mode):
                entries[relative] = "dir"
                pending.append(child)
            elif stat.S_ISREG(mode):
                entries[relative] = "file"
            else:
                raise ValueError(f"不允许特殊文件: {relative}")
    return entries


def _add_parent_directories(paths: set[str]) -> set[str]:
    directories: set[str] = set()
    for name in paths:
        parts = name.split("/")[:-1]
        directories.update("/".join(parts[:index]) for index in range(1, len(parts) + 1))
    return directories


def _record_layout(version_dir: Path, component: str) -> tuple[set[str], set[str]]:
    """验证 provenance 声明的 run/release 副本并返回构建记录文件、目录集合。"""
    record = f"杂项/构建记录/{version_dir.name}"
    provenance_path = version_dir / record / "provenance.json"
    if not provenance_path.is_file() or _is_reparse_point(provenance_path):
        raise ValueError("构建记录缺少 provenance.json")
    try:
        provenance = json.loads(provenance_path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as error:
        raise ValueError(f"构建记录 provenance.json 无法解析: {error}") from error
    if not isinstance(provenance, dict):
        raise ValueError("构建记录 provenance.json 格式无效")
    if provenance.get("schema_version") != 1 or provenance.get("component") != component:
        raise ValueError("构建记录 provenance 版本或组件不匹配")
    if provenance.get("version") != version_dir.name:
        raise ValueError("构建记录 provenance 版本不匹配")
    expected_repositories = set(EVIDENCE_REPOSITORIES[component])
    source_shas = provenance.get("source_shas")
    runs = provenance.get("runs")
    if not isinstance(source_shas, dict) or set(source_shas) != expected_repositories:
        raise ValueError("构建记录来源仓库集合不完整")
    if not isinstance(runs, dict) or set(runs) != expected_repositories:
        raise ValueError("构建记录 workflow 仓库集合不完整")
    for repo in expected_repositories:
        if not isinstance(source_shas[repo], str) or not SHA1_PATTERN.fullmatch(source_shas[repo]):
            raise ValueError(f"构建记录缺少有效来源 SHA: {repo}")
        workflows = runs[repo]
        if not isinstance(workflows, dict) or not workflows:
            raise ValueError(f"构建记录缺少 workflow: {repo}")

    component_repo = COMPONENT_REPOSITORIES[component]
    repository = provenance.get("repository")
    if not isinstance(repository, dict) or repository.get("reviewed_sha") != source_shas[component_repo]:
        raise ValueError("构建记录 repository 与来源 SHA 不一致")
    release = provenance.get("release")
    if not isinstance(release, dict) or release.get("repository") != component_repo:
        raise ValueError("构建记录 Release 仓库不匹配")
    assets = provenance.get("assets")
    if not isinstance(assets, dict) or not assets:
        raise ValueError("构建记录缺少计划资产摘要")

    files = {f"{record}/provenance.json"}
    for repo, workflows in runs.items():
        for workflow, run in workflows.items():
            if not isinstance(workflow, str) or not workflow.startswith(".github/workflows/") or not workflow.endswith(".yml"):
                raise ValueError(f"构建记录 workflow 路径无效: {workflow}")
            run_path = PurePosixPath(workflow)
            if len(run_path.parts) != 3 or run_path.parts[1] != "workflows":
                raise ValueError(f"构建记录 workflow 路径无效: {workflow}")
            if not isinstance(run, dict) or set(run) != {"run_id", "run_attempt"}:
                raise ValueError(f"构建记录 run 身份无效: {workflow}")
            run_id, attempt = run["run_id"], run["run_attempt"]
            if type(run_id) is not int or run_id <= 0 or type(attempt) is not int or attempt <= 0:
                raise ValueError(f"构建记录 run ID/attempt 无效: {workflow}")
            run_folder = f"{record}/runs/{repo}/{run_path.stem}/{run_id}"
            run_json = version_dir / run_folder / "run.json"
            log = version_dir / run_folder / "build.log"
            if not run_json.is_file() or not log.is_file() or log.stat().st_size == 0:
                raise ValueError(f"构建记录缺少 run API JSON 或完整日志: {workflow}")
            try:
                run_data = json.loads(run_json.read_text(encoding="utf-8"))
            except (OSError, UnicodeError, json.JSONDecodeError) as error:
                raise ValueError(f"构建记录 run API JSON 无法解析: {workflow}: {error}") from error
            if run_data.get("id") != run_id or run_data.get("run_attempt") != attempt or run_data.get("path") != workflow:
                raise ValueError(f"构建记录 run API JSON 与 provenance 不一致: {workflow}")
            files.update({f"{run_folder}/run.json", f"{run_folder}/build.log"})

    release_folder = f"{record}/releases/{component_repo}"
    release_json = version_dir / release_folder / "release.json"
    tag_json = version_dir / release_folder / "tag.json"
    for path, label in ((release_json, "Release asset JSON"), (tag_json, "tag API JSON")):
        try:
            value = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, UnicodeError, json.JSONDecodeError) as error:
            raise ValueError(f"构建记录缺少或无法解析{label}: {error}") from error
        if not isinstance(value, dict):
            raise ValueError(f"构建记录{label}格式无效")
    files.update({
        f"{release_folder}/release.json",
        f"{release_folder}/tag.json",
    })
    return files, _add_parent_directories(files) | {record}


def verify_version_dir(version_dir: Path, component: str, problems: list[str]) -> bool:
    try:
        tree = _tree_manifest(version_dir)
    except (OSError, ValueError) as error:
        problems.append(f"{version_dir.name}: {error}")
        return False

    files = {name for name, kind in tree.items() if kind == "file"}
    directories = {name for name, kind in tree.items() if kind == "dir"}
    ok = True
    required_dirs = {"杂项", "杂项/构建记录"}
    required_files = {"SIZES.txt", "杂项/交付报告.md"}
    for name in required_dirs:
        if name not in directories:
            label = "杂项/构建记录目录" if name == "杂项/构建记录" else "杂项目录"
            problems.append(f"{version_dir.name}: 缺少{label}")
            ok = False
    if "杂项/交付报告.md" not in files:
        problems.append(f"{version_dir.name}: 缺少杂项/交付报告.md")
        ok = False
    elif (version_dir / "杂项/交付报告.md").stat().st_size == 0:
        problems.append(f"{version_dir.name}: 交付报告为空")
        ok = False
    if "SIZES.txt" not in files:
        problems.append(f"{version_dir.name}: 缺少 SIZES.txt 文件")
        return False

    record_files: set[str] = set()
    record_dirs: set[str] = set()
    if required_dirs.issubset(directories):
        try:
            misc_dirs = {name for name in directories if name.startswith("杂项/") and name.count("/") == 1}
            misc_files = {name for name in files if name.startswith("杂项/") and name.count("/") == 1}
            if misc_dirs != {"杂项/构建记录"} or misc_files != {"杂项/交付报告.md"}:
                raise ValueError("杂项目录包含未允许的文件或目录")
            record_children = {
                name for name in directories
                if name.startswith("杂项/构建记录/") and name.count("/") == 2
            }
            direct_record_files = {
                name for name in files
                if name.startswith("杂项/构建记录/") and name.count("/") == 2
            }
            expected_record_root = f"杂项/构建记录/{version_dir.name}"
            if record_children != {expected_record_root} or direct_record_files:
                raise ValueError("构建记录目录必须只包含一个本版本记录目录")
            record_files, record_dirs = _record_layout(version_dir, component)
        except (OSError, ValueError) as error:
            problems.append(f"{version_dir.name}: {error}")
            ok = False

    try:
        entries = parse_sizes(version_dir / "SIZES.txt")
    except ValueError as error:
        problems.append(f"{version_dir.name}: {error}")
        return False

    manifest_assets = {name for name in entries if name != "SIZES.txt" and name.split("/", 1)[0] != "杂项"}
    if not manifest_assets:
        problems.append(f"{version_dir.name}: SIZES.txt 中没有发布资产")
        ok = False
    if len(manifest_assets) != len(entries):
        problems.append(f"{version_dir.name}: SIZES.txt 只能列出发布资产，不能列自身或杂项")
        ok = False

    asset_files = {name for name in files if name != "SIZES.txt" and name.split("/", 1)[0] != "杂项"}
    if asset_files != set(entries):
        missing, extra = sorted(set(entries) - asset_files), sorted(asset_files - set(entries))
        problems.append(f"{version_dir.name}: 递归资产集合与 SIZES.txt 不符（缺少 {missing}；未列 {extra}）")
        if extra:
            problems.append(f"{version_dir.name}: {extra} 不在 SIZES.txt 清单中")
        ok = False
    for name, expected in entries.items():
        path = version_dir.joinpath(*_safe_relative_path(name))
        try:
            actual = path.stat().st_size
        except OSError as error:
            problems.append(f"{version_dir.name}: 清单中的 {name} 不存在或无法读取: {error}")
            ok = False
            continue
        if actual != expected:
            problems.append(f"{version_dir.name}: {name} 大小不符（清单 {expected} / 实际 {actual}）")
            ok = False

    expected_asset_dirs = _add_parent_directories(set(entries))
    expected_dirs = expected_asset_dirs | {"杂项", "杂项/构建记录"} | record_dirs
    if directories != expected_dirs:
        missing, extra = sorted(expected_dirs - directories), sorted(directories - expected_dirs)
        problems.append(f"{version_dir.name}: 递归目录集合不符（缺少 {missing}；额外 {extra}）")
        ok = False
    expected_files = set(entries) | required_files | record_files
    if files != expected_files:
        missing, extra = sorted(expected_files - files), sorted(files - expected_files)
        problems.append(f"{version_dir.name}: 递归文件集合不符（缺少 {missing}；额外 {extra}）")
        ok = False
    return ok


def verify_artifacts(artifacts_root: Path) -> tuple[list[tuple[str, str]], list[str]]:
    problems: list[str] = []
    checked: list[tuple[str, str]] = []
    artifacts_root = Path(artifacts_root)
    if _is_reparse_point(artifacts_root):
        return checked, [f"产物目录不能是符号链接/junction/reparse point: {artifacts_root}"]
    if not artifacts_root.is_dir():
        return checked, [f"产物目录不存在或不是目录: {artifacts_root}"]

    try:
        root_entries = sorted(artifacts_root.iterdir(), key=lambda item: item.name)
    except OSError as error:
        return checked, [f"无法读取产物目录: {error}"]
    if not root_entries:
        problems.append(f"产物目录为空: {artifacts_root}")

    expected = set(EXPECTED_REPOSITORIES)
    for item in root_entries:
        if _is_reparse_point(item):
            problems.append(f"根目录不允许符号链接/junction/reparse point: {item.name}")
        if item.name not in expected:
            problems.append(f"未知仓库或根目录文件: {item.name}")
    for repository in EXPECTED_REPOSITORIES:
        repo_dir = artifacts_root / repository
        if _is_reparse_point(repo_dir):
            problems.append(f"{repository}: 仓库目录不能是符号链接/junction/reparse point")
            continue
        if not repo_dir.is_dir():
            problems.append(f"缺少固定仓库目录: {repository}")
            continue
        try:
            repo_entries = sorted(repo_dir.iterdir(), key=lambda item: item.name)
        except OSError as error:
            problems.append(f"{repository}: 无法读取仓库目录: {error}")
            continue
        version_dirs = []
        for item in repo_entries:
            if _is_reparse_point(item):
                problems.append(f"{repository}: 版本项不能是符号链接/junction/reparse point: {item.name}")
            elif item.is_dir():
                version_dirs.append(item)
            else:
                problems.append(f"{repository}: 仓库目录下存在非版本项 {item.name}")
        if not version_dirs:
            problems.append(f"{repository}: 没有任何版本目录")
        for version_dir in version_dirs:
            if verify_version_dir(version_dir, repository, problems):
                checked.append((repository, version_dir.name))

    if not checked:
        problems.append("没有任何版本通过校验")
    return checked, problems


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "artifacts_root", nargs="?", type=Path, default=DEFAULT_ARTIFACTS_ROOT,
        help="本地归档根；检查本地结构、来源记录与资产大小",
    )
    args = parser.parse_args(argv)
    checked, problems = verify_artifacts(args.artifacts_root)

    print(f"校验目录: {args.artifacts_root}")
    for repository, version in checked:
        print(f"  [OK] {repository} / {version}")
    for problem in problems:
        print(f"  [FAIL] {problem}")
    if problems:
        print(f"结果: {len(checked)} 个版本通过，{len(problems)} 个问题")
        return 1
    print(f"结果: {len(checked)} 个版本全部通过（本地结构与自洽哈希校验）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
