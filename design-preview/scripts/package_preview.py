# SPDX-License-Identifier: AGPL-3.0-only
"""仅在云端编译后收集站点、源码和许可证，包含隐藏文件。"""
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
    evidence = ROOT / 'build/dependency-evidence'
    shutil.copytree(evidence, WEB / 'dependency-evidence', dirs_exist_ok=True)
    shutil.copytree(ROOT / 'reference', WEB / 'reference', dirs_exist_ok=True)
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
        'entrypoints': {'android': 'PhoneApp', 'windows': 'DesktopRoot'},
        'reference_manifest': json.loads((ROOT / 'reference/source-manifest.json').read_text(encoding='utf-8')),
        'shared_ui_contract': json.loads((ROOT / 'shared-ui-contract.json').read_text(encoding='utf-8')),
        'qa': '站点独立生成，按需对照图见同次运行附件',
    }
    write_info(info)
    print('已收集预览站点、对应源码和版本信息。')


if __name__ == '__main__':
    stage()
