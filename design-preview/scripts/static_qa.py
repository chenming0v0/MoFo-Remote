# SPDX-License-Identifier: AGPL-3.0-only
"""只读核对正式根的页面入口、夹具参数、共享测试及前端依赖；不启动应用。"""
import argparse
import json
import re
from pathlib import Path
from verify_contract import verify_contract, PACKAGE

ROOT = Path(__file__).resolve().parents[1]


def verify_test_classes(repo):
    # 与 Wasm 的实际测试源码集一致，包含预览自身的真实 Compose 根回归。
    roots = (repo / 'app/src/commonTest/kotlin', ROOT / 'src/commonTest/kotlin',
             ROOT / 'src/wasmJsTest/kotlin')
    contract = json.loads((ROOT / 'shared-ui-contract.json').read_text(encoding='utf-8'))
    classes = {name for root in roots for p in root.rglob('*.kt')
               for name in re.findall(r'\bclass\s+(\w+Test)\b', p.read_text(encoding='utf-8'))}
    missing = set(contract['required_test_classes']) - classes
    assert not missing, f'缺少共享测试：{missing}'
    return classes


def verify_static(repo):
    snapshot = verify_contract(repo)
    kotlin = repo / 'app/src/commonMain' / PACKAGE
    classes = verify_test_classes(repo)
    # 定位器依据真实页面文案和入口核对；检查不代替浏览器的布局/输入验证。
    checks = {
        'ui/phone/PhoneShell.kt': ['fun PhoneApp(', 'PhoneGuideHost(', 'mounts.phoneSession('],
        'ui/desktop/DesktopApp.kt': ['fun DesktopRoot(', 'mounts.desktopSession(', 'windowActions: UiWindowActions'],
        'ui/phone/PhoneDevicePage.kt': ['fun DeviceScreen(', 'role = Role.Button, onClick = onConnect', '"观看模式"'],
        'ui/desktop/DesktopDevicePage.kt': ['fun ScreenCard(', 'ConnectRouteModal(d.id, "control"', '"进入桌面"', '"观看模式"'],
        'ui/phone/business/PhoneAuthModals.kt': ['"登录官方服务器"', '"请填写账号和密码"', 'UiAction.Login(', 'UiAction.LoginTailscaleKey(', '"等待授权"'],
        'ui/desktop/business/DesktopAuthDialogs.kt': ['"登录官方服务器"', '"请填写账号和密码"', 'UiAction.Login(', 'UiAction.LoginTailscaleKey(', '"等待授权"'],
        'ui/phone/business/PhoneServerModals.kt': ['"服务器名称"', '"服务器地址"', '"证书指纹（SHA-256）"', '"证书 PEM（可选）"', '"核对证书指纹"'],
        'ui/desktop/business/DesktopServerDialogs.kt': ['"服务器地址"', '"证书指纹（SHA-256）"', '"证书 PEM（自签证书可选）"', '"核对证书指纹"'],
        'ui/phone/business/PhoneAssistModals.kt': ['"输入设备验证码"', 'UiAction.Assist(profile, modal.partnerId, modal.code, verifyOnly = true', 'modal.stage = "route"'],
        'ui/desktop/DesktopAssistModal.kt': ['"输入设备验证码"', 'UiAction.Assist(profile, m.id, m.code, verifyOnly = true', 'm.stage = "route"'],
        'ui/phone/business/PhoneAccountModals.kt': ['"我的账号"', '"管理登录"', '"退出全部登录"'],
        'ui/desktop/business/DesktopAccountDialogs.kt': ['"我的账号"', '"管理登录"', '"退出全部登录"'],
        'ui/guide/GuideRegistry.kt': ['"从登录开始"', '"官方账号"', '"右上角"'],
        'ui/integration/UiBindings.kt': ['UiPhoneRemoteMount(it)', 'UiDesktopRemoteMount(it)'],
    }
    for name, tokens in checks.items():
        text = (kotlin / name).read_text(encoding='utf-8')
        for token in tokens:
            assert token in text, f'共享入口/文案变化，请同步QA：{name}: {token}'
    qa = ROOT / 'qa'
    manifest = json.loads((qa / 'acceptance-manifest.json').read_text(encoding='utf-8'))
    assert set(manifest['tests_per_suite']) == {p.name for p in qa.glob('*.spec.mjs')}
    assert len(manifest['required_app_screenshots']) == len(set(manifest['required_app_screenshots']))
    glyphs = json.loads((qa / 'glyphs.json').read_text(encoding='utf-8'))
    names = re.findall(r'^    "([\w-]+)" to ', (kotlin / 'ui/theme/PrototypeGlyphData.kt').read_text(encoding='utf-8'), re.M)
    assert glyphs == names + ['android'], '图集顺序/项目与共享源码不一致'
    for source in [*qa.glob('*.mjs'), *ROOT.joinpath('src').rglob('*.mjs')]:
        text = source.read_text(encoding='utf-8')
        for relative in re.findall(r'from [\'\"](\.[^\'\"]+)[\'\"]', text):
            assert (source.parent / relative).is_file(), (source, relative)
    main = (ROOT / 'src/wasmJsMain' / PACKAGE / 'preview/Main.kt').read_text(encoding='utf-8')
    assert 'UiMounts(' not in main and 'rememberUiRuntime(' not in main, '预览不能另装运行时或替换正式会话根'
    adapter = (ROOT / 'reference/adapter.js').read_text(encoding='utf-8')
    assert "MF.state.dview = 'all'" in adapter
    assert 'MF.lines = () => MF.state.auth.servers.map((server) => ({' in adapter
    assert 'ok: false' in adapter and 'server,' in adapter
    core = (ROOT / 'reference/prototype/js/core.js').read_text(encoding='utf-8')
    assert 'MF.lines().filter((l) => l.ok' in core, '演示参考页不能提供可拨号候选'
    workflow = (ROOT.parent / '.github/workflows/prototype-control.yml').read_text(encoding='utf-8')
    for marker in ['--require-clean-source', 'wasmJsBrowserTest', 'qa/geometry.test.mjs', 'if: failure()', 'design-preview/build/test-results/']:
        assert marker in workflow, marker
    build = (ROOT / 'build.gradle.kts').read_text(encoding='utf-8')
    assert 'useKarma { useChromeHeadlessNoSandbox() }' in build and 'nodejs()' not in build
    assert 'wasmJsNodeTest' not in workflow, 'Compose/Skiko 共享测试必须在浏览器执行'
    assert workflow.index('playwright install --with-deps chromium') < workflow.index('wasmJsBrowserTest')
    assert 'CHROME_BIN=' in workflow and 'test -x "$CHROME_BIN"' in workflow
    print(f'静态可达/资源/合同通过：{len(checks)}处源码，{len(classes)}个共享测试类，{sum(manifest["tests_per_suite"].values())}项云端计划')
    return snapshot


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--source-root', type=Path, default=ROOT.parent / 'Chenova-Oreach')
    verify_static(parser.parse_args().source_root.resolve())
