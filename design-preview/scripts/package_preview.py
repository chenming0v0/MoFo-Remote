# SPDX-License-Identifier: AGPL-3.0-only
"""仅在云端编译后收集站点、源码、验收证据和包含隐藏文件的校验清单。"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tomllib
from datetime import datetime, timezone
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from verify_qa import verify_interactions, verify_password_redaction

ROOT = Path(__file__).resolve().parents[1]
WORKSPACE = ROOT.parent
WEB = ROOT / 'build/dist/wasmJs/productionExecutable'
DIST = ROOT / 'dist'
EXCLUDED = {'build', 'dist', '.gradle', '.kotlin', 'node_modules', '__pycache__', 'test-results', 'playwright-report'}
REQUIRED_SCREENSHOTS = (
    'dark-devices', 'offline-devices', 'device-details', 'dark-mine', 'identity-dialog',
    'identity-fallback', 'route-dialog', 'route-disabled-official', 'route-disabled-self',
    'route-disabled-tailscale', 'signed-out', 'account-login', 'stale-identity', 'empty-devices',
    'light-devices', 'theme-dark-devices', 'empty-config', 'dark-assistance', 'invitation',
    'connecting', 'diagnostics', 'latency-cleared', 'timeout', 'cancelled', 'expired', 'identity', 'account-error',
    'self-only', 'preconnected',
    'control-pending', 'control-confirmation', 'control-accepted', 'control-closed', 'control-rejected',
    'route-selected', 'official-route-selected', 'route-awaiting', 'route-probe', 'route-expired',
    'tailscale-login-url', 'tailscale-pinned', 'tailscale-fallback', 'tailscale-only',
    'tailscale-peer', 'tailscale-port-required', 'tailscale-server-route-selected', 'tailscale-transport', 'tailscale-stale', 'tailscale-unreachable',
    'tailnet-media-client-pending', 'tailnet-media-client-cancelled', 'tailnet-media-route-refresh',
    'tailnet-media-client-approved', 'tailnet-media-client-rejected', 'tailnet-media-client-expired',
    'tailnet-media-host-confirmation', 'tailnet-media-host-approved', 'tailnet-media-host-rejected',
)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def git(*args, cwd=WORKSPACE):
    return subprocess.check_output(['git', *args], cwd=cwd, text=True).strip()


def files_under(directory):
    # pathlib.rglob保留点文件；不使用会漏掉隐藏文件的shell通配符。
    return sorted(p for p in directory.rglob('*') if p.is_file())


def hashes(paths, base):
    return {p.relative_to(base).as_posix(): sha(p) for p in sorted(set(paths)) if p.is_file()}


def checksum_text(entries):
    return ''.join(f'{digest}  {name}\n' for name, digest in sorted(entries.items()))


def zip_files(target, paths, base):
    paths = sorted({p for p in paths if p.is_file()})
    entries = hashes(paths, base)
    assert 'SHA256SUMS' not in entries, '归档根校验文件由打包脚本生成'
    with ZipFile(target, 'w', ZIP_DEFLATED) as archive:
        for path in paths:
            archive.write(path, path.relative_to(base).as_posix())
        archive.writestr('SHA256SUMS', checksum_text(entries))
    return entries


def require_ci():
    assert os.environ.get('GITHUB_ACTIONS') == 'true', '预览包只允许在GitHub Actions编译后产生'
    for key in ('GITHUB_REPOSITORY', 'GITHUB_RUN_ID', 'GITHUB_RUN_ATTEMPT'):
        assert os.environ.get(key), f'缺少云端来源字段 {key}'


def write_info(info):
    (WEB / 'BUILD-INFO.json').write_text(json.dumps(info, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def stage():
    require_ci()
    for name in ['index.html', 'app.html', 'oreach-preview.js', 'preview.css', 'preview.mjs', 'boot.js', 'fonts/NotoSansCJKsc-Regular.otf']:
        assert (WEB / name).is_file() and (WEB / name).stat().st_size, f'分发缺少 {name}'
    wasm = list(WEB.rglob('*.wasm'))
    assert wasm and all(p.read_bytes()[:8] == b'\x00asm\x01\x00\x00\x00' for p in wasm), '缺少有效Wasm构建输出'
    evidence = ROOT / 'build/dependency-evidence'
    assert (evidence / 'runtime-modules.tsv').is_file(), '缺少实际运行时依赖清单'
    shutil.copytree(evidence, WEB / 'dependency-evidence', dirs_exist_ok=True)
    shutil.copytree(ROOT / 'legal', WEB / 'legal', dirs_exist_ok=True)
    shutil.copyfile(ROOT / 'README.md', WEB / 'README.md')
    shared = WORKSPACE / 'Chenova-Oreach/app/src/commonMain'
    paths = files_under(shared)
    paths += [WORKSPACE / 'Chenova-Oreach/LICENSE', WORKSPACE / 'Chenova-Oreach/gradle/libs.versions.toml',
              WORKSPACE / '.github/workflows/prototype-control2.yml']
    paths += [p for p in files_under(ROOT) if not EXCLUDED.intersection(p.relative_to(ROOT).parts)]
    source_hashes = zip_files(WEB / 'sources.zip', paths, WORKSPACE)
    run_id = os.environ['GITHUB_RUN_ID']
    attempt = int(os.environ['GITHUB_RUN_ATTEMPT'])
    info = {
        'version': '0.1.0-control2.1', 'kind': 'Compose/Wasm 演示数据原型',
        'root_commit': git('rev-parse', 'HEAD'),
        'oreach_gitlink': git('ls-tree', 'HEAD', 'Chenova-Oreach').split()[2],
        'oreach_commit': git('rev-parse', 'HEAD', cwd=WORKSPACE / 'Chenova-Oreach'),
        'run_id': run_id, 'run_attempt': attempt,
        'run_url': f"https://github.com/{os.environ['GITHUB_REPOSITORY']}/actions/runs/{run_id}/attempts/{attempt}",
        'built_at_utc': datetime.now(timezone.utc).isoformat(),
        'versions': tomllib.loads((WORKSPACE / 'Chenova-Oreach/gradle/libs.versions.toml').read_text())['versions'],
        'gradle': '9.7.0', 'node': '22.14.0', 'package_manager': 'npm (kotlin.js.yarn=false)',
        'shared_sources_sha256': hashes(files_under(shared), WORKSPACE),
        'source_files_sha256': source_hashes, 'wasm_sha256': hashes(wasm, WEB),
        'shared_ui_contract': json.loads((ROOT / 'shared-ui-contract.json').read_text(encoding='utf-8')),
        'qa': '尚待 Playwright 验收',
    }
    assert info['oreach_gitlink'] == info['oreach_commit']
    write_info(info)
    print('分发资料、共享源码快照和 BUILD-INFO 已写入。')


def finish():
    require_ci()
    subprocess.check_call([sys.executable, '-B', str(ROOT / 'scripts/test_verify_qa.py')], cwd=ROOT)
    data = json.loads((ROOT / 'qa/test-results/results.json').read_text())
    stats = data['stats']
    assert stats['expected'] >= 41 and all(stats.get(key, 0) == 0 for key in ('unexpected', 'skipped', 'flaky')), stats
    verify_interactions(ROOT / 'qa/test-results')
    screenshots = sorted((ROOT / 'qa/test-results').rglob('*.png'))
    for platform in ('windows', 'android'):
        for scene in REQUIRED_SCREENSHOTS:
            assert any(p.name == f'{platform}-{scene}.png' for p in screenshots), f'缺少验收截图 {platform}-{scene}'
    info = json.loads((WEB / 'BUILD-INFO.json').read_text())
    assert info['run_id'] == os.environ['GITHUB_RUN_ID'] and info['run_attempt'] == int(os.environ['GITHUB_RUN_ATTEMPT']), 'stage/finish运行来源不一致'
    qa_paths = files_under(ROOT / 'qa/test-results') + files_under(ROOT / 'qa/playwright-report')
    info['qa'] = {'runner': 'Playwright 1.58.2 Chromium', 'stats': stats,
                  'screenshots': [p.relative_to(ROOT / 'qa').as_posix() for p in screenshots],
                  'evidence': {'data': '演示DTO', 'interaction': '正式共源UI的真实Canvas与键盘输入',
                              'network_media': '未执行真实网络或媒体',
                              'prototype_media': '演示批准与平台生命周期；等待首帧且画面/音频帧计数为0',
                              'real_media_evidence': False},
                  'viewport': {'windows': [1440, 900], 'android': [390, 844]}, 'demo_watermark': True}
    info['qa_files_sha256'] = hashes(qa_paths, ROOT / 'qa')
    # BUILD-INFO自身由站点ZIP内SHA256SUMS覆盖，避免自引用摘要。
    info['web_payload_sha256'] = hashes([p for p in files_under(WEB) if p.name != 'BUILD-INFO.json'], WEB)
    write_info(info)
    DIST.mkdir(exist_ok=True)
    zip_files(DIST / 'oreach-prototype-0.1.0-control2.1.zip', files_under(WEB), WEB)
    shutil.copyfile(WEB / 'BUILD-INFO.json', DIST / 'BUILD-INFO.json')
    shutil.copyfile(WEB / 'sources.zip', DIST / 'sources.zip')
    zip_files(DIST / 'visual-qa.zip', qa_paths, ROOT / 'qa')
    verify_password_redaction(ROOT / 'qa/test-results', [ROOT / 'qa/playwright-report', WEB / 'BUILD-INFO.json', DIST])
    outputs = [p for p in files_under(DIST) if p != DIST / 'SHA256SUMS']
    (DIST / 'SHA256SUMS').write_text(checksum_text(hashes(outputs, DIST)), encoding='utf-8')
    print('通过验收的预览 ZIP、源码、截图及 SHA256SUMS 已生成。')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('phase', choices=['stage', 'finish'])
    args = parser.parse_args()
    stage() if args.phase == 'stage' else finish()
