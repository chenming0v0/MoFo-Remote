#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""依据显式资产清单收集 Release、云端校验和与构建记录。"""
import argparse
import json
import re
import subprocess
from pathlib import Path


def gh(*args):
    return subprocess.check_output(["gh", *args], text=True, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("root", type=Path)
    args = parser.parse_args()
    manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    version = manifest["version"]
    for component in manifest["components"]:
        repo = component["repository"]
        release = json.loads(gh("api", f"repos/{repo}/releases/tags/{version}"))
        run = json.loads(gh("api", f"repos/{repo}/actions/runs/{component['run_id']}"))
        assert run["conclusion"] == "success", f"{repo}: 构建未成功"
        commit = json.loads(gh("api", f"repos/{repo}/commits/{version}"))["sha"]
        assert commit == run["head_sha"], f"{repo}: 标签与构建提交不同"
        required_runs = []
        for run_id in component.get("required_run_ids", [component["run_id"]]):
            check = json.loads(gh("api", f"repos/{repo}/actions/runs/{run_id}"))
            assert check["conclusion"] == "success", f"{repo}: {check['name']} 未成功"
            assert check["head_sha"] == commit and check["head_branch"] == "main2", f"{repo}: CI 来源提交不一致"
            required_runs.append({key: check[key] for key in ("id", "name", "conclusion", "head_sha", "head_branch", "html_url")})
        folder = args.root / component["name"] / version
        records = folder / "杂项" / "构建记录"
        records.mkdir(parents=True, exist_ok=True)
        assets = {a["name"]: a for a in release["assets"]}
        for name in [*component["assets"], component["checksum_asset"]]:
            assert name in assets, f"{repo}: 缺少 Release 资产 {name}"
            target = records if name == component["checksum_asset"] else folder
            gh("release", "download", version, "-R", repo, "--pattern", name, "--dir", str(target), "--clobber")
        upstream_sums = (records / component["checksum_asset"]).read_text(encoding="utf-8-sig")
        selected = {}
        for line in upstream_sums.splitlines():
            match = re.fullmatch(r"([a-fA-F0-9]{64})\s+\*?(.+)", line.strip())
            if match:
                digest, name = match.groups()
                if name in component["assets"]:
                    assert name not in selected, f"重复 SHA256 条目 {name}"
                    selected[name] = digest
        assert set(selected) == set(component["assets"]), f"{repo}: 云端 SHA256 清单缺条目"
        (folder / "SHA256SUMS").write_text("".join(f"{selected[name]}  {name}\n" for name in component["assets"]), encoding="utf-8", newline="\n")
        (records / "run.json").write_text(json.dumps(run, indent=2), encoding="utf-8")
        (records / "release.json").write_text(json.dumps(release, indent=2), encoding="utf-8")
        (records / "build.log").write_text(gh("run", "view", str(run["id"]), "-R", repo, "--log"), encoding="utf-8")
        provenance = {
            "version": version,
            "conclusion": run["conclusion"],
            "branch": run["head_branch"],
            "head_sha": run["head_sha"],
            "release_target_sha": commit,
            "run_url": run["html_url"],
            "release_url": release["html_url"],
            "assets": [assets[name] for name in component["assets"]],
            "required_runs": required_runs,
        }
        (records / "provenance.json").write_text(json.dumps(provenance, indent=2), encoding="utf-8")
        (folder / "杂项" / "交付报告.md").write_text(component["report"] + f"\n\n源码提交：`{commit}`\n构建：{run['html_url']}\n发布：{release['html_url']}\n", encoding="utf-8", newline="\n")
        print(f"[COLLECTED] {component['name']}: {len(component['assets'])} 个资产")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
