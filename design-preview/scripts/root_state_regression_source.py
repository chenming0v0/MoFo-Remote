# SPDX-License-Identifier: AGPL-3.0-only
"""固定 checkout/gitlink，隔离云端副本，并按原字节恢复两处根声明。"""
import json
import os
import subprocess
from pathlib import Path
from root_state_regression_evidence import require, save_json

SUBMODULE = 'Chenova-Oreach'
TARGETS = tuple(f'{SUBMODULE}/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/{name}'
                for name in ('phone/PhoneShell.kt', 'desktop/DesktopApp.kt'))
CURRENT = b'val snapshot = runtime.state.collectAsState().value'
# 根组件配置弹窗时也会读取 snapshot.hostProtected，恢复委托写法仍会触发重组。
# 保持流收集活跃，只让同一运行时的页面始终使用首次组合的快照。
FROZEN = b'val snapshot = runtime.state.collectAsState().let { collected -> remember(runtime) { collected.value } }'


def git(root, *args):
    return subprocess.check_output(['git', '-C', str(root), *args], text=True, encoding='utf-8').strip()


def provenance(root, expected):
    require(git(root, 'rev-parse', 'HEAD') == expected, 'checkout 与 GITHUB_SHA 不符')
    linked = git(root, 'ls-tree', 'HEAD', SUBMODULE).split()[2]
    require(git(root / SUBMODULE, 'rev-parse', 'HEAD') == linked, '子模块 HEAD 不等于 gitlink')
    for repo in (root, root / SUBMODULE):
        require(not git(repo, 'status', '--porcelain', '--untracked-files=no'), f'来源存在已跟踪修改：{repo}')
    return {'source_sha': expected, 'gitlink': linked,
            'source_tree': git(root, 'rev-parse', 'HEAD^{tree}')}


def prepare(root, work, evidence):
    require(not work.exists(), '隔离副本必须是全新目录')
    require(not work.is_relative_to(root) and not evidence.is_relative_to(root), '副本与证据必须位于 checkout 外')
    expected = os.environ['GITHUB_SHA']
    source = provenance(root, expected)
    source.update({key.lower(): os.environ.get(key) for key in
                   ('GITHUB_REPOSITORY', 'GITHUB_REF', 'GITHUB_RUN_ID', 'GITHUB_RUN_ATTEMPT',
                    'GITHUB_WORKFLOW_REF', 'GITHUB_WORKFLOW_SHA')})
    source.update({'checkout': str(root), 'work': str(work), 'evidence': str(evidence)})
    save_json(evidence / 'source.json', source)
    subprocess.run(['git', 'clone', '--no-hardlinks', '--no-checkout', '--', str(root), str(work)], check=True)
    git(work, 'checkout', '--detach', expected)
    subprocess.run(['git', 'clone', '--no-hardlinks', '--no-checkout', '--',
                    str(root / SUBMODULE), str(work / SUBMODULE)], check=True)
    git(work / SUBMODULE, 'checkout', '--detach', source['gitlink'])
    provenance(work, expected)
    for name in TARGETS:
        raw = (work / name).read_bytes()
        require(raw.count(CURRENT) == 1 and FROZEN not in raw, f'快照声明不符合修复基线：{name}')
        target = evidence / 'originals' / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(raw)
    save_json(evidence / 'prepared.json', source)
    return source


def load_context(work, evidence):
    context = json.loads((evidence / 'prepared.json').read_text(encoding='utf-8'))
    require(context['work'] == str(work) and context['evidence'] == str(evidence), '副本或证据路径不一致')
    require(context['source_sha'] == os.environ['GITHUB_SHA'] and
            context['github_run_id'] == os.environ['GITHUB_RUN_ID'] and
            context['github_run_attempt'] == os.environ['GITHUB_RUN_ATTEMPT'], '来源不是本次运行/attempt')
    return context


def mutate(work, evidence):
    records = {}
    for name in TARGETS:
        original = evidence / 'originals' / name
        raw = original.read_bytes()
        require((work / name).read_bytes() == raw, f'变异前源码已偏离正向来源：{name}')
        require(raw.count(CURRENT) == 1 and FROZEN not in raw, f'变异匹配不唯一：{name}')
        (work / name).write_bytes(raw.replace(CURRENT, FROZEN, 1))
        records[name] = {'from': CURRENT.decode(), 'to': FROZEN.decode()}
    # 改动范围以 Git 视角核对：根仓保持干净，共享子模块只许变两处声明。
    require(not git(work, 'status', '--porcelain', '--untracked-files=no', '--ignore-submodules=all'), '变异触及根仓')
    changed = set(git(work / SUBMODULE, 'diff', '--name-only').splitlines())
    require(changed == {name.removeprefix(SUBMODULE + '/') for name in TARGETS}, '变异超出两处声明')
    save_json(evidence / 'mutation.json', records)
    (evidence / 'mutation.diff').write_text(git(work / SUBMODULE, 'diff', '--no-ext-diff') + '\n', encoding='utf-8')
    return records


def restore(work, evidence, context):
    restored = {}
    for name in TARGETS:
        original = evidence / 'originals' / name
        (work / name).write_bytes(original.read_bytes())
        restored[name] = (work / name).read_bytes() == original.read_bytes()
    # Git diff 同时核对整个根仓和共享子模块，覆盖内容、模式及 gitlink。
    errors = []
    for label, root in (('isolated', work), ('checkout', Path(context['checkout']))):
        try:
            provenance(root, context['source_sha'])
            for name, repo in (('root', root), ('shared', root / SUBMODULE)):
                diff = git(repo, 'diff', 'HEAD', '--no-ext-diff', '--binary')
                (evidence / f'restored-{label}-{name}.diff').write_text(diff, encoding='utf-8')
                require(not diff, f'{label}/{name} Git diff 非空')
        except (ValueError, OSError, subprocess.CalledProcessError) as error:
            errors.append(str(error))
    record = {'restored': not errors, 'files': restored,
              'source_sha': context['source_sha'], 'gitlink': context['gitlink'], 'errors': errors}
    save_json(evidence / 'restoration.json', record)
    require(not errors, '; '.join(errors))
    return record
