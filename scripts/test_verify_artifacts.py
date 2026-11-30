#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""用标准库临时目录独立验证发布产物结构和 SHA256 清单。"""

import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import verify_artifacts as verifier


PAYLOAD = b"release asset fixture\x00\x01"


def write_bytes(path: Path, content: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content)


def make_build_record(version_dir: Path, component: str, asset_name: str, asset_sha: str) -> None:
    repo_key = verifier.COMPONENT_REPOSITORIES[component]
    evidence_repos = verifier.EVIDENCE_REPOSITORIES[component]
    source_shas = {key: chr(ord("a") + index) * 40 for index, key in enumerate(evidence_repos)}
    runs = {}
    for repo_index, key in enumerate(evidence_repos, 1):
        workflow = f".github/workflows/{key}-control2.yml"
        run_id = 1000 + repo_index
        runs[key] = {workflow: {"run_id": run_id, "run_attempt": 1}}

    record = version_dir / "杂项/构建记录" / version_dir.name
    provenance = {
        "schema_version": 1,
        "plan_sha256": "e" * 64,
        "version": version_dir.name,
        "component": component,
        "repository": {"reviewed_sha": source_shas[repo_key]},
        "source_shas": source_shas,
        "runs": runs,
        "release": {"repository": repo_key, "checksum_asset": "release-SHA256SUMS"},
        "assets": {"fixture": {"name": asset_name, "sha256": asset_sha}},
    }
    write_bytes(record / "provenance.json", (json.dumps(provenance, indent=2) + "\n").encode())
    for key, workflows in runs.items():
        for workflow, identity in workflows.items():
            workflow_name = Path(workflow).stem
            run_folder = record / "runs" / key / workflow_name / str(identity["run_id"])
            run_data = {
                "id": identity["run_id"],
                "run_attempt": identity["run_attempt"],
                "path": workflow,
            }
            write_bytes(run_folder / "run.json", (json.dumps(run_data) + "\n").encode())
            write_bytes(run_folder / "build.log", b"fixture workflow log\n")
    release_folder = record / "releases" / repo_key
    write_bytes(release_folder / "release.json", b'{"assets": []}\n')
    write_bytes(release_folder / "tag.json", b'{"sha": "fixture"}\n')
    write_bytes(
        release_folder / "checksums/release-SHA256SUMS",
        ("1" * 64 + "  cloud-asset.zip\n").encode(),
    )


def make_valid_artifacts(
    root: Path,
    missing_repositories: set[str] | None = None,
    repositories_without_versions: set[str] | None = None,
) -> None:
    missing_repositories = missing_repositories or set()
    repositories_without_versions = repositories_without_versions or set()
    root.mkdir(parents=True, exist_ok=True)
    for repository in verifier.EXPECTED_REPOSITORIES:
        if repository in missing_repositories:
            continue
        repo_dir = root / repository
        repo_dir.mkdir()
        if repository in repositories_without_versions:
            continue
        version_dir = repo_dir / "v0.1.0-control2.1"
        version_dir.mkdir()
        asset_name = repository + ".zip"
        write_bytes(version_dir / asset_name, PAYLOAD + repository.encode("utf-8"))
        digest = hashlib.sha256((PAYLOAD + repository.encode("utf-8"))).hexdigest()
        write_bytes(version_dir / "SHA256SUMS", f"{digest}  {asset_name}\n".encode("utf-8"))
        make_build_record(version_dir, repository, asset_name, digest)
        write_bytes(version_dir / "杂项/交付报告.md", "构建与交付记录\n".encode("utf-8"))


def snapshot(root: Path) -> dict[str, bytes | None]:
    state: dict[str, bytes | None] = {}
    for path in sorted(root.rglob("*")):
        relative = path.relative_to(root).as_posix()
        state[relative] = path.read_bytes() if path.is_file() else None
    return state


class ArtifactVerifierTests(unittest.TestCase):
    def test_default_root_is_absolute_repository_artifacts_with_fixed_repositories(self) -> None:
        expected_root = Path(verifier.__file__).resolve().parents[1] / "artifacts"
        self.assertTrue(verifier.DEFAULT_ARTIFACTS_ROOT.is_absolute())
        self.assertEqual(verifier.DEFAULT_ARTIFACTS_ROOT, expected_root)
        self.assertEqual(
            verifier.EXPECTED_REPOSITORIES,
            (
                "Chenova-Oreach-app",
                "Chenova-Oreach-exe",
                "Chenova-Onexus",
                "Chenova-Ornova",
            ),
        )

    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory(prefix="verify-artifacts-")
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name) / "artifacts"
        make_valid_artifacts(self.root)

    def verify_read_only(self) -> tuple[list[tuple[str, str]], list[str]]:
        before = snapshot(self.root)
        result = verifier.verify_artifacts(self.root)
        self.assertEqual(snapshot(self.root), before, "校验器不得改写或删除输入产物")
        return result

    def assert_rejected(self, expected_text: str) -> None:
        checked, problems = self.verify_read_only()
        self.assertTrue(problems, "预期校验失败")
        self.assertTrue(any(expected_text in problem for problem in problems), problems)

    def test_complete_fixed_repository_set_passes_without_misc_in_sums(self) -> None:
        checked, problems = self.verify_read_only()
        self.assertEqual(problems, [])
        self.assertEqual(len(checked), len(verifier.EXPECTED_REPOSITORIES))
        self.assertEqual({repository for repository, _ in checked}, set(verifier.EXPECTED_REPOSITORIES))

    def test_cli_without_path_uses_default_from_another_working_directory(self) -> None:
        script = Path(verifier.__file__).resolve()
        _, expected_problems = verifier.verify_artifacts(
            verifier.DEFAULT_ARTIFACTS_ROOT
        )
        expected_code = 1 if expected_problems else 0
        result = subprocess.run(
            [sys.executable, "-B", str(script)],
            cwd=self.temp.name,
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=False,
        )
        self.assertEqual(result.returncode, expected_code, result.stdout + result.stderr)
        self.assertIn(f"校验目录: {verifier.DEFAULT_ARTIFACTS_ROOT}", result.stdout)

    def test_cli_accepts_valid_tree(self) -> None:
        result = subprocess.run(
            [sys.executable, "-B", str(Path(verifier.__file__)), str(self.root)],
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("4 个版本全部通过", result.stdout)

    def test_empty_root_is_rejected(self) -> None:
        empty_root = Path(self.temp.name) / "empty"
        empty_root.mkdir()
        checked, problems = verifier.verify_artifacts(empty_root)
        self.assertEqual(checked, [])
        self.assertTrue(any("产物目录为空" in problem for problem in problems), problems)
        self.assertTrue(any("没有任何版本通过" in problem for problem in problems), problems)

    def test_missing_fixed_repository_is_rejected(self) -> None:
        root = Path(self.temp.name) / "missing-repository"
        make_valid_artifacts(root, missing_repositories={"Chenova-Ornova"})
        _, problems = verifier.verify_artifacts(root)
        self.assertTrue(any("缺少固定仓库目录: Chenova-Ornova" in problem for problem in problems), problems)

    def test_repository_without_version_is_rejected(self) -> None:
        root = Path(self.temp.name) / "missing-version"
        make_valid_artifacts(root, repositories_without_versions={"Chenova-Onexus"})
        _, problems = verifier.verify_artifacts(root)
        self.assertTrue(any("Chenova-Onexus: 没有任何版本目录" in problem for problem in problems), problems)

    def test_unknown_repository_is_rejected(self) -> None:
        (self.root / "Unexpected-Repo").mkdir()
        self.assert_rejected("未知仓库")

    def test_empty_checksum_is_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        (version / "SHA256SUMS").write_bytes(b"")
        self.assert_rejected("SHA256SUMS 为空")

    def test_missing_checksum_is_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        (version / "SHA256SUMS").unlink()
        self.assert_rejected("缺少 SHA256SUMS 文件")

    def test_checksum_without_release_assets_is_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        sums = version / "SHA256SUMS"
        evidence = version / "杂项/构建记录" / version.name / "provenance.json"
        digest = hashlib.sha256(evidence.read_bytes()).hexdigest()
        sums.write_text(f"{digest}  杂项/构建记录/run.json\n", encoding="utf-8")
        self.assert_rejected("没有发布资产")

    def test_missing_listed_asset_is_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        (version / (verifier.EXPECTED_REPOSITORIES[0] + ".zip")).unlink()
        self.assert_rejected("清单中的")

    def test_bad_hash_length_and_characters_are_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        sums = version / "SHA256SUMS"
        for bad_hash in ("a" * 63, "g" * 64):
            with self.subTest(bad_hash=bad_hash):
                sums.write_text(f"{bad_hash}  asset.zip\n", encoding="utf-8")
                self.assert_rejected("哈希必须为 64 位十六进制")

    def test_duplicate_checksum_path_is_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        sums = version / "SHA256SUMS"
        original = sums.read_text(encoding="utf-8")
        sums.write_text(original + original, encoding="utf-8")
        self.assert_rejected("路径重复")

    def test_traversal_and_windows_paths_are_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        sums = version / "SHA256SUMS"
        for unsafe_name in ("../outside.zip", "C:/outside.zip", r"..\\outside.zip"):
            with self.subTest(unsafe_name=unsafe_name):
                sums.write_text(f"{'a' * 64}  {unsafe_name}\n", encoding="utf-8")
                self.assert_rejected("不安全的清单路径")

    def test_unlisted_top_level_asset_is_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        write_bytes(version / "unexpected.bin", b"unlisted")
        self.assert_rejected("不在 SHA256SUMS 清单中")

    def test_listed_nested_release_asset_is_hashed_recursively(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        nested = version / "nested/release-asset.bin"
        write_bytes(nested, b"nested release asset")
        sums = version / "SHA256SUMS"
        original = sums.read_text(encoding="utf-8")
        nested_hash = hashlib.sha256(nested.read_bytes()).hexdigest()
        sums.write_text(original + f"{nested_hash}  nested/release-asset.bin\n", encoding="utf-8")
        checked, problems = self.verify_read_only()
        self.assertEqual(problems, [])
        self.assertEqual(len(checked), len(verifier.EXPECTED_REPOSITORIES))

    def test_unlisted_nested_file_and_empty_directory_are_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        nested = version / "nested/deeper/extra.bin"
        write_bytes(nested, b"unlisted nested asset")
        self.assert_rejected("不在 SHA256SUMS 清单中")
        nested.unlink()
        nested.parent.rmdir()
        nested.parent.parent.rmdir()
        (version / "empty-unlisted-directory/deeper").mkdir(parents=True)
        self.assert_rejected("递归目录集合不符")

    def test_unlisted_nested_build_record_is_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        record = version / "杂项/构建记录" / version.name
        write_bytes(record / "runs/root/control2/1001/extra.json", b"unlisted")
        self.assert_rejected("递归文件集合不符")

    def test_symlink_or_junction_escape_is_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        target = Path(self.temp.name) / "outside"
        target.mkdir()
        write_bytes(target / "external.bin", b"outside")
        link = version / "escaped-directory"
        try:
            link.symlink_to(target, target_is_directory=True)
        except OSError:
            if os.name != "nt":
                self.skipTest("当前系统不允许创建目录符号链接")
            result = subprocess.run(
                ["cmd.exe", "/d", "/c", "mklink", "/J", str(link), str(target)],
                capture_output=True, text=True, encoding="utf-8", check=False,
            )
            if result.returncode:
                self.skipTest("当前 Windows 账户不允许创建目录 junction")
        self.assert_rejected("符号链接/junction/reparse point")
        try:
            link.unlink()
        except (OSError, IsADirectoryError):
            link.rmdir()

    def test_tampered_asset_hash_is_rejected_without_resealing(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        asset = version / (verifier.EXPECTED_REPOSITORIES[0] + ".zip")
        asset.write_bytes(asset.read_bytes() + b"tampered")
        self.assert_rejected("哈希不符")

    def test_build_records_and_delivery_report_must_be_present_and_nonempty(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        cases = (
            (version / "杂项/构建记录" / version.name / "provenance.json", "provenance.json 无法解析"),
            (version / "杂项/交付报告.md", "交付报告为空"),
        )
        for path, expected in cases:
            with self.subTest(path=path):
                original = path.read_bytes()
                path.write_bytes(b"")
                self.assert_rejected(expected)
                path.write_bytes(original)

    def test_missing_miscellaneous_structure_is_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        shutil.rmtree(version / "杂项/构建记录")
        self.assert_rejected("缺少杂项/构建记录目录")

    def test_missing_delivery_report_is_rejected(self) -> None:
        version = self.root / verifier.EXPECTED_REPOSITORIES[0] / "v0.1.0-control2.1"
        (version / "杂项/交付报告.md").unlink()
        self.assert_rejected("缺少杂项/交付报告.md")

    def test_cli_rejects_empty_root(self) -> None:
        empty_root = Path(self.temp.name) / "cli-empty"
        empty_root.mkdir()
        result = subprocess.run(
            [sys.executable, "-B", str(Path(verifier.__file__)), str(empty_root)],
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=False,
        )
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertNotIn("全部通过", result.stdout)


if __name__ == "__main__":
    unittest.main(verbosity=2)
