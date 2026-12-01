# SPDX-License-Identifier: AGPL-3.0-only
"""只接受正式双端根的两绿灯，以及首轮运行态前进、页面槽停滞的两红灯。"""
import hashlib
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

TASK = 'wasmJsBrowserTest'
TEST_CLASS = 'io.github.chenming0v0.oreach.preview.ComposeRootStateRegressionTest'
XML_CLASS = f'{TASK}.{TEST_CLASS}'
METHODS = {
    'phoneRootPropagatesTwoAsyncUpdatesAfterFirstComposition': 'android',
    'desktopRootPropagatesTwoAsyncUpdatesAfterFirstComposition': 'windows',
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def save_json(path, value):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n',
                          encoding='utf-8', newline='\n')


def first_stage(state):
    # 与 334 的 RootStateStage 完全对应；不把固定 slot 编号当作运行态身份。
    expected = {
        'account_loaded': True, 'account_busy': True, 'engine_ready': True,
        'ordered_identity_ids': ['1'], 'display_identity_id': '1',
        'account_device_count': 2, 'projected_device_count': 2,
        'phone_device_count': 2, 'desktop_device_count': 2, 'tailscale_initialized': False,
    }
    return all(type(state.get(key)) is type(value) and state[key] == value
               for key, value in expected.items())


def stalled_page(failure, platform):
    marker = f'{platform}：家庭账号 继续传播到正式页面模型槽；观测='
    # 只读 failure 自身；system-out 或另一个异常中的断言文字不能冒充本项失败。
    message = failure.get('message', '')
    require(marker in message, f'{platform} 不是首轮页面模型槽断言')
    require('AssertionError' in failure.get('type', '') or message.startswith('AssertionError:'),
            f'{platform} 不是断言失败')
    states, _ = json.JSONDecoder().raw_decode(message.split(marker, 1)[1])
    require(isinstance(states, list) and len(states) == 2 and all(isinstance(s, dict) for s in states),
            '负向断言缺少独立双槽观测')
    require(sorted(s.get('slot', -1) for s in states) == [0, 1], '双槽身份缺失或重复')
    progressed = [s for s in states if first_stage(s)]
    require(len(progressed) == 1, '必须恰有一个运行态槽到达首轮，页面槽仍停滞')
    return {'assertion': marker[:-4], 'runtime_slot': progressed[0]['slot'],
            'stalled_slot': next(s['slot'] for s in states if not first_stage(s)), 'states': states}


def verify_phase(directory, phase, returncode):
    directory = Path(directory)
    require(phase in {'positive', 'negative'}, '未知对照阶段')
    negative = phase == 'negative'
    require(returncode == (1 if negative else 0), f'{phase} Gradle 退出码异常：{returncode}')
    log_path = directory / 'gradle.log'
    require(log_path.is_file() and log_path.stat().st_size > 0, '缺少 Gradle 日志')
    log = log_path.read_text(encoding='utf-8', errors='replace')
    task_lines = re.findall(r'^> Task :wasmJsBrowserTest([^\n]*)$', log, re.M)
    # plain 控制台可能先输出任务标题，再在断言失败后输出同任务的 FAILED 行。
    allowed = (['FAILED'], ['', 'FAILED']) if negative else ([''],)
    require([line.strip() for line in task_lines] in allowed,
            '目标测试必须实际执行一次，不能来自缓存、跳过或 NO-SOURCE')
    failed_tasks = re.findall(r'^> Task (\S+) FAILED\s*$', log, re.M)
    require(failed_tasks == ([':wasmJsBrowserTest'] if negative else []), '存在其它 Gradle 任务失败')
    require(('BUILD FAILED' if negative else 'BUILD SUCCESSFUL') in log, '缺少 Gradle 完成标志')
    if negative:
        require('There were failing tests.' in log, '负向退出没有指向已执行的测试断言')
        failures = re.findall(r"^Execution failed for task '([^']+)'\.", log, re.M)
        require(failures == [':wasmJsBrowserTest'], '负向构建失败原因不唯一或不属于目标测试')
    xmls = sorted((directory / 'test-results').glob('*.xml'))
    require(len(xmls) == 1, f'必须只有目标类的一份新 XML，实际 {len(xmls)} 份')
    suite = ET.parse(xmls[0]).getroot()
    require(suite.tag == 'testsuite' and suite.get('name') == XML_CLASS, 'XML 来源不是正式根回归类')
    expected_counts = {'tests': 2, 'failures': 2 if negative else 0, 'errors': 0, 'skipped': 0}
    require(all(suite.get(key) == str(value) for key, value in expected_counts.items()), 'XML 计数不符')
    cases = suite.findall('testcase')
    require(len(cases) == 2, '必须有两项实际 testcase')
    seen, records = set(), []
    for case in cases:
        name = case.get('name', '')
        method = name.split('[', 1)[0]
        require(method in METHODS and method not in seen and case.get('classname') == XML_CLASS,
                f'用例重复或来源错误：{name}')
        require(re.fullmatch(re.escape(method) + r'\[wasmJs,\s*browser,\s*ChromeHeadless[^,\]]+,\s*Linux[^\]]+\]', name),
                f'缺少实际 Wasm Chromium 用例后缀：{name}')
        seen.add(method)
        require(case.find('skipped') is None and case.find('error') is None, '不接受跳过或执行错误')
        failed = case.findall('failure')
        require(len(failed) == (1 if negative else 0), '每项 failure 数与对照阶段不符')
        record = {'name': name, 'platform': METHODS[method], 'status': 'failed' if negative else 'passed'}
        if negative:
            record.update(stalled_page(failed[0], METHODS[method]))
        records.append(record)
    return {'phase': phase, 'returncode': returncode, 'counts': expected_counts, 'cases': records,
            'log_sha256': sha256(log_path), 'xml_sha256': {p.name: sha256(p) for p in xmls}}
