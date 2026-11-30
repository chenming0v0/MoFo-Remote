#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""依据冻结审核计划收集 Release 和原始 Actions artifact，并立即独立验收。"""
import argparse
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from delivery_policy import (
    ROLES, digest, evidence_root, is_reparse_point, load_plan, parse_json,
    parse_sums, provenance, record_evidence_sources, release_asset_names, require,
    tree_manifest, validate_artifact, validate_release, validate_release_checksums,
    validate_run, verify_cloud_file,
)
from verify_delivery import ERRORS, verify
from verify_artifacts import verify_artifacts


def gh(*args):
    return subprocess.check_output(["gh", *args], text=True, encoding="utf-8")


def download_artifact(repository, artifact_id, destination):
    # gh api 跟随 GitHub 的下载重定向；直接保存原始 ZIP 字节。
    with destination.open("wb") as stream:
        subprocess.run(["gh", "api", f"repos/{repository}/actions/artifacts/{artifact_id}/zip"], stdout=stream, check=True)


def save_api(endpoint, destination):
    raw = gh("api", endpoint)
    value = parse_json(raw)
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(raw, encoding="utf-8", newline="\n")
    return value


def save_json(destination, value):
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


def release_download(repo, version, name, directory):
    directory.mkdir(parents=True, exist_ok=True)
    gh("release", "download", version, "-R", repo, "--pattern", name, "--dir", str(directory))

STAGE_PREFIX = ".control2-collector-stage-"
STAGE_OWNER = "MoFo-Remote/scripts/collect_release.py"
STAGE_MARKER = ".collector-owner.json"


def _stage_identity(token, plan, plan_hash):
    return {
        "schema_version": 1,
        "owner": STAGE_OWNER,
        "token": token,
        "plan_sha256": plan_hash,
        "version": plan["version"],
        "source_shas": {key: repo["reviewed_sha"] for key, repo in plan["repositories"].items()},
        "runs": {key: repo["workflows"] for key, repo in plan["repositories"].items()},
    }


def _create_stage(parent, plan, plan_hash):
    stage = Path(tempfile.mkdtemp(prefix=STAGE_PREFIX, dir=parent))
    token = stage.name[len(STAGE_PREFIX):]
    identity = _stage_identity(token, plan, plan_hash)
    marker = stage / STAGE_MARKER
    with marker.open("x", encoding="utf-8", newline="\n") as stream:
        json.dump(identity, stream, ensure_ascii=False, sort_keys=True)
        stream.write("\n")
    return stage, token, identity


def _cleanup_stage(stage, parent, token, identity):
    stage = Path(stage)
    parent = Path(parent).resolve()
    require(stage.name == STAGE_PREFIX + token, "staging 名称与本次 token 不符，拒绝清理")
    require(stage.parent.resolve() == parent, "staging 不在 collector 所属父目录，拒绝清理")
    require(not is_reparse_point(stage), "staging 是 reparse point，拒绝清理")
    marker = stage / STAGE_MARKER
    require(marker.is_file() and not is_reparse_point(marker), "staging 缺少普通 ownership marker，拒绝清理")
    require(parse_json(marker.read_bytes()) == identity, "staging ownership marker 不属于本次 run，拒绝清理")
    tree_manifest(stage)
    shutil.rmtree(stage)


def _same_tree(left, right):
    left, right = Path(left), Path(right)
    left_tree, right_tree = tree_manifest(left), tree_manifest(right)
    if left_tree != right_tree:
        return False
    for relative, kind in left_tree.items():
        if kind == "file" and digest(left / relative) != digest(right / relative):
            return False
    return True


def _check_artifact_destination(root, staged_root):
    require(not is_reparse_point(root), "输出目录不能是符号链接/junction/reparse point")
    if not root.exists():
        return
    require(root.is_dir(), "输出路径已存在且不是目录")
    for child in root.iterdir():
        require(child.name in ROLES, f"输出目录含未知项目，拒绝覆盖: {child.name}")
        require(not is_reparse_point(child) and child.is_dir(), f"输出组件不是普通目录: {child}")
        if any(child.iterdir()):
            require(_same_tree(child, staged_root / child.name),
                    f"输出组件与本次计划不完全相同或未完成，拒绝覆盖: {child.name}")


def _check_evidence_destination(evidence, staged_evidence, output_parent):
    output_parent = Path(output_parent)
    for path in (output_parent / ".local", output_parent / ".local" / "control2-delivery", evidence):
        require(not is_reparse_point(path), f"根外 evidence 路径不能是 reparse point: {path}")
        if path.exists():
            require(path.is_dir(), f"根外 evidence 路径不是目录: {path}")
    if evidence.exists():
        require(_same_tree(evidence, staged_evidence),
                "根外 evidence 已存在但与本次完整来源不完全相同，拒绝覆盖")


def _publish_artifacts(root, staged_root):
    root.mkdir(parents=True, exist_ok=True)
    for component in ROLES:
        staged_component = staged_root / component
        destination = root / component
        if destination.exists():
            if any(destination.iterdir()):
                require(_same_tree(destination, staged_component),
                        f"输出组件在发布期间发生变化，拒绝覆盖: {component}")
                continue
            destination.rmdir()
        os.replace(staged_component, destination)


def _publish_evidence(evidence, staged_evidence):
    evidence.parent.mkdir(parents=True, exist_ok=True)
    if evidence.exists():
        require(_same_tree(evidence, staged_evidence),
                "根外 evidence 在发布期间发生变化，拒绝覆盖")
        return
    os.replace(staged_evidence, evidence)


def collect(plan_path, root, plan_hash):
    plan = load_plan(plan_path, plan_hash)
    requested_root = Path(root)
    require(not is_reparse_point(requested_root), "输出目录不能是符号链接/junction/reparse point")
    root = requested_root.resolve()
    root.parent.mkdir(parents=True, exist_ok=True)
    stage, token, identity = _create_stage(root.parent, plan, plan_hash)
    staged_root = stage / "artifacts"
    try:
        staged_root.mkdir()
        evidence = evidence_root(staged_root, plan["version"])
        evidence.mkdir(parents=True)
        (evidence / "release-plan.json").write_bytes(Path(plan_path).read_bytes())
        releases, checksums = {}, {}
        for key, repo in plan["repositories"].items():
            folder = evidence / key
            api = f"repos/{repo['repository']}"
            for workflow, expected in repo["workflows"].items():
                run_folder = folder / "runs" / str(expected["run_id"])
                run = save_api(f"{api}/actions/runs/{expected['run_id']}", run_folder / "run.json")
                validate_run(run, repo, workflow, expected)
                log = gh("run", "view", str(expected["run_id"]), "-R", repo["repository"], "--attempt", str(expected["run_attempt"]), "--log")
                require(log.strip(), f"{workflow}: GitHub 未返回构建日志")
                (run_folder / "build.log").write_text(log, encoding="utf-8", newline="\n")
            if key == "root":
                continue
            release = save_api(f"{api}/releases/tags/{plan['version']}", folder / "release.json")
            tag = save_api(f"{api}/commits/{plan['version']}", folder / "tag.json")
            assets = validate_release(release, tag, repo, plan["version"], release_asset_names(plan, key))
            checksum = repo["checksum_asset"]
            release_download(repo["repository"], plan["version"], checksum["name"], folder / "checksums")
            path = folder / "checksums" / checksum["name"]
            verify_cloud_file(path, checksum, assets)
            entries = parse_sums(path.read_bytes())
            validate_release_checksums(entries, plan, key)
            releases[key], checksums[key] = assets, entries
        downloaded = set()
        for component, specs in ROLES.items():
            folder = staged_root / component / plan["version"]
            selected = plan["components"][component]["assets"]
            for label, spec in specs.items():
                asset = selected[label]
                repo = plan["repositories"][spec["repo"]]
                require(checksums[spec["repo"]].get(asset["name"]) == asset["sha256"], "原始云端校验清单缺条目或哈希不符")
                release_download(repo["repository"], plan["version"], asset["name"], folder)
                verify_cloud_file(folder / asset["name"], asset, releases[spec["repo"]])
                artifact = asset["artifact"]
                artifact_identity = (spec["repo"], artifact["id"])
                if artifact_identity not in downloaded:
                    destination = evidence / spec["repo"] / "artifacts"
                    meta = save_api(f"repos/{repo['repository']}/actions/artifacts/{artifact['id']}", destination / f"{artifact['id']}.json")
                    validate_artifact(meta, artifact, repo, repo["workflows"][spec["workflow"]])
                    download_artifact(repo["repository"], artifact["id"], destination / f"{artifact['id']}.zip")
                    downloaded.add(artifact_identity)
            # 平铺清单仅从审核过的云端原始清单选取；验收仍要求完整原件存在。
            key = next(iter(specs.values()))["repo"]
            (folder / "SHA256SUMS").write_text("".join(f"{checksums[key][asset['name']]}  {asset['name']}\n" for asset in selected.values()), encoding="utf-8", newline="\n")
            record = folder / "杂项" / "构建记录" / plan["version"]
            save_json(record / "provenance.json", provenance(plan, plan_hash, component))
            for relative, source in record_evidence_sources(staged_root, plan, component).items():
                require(source.is_file(), f"构建记录缺少原始证据: {source}")
                destination = record.joinpath(*relative.split("/"))
                destination.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source, destination)
            (folder / "杂项" / "交付报告.md").write_text(plan["components"][component]["report"] + "\n", encoding="utf-8", newline="\n")
            print(f"[STAGED] {component}: {len(selected)} 个资产")

        result = verify(staged_root, plan, plan_hash)
        if result:
            return result
        _, problems = verify_artifacts(staged_root)
        for problem in problems:
            print(f"[FAIL] 本地归档结构: {problem}")
        if problems:
            return 1

        staged_evidence = evidence_root(staged_root, plan["version"])
        final_evidence = evidence_root(root, plan["version"])
        _check_artifact_destination(root, staged_root)
        _check_evidence_destination(final_evidence, staged_evidence, root.parent)
        _publish_artifacts(root, staged_root)
        _publish_evidence(final_evidence, staged_evidence)
        print("[PUBLISHED] 两个独立 checker 均通过；产物与根外 evidence 已安装")
        return 0
    finally:
        try:
            _cleanup_stage(stage, root.parent, token, identity)
        except (OSError, ValueError, TypeError) as cleanup_error:
            print(f"[WARN] staging 未能安全清理并保留诊断目录: {stage}: {cleanup_error}")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("root", type=Path)
    parser.add_argument("--plan-sha256", required=True, help="独立审核保存的发布计划 SHA256")
    args = parser.parse_args(argv)
    try:
        return collect(args.plan, args.root, args.plan_sha256)
    except (*ERRORS, subprocess.SubprocessError) as error:
        print(f"[FAIL] {error}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
