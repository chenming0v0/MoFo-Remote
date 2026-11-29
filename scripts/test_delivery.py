#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""在指定 scratch 生成格式样本；模拟 gh 边界，执行真实收集及独立验收。"""
import argparse
import contextlib
import copy
import io
import json
import struct
import subprocess
import sys
import tarfile
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

import collect_release as collector
import delivery_policy as policy
import verify_delivery as verifier

SCRATCH = None
OLD_SHA = "a" * 40


def dump(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode()


def zipped(entries):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, data in entries.items():
            archive.writestr(name, data)
    return stream.getvalue()


def packed(entries, name, prefix=""):
    entries = {(prefix + "/" if prefix else "") + n: data for n, data in entries.items()}
    if name.endswith((".zip", ".apk")):
        return zipped(entries)
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream, mode="w:gz") as archive:
        for name, data in entries.items():
            member = tarfile.TarInfo(name)
            member.size, member.mode = len(data), 0o755
            archive.addfile(member, io.BytesIO(data))
    return stream.getvalue()


def pe():
    data = bytearray(512)
    data[:2] = b"MZ"
    struct.pack_into("<I", data, 0x3C, 0x80)
    data[0x80:0x84] = b"PE\0\0"
    struct.pack_into("<H", data, 0x84, 0x8664)
    return bytes(data)


def elf(machine):
    data = bytearray(64)
    data[:6] = b"\x7fELF\x02\x01"
    struct.pack_into("<H", data, 18, machine)
    return bytes(data)


def sums(entries):
    return "".join(f"{policy.sha256(data)}  {name}\n" for name, data in entries.items()).encode()


def model():
    plan = {"schema_version": 1, "approved": True, "version": "v0.1.0-control2.1", "repositories": {}, "components": {}}
    for i, (key, name) in enumerate(policy.REPOSITORIES.items(), 1):
        plan["repositories"][key] = {
            "repository": name, "reviewed_sha": str(i) * 40,
            "workflows": {path: {"run_id": i * 100 + j, "run_attempt": 1} for j, path in enumerate(policy.WORKFLOWS[key], 1)},
        }
        if key != "root":
            plan["repositories"][key]["checksum_asset"] = {"name": "release-SHA256SUMS", "sha256": "1" * 64}
    payloads = {key: {} for key in plan["repositories"] if key != "root"}
    entries_by_role = {}
    revision = plan["repositories"]["ornova"]["reviewed_sha"]
    dependency = f"git+https://github.com/{policy.REPOSITORIES['ornova']}?rev={revision}#{revision}"
    lock = f'[[package]]\nname = "ornova"\nversion = "0.1.0-control2.1"\nsource = "{dependency}"\n'.encode()
    manifest = f'[workspace.dependencies]\nornova = {{ git = "https://github.com/{policy.REPOSITORIES["ornova"]}", rev = "{revision}" }}\n'.encode()
    for component, specs in policy.ROLES.items():
        assets = {}
        plan["components"][component] = {"assets": assets, "report": "纯 Python 格式回归样本：用于验证审核计划、交付内容及原始云端证据的校验行为。"}
        for label, spec in specs.items():
            kind = spec["kind"]
            suffix = {"apk": ".apk", "setup": "-setup.exe", "portable": "-portable.zip", "openapi": ".yaml"}.get(kind, ".zip")
            if label in ("linux", "linux-source", "android", "cf", "cf-source") or kind == "ornova-source":
                suffix = ".tar.gz"
            name = component + "-" + label + suffix
            if kind == "openapi":
                name = "openapi.yaml"
            prefix = "" if kind in ("apk", "setup", "openapi", "native-source") else "dist"
            asset = dict(name=name, sha256="1" * 64, workflow=spec["workflow"], target=spec["target"], adapter=spec["adapter"], content_root=prefix,
                         artifact=dict(id=1, name="fixture", archive_sha256="1" * 64, member=name))
            assets[label] = asset
        # 先构造独立资产，随后构造引用它们的构建记录和平台包。
        for label, spec in specs.items():
            if spec["adapter"] != "none":
                continue
            asset, kind = assets[label], spec["kind"]
            entries = None
            if kind == "apk":
                entries = {"AndroidManifest.xml": b"manifest", "classes.dex": b"dex", "lib/arm64-v8a/liboreach_engine.so": elf(183)}
            elif kind == "setup":
                blob = pe()
            elif kind == "openapi":
                blob = b"openapi: 3.1.0\ninfo:\n  title: Fixture\n"
            elif kind == "portable":
                entries = {"ChenovaOreachControl2.exe": pe(), "runtime/bin/server/jvm.dll": pe(), "app/oreach_engine.dll": pe(), "app/ChenovaOreachControl2.cfg": b"MainKt", "app/main.jar": b"jar"}
            elif kind == "oreach-source":
                entries = {"build.gradle.kts": b"plugins {}", "engine/Cargo.toml": manifest, "engine/Cargo.lock": lock}
            elif kind == "native-source":
                entries = {"Cargo.lock": lock, "ornova-0.1.0-control2.1/src/lib.rs": b"pub fn fixture() {}"}
            elif kind == "onexus-source":
                entries = {"server/src/main.rs": b"fn main() {}", "tui/src/main.rs": b"fn main() {}", "Cargo.toml": manifest, "Cargo.lock": lock}
            elif kind == "cf-source":
                entries = {"cf-edge/src/index.ts": b"export default {};", "cf-edge/package-lock.json": b"{}", "openapi.yaml": b"openapi: 3.1.0"}
            elif kind == "ornova-source":
                entries = {"impl/src/lib.rs": b"pub fn fixture() {}", "spec/v0.md": b"Protocol specification", "Cargo.toml": b"[workspace]", "Cargo.lock": b"version = 4", ".cargo/config.toml": b"[source]", "vendor/example/src/lib.rs": b"pub fn dependency() {}"}
            if entries is not None:
                blob = packed(entries, asset["name"], asset["content_root"])
                entries_by_role[component, label] = entries
            payloads[spec["repo"]][asset["name"]] = blob
            asset["sha256"] = policy.sha256(blob)
        for label, spec in specs.items():
            if spec["adapter"] == "none":
                continue
            asset, kind = assets[label], spec["kind"]
            repo = plan["repositories"][spec["repo"]]
            run = repo["workflows"][spec["workflow"]]
            url = f"https://github.com/{repo['repository']}/actions/runs/{run['run_id']}"
            info = {"version": plan["version"][1:], "commit": repo["reviewed_sha"], "target": spec["target"], "run_url": url, "run_attempt": "1"}
            entries = {"Cargo.lock": lock}
            links = []
            if kind == "android-record":
                info.update(source_sha=repo["reviewed_sha"], event_sha=repo["reviewed_sha"], abi="arm64-v8a", variant="release", ornova_source=dependency)
                links = ["apk"]
            elif kind == "windows-record":
                info.update(platform="windows-x64", runUrl=url, ornovaSource=dependency)
                links = ["setup", "portable", "source", "native-source"]
            elif kind == "server":
                windows = spec["target"] == policy.WINDOWS
                suffix = ".exe" if windows else ""
                binary = pe() if windows else elf(62)
                entries.update({"onexus-server" + suffix: binary, "onexus-setup" + suffix: binary, "openapi.yaml": b"openapi: 3.1.0", "webui/index.html": b"<!doctype html>"})
                source = assets["windows-source" if windows else "linux-source"]
                info.update(protocol_dependency=[dict(name="ornova", source=dependency)], cargo_lock_sha256=policy.sha256(lock), source_archive=source["name"], source_archive_sha256=source["sha256"])
            elif kind == "cf":
                entries = {"worker/index.js": b"export default {};", "webui/index.html": b"<!doctype html>", "migrations/0001.sql": b"CREATE TABLE fixture(id INT);", "wrangler.jsonc": b"{}", "package-lock.json": b"{}"}
                links = ["openapi", "cf-source"]
            elif kind == "protocol":
                windows = spec["target"] == policy.WINDOWS
                entries.update({"libornova.rlib": b"!<arch>\nfixture", "ornova.lib" if windows else "libornova.a": b"!<arch>\nfixture", "ornova.exe" if windows else "ornova": pe() if windows else elf(183 if spec["target"] == policy.ANDROID else 62)})
                info.update(run_id=str(run["run_id"]), cargo_lock_sha256=policy.sha256(lock))
                links = ["source"]
            elif kind == "transport-record":
                from transport_delivery import QUIC, TAILNET, PMTU
                route = spec["target"]
                required = QUIC if route == "quic" else TAILNET
                sources = {"Chenova-Oreach": repo["reviewed_sha"], "Chenova-Ornova": revision}
                info = {"sources": sources, "route": route, "runner_environment": "github-hosted",
                        "run_id": run["run_id"], "run_attempt": run["run_attempt"]}
                checks = {"resolve", "compile", "unit", route}
                result = {"run_id": run["run_id"], "attempt": run["run_attempt"], "event_sha": repo["reviewed_sha"],
                          "route": route, "status": "selected_transport_tests_passed",
                          "media_presented": False, "input_feedback_verified": False,
                          route: {"passed": len(required), "ignored": 0, "filtered": 0, "tests": sorted(required)}}
                if route == "tailnet":
                    checks |= {"go-download", "go-bridge", "tsnet-build", "abi", "go-mod-verify"}
                    native = elf(62)
                    result.update(tailnet_fin_gate="passed", testcontrol_exit_code=0,
                                  tsnet_library_sha256=policy.sha256(native))
                    entries.update({"liboreach_tsnet.so": native, **{n: b"format fixture" for n in
                        ("go.mod", "go.sum", "testcontrol.log", "generated-abi.h", "oreach_tsnet.h")}})
                if route == "quic":
                    checks.add("pmtu")
                    result["pmtu"] = {"passed": len(PMTU), "ignored": 0, "filtered": 0, "tests": sorted(PMTU)}
                    entries["pmtu.log"] = ("".join(f"test {n} ... ok\n" for n in sorted(PMTU)) +
                        f"test result: ok. {len(PMTU)} passed; 0 failed; 0 ignored; 0 measured; 0 filtered out\n").encode()
                result["checks"] = [{"name": n, "exit_code": 0} for n in sorted(checks)]
                entries.update({"source-revisions.json": dump(sources), "results.json": dump(result),
                    route + ".log": ("".join(f"test {n} ... ok\n" for n in sorted(required)) +
                        f"test result: ok. {len(required)} passed; 0 failed; 0 ignored; 0 measured; 0 filtered out\n").encode(),
                    **{n: b"format fixture" for n in ("Cargo.seed.lock", "sources.tar.gz", "sources-sha256.json",
                                                    "compile.log", "unit.log", "media-transport-control2.yml")}})
            for other in links:
                entries[assets[other]["name"]] = payloads[spec["repo"]][assets[other]["name"]]
            entries["BUILD-INFO.json" if kind in ("cf", "transport-record") else "build-info.json"] = dump(info)
            entries["SHA256SUMS"] = sums(entries)
            entries_by_role[component, label] = entries
            blob = packed(entries, asset["name"], asset["content_root"])
            payloads[spec["repo"]][asset["name"]] = blob
            asset["sha256"] = policy.sha256(blob)
    data = dict(plan=plan, files=payloads, entries=entries_by_role, runs={}, releases={}, tags={}, artifacts={}, artifact_bytes={})
    for key, repo in plan["repositories"].items():
        for path, run in repo["workflows"].items():
            data["runs"][key, run["run_id"]] = dict(id=run["run_id"], run_attempt=1, path=path, repository=dict(full_name=repo["repository"]), status="completed", conclusion="success", event="push", head_branch="main2", head_sha=repo["reviewed_sha"], html_url=f"https://github.com/{repo['repository']}/actions/runs/{run['run_id']}")
        data["tags"][key] = dict(sha=repo["reviewed_sha"])
    reseal(data)
    return data


def reseal(data, actions=True):
    plan = data["plan"]
    for key, repo in plan["repositories"].items():
        if key == "root":
            continue
        files = data["files"][key]
        selected = [(asset, spec) for component, specs in policy.ROLES.items() for label, spec in specs.items() if spec["repo"] == key for asset in [plan["components"][component]["assets"][label]]]
        for asset, spec in selected:
            asset["sha256"] = policy.sha256(files[asset["name"]])
        checksum = repo["checksum_asset"]
        files[checksum["name"]] = sums({a["name"]: files[a["name"]] for a, _ in selected})
        checksum["sha256"] = policy.sha256(files[checksum["name"]])
        data["releases"][key] = dict(tag_name=plan["version"], draft=False, prerelease=True, html_url=f"https://github.com/{repo['repository']}/releases/tag/{plan['version']}", assets=[dict(id=i, name=n, size=len(b), digest="sha256:"+policy.sha256(b)) for i, (n, b) in enumerate(files.items(), 1)])
        if not actions:
            continue
        for workflow, run in repo["workflows"].items():
            members = {a["name"]: files[a["name"]] for a, spec in selected if spec["workflow"] == workflow}
            if not members:
                continue
            artifact_id = run["run_id"] * 10
            blob = zipped(members)
            data["artifact_bytes"][key, artifact_id] = blob
            data["artifacts"][key, artifact_id] = dict(id=artifact_id, name=f"fixture-{artifact_id}", expired=False, digest="sha256:"+policy.sha256(blob), workflow_run=dict(id=run["run_id"], head_sha=repo["reviewed_sha"], head_branch="main2"))
            for asset, spec in selected:
                if spec["workflow"] == workflow:
                    asset["artifact"] = dict(id=artifact_id, name=f"fixture-{artifact_id}", archive_sha256=policy.sha256(blob), member=asset["name"])


def repack(data, component, label, change):
    entries = data["entries"][component, label]
    change(entries)
    if "SHA256SUMS" in entries:
        entries["SHA256SUMS"] = sums({n: b for n, b in entries.items() if n != "SHA256SUMS"})
    asset = data["plan"]["components"][component]["assets"][label]
    spec = policy.ROLES[component][label]
    data["files"][spec["repo"]][asset["name"]] = packed(entries, asset["name"], asset["content_root"])
    reseal(data)


def edit_info(data, component, label, **changes):
    def change(entries):
        name = "BUILD-INFO.json" if label == "cf" else "build-info.json"
        info = json.loads(entries[name])
        info.update(changes)
        entries[name] = dump(info)
    repack(data, component, label, change)


class FakeGitHub:
    def __init__(self, data):
        self.data, self.calls = data, []

    def gh(self, *args):
        self.calls.append(args)
        if args[0] == "api":
            for key, repo in self.data["plan"]["repositories"].items():
                prefix = "repos/" + repo["repository"] + "/"
                if not args[1].startswith(prefix):
                    continue
                tail = args[1][len(prefix):]
                if tail.startswith("actions/runs/"):
                    return json.dumps(self.data["runs"][key, int(tail.split("/")[-1])])
                if tail.startswith("actions/artifacts/"):
                    return json.dumps(self.data["artifacts"][key, int(tail.split("/")[-1])])
                if tail.startswith("releases/tags/"):
                    return json.dumps(self.data["releases"][key])
                if tail.startswith("commits/"):
                    return json.dumps(self.data["tags"][key])
        if args[:2] == ("release", "download"):
            repo, name = args[args.index("-R")+1], args[args.index("--pattern")+1]
            key = next(k for k, r in policy.REPOSITORIES.items() if r == repo)
            destination = Path(args[args.index("--dir")+1]) / name
            destination.write_bytes(self.data["files"][key][name])
            return ""
        if args[:2] == ("run", "view"):
            return "Fixture workflow full log: completed successfully.\n"
        raise AssertionError(f"意外 gh 调用: {args}")

    def download(self, repository, artifact_id, destination):
        key = next(k for k, r in policy.REPOSITORIES.items() if r == repository)
        destination.write_bytes(self.data["artifact_bytes"][key, artifact_id])


APP, EXE, ONEXUS, ORNOVA = policy.ROLES


class DeliveryTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="delivery-test-", dir=SCRATCH)
        self.addCleanup(self.temp.cleanup)
        self.base = Path(self.temp.name)
        self.root, self.plan_path = self.base / "delivery", self.base / "plan.json"
        self.data = model()
        self.fake = FakeGitHub(self.data)

    def collect(self):
        self.plan_path.write_bytes(dump(self.data["plan"]))
        self.plan_hash = policy.digest(self.plan_path)
        with patch.object(collector, "gh", self.fake.gh), patch.object(collector, "download_artifact", self.fake.download), contextlib.redirect_stdout(io.StringIO()) as output:
            result = collector.main([str(self.plan_path), str(self.root), "--plan-sha256", self.plan_hash])
        self.output = output.getvalue()
        return result

    def verify(self, optimized=False):
        args = [sys.executable, "-B"] + (["-O"] if optimized else [])
        result = subprocess.run(args + [str(Path(verifier.__file__)), str(self.plan_path), str(self.root), "--plan-sha256", self.plan_hash], capture_output=True, text=True, encoding="utf-8")
        self.output = result.stdout + result.stderr
        return result.returncode

    def folder(self, component=APP):
        return self.root / component / self.data["plan"]["version"]

    def evidence(self, key):
        return policy.evidence_root(self.root, self.data["plan"]["version"]) / key

    def asset(self, component=APP, label="apk"):
        return self.data["plan"]["components"][component]["assets"][label]

    def reject(self, message):
        self.assertEqual(self.collect(), 1, self.output)
        self.assertIn(message, self.output)

    def ready(self):
        self.assertEqual(self.collect(), 0, self.output)

    def test_valid_format_fixture(self):
        self.ready()
        self.assertEqual(self.verify(), 0, self.output)
        self.assertIn("验证 20 个产物，0 个失败组件", self.output)
        queried = [c for c in self.fake.calls if c[0] == "api" and "/actions/runs/" in c[1]]
        self.assertEqual(len(queried), sum(map(len, policy.WORKFLOWS.values())))

    def test_partial_ci_omitted_from_manifest(self):
        self.data["runs"]["oreach", 201]["conclusion"] = "failure"
        self.data["plan"]["repositories"]["oreach"]["workflows"].pop(".github/workflows/engine-control2.yml")
        self.reject("必需 workflow")

    def test_each_required_workflow_cannot_be_omitted(self):
        for repository, paths in policy.WORKFLOWS.items():
            for path in paths:
                with self.subTest(repository=repository, workflow=path):
                    plan = copy.deepcopy(self.data["plan"])
                    del plan["repositories"][repository]["workflows"][path]
                    with self.assertRaisesRegex(policy.DeliveryError, "必需 workflow"):
                        policy.validate_plan(plan)

    def test_each_new_workflow_must_pass(self):
        for repository, paths in policy.WORKFLOWS.items():
            for path in paths:
                with self.subTest(repository=repository, workflow=path):
                    repo = self.data["plan"]["repositories"][repository]
                    expected = repo["workflows"][path]
                    run = copy.deepcopy(self.data["runs"][repository, expected["run_id"]])
                    run["conclusion"] = "failure"
                    with self.assertRaises(policy.DeliveryError):
                        policy.validate_run(run, repo, path, expected)

    def test_required_assets_omitted_from_manifest(self):
        for component, specs in policy.ROLES.items():
            for label in specs:
                with self.subTest(component=component, role=label):
                    plan = copy.deepcopy(self.data["plan"])
                    del plan["components"][component]["assets"][label]
                    with self.assertRaisesRegex(policy.DeliveryError, "必需资产角色"):
                        policy.validate_plan(plan)

    def test_old_payload_new_tag_and_run(self):
        edit_info(self.data, EXE, "build-record", commit=OLD_SHA, runUrl="https://github.com/chenming0v0/Chenova-Oreach/actions/runs/99")
        self.reject("build-info commit/run")

    def test_cross_repo_dependency_mismatch(self):
        edit_info(self.data, EXE, "build-record", ornovaSource=f"git+https://github.com/chenming0v0/Chenova-Ornova?branch=dev2#{OLD_SHA}")
        self.reject("Ornova 依赖")

    def test_old_tag_and_run_consistent(self):
        for tag in self.data["tags"].values():
            tag["sha"] = OLD_SHA
        for run in self.data["runs"].values():
            run["head_sha"] = OLD_SHA
        self.reject("run 非审核 SHA/main2")

    def test_missing_original_evidence(self):
        self.ready()
        (self.evidence("onexus") / "release.json").unlink()
        self.assertEqual(self.verify(), 1)

    def test_missing_component(self):
        self.ready()
        self.folder(ONEXUS).rename(self.root / "omitted-onexus")
        self.assertEqual(self.verify(), 1)

    def test_missing_listed_file(self):
        self.ready()
        (self.folder() / self.asset()["name"]).unlink()
        self.assertEqual(self.verify(), 1)

    def test_tampered_download(self):
        self.ready()
        path = self.folder() / self.asset()["name"]
        data = path.read_bytes()
        path.write_bytes(data[:-1] + bytes([data[-1] ^ 1]))
        self.assertEqual(self.verify(), 1)
        self.assertIn("SHA256", self.output)

    def test_wrong_checksum(self):
        self.ready()
        path = self.folder() / "SHA256SUMS"
        path.write_text("0" * 64 + path.read_text()[64:])
        self.assertEqual(self.verify(), 1)

    def test_wrong_github_digest(self):
        self.data["releases"]["oreach"]["assets"][0]["digest"] = "sha256:" + "0" * 64
        self.reject("GitHub digest")

    def test_tag_run_mismatch(self):
        self.data["tags"]["oreach"]["sha"] = OLD_SHA
        self.reject("标签不指向审核 SHA")

    def test_listed_failed_required_run(self):
        self.data["runs"]["oreach", 201]["conclusion"] = "failure"
        self.reject("未成功完成")

    def test_missing_cloud_checksum_entry(self):
        checksum = self.data["plan"]["repositories"]["oreach"]["checksum_asset"]
        original = self.data["files"]["oreach"][checksum["name"]]
        edited = b"\n".join(original.splitlines()[1:]) + b"\n"
        self.data["files"]["oreach"][checksum["name"]] = edited
        checksum["sha256"] = policy.sha256(edited)
        for record in self.data["releases"]["oreach"]["assets"]:
            if record["name"] == checksum["name"]:
                record.update(size=len(edited), digest="sha256:" + checksum["sha256"])
        self.reject("原始云端校验清单缺条目")

    def test_wrong_workflow_identity(self):
        self.data["runs"]["oreach", 201]["path"] = ".github/workflows/unrelated.yml"
        self.reject("workflow path")

    def test_duplicate_workflow_run(self):
        workflows = self.data["plan"]["repositories"]["oreach"]["workflows"]
        workflows[".github/workflows/engine-control2.yml"] = dict(run_id=202, run_attempt=1)
        self.reject("重复 run")

    def test_root_workflow_missing(self):
        self.data["plan"]["repositories"]["root"]["workflows"] = {}
        self.reject("必需 workflow")

    def test_wrong_branch(self):
        self.data["runs"]["oreach", 201]["head_branch"] = "dev2"
        self.reject("main2")

    def test_source_cannot_impersonate_platform(self):
        for component, label in ((ONEXUS, "linux"), (ORNOVA, "windows")):
            with self.subTest(component=component):
                asset = self.asset(component, label)
                spec = policy.ROLES[component][label]
                path = self.base / asset["name"]
                path.write_bytes(packed({"README.md": b"source"}, asset["name"], asset["content_root"]))
                with self.assertRaises(policy.DeliveryError):
                    policy.inspect_asset(path, asset, spec, self.data["plan"], self.data["plan"]["components"][component]["assets"])

    def test_server_missing_setup(self):
        repack(self.data, ONEXUS, "linux", lambda e: e.pop("onexus-setup"))
        self.reject("onexus-setup")

    def test_portable_missing_engine(self):
        repack(self.data, EXE, "portable", lambda e: e.pop("app/oreach_engine.dll"))
        self.reject("引擎 DLL")

    def test_wrong_build_version(self):
        edit_info(self.data, APP, "build-record", version="0.0.1")
        self.reject("版本不符")

    def test_wrong_build_target(self):
        edit_info(self.data, ONEXUS, "windows", target=policy.LINUX)
        self.reject("target/run_attempt")

    def test_missing_build_run(self):
        edit_info(self.data, ONEXUS, "linux", run_url=None)
        self.reject("commit/run")

    def test_wrong_build_attempt(self):
        edit_info(self.data, ORNOVA, "android", run_attempt="2")
        self.reject("target/run_attempt")

    def test_wrong_lock_dependency(self):
        repack(self.data, APP, "build-record", lambda e: e.update({"Cargo.lock": e["Cargo.lock"].replace(b"4" * 40, b"a" * 40)}))
        self.reject("Ornova 依赖")

    def test_source_manifest_unpinned(self):
        repack(self.data, ONEXUS, "linux-source", lambda e: e.update({"Cargo.toml": e["Cargo.toml"].replace(b'rev = "' + b"4" * 40 + b'"', b'branch = "dev2"')}))
        source = self.asset(ONEXUS, "linux-source")
        edit_info(self.data, ONEXUS, "linux", source_archive_sha256=source["sha256"])
        self.reject("Cargo.toml")

    def test_actions_payload_mismatch_even_with_valid_release_hash(self):
        asset = self.asset()
        self.data["files"]["oreach"][asset["name"]] += b"different release upload"
        reseal(self.data, actions=False)
        self.reject("Release 字节不是审核 Actions")

    def test_actions_wrong_run(self):
        self.data["artifacts"]["oreach", 2020]["workflow_run"]["id"] = 99
        self.reject("artifact 不属于审核 run")

    def test_actions_digest_mismatch(self):
        self.data["artifacts"]["oreach", 2020]["digest"] = "sha256:" + "0" * 64
        self.reject("Actions artifact API digest")

    def test_original_log_empty(self):
        self.ready()
        (self.evidence("oreach") / "runs/201/build.log").write_text(" \n")
        self.assertEqual(self.verify(), 1)
        self.assertIn("日志为空", self.output)

    def test_raw_run_json_missing(self):
        self.ready()
        (self.evidence("oreach") / "runs/201/run.json").unlink()
        self.assertEqual(self.verify(), 1)

    def test_raw_checksum_missing(self):
        self.ready()
        (self.evidence("oreach") / "checksums/release-SHA256SUMS").unlink()
        self.assertEqual(self.verify(), 1)

    def test_raw_run_json_changed(self):
        self.ready()
        path = self.evidence("oreach") / "runs/201/run.json"
        run = json.loads(path.read_bytes())
        run["head_sha"] = OLD_SHA
        path.write_bytes(dump(run))
        self.assertEqual(self.verify(), 1)

    def test_original_artifact_removed(self):
        self.ready()
        (self.evidence("oreach") / "artifacts/2020.zip").unlink()
        self.assertEqual(self.verify(), 1)

    def test_provenance_cannot_override_review(self):
        self.ready()
        path = self.folder() / "杂项/构建记录/provenance.json"
        value = json.loads(path.read_bytes())
        value["repository"]["reviewed_sha"] = OLD_SHA
        path.write_bytes(dump(value))
        self.assertEqual(self.verify(), 1)

    def test_unapproved_plan(self):
        self.data["plan"]["approved"] = False
        self.reject("尚未审核批准")

    def test_plan_hash_mismatch(self):
        self.ready()
        self.plan_path.write_bytes(self.plan_path.read_bytes() + b"\n")
        self.assertEqual(self.verify(), 1)
        self.assertIn("审核计划 SHA256", self.output)

    def test_optimized_python_still_rejects(self):
        self.ready()
        self.assertEqual(self.verify(optimized=True), 0, self.output)
        (self.folder() / self.asset()["name"]).write_bytes(b"not apk")
        self.assertEqual(self.verify(optimized=True), 1)

    def test_reject_duplicate_and_traversal_checksum(self):
        for value in ("1" * 64 + "  ../outside\n", ("1" * 64 + "  duplicate\n") * 2):
            with self.assertRaises(policy.DeliveryError):
                policy.parse_sums(value)

    def test_internal_checksums_required(self):
        repack(self.data, ORNOVA, "linux", lambda e: e.pop("SHA256SUMS"))
        self.reject("SHA256SUMS")

    def test_missing_apk_arm64_engine(self):
        repack(self.data, APP, "apk", lambda e: e.pop("lib/arm64-v8a/liboreach_engine.so"))
        self.reject("lib/arm64-v8a/liboreach_engine.so")

    def test_invalid_setup_pe(self):
        asset = self.asset(EXE, "setup")
        self.data["files"]["oreach"][asset["name"]] = b"fake executable"
        reseal(self.data)
        self.reject("非 PE")

    def test_wrong_artifact_archive_bytes(self):
        self.data["artifact_bytes"]["oreach", 2020] += b"changed"
        self.reject("原始 Actions ZIP")

    def test_transport_result_cannot_replace_missing_log_success(self):
        repack(self.data, EXE, "transport-quic", lambda e: e.update({"quic.log": b"failed network run"}))
        self.reject("原始测试日志")

    def test_transport_fin_failure_rejected(self):
        def change(entries):
            result = json.loads(entries["results.json"])
            result["tailnet_fin_gate"] = "failed"
            entries["results.json"] = dump(result)
        repack(self.data, EXE, "transport-tailnet", change)
        self.reject("FIN")

    def test_transport_mismatched_source_rejected(self):
        repack(self.data, EXE, "transport-quic", lambda e: e.update({"source-revisions.json": dump({})}))
        self.reject("源提交")

    def test_transport_cannot_claim_real_video(self):
        def change(entries):
            result = json.loads(entries["results.json"])
            result["media_presented"] = True
            entries["results.json"] = dump(result)
        repack(self.data, EXE, "transport-quic", change)
        self.reject("真实画面")

    def test_transport_pmtu_log_required(self):
        repack(self.data, EXE, "transport-quic", lambda e: e.pop("pmtu.log"))
        self.reject("pmtu.log")

    def test_transport_pmtu_failure_rejected(self):
        repack(self.data, EXE, "transport-quic", lambda e: e.update({"pmtu.log": b"path shrink failed"}))
        self.reject("原始测试日志")

    def test_example_is_not_a_release_plan(self):
        example = policy.read_json(Path(__file__).parents[1] / "control2/release-plan.example.json")
        with self.assertRaisesRegex(policy.DeliveryError, "尚未审核批准"):
            policy.validate_plan(example)
        example["approved"] = True
        with self.assertRaisesRegex(policy.DeliveryError, "审核仓库/SHA"):
            policy.validate_plan(example)

    def test_schema_matches_fixed_policy(self):
        schema = policy.read_json(Path(__file__).parents[1] / "control2/release-plan.schema.json")
        repos = schema["properties"]["repositories"]
        components = schema["properties"]["components"]
        self.assertEqual(set(repos["required"]), set(policy.REPOSITORIES))
        self.assertEqual(set(components["required"]), set(policy.ROLES))
        for key, paths in policy.WORKFLOWS.items():
            self.assertEqual(set(repos["properties"][key]["properties"]["workflows"]["required"]), set(paths))
        for component, roles in policy.ROLES.items():
            assets = components["properties"][component]["properties"]["assets"]
            self.assertEqual(set(assets["required"]), set(roles))
            for label, spec in roles.items():
                fixed = assets["properties"][label]["allOf"][1]["properties"]
                for field in ("workflow", "target", "adapter"):
                    self.assertEqual(fixed[field]["const"], spec[field])

    def test_extra_local_asset(self):
        self.ready()
        (self.folder() / "unexpected.zip").write_bytes(b"extra")
        self.assertEqual(self.verify(), 1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scratch", type=Path, required=True)
    args, remaining = parser.parse_known_args()
    args.scratch.mkdir(parents=True, exist_ok=True)
    SCRATCH = args.scratch
    unittest.main(argv=[sys.argv[0], *remaining], verbosity=2)
