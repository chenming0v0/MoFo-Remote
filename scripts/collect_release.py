#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""依据冻结审核计划收集 Release 和原始 Actions artifact，并立即独立验收。"""
import argparse
import json
import subprocess
from pathlib import Path

from delivery_policy import (
    ROLES, evidence_root, load_plan, parse_json, parse_sums, provenance, require,
    validate_artifact, validate_release, validate_run, verify_cloud_file,
)
from verify_delivery import ERRORS, verify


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


def collect(plan_path, root, plan_hash):
    plan = load_plan(plan_path, plan_hash)
    require(not root.exists() or not any(root.iterdir()), "输出目录必须为空；请为本次收集使用新目录")
    evidence = evidence_root(root, plan["version"])
    evidence.mkdir(parents=True)
    (evidence / "release-plan.json").write_bytes(plan_path.read_bytes())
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
        assets = validate_release(release, tag, repo, plan["version"])
        checksum = repo["checksum_asset"]
        release_download(repo["repository"], plan["version"], checksum["name"], folder / "checksums")
        path = folder / "checksums" / checksum["name"]
        verify_cloud_file(path, checksum, assets)
        releases[key], checksums[key] = assets, parse_sums(path.read_bytes())
    downloaded = set()
    for component, specs in ROLES.items():
        folder = root / component / plan["version"]
        selected = plan["components"][component]["assets"]
        for label, spec in specs.items():
            asset = selected[label]
            repo = plan["repositories"][spec["repo"]]
            require(checksums[spec["repo"]].get(asset["name"]) == asset["sha256"], "原始云端校验清单缺条目或哈希不符")
            release_download(repo["repository"], plan["version"], asset["name"], folder)
            verify_cloud_file(folder / asset["name"], asset, releases[spec["repo"]])
            artifact = asset["artifact"]
            identity = (spec["repo"], artifact["id"])
            if identity not in downloaded:
                destination = evidence / spec["repo"] / "artifacts"
                meta = save_api(f"repos/{repo['repository']}/actions/artifacts/{artifact['id']}", destination / f"{artifact['id']}.json")
                validate_artifact(meta, artifact, repo, repo["workflows"][spec["workflow"]])
                download_artifact(repo["repository"], artifact["id"], destination / f"{artifact['id']}.zip")
                downloaded.add(identity)
        # 平铺清单仅从审核过的云端原始清单选取；验收仍要求完整原件存在。
        key = next(iter(specs.values()))["repo"]
        (folder / "SHA256SUMS").write_text("".join(f"{checksums[key][a['name']]}  {a['name']}\n" for a in selected.values()), encoding="utf-8", newline="\n")
        save_json(folder / "杂项" / "构建记录" / "provenance.json", provenance(plan, plan_hash, component))
        (folder / "杂项" / "交付报告.md").write_text(plan["components"][component]["report"] + "\n", encoding="utf-8", newline="\n")
        print(f"[COLLECTED] {component}: {len(selected)} 个资产")
    return verify(root, plan, plan_hash)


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
