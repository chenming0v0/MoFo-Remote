# SPDX-License-Identifier: AGPL-3.0-only
"""静态验证所属文件、共源路径和子模块提交，不执行 Gradle。"""
import argparse
import ast
import hashlib
import json
import subprocess
import tomllib
from pathlib import Path
from prepare import verify_wrapper
from verify_contract import verify_contract, verify_clean_tree

ROOT = Path(__file__).resolve().parents[1]
WORKSPACE = ROOT.parent


def git(*args, cwd=WORKSPACE):
    return subprocess.check_output(['git', *args], cwd=cwd, text=True).strip()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--require-clean-source', action='store_true')
    parser.add_argument('--source-root', type=Path, default=WORKSPACE / 'Chenova-Oreach')
    args = parser.parse_args()
    repo = args.source_root.resolve()
    verify_wrapper()
    snapshot = verify_contract(repo)
    shared = repo / 'app/src/commonMain/kotlin'
    assert shared.is_dir() and list(shared.rglob('App.kt')), '缺少真实共享源码'
    build = (ROOT / 'build.gradle.kts').read_text()
    assert 'kotlin.srcDir("../Chenova-Oreach/app/src/commonMain/kotlin")' in build
    assert 'exclude(' not in build and 'androidTarget' not in build and 'jvm(' not in build
    assert 'plugins.withType<WasmNodeJsPlugin>' in build and 'extensions.configure<WasmNodeJsEnvSpec>' in build
    assert 'download.set(false)' in build and 'version.set("22.14.0")' in build
    settings = (ROOT / 'settings.gradle.kts').read_text()
    assert 'FAIL_ON_PROJECT_REPOS' in settings and 'mavenCentral()' in settings and 'google()' in settings
    assert 'downloadBaseUrl.unset()' in build and 'extensions.configure<BinaryenEnvSpec>' in build
    assert 'includeModule("com.github.webassembly", "binaryen")' in settings
    assert 'kotlin.js.yarn=false' in (ROOT / 'gradle.properties').read_text()
    versions = tomllib.loads((repo / 'gradle/libs.versions.toml').read_text())
    assert all(versions['versions'][key] for key in ('kotlin', 'compose', 'miuix', 'coroutines', 'serialization'))
    for path in ROOT.rglob('*'):
        if not path.is_file() or any(part in {'build', 'dist', '.gradle', '.kotlin', 'node_modules', '__pycache__', 'test-results', 'playwright-report'} for part in path.parts):
            continue
        if path.suffix in {'.jar', '.png', '.jpg', '.woff', '.woff2', '.zip'} or 'prototype' in path.relative_to(ROOT).parts or 'legacy' in path.relative_to(ROOT).parts:
            continue
        raw = path.read_bytes()
        assert not raw.startswith(b'\xef\xbb\xbf'), path
        text = raw.decode('utf-8')
        if path.suffix != '.bat':
            assert b'\r' not in raw, f'CRLF: {path}'
        assert not any(line.rstrip() != line for line in text.splitlines()), f'尾随空格: {path}'
        if path.suffix == '.py':
            ast.parse(text, filename=str(path))
        if path.suffix == '.json':
            json.loads(text)
    names = {p.name for p in shared.rglob('*.kt')}
    assert not names.intersection(p.name for p in (ROOT / 'src').rglob('*.kt')), '发现复制的共享源文件'
    if args.require_clean_source:
        assert repo == (WORKSPACE / 'Chenova-Oreach').resolve(), '云端不得用工作树覆盖 gitlink'
        linked = git('ls-tree', 'HEAD', 'Chenova-Oreach').split()[2]
        actual = git('rev-parse', 'HEAD', cwd=WORKSPACE / 'Chenova-Oreach')
        assert linked == actual, '子模块未固定在主仓 gitlink'
        verify_clean_tree(repo)
        contract = json.loads((ROOT / 'shared-ui-contract.json').read_text())
        for base in contract['required_base_commits']:
            subprocess.check_call(['git', 'merge-base', '--is-ancestor', base, actual], cwd=repo)
        target = ROOT / 'build/diagnostics/shared-source-before.json'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    digest = hashlib.sha256()
    for path in sorted(shared.rglob('*.kt'), key=lambda item: item.relative_to(shared).as_posix()):
        digest.update(path.relative_to(shared).as_posix().encode())
        digest.update(path.read_bytes())
    print(f'静态检查通过；共享 Kotlin 文件 {len(list(shared.rglob("*.kt")))} 个，内容摘要 {digest.hexdigest()}')


if __name__ == '__main__':
    main()
