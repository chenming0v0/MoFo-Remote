# SPDX-License-Identifier: AGPL-3.0-only
"""核对云端交互、演示媒体证据及交付物凭据脱敏。"""
import json
from io import BytesIO
from pathlib import Path
from zipfile import BadZipFile, ZipFile

MIN_INTERACTIONS = 41
MIN_APP_GROUPS = 40
SYNTHETIC_PASSWORDS = tuple(
    b'_'.join((b'SYNTHETIC', b'127', suffix))
    for suffix in (b'OFFICIAL', b'SELF_HOSTED', b'LOGIN')
)
LEGACY_PASSWORD_LITERAL = b'demo-' + b'password'
SYNTHETIC_AUTH_KEYS = (b'demo-only-' + b'auth-key',)

def verify_password_redaction(results: Path, additional_paths=()):
    files = [path for path in results.rglob('*') if path.is_file()]
    summaries = [path for path in files if path.name == 'results.json']
    assert len(summaries) == 1, f'预期一个 Playwright 运行摘要，实际{len(summaries)}'
    for value in additional_paths:
        path = Path(value)
        if path.is_dir():
            files.extend(candidate for candidate in path.rglob('*') if candidate.is_file())
        elif path.is_file():
            files.append(path)

    def inspect(label: str, payload: bytes, name: str):
        assert LEGACY_PASSWORD_LITERAL not in payload, f'QA证据残留旧密码字面值：{label}'
        assert not any(marker in payload for marker in (*SYNTHETIC_PASSWORDS, *SYNTHETIC_AUTH_KEYS)), (
            f'QA证据、trace或截图元数据包含合成口令或Auth Key：{label}'
        )
        if name == 'demo-dto.json':
            check_redacted(json.loads(payload.decode('utf-8')))
        elif name == 'interactions.jsonl':
            for line in payload.decode('utf-8').splitlines():
                if line:
                    check_redacted(json.loads(line))
        elif name.endswith('.trace'):
            for line in payload.decode('utf-8').splitlines():
                if line:
                    check_trace_redacted(json.loads(line))
        if name.lower().endswith('.zip'):
            try:
                with ZipFile(BytesIO(payload)) as archive:
                    for entry in archive.namelist():
                        if not entry.endswith('/'):
                            inspect(f'{label}!{entry}', archive.read(entry), entry.rsplit('/', 1)[-1])
            except BadZipFile as error:
                raise AssertionError(f'QA/交付 ZIP 证据无效：{label}') from error

    for path in files:
        inspect(path.as_posix(), path.read_bytes(), path.name)

def check_trace_redacted(value):
    if isinstance(value, dict):
        for key, item in value.items():
            if key in {'token', 'access_token', 'device_token', 'password', 'auth_key'}:
                assert item in (None, '[redacted]'), f'trace中包含未脱敏凭据字段：{key}'
            else:
                check_trace_redacted(item)
    elif isinstance(value, list):
        for item in value:
            check_trace_redacted(item)


def verify_interactions(results: Path):
    journals = sorted(results.rglob('interactions.jsonl'))
    assert len(journals) >= MIN_INTERACTIONS, (
        f'至少需要{MIN_INTERACTIONS}组逐动作证据，实际{len(journals)}'
    )
    app_groups = 0
    for journal in journals:
        entries = [json.loads(line) for line in journal.read_text(encoding='utf-8').splitlines() if line]
        clicks = [entry for entry in entries if entry['action'] == 'click']
        if not clicks:
            # 外框用例只操作普通HTML，必须有双平台截图证明它不是漏掉的应用用例。
            assets = [entry for entry in entries if entry['action'] == 'asset-capture']
            if assets:
                assert all(e['entry'] in {'glyphs', 'images'} for e in assets), journal
                assert list(journal.parent.glob('*.metadata.json')) and list(journal.parent.glob('*.png')), journal
            else:
                assert (journal.parent / 'dual-platform.png').is_file(), journal
            continue
        app_groups += 1
        assert all(entry['geometry']['point']['canvasHit'] for entry in clicks), journal
        events = [entry for entry in entries if entry['action'] == 'browser-event']
        pointers = [event for event in events if event['type'] == 'pointerdown' and event['target']['tag'] == 'CANVAS' and event['trusted']]
        assert len(pointers) >= len(clicks), f'真实Canvas pointerdown不足：{journal}'
        wheels = [entry for entry in entries if entry['action'] == 'wheel']
        assert all(entry['point']['canvasHit'] for entry in wheels), f'滚轮未命中Canvas：{journal}'
        native_wheels = [event for event in events if event['type'] == 'wheel' and event['target']['tag'] == 'CANVAS' and event['trusted']]
        assert len(native_wheels) >= len(wheels), f'真实Canvas wheel不足：{journal}'
        inputs = [entry for entry in entries if entry['action'] == 'input-accepted']
        native_inputs = [event for event in events if event['type'] == 'beforeinput' and event['trusted']]
        assert len(native_inputs) >= len(inputs), f'真实键盘输入不足：{journal}'
        calls_path = journal.parent / 'demo-dto.json'
        calls = json.loads(calls_path.read_text(encoding='utf-8'))
        assert calls and any(call['operation'] == 'info' for call in calls), calls_path
        for call in calls:
            check_redacted(call)
            check_demo_evidence(call)
    assert app_groups >= MIN_APP_GROUPS, f'至少需要{MIN_APP_GROUPS}组应用交互，实际{app_groups}'
    verify_password_redaction(results)


def check_demo_evidence(call):
    assert call.get('evidence_kind') == 'prototype_demo', 'DTO记录缺少原型演示标记'
    assert call.get('demo') is True, 'DTO记录缺少演示状态'
    assert call.get('real_media_evidence') is False, '演示DTO不得作为真实媒体证据'
    operation = call.get('operation')
    response = call.get('response') or {}
    if operation == 'tailnet_media' and response.get('grant') == 'media_session':
        assert response.get('media_ready') is False, '演示批准不得宣称媒体已就绪'
    if operation == 'media.snapshot':
        stats = response.get('statistics') or {}
        assert response.get('phase') not in {'streaming', 'host_active'}, '演示媒体不得报告播放或主机活动'
        assert stats.get('frames_presented') == 0, '演示媒体帧计数必须为0'
        assert stats.get('audio_frames_played') == 0, '演示音频帧计数必须为0'
        assert stats.get('last_presented_monotonic_us') is None, '演示媒体不得提供呈现时钟'
    if operation == 'media.events':
        assert response.get('events') == [], '演示媒体不得生成真实媒体事件或首帧证据'
        assert response.get('latest_seq') == 0, '演示媒体事件序号必须保持空序列'


def check_redacted(value):
    if isinstance(value, dict):
        for key, item in value.items():
            if key in {'token', 'access_token', 'device_token', 'password', 'auth_key', 'invite', 'message', 'admission_secret'}:
                assert item == '[redacted]', f'接口证据包含未脱敏字段：{key}'
            else:
                check_redacted(item)
    elif isinstance(value, list):
        for item in value:
            check_redacted(item)
