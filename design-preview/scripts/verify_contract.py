# SPDX-License-Identifier: AGPL-3.0-only
"""核对共源文件摘要、Tailnet媒体接口与账号密码显隐合同。"""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COMMON_MAIN_FILES = 45
PASSWORD_DISPLAY_FILES = [
    'kotlin/io/github/chenming0v0/oreach/domain/AccountState.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/PasswordDisplayResult.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/ServerProfiles.kt',
    'kotlin/io/github/chenming0v0/oreach/ui/AccountScreen.kt',
    'kotlin/io/github/chenming0v0/oreach/ui/MineScreen.kt',
    'kotlin/io/github/chenming0v0/oreach/ui/PasswordVisibilityState.kt',
]
TAILNET_FILES = [
    'kotlin/io/github/chenming0v0/oreach/App.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/MediaPlatformPort.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/RouteDiscovery.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/TailnetApprovalStore.kt',
    'kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaSession.kt',
    'kotlin/io/github/chenming0v0/oreach/ui/ConnectionScreens.kt',
    'kotlin/io/github/chenming0v0/oreach/ui/DevicesScreen.kt',
    'kotlin/io/github/chenming0v0/oreach/ui/MediaControls.kt',
    'kotlin/io/github/chenming0v0/oreach/ui/TailnetMediaPanel.kt',
]


def require_tokens(shared: Path, relative: str, tokens: tuple[str, ...]):
    source = (shared / relative).read_text(encoding='utf-8')
    missing = [token for token in tokens if token not in source]
    assert not missing, f'{relative} 缺少任务85接口合同：{missing}'
    return source


def verify_tailnet_api(shared: Path, contract: dict):
    metadata = contract['tailnet_media_sync']
    assert metadata['common_main_files'] == COMMON_MAIN_FILES
    assert metadata['changed_contract_files'] == TAILNET_FILES
    assert metadata['request_contract'] == {
        'route_grant': 'media_session', 'tailscale_network': 'tcp', 'default_port': 46980,
        'route_lifetime_seconds': 30, 'explicit_connect_confirmation': True,
        'profile_id': '', 'peer_public_key': '',
    }
    assert metadata['prototype_evidence'] == {
        'evidence_kind': 'prototype_demo', 'real_media_evidence': False,
        'frames_presented': 0, 'audio_frames_played': 0,
    }

    port = require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/domain/MediaPlatformPort.kt', (
        'enum class MediaAuthorizationSource { ControlPlane, Tailscale }',
        'data class TailnetMediaIdentity(',
        'val source: MediaAuthorizationSource = MediaAuthorizationSource.ControlPlane',
        'val tailnet: TailnetMediaIdentity? = null',
        'interface MediaPlatformPort',
        'suspend fun start(authorization: MediaAuthorization): String',
        'suspend fun interrupt(authorization: MediaAuthorization)',
        'suspend fun release(authorization: MediaAuthorization)',
    ))
    auth = port.split('data class MediaAuthorization(', 1)[1].split('\n)', 1)[0]
    fields = ['routeId', 'profileId', 'sessionId', 'peerDeviceId', 'peerPublicKey', 'role', 'generation', 'expiresAt', 'source', 'tailnet']
    positions = [auth.index(f'val {field}:') for field in fields]
    assert positions == sorted(positions), 'MediaAuthorization原八字段顺序或两个尾部字段发生变化'

    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaSession.kt', (
        'internal fun readTailnetMediaSession(value: JsonObject)',
        'internal fun authorization(): MediaAuthorization',
        'internal fun decisionPayload(accept: Boolean)',
        'MediaAuthorizationSource.Tailscale',
        'put("expected_grant", SessionPurpose.RemoteControl.wire)',
        'put("user_confirmed", true)',
    ))
    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/domain/TailnetApprovalStore.kt', (
        'fun refresh()', 'fun listen(', 'fun requestApproval(', 'fun confirmApproval()',
        'fun reject(', 'fun cancel(', 'put("op", "sessions")',
    ))
    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt', (
        'fun canApproveTailnet()', 'internal fun acceptTailnet(',
        'call("tailnet_media", buildJsonObject { put("op", "get")',
        '(media ?: throw InputFailure("unsupported")).authorized(view.authorization())',
    ))
    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/domain/RouteDiscovery.kt', (
        'put("requested_grant", purpose.wire)',
        'put("tailscale_port", port ?: TAILNET_MEDIA_PORT)',
        'put("tailscale_network", "tcp")',
    ))
    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt', (
        'auth.source == MediaAuthorizationSource.Tailscale',
        'put("op", "cancel")', 'call("media.snapshot", target.payload())',
    ))
    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/ui/MediaControls.kt', (
        'store.discoverRoutes(draft.targetDeviceId, port = draft.tailnetMediaPort, purpose = SessionPurpose.RemoteControl)',
        'userConfirmed = true, expectedRouteId = selected.id',
    ))
    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/ui/TailnetMediaPanel.kt', (
        'store.listen(port)', 'store.refresh()', 'store.requestApproval(session)',
        'store.reject(session)', 'store.confirmApproval()',
    ))

def verify_preview_adapter():
    demo = ROOT / 'src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview'
    sources = {
        name: (demo / name).read_text(encoding='utf-8')
        for name in ('DemoEnginePort.kt', 'DemoRoutes.kt', 'DemoTailnetMedia.kt',
                     'DemoTailnetSession.kt', 'DemoMediaPlatform.kt', 'DemoAudit.kt')
    }
    checks = {
        'DemoEnginePort.kt': (
            '"tailnet_media" -> tailnet.request(input)',
            '"media.snapshot", "media.events", "media.stop" -> mediaPlatform.request(operation, input)',
            'internal val mediaPlatform = DemoMediaPlatform(tailnet)',
        ),
        'DemoRoutes.kt': (
            'grant == "media_session" && input.text("tailscale_network") != "tcp"',
            'input.text("requested_grant") == "media_session" && input.flag("user_confirmed")',
            'if (media) issued.remove(route.id)',
            'if (grant == "media_session")',
            'put("available", false); put("reason_code", "unsupported")',
        ),
        'DemoTailnetMedia.kt': (
            '"sessions" ->', '"listen" ->', '"accept", "reject" ->',
            'input.flag("user_confirmed") && input.text("expected_grant") == "media_session"',
            'fun decideAsDemoPeer(', 'fun cancelPendingClient()',
        ),
        'DemoTailnetSession.kt': (
            'put("media_ready", false)', 'put("status", if (terminal) "media_terminated"',
            '"media_authorized" else "media_pending"', 'if (state != "connecting")',
        ),
        'DemoMediaPlatform.kt': (
            '"waiting_for_frame"', '"awaiting_permission"', '"frames_presented", 0',
            '"audio_frames_played", 0', 'JsonArray(emptyList())',
        ),
        'DemoAudit.kt': (
            'put("evidence_kind", "prototype_demo")', 'put("demo", true)',
            'put("real_media_evidence", false)',
        ),
    }
    for name, tokens in checks.items():
        missing = [token for token in tokens if token not in sources[name]]
        assert not missing, f'{name} 缺少Tailnet演示合同：{missing}'
    qa_gate = (ROOT / 'scripts/verify_qa.py').read_text(encoding='utf-8')
    for token in ('MIN_INTERACTIONS = 41', 'MIN_APP_GROUPS = 40', 'frames_presented', 'audio_frames_played',
                  "response.get('events') == []", "call.get('real_media_evidence') is False"):
        assert token in qa_gate, f'演示媒体证据门禁缺少检查：{token}'

def verify_password_display(shared: Path, contract: dict):
    metadata = contract['password_display_sync']
    assert metadata['source_report'] == 'control2/reports/123-secure-profile-password-display.md'
    assert metadata['common_main_files'] == COMMON_MAIN_FILES
    assert metadata['changed_contract_files'] == PASSWORD_DISPLAY_FILES
    assert metadata['secret_store_key_format'] == 'profile-<id>-password'
    assert metadata['rules'] == {
        'server_password_default': 'hidden',
        'server_password_reveal': 'explicit_current_profile_read',
        'hide_or_identity_change': 'clear_in_memory_value',
        'legacy_token_only': 'password_not_saved',
        'tailscale': 'identity_name_without_server_password',
        'profile_isolation': True,
        'saved_result_string': '[redacted]',
    }
    assert metadata['prototype_fixture'] == {
        'credential_values': 'synthetic_only',
        'scenario': 'password-visibility',
        'storage': 'per_view_in_memory_secret_store',
        'dto_password_fields': '[redacted]',
        'screenshot_state': 'hidden',
        'trace_while_password_revealed': 'disabled',
        'automatic_screenshot_while_password_revealed': 'disabled',
        'real_login_or_network_evidence': False,
    }

    profiles = require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/domain/ServerProfiles.kt', (
        'val tokenKey: String get() = "profile-$id"',
        'val passwordKey: String get() = "profile-$id-password"',
    ))
    state = require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/domain/AccountState.kt', (
        'val passwordDisplayRevision: Long = 0L',
        'val displayIdentity: LoginIdentity?',
    ))
    assert 'val password:' not in state, '明文密码不得进入 AccountState'
    store = require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt', (
        'repository.savePassword(profile, password)', 'fun loadDisplayedPassword(',
        'repository.password(profile)',
        'identity.source == IdentitySource.Tailscale -> PasswordDisplayResult.NoPassword',
    ))
    login_order = [
        store.index('val token = response.requiredText("access_token")'),
        store.index('response.requiredText("token_type")'),
        store.index('response.integer("expires_at")'),
        store.index('val account = response["account"] as? JsonObject'),
        store.index('account.requiredText("username")'),
        store.index('account.requiredText("account_id")'),
        store.index('repository.savePassword(profile, password)'),
    ]
    assert login_order == sorted(login_order), '账号响应完整校验前不得保存密码'
    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/domain/PasswordDisplayResult.kt', (
        'data class Saved(val value: String)', 'override fun toString(): String = "Saved([redacted])"',
        'object NotSaved', 'object NoPassword',
    ))
    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/ui/MineScreen.kt', (
        'Hint("密码默认隐藏；点击后查看已保存状态。")',
        'Hint("Tailscale 身份无密码凭据。")',
        'PasswordDisplayResult.NotSaved',
        'Action(if (passwordVisibility.isRevealed) "隐藏密码" else "显示密码"',
        'accounts.loadDisplayedPassword(displayed.id, account.passwordDisplayRevision)',
        'passwordVisibility = passwordVisibility.hide()',
    ))
    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/ui/PasswordVisibilityState.kt', (
        'fun hide() = copy(isRevealed = false, result = null)',
        'if (identityId == value) this else PasswordVisibilityState(value)',
    ))
    require_tokens(shared, 'kotlin/io/github/chenming0v0/oreach/ui/AccountScreen.kt', (
        'Input("密码", password, { password = it }, enabled = !state.busy && backendAvailable, password = true)',
        'password = ""',
    ))
    demo_store = (ROOT / 'src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoSecretStore.kt').read_text(encoding='utf-8')
    demo_fixtures = (ROOT / 'src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoFixtures.kt').read_text(encoding='utf-8')
    assert 'DemoFixtures.official.passwordKey' in demo_store
    assert 'DemoFixtures.selfHosted.passwordKey' in demo_store and 'password-visibility' in demo_store
    assert 'syntheticOfficialPassword' in demo_store and 'syntheticSelfHostedPassword' in demo_store
    assert 'SYNTHETIC_127_' + '" + "OFFICIAL"' in demo_fixtures
    demo_audit = (ROOT / 'src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoAudit.kt').read_text(encoding='utf-8')
    assert '"password"' in demo_audit and '"[redacted]"' in demo_audit
    screenshot_helper = (ROOT / 'qa/interactions.mjs').read_text(encoding='utf-8')
    assert '拒绝保存演示截图' in screenshot_helper
    accounts_qa = (ROOT / 'qa/accounts.spec.mjs').read_text(encoding='utf-8')
    interactions_qa = (ROOT / 'qa/interactions.mjs').read_text(encoding='utf-8')
    preview_qa = (ROOT / 'qa/preview.spec.mjs').read_text(encoding='utf-8')
    sensitive_recording_off = "test.use({ trace: 'off', video: 'off', screenshot: 'off' });"
    # 会强制新 worker 的录制开关不能放在 describe 内，改由全局配置关闭全部自动录制。
    config_qa = (ROOT / 'qa/playwright.config.mjs').read_text(encoding='utf-8')
    assert "trace: 'off', video: 'off', screenshot: 'off'" in config_qa
    assert sensitive_recording_off not in accounts_qa
    assert sensitive_recording_off not in preview_qa
    for marker in ('_'.join(('SYNTHETIC', '127', suffix)) for suffix in ('OFFICIAL', 'SELF_HOSTED', 'LOGIN')):
        assert all(marker not in source for source in (demo_fixtures, accounts_qa, screenshot_helper, interactions_qa, preview_qa))


def common_source_digest(shared: Path) -> str:
    digest = hashlib.sha256()
    kotlin_root = shared / 'kotlin'
    # 按相对POSIX路径排序，避免WindowsPath与PosixPath对大小写排序不同。
    for path in sorted(kotlin_root.rglob('*.kt'), key=lambda item: item.relative_to(kotlin_root).as_posix()):
        digest.update(path.relative_to(kotlin_root).as_posix().encode())
        digest.update(path.read_bytes())
    return digest.hexdigest()


def verify_contract():
    contract = json.loads((ROOT / 'shared-ui-contract.json').read_text(encoding='utf-8'))
    shared = ROOT.parent / 'Chenova-Oreach/app/src/commonMain'
    actual = {p.relative_to(shared).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
              for p in sorted(shared.rglob('*')) if p.is_file()}
    assert len(actual) == COMMON_MAIN_FILES, f'预期{COMMON_MAIN_FILES}份共享commonMain文件，实际{len(actual)}'
    assert actual == contract['files'], '共享UI文件集合或逐文件SHA-256不一致；必须同步完整合同'
    snapshot = contract['shared_source']
    assert snapshot['common_main_files'] == len(actual)
    assert snapshot['aggregate_sha256'] == common_source_digest(shared), '共享源码聚合摘要与工作树不一致'
    assert snapshot['aggregate_method'] == 'SHA-256 over sorted commonMain/kotlin-relative paths followed by each file byte stream'
    assert contract['shared_ui_commit'].startswith('3594987'), '缺少当前控制面UI合同来源'
    verify_tailnet_api(shared, contract)
    verify_password_display(shared, contract)
    verify_preview_adapter()
    main = (ROOT / 'src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/Main.kt').read_text(encoding='utf-8')
    assert 'localDevice = localDevice' in main and 'LocalDevice(' in main
    print(f'当前共享UI合同一致：{len(actual)}文件；Tailnet接口、密码显隐与媒体授权合同已核对')


if __name__ == '__main__':
    verify_contract()
