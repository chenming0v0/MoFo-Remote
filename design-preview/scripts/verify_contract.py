# SPDX-License-Identifier: AGPL-3.0-only
"""检查本轮适配的正式共享源码，避免旧DTO或控件定位静默进入云端验收。"""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def verify_contract():
    contract = json.loads((ROOT / 'shared-ui-contract.json').read_text(encoding='utf-8'))
    shared = ROOT.parent / 'Chenova-Oreach/app/src/commonMain'
    actual = {p.relative_to(shared).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
              for p in sorted(shared.rglob('*')) if p.is_file()}
    changed = sorted(name for name in set(actual) | set(contract['files'])
                     if actual.get(name) != contract['files'].get(name))
    assert not changed, f'共享UI已变化，请先核对DTO/控件并更新原型合同：{changed}'
    assert contract['shared_ui_commit'].startswith('3594987'), '缺少当前控制面UI合同来源'
    main = (ROOT / 'src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/Main.kt').read_text(encoding='utf-8')
    assert 'localDevice = localDevice' in main and 'LocalDevice(' in main
    print(f'当前共享UI合同一致：{len(actual)}文件，基于{contract["shared_ui_commit"][:7]}')


if __name__ == '__main__':
    verify_contract()
