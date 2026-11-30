#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""按外部审核计划独立复核交付、原始 Actions artifact 和完整云端证据。"""
import argparse
import tarfile
import zipfile
from pathlib import Path

from delivery_policy import (
    Archive, DeliveryError, ROLES, digest, evidence_root, inspect_asset, load_plan,
    parse_sums, provenance, read_json, record_evidence_sources, release_asset_names,
    require, tree_manifest, validate_artifact, validate_release,
    validate_release_checksums, validate_run, verify_cloud_file, is_reparse_point,
)

ERRORS = (OSError, ValueError, KeyError, TypeError, tarfile.TarError, zipfile.BadZipFile)


def planned_evidence_tree(plan):
    files = {"release-plan.json"}
    for repository_key, repo in plan["repositories"].items():
        for run in repo["workflows"].values():
            run_folder = f"{repository_key}/runs/{run['run_id']}"
            files.update({f"{run_folder}/run.json", f"{run_folder}/build.log"})
        if repository_key == "root":
            continue
        checksum_name = repo["checksum_asset"]["name"]
        files.update({
            f"{repository_key}/release.json",
            f"{repository_key}/tag.json",
            f"{repository_key}/checksums/{checksum_name}",
        })
        for component, specs in ROLES.items():
            for label, spec in specs.items():
                if spec["repo"] != repository_key:
                    continue
                artifact = plan["components"][component]["assets"][label]["artifact"]
                artifact_prefix = f"{repository_key}/artifacts/{artifact['id']}"
                files.update({artifact_prefix + ".json", artifact_prefix + ".zip"})

    directories = set()
    for name in files:
        parts = name.split("/")[:-1]
        directories.update("/".join(parts[:index]) for index in range(1, len(parts) + 1))
    return files, directories


def verify_evidence(root, plan, plan_hash):
    evidence = evidence_root(root, plan["version"])
    require(not evidence.resolve().is_relative_to(Path(root).resolve()), "原始证据目录必须位于 artifacts 根目录之外")
    actual_tree = tree_manifest(evidence)
    actual_files = {name for name, kind in actual_tree.items() if kind == "file"}
    actual_dirs = {name for name, kind in actual_tree.items() if kind == "dir"}
    expected_files, expected_dirs = planned_evidence_tree(plan)
    require(actual_files == expected_files,
            f"原始证据文件集合与计划不符（缺少 {sorted(expected_files - actual_files)}；额外 {sorted(actual_files - expected_files)}）")
    require(actual_dirs == expected_dirs,
            f"原始证据目录集合与计划不符（缺少 {sorted(expected_dirs - actual_dirs)}；额外 {sorted(actual_dirs - expected_dirs)}）")
    require(digest(evidence / "release-plan.json") == plan_hash, "保存的审核计划不符")
    releases, checksums = {}, {}
    for key, repo in plan["repositories"].items():
        folder = evidence / key
        for workflow, expected in repo["workflows"].items():
            run_folder = folder / "runs" / str(expected["run_id"])
            validate_run(read_json(run_folder / "run.json"), repo, workflow, expected)
            require((run_folder / "build.log").read_text(encoding="utf-8").strip(), f"{workflow}: 原始日志为空")
        if key == "root":
            continue
        assets = validate_release(
            read_json(folder / "release.json"), read_json(folder / "tag.json"), repo,
            plan["version"], release_asset_names(plan, key),
        )
        checksum = repo["checksum_asset"]
        path = folder / "checksums" / checksum["name"]
        verify_cloud_file(path, checksum, assets)
        entries = parse_sums(path.read_bytes())
        validate_release_checksums(entries, plan, key)
        releases[key], checksums[key] = assets, entries
    return releases, checksums


def verify_component(root, plan, plan_hash, component, releases, checksums, cache):
    folder = Path(root) / component / plan["version"]
    require(folder.is_dir(), f"缺少组件目录: {component}")
    selected = plan["components"][component]["assets"]
    expected = {asset["name"]: asset["sha256"] for asset in selected.values()}
    record_root = f"杂项/构建记录/{plan['version']}"
    evidence_sources = record_evidence_sources(root, plan, component)
    expected_files = set(expected) | {"SHA256SUMS", "杂项/交付报告.md", f"{record_root}/provenance.json"}
    expected_files.update(f"{record_root}/{relative}" for relative in evidence_sources)
    expected_dirs = set()
    for name in expected_files:
        parts = name.split("/")[:-1]
        expected_dirs.update("/".join(parts[:index]) for index in range(1, len(parts) + 1))
    actual_tree = tree_manifest(folder)
    actual_files = {name for name, kind in actual_tree.items() if kind == "file"}
    actual_dirs = {name for name, kind in actual_tree.items() if kind == "dir"}
    require(actual_files == expected_files,
            f"{component}: 递归文件集合与计划不符（缺少 {sorted(expected_files - actual_files)}；额外 {sorted(actual_files - expected_files)}）")
    require(actual_dirs == expected_dirs,
            f"{component}: 递归目录集合与计划不符（缺少 {sorted(expected_dirs - actual_dirs)}；额外 {sorted(actual_dirs - expected_dirs)}）")
    require(parse_sums((folder / "SHA256SUMS").read_bytes()) == expected, "本地校验清单与审核计划不符")
    records = folder / record_root
    require(read_json(records / "provenance.json") == provenance(plan, plan_hash, component), "provenance 与外部审核计划不符")
    require((folder / "杂项" / "交付报告.md").read_text(encoding="utf-8").strip() == plan["components"][component]["report"].strip(), "交付报告与审核内容不符")
    for relative, source in evidence_sources.items():
        require(source.is_file() and (records.joinpath(*relative.split("/"))).read_bytes() == source.read_bytes(),
                f"{component}: 构建记录证据副本缺失或与根外原件不同: {relative}")
    for label, spec in ROLES[component].items():
        asset = selected[label]
        path = folder / asset["name"]
        require(checksums[spec["repo"]].get(asset["name"]) == asset["sha256"], "原始云端 SHA256SUMS 缺条目或与审核计划不符")
        verify_cloud_file(path, asset, releases[spec["repo"]])
        artifact = asset["artifact"]
        identity = (spec["repo"], artifact["id"])
        if identity not in cache:
            base = evidence_root(root, plan["version"]) / spec["repo"] / "artifacts"
            repo = plan["repositories"][spec["repo"]]
            validate_artifact(read_json(base / f"{artifact['id']}.json"), artifact, repo, repo["workflows"][spec["workflow"]])
            archive_path = base / f"{artifact['id']}.zip"
            require(digest(archive_path) == artifact["archive_sha256"], "原始 Actions ZIP 与审核哈希不符")
            with Archive(archive_path) as archive:
                cache[identity] = archive.hashes
        require(cache[identity].get(artifact["member"]) == asset["sha256"], f"{asset['name']}: Release 字节不是审核 Actions artifact 成员")
        inspect_asset(path, asset, spec, plan, selected)
    return len(expected)


def verify(root, plan, plan_hash):
    root = Path(root)
    require(not is_reparse_point(root), "交付根不能是符号链接/junction/reparse point")
    require(root.is_dir(), f"交付根目录不存在: {root}")
    root_entries = sorted(root.iterdir(), key=lambda item: item.name)
    expected_components = set(ROLES)
    actual_components = set()
    for item in root_entries:
        require(not is_reparse_point(item), f"交付根不允许符号链接/junction/reparse point: {item.name}")
        require(item.is_dir(), f"交付根只允许组件目录: {item.name}")
        actual_components.add(item.name)
    require(actual_components == expected_components,
            f"交付根组件集合不符（缺少 {sorted(expected_components - actual_components)}；额外 {sorted(actual_components - expected_components)}）")
    releases, checksums = verify_evidence(root, plan, plan_hash)
    failures, total, cache = [], 0, {}
    for component in ROLES:
        try:
            count = verify_component(root, plan, plan_hash, component, releases, checksums, cache)
            total += count
            print(f"[OK] {component}: {count} 个产物")
        except ERRORS as error:
            failures.append(f"{component}: {error}")
    for failure in failures:
        print(f"[FAIL] {failure}")
    print(f"验证 {total} 个产物，{len(failures)} 个失败组件；四仓 {sum(len(repo['workflows']) for repo in plan['repositories'].values())} 个必需 workflow 已核对")
    return 1 if failures else 0


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("root", type=Path)
    parser.add_argument("--plan-sha256", required=True, help="独立审核保存的发布计划 SHA256")
    args = parser.parse_args(argv)
    try:
        plan = load_plan(args.plan, args.plan_sha256)
        return verify(args.root, plan, args.plan_sha256)
    except ERRORS as error:
        print(f"[FAIL] {error}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
