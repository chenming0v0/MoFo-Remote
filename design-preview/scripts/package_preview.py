# SPDX-License-Identifier: AGPL-3.0-only
"""在云端构建后收集可预览分发、对应源码、许可和校验清单。"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import tomllib
from datetime import datetime, timezone
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
WORKSPACE = ROOT.parent
WEB = ROOT / 'build/dist/wasmJs/productionExecutable'
DIST = ROOT / 'dist'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def git(*args, cwd=WORKSPACE):
    return subprocess.check_output(['git', *args], cwd=cwd, text=True).strip()


def zip_files(target, paths, base):
    with ZipFile(target, 'w', ZIP_DEFLATED) as archive:
        for path in sorted(paths):
            if path.is_file():
                archive.write(path, path.relative_to(base).as_posix())


def stage():
    for name in ['index.html', 'app.html', 'oreach-preview.js', 'preview.css', 'preview.mjs', 'fonts/NotoSansCJKsc-Regular.otf']:
        assert (WEB / name).is_file() and (WEB / name).stat().st_size, f'分发缺少 {name}'
    assert list(WEB.rglob('*.wasm')), '分发缺少 Wasm 二进制'
    evidence = ROOT / 'build/dependency-evidence'
    assert (evidence / 'runtime-modules.tsv').is_file(), '缺少实际运行时依赖清单'
    shutil.copytree(evidence, WEB / 'dependency-evidence', dirs_exist_ok=True)
    shutil.copytree(ROOT / 'legal', WEB / 'legal', dirs_exist_ok=True)
    shutil.copyfile(ROOT / 'README.md', WEB / 'README.md')
    shared = WORKSPACE / 'Chenova-Oreach/app/src/commonMain'
    shared_hashes = {p.relative_to(WORKSPACE).as_posix(): sha(p) for p in sorted(shared.rglob('*')) if p.is_file()}
    versions = tomllib.loads((WORKSPACE / 'Chenova-Oreach/gradle/libs.versions.toml').read_text())['versions']
    info = {
        'version': '0.1.0-control2.1', 'kind': 'Compose/Wasm 演示数据原型',
        'root_commit': git('rev-parse', 'HEAD'),
        'oreach_gitlink': git('ls-tree', 'HEAD', 'Chenova-Oreach').split()[2],
        'oreach_commit': git('rev-parse', 'HEAD', cwd=WORKSPACE / 'Chenova-Oreach'),
        'run_url': f"https://github.com/{os.environ.get('GITHUB_REPOSITORY', '')}/actions/runs/{os.environ.get('GITHUB_RUN_ID', '')}",
        'built_at_utc': datetime.now(timezone.utc).isoformat(), 'versions': versions,
        'gradle': '9.7.0', 'shared_sources_sha256': shared_hashes,
        'wasm_sha256': {p.relative_to(WEB).as_posix(): sha(p) for p in WEB.rglob('*.wasm')},
        'qa': '尚待 Playwright 验收',
    }
    assert info['oreach_gitlink'] == info['oreach_commit']
    (WEB / 'BUILD-INFO.json').write_text(json.dumps(info, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    paths = list(shared.rglob('*'))
    paths += [WORKSPACE / 'Chenova-Oreach/LICENSE', WORKSPACE / 'Chenova-Oreach/gradle/libs.versions.toml',
              WORKSPACE / '.github/workflows/prototype-control2.yml']
    excluded = {'build', 'dist', '.gradle', '.kotlin', 'node_modules', '__pycache__', 'test-results', 'playwright-report'}
    paths += [p for p in ROOT.rglob('*') if not excluded.intersection(p.relative_to(ROOT).parts)]
    zip_files(WEB / 'sources.zip', paths, WORKSPACE)
    print('分发资料、共享源码快照和 BUILD-INFO 已写入。')


def finish():
    results = ROOT / 'qa/test-results/results.json'
    data = json.loads(results.read_text())
    stats = data['stats']
    assert stats['expected'] >= 9 and stats['unexpected'] == 0 and stats['skipped'] == 0, stats
    screenshots = list((ROOT / 'qa/test-results').rglob('*.png'))
    for platform in ('windows', 'android'):
        assert any(p.name.startswith(platform + '-01-light') for p in screenshots), platform
        assert any(p.name.startswith(platform + '-05-dark') for p in screenshots), platform
    info = json.loads((WEB / 'BUILD-INFO.json').read_text())
    info['qa'] = {'runner': 'Playwright 1.58.2 Chromium', 'stats': stats,
                  'screenshots': [p.relative_to(ROOT / 'qa').as_posix() for p in screenshots]}
    (WEB / 'BUILD-INFO.json').write_text(json.dumps(info, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    DIST.mkdir(exist_ok=True)
    zip_files(DIST / 'oreach-prototype-0.1.0-control2.1.zip', list(WEB.rglob('*')), WEB)
    shutil.copyfile(WEB / 'BUILD-INFO.json', DIST / 'BUILD-INFO.json')
    shutil.copyfile(WEB / 'sources.zip', DIST / 'sources.zip')
    zip_files(DIST / 'visual-qa.zip', list((ROOT / 'qa/test-results').rglob('*')) + list((ROOT / 'qa/playwright-report').rglob('*')), ROOT / 'qa')
    outputs = sorted(p for p in DIST.iterdir() if p.name != 'SHA256SUMS')
    (DIST / 'SHA256SUMS').write_text(''.join(f'{sha(p)}  {p.name}\n' for p in outputs), encoding='utf-8')
    print('通过验收的预览 ZIP、源码、截图及 SHA256SUMS 已生成。')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('phase', choices=['stage', 'finish'])
    args = parser.parse_args()
    stage() if args.phase == 'stage' else finish()
