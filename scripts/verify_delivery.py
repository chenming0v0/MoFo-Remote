#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""按外部审核计划独立复核交付、原始 Actions artifact 和完整云端证据。"""
import argparse
import tarfile
import zipfile
from pathlib import Path

from delivery_policy import (
    Archive, DeliveryError, ROLES, digest, evidence_root, inspect_asset, load_plan,
    parse_sums, provenance, read_json, require, validate_artifact, validate_release,
    validate_run, verify_cloud_file,
)

ERRORS = (OSError, ValueError, KeyError, TypeError, tarfile.TarError, zipfile.BadZipFile)


def verify_evidence(root, plan, plan_hash):
    evidence = evidence_root(root, plan["version"])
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
        assets = validate_release(read_json(folder / "release.json"), read_json(folder / "tag.json"), repo, plan["version"])
        checksum = repo["checksum_asset"]
        path = folder / "checksums" / checksum["name"]
        verify_cloud_file(path, checksum, assets)
        releases[key], checksums[key] = assets, parse_sums(path.read_bytes())
    return releases, checksums


def verify_component(root, plan, plan_hash, component, releases, checksums, cache):
    folder = Path(root) / component / plan["version"]
    require(folder.is_dir(), f"缺少组件目录: {component}")
    selected = plan["components"][component]["assets"]
    expected = {asset["name"]: asset["sha256"] for asset in selected.values()}
    files = {p.name for p in folder.iterdir() if p.is_file() and p.name != "SHA256SUMS"}
    require(files == set(expected), f"{component}: 本地资产与固定角色集合不同")
    require(parse_sums((folder / "SHA256SUMS").read_bytes()) == expected, "本地校验清单与审核计划不符")
    records = folder / "杂项" / "构建记录"
    require(read_json(records / "provenance.json") == provenance(plan, plan_hash, component), "provenance 与外部审核计划不符")
    require((folder / "杂项" / "交付报告.md").read_text(encoding="utf-8").strip() == plan["components"][component]["report"].strip(), "交付报告与审核内容不符")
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
