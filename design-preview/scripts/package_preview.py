# SPDX-License-Identifier: AGPL-3.0-only
"""仅在云端编译后收集站点、源码和验收证据，包含隐藏文件。"""
import argparse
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
from verify_contract import source_snapshot, verify_clean_tree
from verify_matrix import verify_matrix, verify_domain_results
from verify_suite import verify_suite

ROOT = Path(__file__).resolve().parents[1]
WORKSPACE = ROOT.parent
WEB = ROOT / 'build/dist/wasmJs/productionExecutable'
DIST = ROOT / 'dist'
EXCLUDED = {'build', 'dist', '.gradle', '.kotlin', 'node_modules', '__pycache__', 'test-results', 'playwright-report'}


def git(*args, cwd=WORKSPACE):
    return subprocess.check_output(['git', *args], cwd=cwd, text=True).strip()


def files_under(directory):
    # pathlib.rglob保留点文件；不使用会漏掉隐藏文件的shell通配符。
    return sorted(p for p in directory.rglob('*') if p.is_file())


def zip_files(target, paths, base):
    paths = sorted({p for p in paths if p.is_file()})
    with ZipFile(target, 'w', ZIP_DEFLATED) as archive:
        for path in paths:
            archive.write(path, path.relative_to(base).as_posix())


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
    shutil.copytree(ROOT / 'reference', WEB / 'reference', dirs_exist_ok=True)
    before = json.loads((ROOT / 'build/diagnostics/shared-source-before.json').read_text())
    verify_clean_tree(WORKSPACE / 'Chenova-Oreach')
    assert before == source_snapshot(WORKSPACE / 'Chenova-Oreach'), '编译前后共享源码发生变化'
    shutil.copytree(ROOT / 'legal', WEB / 'legal', dirs_exist_ok=True)
    shutil.copyfile(ROOT / 'README.md', WEB / 'README.md')
    shared = WORKSPACE / 'Chenova-Oreach/app/src/commonMain'
    paths = files_under(shared) + files_under(WORKSPACE / 'Chenova-Oreach/app/src/commonTest')
    paths += [WORKSPACE / 'Chenova-Oreach/LICENSE', WORKSPACE / 'Chenova-Oreach/gradle/libs.versions.toml',
              WORKSPACE / 'Chenova-Oreach/gradle.properties', WORKSPACE / '.github/workflows/ci.yml']
    paths += [p for p in files_under(ROOT) if not EXCLUDED.intersection(p.relative_to(ROOT).parts)]
    zip_files(WEB / 'sources.zip', paths, WORKSPACE)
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
        'shared_source_snapshot': before,
        'entrypoints': {'android': 'PhoneApp', 'windows': 'DesktopRoot'},
        'reference_manifest': json.loads((ROOT / 'reference/source-manifest.json').read_text(encoding='utf-8')),
        'coverage_plan': json.loads((ROOT / 'qa/coverage-plan.json').read_text(encoding='utf-8')),
        'shared_ui_contract': json.loads((ROOT / 'shared-ui-contract.json').read_text(encoding='utf-8')),
        'qa': '尚待 Playwright 验收',
    }
    assert info['oreach_gitlink'] == info['oreach_commit']
    write_info(info)
    print('分发资料、共享源码快照和 BUILD-INFO 已写入。')


def finish():
    require_ci()
    # 包括 scripts/test_verify_qa.py 与保留的凭据安全回归。
    subprocess.check_call([sys.executable, '-B', '-m', 'unittest', 'discover', '-s', 'scripts', '-p', 'test_*.py'], cwd=ROOT)
    data = json.loads((ROOT / 'qa/test-results/results.json').read_text())
    stats = data['stats']
    suite = verify_suite(data, ROOT / 'qa/test-results')
    verify_interactions(ROOT / 'qa/test-results')
    screenshots = sorted((ROOT / 'qa/test-results').rglob('*.png'))
    info = json.loads((WEB / 'BUILD-INFO.json').read_text())
    # 重跑失败分片时保留首次编译的站点及其来源，截图侧车仍逐一核对站点版本。
    assert info['run_id'] == os.environ['GITHUB_RUN_ID'] and info['root_commit'] == git('rev-parse', 'HEAD'), '预览站点与当前运行来源不一致'
    matrix = verify_matrix(ROOT / 'qa/test-results', info)
    domain = verify_domain_results()
    verify_clean_tree(WORKSPACE / 'Chenova-Oreach')
    assert info['shared_source_snapshot'] == source_snapshot(WORKSPACE / 'Chenova-Oreach')
    qa_paths = files_under(ROOT / 'qa/test-results') + files_under(ROOT / 'qa/playwright-report')
    info['qa'] = {'suite': suite, 'matrix': matrix, 'shared_tests': domain, 'runner': 'Playwright 1.58.2 Chromium', 'stats': stats,
                  'screenshots': [p.relative_to(ROOT / 'qa').as_posix() for p in screenshots],
                  'evidence': {'data': '演示DTO', 'interaction': '正式共源UI的真实Canvas与键盘输入',
                              'network_media': '未执行真实网络或媒体',
                              'prototype_media': '演示申请、取消与过期；画面/音频帧计数为0',
                              'real_media_evidence': False},
                  'viewport': {'windows': [1440, 900], 'android': [390, 844], 'landscape': [844, 390], 'compact': [960, 640]}, 'demo_watermark': True}
    write_info(info)
    DIST.mkdir(exist_ok=True)
    zip_files(DIST / 'oreach-prototype-0.1.0-control2.1.zip', files_under(WEB), WEB)
    shutil.copyfile(WEB / 'BUILD-INFO.json', DIST / 'BUILD-INFO.json')
    shutil.copyfile(WEB / 'sources.zip', DIST / 'sources.zip')
    zip_files(DIST / 'visual-qa.zip', qa_paths, ROOT / 'qa')
    zip_files(DIST / 'shared-tests.zip', files_under(ROOT / 'build/test-results/wasmJsBrowserTest'), ROOT / 'build/test-results')
    verify_password_redaction(ROOT / 'qa/test-results', [ROOT / 'qa/playwright-report', WEB / 'BUILD-INFO.json', DIST])
    print('通过验收的预览 ZIP、源码和截图已生成。')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('phase', choices=['stage', 'finish'])
    args = parser.parse_args()
    stage() if args.phase == 'stage' else finish()
