# SPDX-License-Identifier: AGPL-3.0-only
"""交付前核对每组通过结果、正式共源UI点击/键盘证据及脱敏接口记录。"""
import json
from pathlib import Path


def verify_interactions(results: Path):
    journals = sorted(results.rglob('interactions.jsonl'))
    assert len(journals) == 31, f'预期31组逐动作证据，实际{len(journals)}'
    app_groups = 0
    for journal in journals:
        entries = [json.loads(line) for line in journal.read_text(encoding='utf-8').splitlines() if line]
        clicks = [e for e in entries if e['action'] == 'click']
        if not clicks:
            # 外框用例只操作普通HTML，必须有双平台截图证明它不是漏掉的应用用例。
            assert (journal.parent / 'dual-platform.png').is_file(), journal
            continue
        app_groups += 1
        assert all(e['geometry']['point']['canvasHit'] for e in clicks), journal
        events = [e for e in entries if e['action'] == 'browser-event']
        pointers = [e for e in events if e['type'] == 'pointerdown' and e['target']['tag'] == 'CANVAS' and e['trusted']]
        assert len(pointers) >= len(clicks), f'真实Canvas pointerdown不足：{journal}'
        wheels = [e for e in entries if e['action'] == 'wheel']
        assert all(e['point']['canvasHit'] for e in wheels), f'滚轮未命中Canvas：{journal}'
        native_wheels = [e for e in events if e['type'] == 'wheel' and e['target']['tag'] == 'CANVAS' and e['trusted']]
        assert len(native_wheels) >= len(wheels), f'真实Canvas wheel不足：{journal}'
        inputs = [e for e in entries if e['action'] == 'input-accepted']
        native_inputs = [e for e in events if e['type'] == 'beforeinput' and e['trusted']]
        assert len(native_inputs) >= len(inputs), f'真实键盘输入不足：{journal}'
        calls_path = journal.parent / 'demo-dto.json'
        calls = json.loads(calls_path.read_text(encoding='utf-8'))
        assert calls and any(c['operation'] == 'info' for c in calls), calls_path
        for call in calls:
            check_redacted(call)
    assert app_groups == 30, f'预期30组应用交互，实际{app_groups}'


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
