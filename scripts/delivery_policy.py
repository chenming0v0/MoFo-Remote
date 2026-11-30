#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""固定本次交付策略、计划约束及各平台原始构建信息适配器。"""
import hashlib
import io
import json
import re
import stat
import struct
import tarfile
import tomllib
import zipfile
from pathlib import Path, PurePosixPath

REPOSITORIES = {key: f"chenming0v0/{name}" for key, name in (
    ("root", "MoFo-Remote"), ("oreach", "Chenova-Oreach"),
    ("onexus", "Chenova-Onexus"), ("ornova", "Chenova-Ornova"))}
WORKFLOWS = {key: tuple(f".github/workflows/{name}-control2.yml" for name in names)
             for key, names in {"oreach": ("engine", "android", "windows", "shared-ui", "tunnel", "media-source", "media", "media-transport"),
                                "onexus": ("cf", "rust"), "ornova": ("protocol",)}.items()}
WORKFLOWS["root"] = (".github/workflows/control2.yml", ".github/workflows/prototype-control2.yml")
LINUX = "x86_64-unknown-linux-gnu"
WINDOWS = "x86_64-pc-windows-msvc"
ANDROID = "aarch64-linux-android"
# 每个角色固定仓库、工作流、检查类型、目标和元信息适配器。
def role(repo, workflow, kind, target="source", adapter="none"):
    return dict(repo=repo, workflow=f".github/workflows/{workflow}-control2.yml",
                kind=kind, target=target, adapter=adapter)

ROLES = {
    "Chenova-Oreach-app": {
        "apk": role("oreach", "android", "apk", "arm64-v8a"),
        "build-record": role("oreach", "android", "android-record", "arm64-v8a", "oreach-android-v1"),
    },
    "Chenova-Oreach-exe": {
        "setup": role("oreach", "windows", "setup", "windows-x64"),
        "portable": role("oreach", "windows", "portable", "windows-x64"),
        "source": role("oreach", "windows", "oreach-source"),
        "native-source": role("oreach", "windows", "native-source"),
        "build-record": role("oreach", "windows", "windows-record", "windows-x64", "oreach-windows-v1"),
        "transport-quic": role("oreach", "media-transport", "transport-record", "quic", "oreach-transport-v1"),
        "transport-tailnet": role("oreach", "media-transport", "transport-record", "tailnet", "oreach-transport-v1"),
    },
    "Chenova-Onexus": {
        "linux": role("onexus", "rust", "server", LINUX, "onexus-rust-v1"),
        "windows": role("onexus", "rust", "server", WINDOWS, "onexus-rust-v1"),
        "cf": role("onexus", "cf", "cf", "cloudflare-workers", "onexus-cf-v1"),
        "openapi": role("onexus", "cf", "openapi", "cloudflare-workers"),
        "linux-source": role("onexus", "rust", "onexus-source"),
        "windows-source": role("onexus", "rust", "onexus-source"),
        "cf-source": role("onexus", "cf", "cf-source"),
    },
    "Chenova-Ornova": {
        "linux": role("ornova", "protocol", "protocol", LINUX, "ornova-v1"),
        "windows": role("ornova", "protocol", "protocol", WINDOWS, "ornova-v1"),
        "android": role("ornova", "protocol", "protocol", ANDROID, "ornova-v1"),
        "source": role("ornova", "protocol", "ornova-source"),
    },
}

# Release 只能包含计划中的二十个角色、对应的校验清单，以及显式列出的例外。
# 当前没有任何额外资产获批；新增例外必须在这里逐仓审核登记。
RELEASE_ASSET_ALLOWLIST = {key: frozenset() for key in REPOSITORIES}

class DeliveryError(ValueError):
    pass


def require(condition, message):
    if not condition:
        raise DeliveryError(message)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def digest(path):
    with Path(path).open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, f"JSON 重复字段: {key}")
        result[key] = value
    return result


def parse_json(data):
    if isinstance(data, bytes):
        data = data.decode("utf-8-sig")
    return json.loads(data, object_pairs_hook=unique_object)


def read_json(path):
    return parse_json(Path(path).read_bytes())


def keys(value, expected, label):
    require(isinstance(value, dict) and set(value) == set(expected), f"{label}: 字段/集合必须完整且精确: {sorted(expected)}")


def hex_value(value, length):
    return isinstance(value, str) and re.fullmatch(rf"[0-9a-f]{{{length}}}", value) and value != "0" * length


def safe_path(name, flat=False):
    require(isinstance(name, str) and bool(name) and "\\" not in name and ":" not in name,
            f"不安全路径: {name}")
    require(not name.startswith("/") and all(p not in ("", ".", "..") for p in name.split("/")),
            f"不安全路径: {name}")
    require(not flat or "/" not in name, f"必须为平铺文件名: {name}")
    require(not any(c in name for c in "*?[]\r\n"), f"路径不能包含通配符: {name}")
    return name


def validate_plan(plan):
    keys(plan, ("schema_version", "approved", "version", "repositories", "components"), "计划")
    require(plan["schema_version"] == 1 and plan["approved"] is True, "发布计划尚未审核批准")
    require(isinstance(plan["version"], str) and re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+(?:-[A-Za-z0-9.-]+)?", plan["version"]), "无效发布版本")
    keys(plan["repositories"], REPOSITORIES, "仓库")
    for key, expected_repo in REPOSITORIES.items():
        repo = plan["repositories"][key]
        fields = {"repository", "reviewed_sha", "workflows"} | ({"checksum_asset"} if key != "root" else set())
        keys(repo, fields, key)
        require(repo["repository"] == expected_repo and hex_value(repo["reviewed_sha"], 40), f"{key}: 无效审核仓库/SHA")
        keys(repo["workflows"], WORKFLOWS[key], f"{key} 必需 workflow")
        ids = []
        for workflow in repo["workflows"].values():
            keys(workflow, ("run_id", "run_attempt"), "workflow")
            require(all(type(workflow[k]) is int and workflow[k] > 0 for k in workflow), "run ID/attempt 必须为正整数")
            ids.append(workflow["run_id"])
        require(len(set(ids)) == len(ids), f"{key}: 重复 run 身份")
        if key != "root":
            checksum = repo["checksum_asset"]
            keys(checksum, ("name", "sha256"), "云端校验清单")
            safe_path(checksum["name"], flat=True)
            require(hex_value(checksum["sha256"], 64), "必须冻结云端原始校验清单哈希")
    keys(plan["components"], ROLES, "组件")
    names = {key: set() for key in REPOSITORIES}
    artifacts = {}
    for component, specs in ROLES.items():
        item = plan["components"][component]
        keys(item, ("assets", "report"), component)
        require(isinstance(item["report"], str) and len(item["report"].strip()) > 20, "必须填写实际交付说明")
        keys(item["assets"], specs, f"{component} 必需资产角色")
        for label, spec in specs.items():
            asset = item["assets"][label]
            keys(asset, ("name", "sha256", "workflow", "target", "adapter", "content_root", "artifact"), label)
            safe_path(asset["name"], flat=True)
            require(asset["name"].casefold() not in {"sha256sums", "杂项".casefold()}, "资产名占用本地记录路径")
            checksum_name = plan["repositories"][spec["repo"]]["checksum_asset"]["name"]
            require(asset["name"].casefold() != checksum_name.casefold(), "资产与校验清单重名")
            folded_name = asset["name"].casefold()
            require(folded_name not in names[spec["repo"]], "同仓资产文件名重复或大小写冲突")
            names[spec["repo"]].add(folded_name)
            require(hex_value(asset["sha256"], 64), f"{label}: 必须冻结资产 SHA256")
            for field in ("workflow", "target", "adapter"):
                require(asset[field] == spec[field], f"{label}: {field} 不符合固定角色策略")
            prefix = asset["content_root"]
            require(isinstance(prefix, str), "content_root 必须为字符串")
            if prefix:
                safe_path(prefix)
            if spec["kind"] in ("apk", "setup", "openapi"):
                require(not prefix, "单文件角色不能设置 content_root")
            artifact = asset["artifact"]
            keys(artifact, ("id", "name", "archive_sha256", "member"), "Actions artifact")
            require(type(artifact["id"]) is int and artifact["id"] > 0, "必须指定审核 artifact ID")
            require(isinstance(artifact["name"], str) and artifact["name"].strip(), "artifact 名为空")
            require(hex_value(artifact["archive_sha256"], 64), "必须冻结原始 Actions ZIP 哈希")
            safe_path(artifact["member"])
            identity = (spec["repo"], artifact["id"])
            binding = (artifact["name"], artifact["archive_sha256"], spec["workflow"])
            require(identity not in artifacts or artifacts[identity] == binding, "同 artifact ID 的来源声明冲突")
            artifacts[identity] = binding
    return plan


def load_plan(path, expected_hash):
    require(hex_value(expected_hash, 64), "需传入独立审核的计划 SHA256")
    data = Path(path).read_bytes()
    require(sha256(data) == expected_hash, "审核计划 SHA256 不匹配")
    return validate_plan(parse_json(data))


def parse_sums(data):
    if isinstance(data, bytes):
        data = data.decode("utf-8-sig")
    entries = {}
    for line in data.splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        match = re.fullmatch(r"([a-fA-F0-9]{64})\s+\*?(.+)", line)
        require(match is not None, "无效 SHA256 行")
        value, name = match.groups()
        safe_path(name)
        require(name not in entries, f"重复 SHA256 条目: {name}")
        entries[name] = value.lower()
    require(entries, "原始校验清单为空")
    return entries


class Archive:
    """只读归档，不解压；流式校验每个成员并保留成员哈希。"""
    def __init__(self, source, name=None, prefix=""):
        self.name = name or str(source)
        self.handle = None
        try:
            stream = io.BytesIO(source) if isinstance(source, bytes) else source
            if self.name.endswith((".zip", ".apk")):
                self.handle = zipfile.ZipFile(stream)
                items = [(i.filename.rstrip("/"), i) for i in self.handle.infolist() if not i.is_dir()]
                self.opener = self.handle.open
            else:
                require(self.name.endswith(".tar.gz"), f"不支持的归档类型: {self.name}")
                self.handle = tarfile.open(fileobj=stream, mode="r:gz") if isinstance(source, bytes) else tarfile.open(source, "r:gz")
                require(all(i.isfile() or i.isdir() for i in self.handle.getmembers()), "归档含非普通成员")
                items = [(i.name, i) for i in self.handle.getmembers() if i.isfile()]
                self.opener = self.handle.extractfile
            self.members, self.hashes, self.sizes = {}, {}, {}
            for full, item in items:
                safe_path(full)
                require(not prefix or full.startswith(prefix + "/"), f"归档成员不在 content_root: {full}")
                relative = full[len(prefix) + 1:] if prefix else full
                require(relative not in self.members, f"重复归档成员: {relative}")
                self.members[relative] = item
                with self.opener(item) as stream:
                    self.hashes[relative] = hashlib.file_digest(stream, "sha256").hexdigest()
                self.sizes[relative] = item.file_size if isinstance(item, zipfile.ZipInfo) else item.size
            require(self.members, f"空归档: {self.name}")
        except Exception:
            if self.handle is not None:
                self.handle.close()
            raise

    def __enter__(self):
        return self

    def __exit__(self, *args):
        self.handle.close()

    def need(self, *names):
        for name in names:
            require(name in self.members and self.sizes[name] > 0, f"{self.name}: 缺少非空成员 {name}")

    def read(self, name):
        self.need(name)
        with self.opener(self.members[name]) as stream:
            return stream.read()

    def original_sums(self):
        entries = parse_sums(self.read("SHA256SUMS"))
        actual = {n: h for n, h in self.hashes.items() if n != "SHA256SUMS"}
        require(entries == actual, f"{self.name}: 原始内部 SHA256SUMS 与完整目录不符")


def pe(data, machines=(0x8664,)):
    require(len(data) >= 64 and data[:2] == b"MZ", "非 PE 文件")
    offset = struct.unpack_from("<I", data, 0x3C)[0]
    require(offset + 6 <= len(data) and data[offset:offset + 4] == b"PE\0\0", "PE 签名缺失")
    require(struct.unpack_from("<H", data, offset + 4)[0] in machines, "PE 架构不符")


def elf(data, machine):
    require(len(data) >= 20 and data[:4] == b"\x7fELF" and data[4:6] == b"\x02\x01", "非 64 位小端 ELF")
    require(struct.unpack_from("<H", data, 18)[0] == machine, "ELF 平台不符")


def dependency_source(value, revision):
    expected = f"git+https://github.com/{REPOSITORIES['ornova']}?rev={revision}#{revision}"
    require(value == expected, "Ornova 依赖必须锁定审核仓库及精确 rev")


def check_lock(data, revision):
    entries = tomllib.loads(data.decode("utf-8-sig")).get("package", [])
    found = [p for p in entries if p.get("name") == "ornova"]
    require(len(found) == 1, "Cargo.lock 缺少唯一 Ornova 依赖")
    dependency_source(found[0].get("source"), revision)


def check_manifest(data, revision):
    parsed = tomllib.loads(data.decode("utf-8-sig"))
    deps = parsed.get("workspace", {}).get("dependencies", {}) | parsed.get("dependencies", {})
    dep = deps.get("ornova", {})
    require(isinstance(dep, dict) and dep.get("git") == f"https://github.com/{REPOSITORIES['ornova']}"
            and dep.get("rev") == revision and "branch" not in dep and "tag" not in dep,
            "Cargo.toml 的 Ornova 依赖未冻结审核 rev")


def build_info(archive, spec, plan):
    repo = plan["repositories"][spec["repo"]]
    run = repo["workflows"][spec["workflow"]]
    name = "BUILD-INFO.json" if spec["adapter"] == "onexus-cf-v1" else "build-info.json"
    info = parse_json(archive.read(name))
    require(info.get("version") == plan["version"][1:], "build-info 版本不符")
    expected_url = f"https://github.com/{repo['repository']}/actions/runs/{run['run_id']}"
    adapter = spec["adapter"]
    if adapter == "oreach-android-v1":
        commit, url, target = info.get("source_sha"), info.get("run_url"), info.get("abi")
        require(info.get("event_sha") == repo["reviewed_sha"] and info.get("variant") == "release", "Android 事件提交/variant 不符")
        dep = info.get("ornova_source")
    elif adapter == "oreach-windows-v1":
        commit, url, target = info.get("commit"), info.get("runUrl"), info.get("platform")
        dep = info.get("ornovaSource")
    elif adapter == "ornova-v1":
        commit, target = info.get("commit"), info.get("target")
        require(str(info.get("run_id")) == str(run["run_id"]), "Ornova build-info run 不符")
        url, dep = expected_url, None
    elif adapter in ("onexus-rust-v1", "onexus-cf-v1"):
        commit, url, target = info.get("commit"), info.get("run_url"), info.get("target")
        dep = None
        if adapter == "onexus-rust-v1":
            dependencies = info.get("protocol_dependency", [])
            require(len(dependencies) == 1 and dependencies[0].get("name") == "ornova", "Rust build-info 缺少协议依赖")
            dep = dependencies[0].get("source")
    else:
        raise DeliveryError(f"未知 build-info adapter: {adapter}")
    require(commit == repo["reviewed_sha"] and url == expected_url, "build-info commit/run 与审核计划不符")
    require(target == spec["target"] and str(info.get("run_attempt")) == str(run["run_attempt"]), "build-info target/run_attempt 不符")
    if adapter in ("oreach-android-v1", "oreach-windows-v1", "onexus-rust-v1"):
        revision = plan["repositories"]["ornova"]["reviewed_sha"]
        dependency_source(dep, revision)
        check_lock(archive.read("Cargo.lock"), revision)
    if adapter in ("ornova-v1", "onexus-rust-v1"):
        require(info.get("cargo_lock_sha256") == sha256(archive.read("Cargo.lock")), "build-info Cargo.lock 哈希不符")
    return info


def inspect_asset(path, asset, spec, plan, siblings):
    kind = spec["kind"]
    if kind == "setup":
        require(path.name.endswith("-setup.exe"), "setup 角色文件名必须以 -setup.exe 结尾")
        pe(path.read_bytes(), (0x14C, 0x8664))
        return
    if kind == "openapi":
        require(re.search(rb"(?m)^openapi:\s*['\"]?3\.", path.read_bytes()), "OpenAPI 文档缺少版本")
        return
    with Archive(path, prefix=asset["content_root"]) as archive:
        if kind == "apk":
            require(path.suffix == ".apk", "APK 角色后缀不符")
            archive.need("AndroidManifest.xml", "classes.dex", "lib/arm64-v8a/liboreach_engine.so")
            elf(archive.read("lib/arm64-v8a/liboreach_engine.so"), 183)
        elif kind == "portable":
            require(path.name.endswith("-portable.zip"), "portable 角色后缀不符")
            archive.need("ChenovaOreachControl2.exe", "runtime/bin/server/jvm.dll", "app/ChenovaOreachControl2.cfg")
            engines = [n for n in archive.members if PurePosixPath(n).name == "oreach_engine.dll"]
            require(len(engines) == 1, "portable 缺少唯一引擎 DLL")
            for name in ("ChenovaOreachControl2.exe", "runtime/bin/server/jvm.dll", engines[0]):
                pe(archive.read(name))
            require(any(n.startswith("app/") and n.endswith(".jar") for n in archive.members), "portable 缺少应用 JAR")
        elif kind == "transport-record":
            from transport_delivery import verify_transport
            verify_transport(archive, spec, plan)
        elif spec["adapter"] != "none":
            archive.original_sums()
            info = build_info(archive, spec, plan)
            links = []
            if kind == "android-record":
                links = ["apk"]
            elif kind == "windows-record":
                links = ["setup", "portable", "source", "native-source"]
            elif kind == "server":
                suffix = ".exe" if spec["target"] == WINDOWS else ""
                for name in ("onexus-server" + suffix, "onexus-setup" + suffix):
                    data = archive.read(name)
                    if suffix:
                        pe(data)
                    else:
                        elf(data, 62)
                        member = archive.members[name]
                        mode = member.external_attr >> 16 if isinstance(member, zipfile.ZipInfo) else member.mode
                        require(mode & 0o111, f"{name}: 丢失 Linux 执行权限")
                archive.need("openapi.yaml", "webui/index.html")
                source = siblings["windows-source" if suffix else "linux-source"]
                require(info.get("source_archive") == source["name"] and info.get("source_archive_sha256") == source["sha256"], "服务包关联源码不符")
            elif kind == "cf":
                archive.need("worker/index.js", "webui/index.html", "wrangler.jsonc", "package-lock.json")
                require(any(n.startswith("migrations/") and n.endswith(".sql") for n in archive.members), "CF 缺少迁移文件")
                links = ["openapi", "cf-source"]
            elif kind == "protocol":
                windows = spec["target"] == WINDOWS
                for name in ("libornova.rlib", "ornova.lib" if windows else "libornova.a"):
                    require(archive.read(name).startswith(b"!<arch>\n"), "协议平台库不是 ar 归档")
                binary = archive.read("ornova.exe" if windows else "ornova")
                pe(binary) if windows else elf(binary, 183 if spec["target"] == ANDROID else 62)
                links = ["source"]
            for label in links:
                other = siblings[label]
                require(archive.hashes.get(other["name"]) == other["sha256"], f"构建目录与交付资产不一致: {label}")
        else:
            revision = plan["repositories"]["ornova"]["reviewed_sha"]
            if kind == "oreach-source":
                archive.need("build.gradle.kts", "engine/Cargo.toml", "engine/Cargo.lock")
                check_lock(archive.read("engine/Cargo.lock"), revision)
                check_manifest(archive.read("engine/Cargo.toml"), revision)
            elif kind == "native-source":
                check_lock(archive.read("Cargo.lock"), revision)
                require(any(n.startswith("ornova-") and n.endswith("/src/lib.rs") for n in archive.members), "原生源码包缺少 Ornova 源码")
            elif kind == "onexus-source":
                archive.need("server/src/main.rs", "tui/src/main.rs", "Cargo.toml", "Cargo.lock")
                check_lock(archive.read("Cargo.lock"), revision)
                check_manifest(archive.read("Cargo.toml"), revision)
            elif kind == "cf-source":
                archive.need("cf-edge/src/index.ts", "cf-edge/package-lock.json", "openapi.yaml")
            elif kind == "ornova-source":
                archive.need("impl/src/lib.rs", "spec/v0.md", "Cargo.toml", "Cargo.lock", ".cargo/config.toml")
                require(any(n.startswith("vendor/") for n in archive.members), "协议源码缺少 vendor")
            else:
                raise DeliveryError(f"未知资产类型: {kind}")


def evidence_root(root, version):
    """把原始 API/日志/Actions ZIP 保存在发布归档根之外的私人目录。"""
    output_root = Path(root).resolve()
    return output_root.parent / ".local" / "control2-delivery" / version


def component_evidence_repositories(component):
    component_repo = next(iter(ROLES[component].values()))["repo"]
    required = {"root", component_repo}
    if component_repo in ("oreach", "onexus"):
        required.add("ornova")
    return tuple(key for key in REPOSITORIES if key in required)


def record_evidence_sources(root, plan, component):
    """返回组件构建记录中应逐字节保存的原始证据文件。"""
    evidence = evidence_root(root, plan["version"])
    sources = {}
    for repo_key in component_evidence_repositories(component):
        repo = plan["repositories"][repo_key]
        for workflow, run in repo["workflows"].items():
            workflow_file = PurePosixPath(workflow).name
            require(workflow_file.endswith(".yml"), f"无效 workflow 路径: {workflow}")
            workflow_key = workflow_file[:-4]
            run_id = str(run["run_id"])
            raw = evidence / repo_key / "runs" / run_id
            base = PurePosixPath("runs") / repo_key / workflow_key / run_id
            sources[str(base / "run.json")] = raw / "run.json"
            sources[str(base / "build.log")] = raw / "build.log"

    component_repo = next(iter(ROLES[component].values()))["repo"]
    repo = plan["repositories"][component_repo]
    release = evidence / component_repo
    checksum = repo["checksum_asset"]["name"]
    sources[f"releases/{component_repo}/release.json"] = release / "release.json"
    sources[f"releases/{component_repo}/tag.json"] = release / "tag.json"
    sources[f"releases/{component_repo}/checksums/{checksum}"] = release / "checksums" / checksum
    return sources


def provenance(plan, plan_hash, component):
    component_repo = next(iter(ROLES[component].values()))["repo"]
    evidence_repos = component_evidence_repositories(component)
    return {
        "schema_version": 1,
        "plan_sha256": plan_hash,
        "version": plan["version"],
        "component": component,
        "repository": plan["repositories"][component_repo],
        "source_shas": {key: plan["repositories"][key]["reviewed_sha"] for key in evidence_repos},
        "runs": {key: plan["repositories"][key]["workflows"] for key in evidence_repos},
        "release": {
            "repository": component_repo,
            "checksum_asset": plan["repositories"][component_repo]["checksum_asset"]["name"],
        },
        "assets": plan["components"][component]["assets"],
    }


def validate_run(run, repo, workflow, expected):
    require(run.get("id") == expected["run_id"] and run.get("run_attempt") == expected["run_attempt"], "run ID/attempt 不符")
    require(run.get("path") == workflow, "run workflow path 不符")
    require(run.get("repository", {}).get("full_name") == repo["repository"], "run 仓库不符")
    require(run.get("head_sha") == repo["reviewed_sha"] and run.get("head_branch") == "main2", "run 非审核 SHA/main2")
    require(run.get("status") == "completed" and run.get("conclusion") == "success", "必需 workflow 未成功完成")
    require(run.get("event") in ("push", "workflow_dispatch"), "必须使用 main2 分支构建")
    require(run.get("html_url") == f"https://github.com/{repo['repository']}/actions/runs/{expected['run_id']}", "run URL 不符")


def validate_artifact(meta, artifact, repo, run):
    require(meta.get("id") == artifact["id"] and meta.get("name") == artifact["name"] and meta.get("expired") is False, "artifact 身份不符或已过期")
    source = meta.get("workflow_run", {})
    require(source.get("id") == run["run_id"] and source.get("head_sha") == repo["reviewed_sha"]
            and source.get("head_branch") == "main2", "artifact 不属于审核 run/SHA/main2")
    if meta.get("digest"):
        require(meta["digest"] == "sha256:" + artifact["archive_sha256"], "Actions artifact API digest 不符")


def release_asset_names(plan, repository_key):
    names = {plan["repositories"][repository_key]["checksum_asset"]["name"]}
    for component, specs in ROLES.items():
        for label, spec in specs.items():
            if spec["repo"] == repository_key:
                names.add(plan["components"][component]["assets"][label]["name"])
    names.update(RELEASE_ASSET_ALLOWLIST[repository_key])
    return names


def release_checksum_hashes(plan, repository_key):
    return {
        plan["components"][component]["assets"][label]["name"]:
        plan["components"][component]["assets"][label]["sha256"]
        for component, specs in ROLES.items()
        for label, spec in specs.items()
        if spec["repo"] == repository_key
    }


def validate_release_checksums(entries, plan, repository_key):
    expected = release_checksum_hashes(plan, repository_key)
    require(set(entries) == set(expected),
            f"原始云端校验清单缺条目或包含未计划成员（缺少 {sorted(set(expected) - set(entries))}；额外 {sorted(set(entries) - set(expected))}）")
    for name, digest_value in expected.items():
        require(entries[name] == digest_value, f"原始 Release SHA256SUMS 与计划哈希不符: {name}")


def validate_release(release, tag, repo, version, allowed_names):
    require(tag.get("sha") == repo["reviewed_sha"], "标签不指向审核 SHA")
    require(release.get("tag_name") == version and release.get("draft") is False and release.get("prerelease") is True, "Release 标签/发布状态不符")
    require(release.get("html_url") == f"https://github.com/{repo['repository']}/releases/tag/{version}", "Release 仓库/URL 不符")
    assets = {}
    folded_names = set()
    for item in release["assets"]:
        name = item.get("name")
        require(isinstance(name, str) and name, "Release API 资产名无效")
        folded = name.casefold()
        require(folded not in folded_names, "Release API 资产名重复或大小写冲突")
        folded_names.add(folded)
        assets[name] = item
    allowed = set(allowed_names)
    require(set(assets) == allowed,
            f"Release API 资产集合与审核计划不符（缺少 {sorted(allowed - set(assets))}；额外 {sorted(set(assets) - allowed)}）")
    return assets


def is_reparse_point(path):
    """识别符号链接、Windows junction 和其他 reparse point，不访问其目标。"""
    path = Path(path)
    try:
        metadata = path.lstat()
    except OSError:
        return False
    if stat.S_ISLNK(metadata.st_mode):
        return True
    attributes = getattr(metadata, "st_file_attributes", 0)
    reparse_flag = getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0x400)
    if attributes & reparse_flag:
        return True
    is_junction = getattr(path, "is_junction", None)
    if is_junction is not None:
        try:
            return bool(is_junction())
        except OSError:
            return True
    return False


def tree_manifest(root):
    """递归列举普通文件和目录；遇到链接、特殊文件或不可读目录即失败。"""
    root = Path(root)
    require(not is_reparse_point(root), f"不允许符号链接/junction/reparse point: {root}")
    require(root.is_dir(), f"目录不存在: {root}")
    entries = {}
    pending = [root]
    while pending:
        parent = pending.pop()
        try:
            children = sorted(parent.iterdir(), key=lambda item: item.name)
        except OSError as error:
            raise DeliveryError(f"无法读取目录 {parent}: {error}") from error
        for child in children:
            relative = child.relative_to(root).as_posix()
            require(not is_reparse_point(child), f"不允许符号链接/junction/reparse point: {relative}")
            try:
                metadata = child.lstat()
            except OSError as error:
                raise DeliveryError(f"无法读取路径 {relative}: {error}") from error
            if stat.S_ISDIR(metadata.st_mode):
                entries[relative] = "dir"
                pending.append(child)
            elif stat.S_ISREG(metadata.st_mode):
                entries[relative] = "file"
            else:
                raise DeliveryError(f"不允许特殊文件: {relative}")
    return entries


def verify_cloud_file(path, expected, assets):
    require(path.is_file() and path.stat().st_size > 0, f"缺少非空文件: {path}")
    require(digest(path) == expected["sha256"], f"{path.name}: SHA256 与审核计划不同")
    asset = assets.get(expected["name"], {})
    require(asset.get("size") == path.stat().st_size and type(asset.get("id")) is int and asset["id"] > 0, f"{path.name}: Release API 资产记录不符")
    if asset.get("digest"):
        require(asset["digest"] == "sha256:" + expected["sha256"], f"{path.name}: GitHub digest 不符")
