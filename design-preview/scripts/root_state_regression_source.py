# SPDX-License-Identifier: AGPL-3.0-only
"""固定 checkout/gitlink，隔离云端副本，并按原字节恢复两处根声明。"""
import json
import os
import subprocess
from pathlib import Path
from root_state_regression_evidence import require, save_json, sha256

SUBMODULE = 'Chenova-Oreach'
TARGETS = tuple(f'{SUBMODULE}/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/{name}'
                for name in ('phone/PhoneShell.kt', 'desktop/DesktopApp.kt'))
CURRENT = b'val snapshot = runtime.state.collectAsState().value'
OLD = b'val snapshot by runtime.state.collectAsState()'


def git(root, *args):
    return subprocess.check_output(['git', '-C', str(root), *args], text=True, encoding='utf-8').strip()


def tracked_hashes(root):
    result = {}
    for prefix in ('', SUBMODULE + '/'):
        repo = root / prefix
        rows = git(repo, 'ls-files', '--stage', '-z').split('\0')
        for row in filter(None, rows):
            meta, name = row.split('\t', 1)
            if not meta.startswith('160000 '):
                result[prefix + name] = sha256(repo / name)
    return result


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
    before = tracked_hashes(root)
    require(tracked_hashes(work) == before, '隔离副本内容与 checkout 不一致')
    save_json(evidence / 'source-hashes.json', before)
    for name in TARGETS:
        raw = (work / name).read_bytes()
        require(raw.count(CURRENT) == 1 and OLD not in raw, f'快照声明不符合修复基线：{name}')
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
    before = json.loads((evidence / 'source-hashes.json').read_text(encoding='utf-8'))
    require(tracked_hashes(work) == before, '变异前源码已偏离正向来源')
    records = {}
    for name in TARGETS:
        original = evidence / 'originals' / name
        require(sha256(original) == before[name], f'原字节备份摘要不匹配：{name}')
        raw = original.read_bytes()
        require(raw.count(CURRENT) == 1 and OLD not in raw, f'变异匹配不唯一：{name}')
        (work / name).write_bytes(raw.replace(CURRENT, OLD, 1))
        records[name] = {'original_sha256': before[name], 'mutated_sha256': sha256(work / name)}
    after = tracked_hashes(work)
    require({name for name in before if before[name] != after[name]} == set(TARGETS), '变异超出两处声明')
    save_json(evidence / 'mutation.json', records)
    (evidence / 'mutation.diff').write_text(git(work / SUBMODULE, 'diff', '--no-ext-diff') + '\n', encoding='utf-8')
    return records


def restore(work, evidence, context):
    before = json.loads((evidence / 'source-hashes.json').read_text(encoding='utf-8'))
    restored = {}
    for name in TARGETS:
        original = evidence / 'originals' / name
        require(sha256(original) == before[name], f'拒绝使用损坏的原字节备份：{name}')
        (work / name).write_bytes(original.read_bytes())
        restored[name] = sha256(work / name)
    # hash 同时核对整个根仓和共享子模块；Git diff 覆盖内容、模式及 gitlink。
    errors = []
    for label, root in (('isolated', work), ('checkout', Path(context['checkout']))):
        try:
            require(tracked_hashes(root) == before, f'{label} 来源摘要发生变化')
            provenance(root, context['source_sha'])
            for name, repo in (('root', root), ('shared', root / SUBMODULE)):
                diff = git(repo, 'diff', 'HEAD', '--no-ext-diff', '--binary')
                (evidence / f'restored-{label}-{name}.diff').write_text(diff, encoding='utf-8')
                require(not diff, f'{label}/{name} Git diff 非空')
        except (ValueError, OSError, subprocess.CalledProcessError) as error:
            errors.append(str(error))
    record = {'restored': not errors, 'files': restored, 'source_hashes_sha256': sha256(evidence / 'source-hashes.json'),
              'source_sha': context['source_sha'], 'gitlink': context['gitlink'], 'errors': errors}
    save_json(evidence / 'restoration.json', record)
    require(not errors, '; '.join(errors))
    return record
