# SPDX-License-Identifier: AGPL-3.0-only
"""完整共源树、根入口和既有域合同。允许本机对只读 UI 工作树作静态检查。"""
import hashlib
import json
import subprocess
from pathlib import Path
from reference_snapshot import verify_reference
from legacy_contract import verify_tailnet_api, verify_password_display, verify_preview_adapter

ROOT = Path(__file__).resolve().parents[1]
PACKAGE = 'kotlin/io/github/chenming0v0/oreach'


def git(repo, *args):
    return subprocess.check_output(['git', '-C', str(repo), *args])


def source_snapshot(repo):
    shared = repo / 'app/src/commonMain'
    files = {p.relative_to(shared).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
             for p in sorted(shared.rglob('*')) if p.is_file()}
    aggregate = hashlib.sha256(json.dumps(files, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
    return {'commit': git(repo, 'rev-parse', 'HEAD').decode().strip(), 'files': files,
            'sha256': aggregate, 'method': 'SHA-256 of sorted compact JSON path-to-SHA256 map, all commonMain files'}


def verify_clean_tree(repo):
    assert not git(repo, 'status', '--porcelain').strip(), '共享源码必须全部提交且工作区干净'
    shared = repo / 'app/src/commonMain'
    paths = git(repo, 'ls-tree', '-r', '--name-only', 'HEAD', 'app/src/commonMain').decode().splitlines()
    actual = {p.relative_to(repo).as_posix() for p in shared.rglob('*') if p.is_file()}
    assert actual == set(paths), '共享源码文件集与提交不一致'
    for name in paths:
        assert (repo / name).read_bytes() == git(repo, 'show', f'HEAD:{name}'), f'共享源码字节漂移：{name}'


def verify_preconnect_approval(main, panel):
    branch = 'scenario == "preconnect-approval" -> DemoPreconnectPeerPanel(engine, dark = theme != "Light") {'
    assert main.count('DemoPreconnectPeerPanel(') == 1 and main.count(branch) == 1, '批准面板只允许明确命名的验收场景'
    before, after = main.split(branch)
    assert 'entry != "app" -> PreviewAssets(entry, theme == "Light")' in before
    scene, ordinary = after.split('                    platform == "android" -> PhoneApp(engine, secrets,', 1)
    assert 'if (platform == "android") PhoneApp(engine, secrets,' in scene
    assert 'else DesktopRoot(engine, secrets,' in scene and scene.count('mediaPlatform = engine.mediaPlatform') == 2
    assert 'else -> DesktopRoot(engine, secrets,' in ordinary and ordinary.count('mediaPlatform = engine.mediaPlatform') == 2
    assert 'decideAsDemoPeer' not in main and 'DemoTailnetPreview(' not in main
    for token in ('engine.demoPeerRequest.collectAsState()', 'remember(session)',
                  '演示验收 · 连接前伙伴批准', '合成 720p30 能力 · 无真实画面或声音',
                  '.clickable(enabled = session != null, role = Role.Button)',
                  'session?.let { id ->', 'engine.decideAsDemoPeer(id, true)',
                  '演示伙伴：批准本次申请', 'Box(Modifier.weight(1f).fillMaxWidth()) { content() }'):
        assert token in panel, f'显式批准面板缺少合同：{token}'
    assert panel.count('engine.decideAsDemoPeer(') == 1
    for token in ('LaunchedEffect', 'SideEffect', 'UiRuntime(', 'DemoEnginePort(', '.begin(', '.start('):
        assert token not in panel, f'批准面板不能自动推进业务：{token}'


def verify_contract(repo=None):
    repo = Path(repo or ROOT.parent / 'Chenova-Oreach')
    shared = repo / 'app/src/commonMain'
    contract = json.loads((ROOT / 'shared-ui-contract.json').read_text(encoding='utf-8'))
    for name in contract['required_source_files']:
        assert (shared / PACKAGE / name).is_file(), f'缺少正式根所需源码：{name}；请先集成 UI 并更新 gitlink'
    for name, digest in contract['legacy_regressions'].items():
        assert hashlib.sha256((ROOT / 'qa/legacy' / name).read_bytes()).hexdigest() == digest, name
    historical = json.loads((ROOT / contract['historical_contract']).read_text(encoding='utf-8'))
    verify_tailnet_api(shared, historical)
    verify_password_display(shared, historical)
    verify_preview_adapter()
    domain = shared / PACKAGE / 'domain'
    account = (domain / 'AccountStore.kt').read_text(encoding='utf-8')
    assert 'fun loadDisplayedPassword(' in account and 'repository.savePassword(profile, password)' in account
    assert 'val password:' not in (domain / 'AccountState.kt').read_text(encoding='utf-8')
    assert 'Saved([redacted])' in (domain / 'PasswordDisplayResult.kt').read_text(encoding='utf-8')
    preview = ROOT / f'src/wasmJsMain/{PACKAGE}/preview'
    main = (preview / 'Main.kt').read_text(encoding='utf-8')
    assert 'PhoneApp(engine, secrets' in main and 'DesktopRoot(engine, secrets' in main
    assert 'OreachApp' not in main and 'DemoTailnetPreview(' not in main
    verify_preconnect_approval(main, (preview / 'DemoPreconnectPeerPanel.kt').read_text(encoding='utf-8'))
    assert 'windowActions = windowActions' in main and 'UiResult.Unavailable(' in main
    build = (ROOT / 'build.gradle.kts').read_text(encoding='utf-8')
    for token in ('implementation(compose.components.resources)', 'customDirectory(', contract['resource_package'], '../Chenova-Oreach/app/src/commonMain/composeResources'):
        assert token in build, token
    media = (preview / 'DemoMediaPlatform.kt').read_text(encoding='utf-8')
    assert '"frames_presented", 0' in media and '"audio_frames_played", 0' in media
    connection = (preview / 'DemoConnection.kt').read_text(encoding='utf-8')
    assert 'approvedAt' not in connection and 'delay(' not in connection
    assert '"password"' in (preview / 'DemoAudit.kt').read_text(encoding='utf-8')
    reference = verify_reference()
    # Compose图片必须与原型逐字节相同，Android剪影也纳入。
    for asset, original in {'portrait':'task-mx1ein9d4g31c-04.png','landscape':'1795940967_f90e9d9a63530dd32ee08c7b.png',
                            'avatar':'task-mx1kxrmmjf0eq.png','android_mask':'android-white.png'}.items():
        path = shared / f'composeResources/drawable/prototype_{asset}.png'
        assert hashlib.sha256(path.read_bytes()).hexdigest() == reference['files'][original], str(path)
    snapshot = source_snapshot(repo)
    print(f'新根/资源/域合同静态通过：{len(snapshot["files"])}份共享文件，{snapshot["sha256"]}')
    return snapshot
