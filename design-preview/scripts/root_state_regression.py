# SPDX-License-Identifier: AGPL-3.0-only
"""GitHub hosted Linux 上执行正式根两绿/两红对照；本机只可导入做 Python mock。"""
import argparse
import json
import os
import shutil
import signal
import subprocess
import time
from pathlib import Path
from root_state_regression_evidence import TEST_CLASS, TASK, require, save_json, sha256, verify_phase
from root_state_regression_source import load_context, mutate, prepare, restore

# Gradle 9.7 AbstractTestTask 的 --tests 经 KotlinTest.includePatterns 传给 KotlinKarma。
# KGP 2.4.21 sources.jar：b87cafddffef7eb80e8c43dc4a8bd6168c2554f4124431a82c11c1c3be4d338f
# KotlinTest 默认不因零匹配失败，必须另外逐项核验 XML。
COMMAND = ['bash', './gradlew', '--no-daemon', '--console=plain', '--stacktrace',
           '--no-build-cache', '--rerun-tasks', TASK, '--tests', TEST_CLASS]
PHASE_TIMEOUT = 1200


def stop_process(process):
    if process.poll() is None:
        os.killpg(process.pid, signal.SIGTERM)
        try:
            process.wait(timeout=10)
        except subprocess.TimeoutExpired:
            os.killpg(process.pid, signal.SIGKILL)
            process.wait(timeout=10)


def run_phase(work, evidence, phase):
    target = evidence / phase
    target.mkdir(parents=True)
    preview = work / 'design-preview'
    outputs = {'test-results': preview / 'build/test-results' / TASK,
               'reports': preview / 'build/reports/tests' / TASK}
    require(not any(path.exists() for path in outputs.values()), '拒绝复用上一轮测试报告')
    record = {'phase': phase, 'command': COMMAND, 'cwd': str(preview), 'timeout_seconds': PHASE_TIMEOUT,
              'started_unix': time.time(), 'returncode': None, 'completed': False}
    save_json(target / 'execution.json', record)
    process = None
    try:
        with (target / 'gradle.log').open('wb') as log:
            process = subprocess.Popen(COMMAND, cwd=preview, stdout=log, stderr=subprocess.STDOUT,
                                       start_new_session=True)
            record['returncode'] = process.wait(timeout=PHASE_TIMEOUT)
            record['completed'] = True
    except BaseException as error:
        record['error'] = f'{type(error).__name__}: {error}'
        if process is not None:
            stop_process(process)
            record['returncode'] = process.returncode
        raise
    finally:
        record['finished_unix'] = time.time()
        save_json(target / 'execution.json', record)
        # 移走每轮报告，下一轮必须重新生成；失败和超时也保留已产生的证据。
        for name, path in outputs.items():
            if path.exists():
                shutil.move(str(path), str(target / name))
    result = verify_phase(target, phase, record['returncode'])
    save_json(target / 'verified.json', result)
    print(json.dumps({'phase': phase, 'counts': result['counts']}, ensure_ascii=False), flush=True)
    return result


def contrast(work, evidence, context, runner=run_phase):
    result = {'source_sha': context['source_sha'], 'gitlink': context['gitlink'],
              'run': context['github_run_id'], 'attempt': context['github_run_attempt'],
              'accepted': False, 'phases': {}}
    try:
        result['phases']['positive'] = runner(work, evidence, 'positive')
        result['mutation'] = mutate(work, evidence)
        result['phases']['negative'] = runner(work, evidence, 'negative')
        result['accepted'] = True
    except BaseException as error:
        result['error'] = f'{type(error).__name__}: {error}'
        raise
    finally:
        try:
            result['restoration'] = restore(work, evidence, context)
        except BaseException as error:
            result['accepted'] = False
            result['restoration_error'] = f'{type(error).__name__}: {error}'
            raise
        finally:
            save_json(evidence / 'result.json', result)


def seal(evidence):
    save_json(evidence / 'artifact-hashes.json', {
        path.relative_to(evidence).as_posix(): sha256(path)
        for path in sorted(evidence.rglob('*'))
        if path.is_file() and path.name != 'artifact-hashes.json'
    })


def cloud_only():
    require(os.environ.get('GITHUB_ACTIONS') == 'true' and
            os.environ.get('RUNNER_ENVIRONMENT') == 'github-hosted' and
            os.environ.get('RUNNER_OS') == 'Linux', '执行入口仅允许 GitHub hosted Linux runner')


def interrupted(signum, _frame):
    raise InterruptedError(f'收到信号 {signum}，停止子进程并恢复源码')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['prepare', 'run', 'restore'])
    parser.add_argument('--root', type=Path)
    parser.add_argument('--work', type=Path, required=True)
    parser.add_argument('--evidence', type=Path, required=True)
    args = parser.parse_args()
    cloud_only()
    for signum in (signal.SIGINT, signal.SIGTERM):
        signal.signal(signum, interrupted)
    work, evidence = args.work.resolve(), args.evidence.resolve()
    try:
        if args.action == 'prepare':
            require(args.root is not None, 'prepare 需要 checkout 路径')
            prepare(args.root.resolve(), work, evidence)
        else:
            context = load_context(work, evidence)
            if args.action == 'run':
                contrast(work, evidence, context)
            else:
                restore(work, evidence, context)
    finally:
        if evidence.exists():
            seal(evidence)


if __name__ == '__main__':
    main()
