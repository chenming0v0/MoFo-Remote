# SPDX-License-Identifier: AGPL-3.0-only
"""逐套核对正式根用例与命名截图，禁止用总数量掩盖某组未运行。"""
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def verify_suite(data, results):
    manifest = json.loads((ROOT / 'qa/acceptance-manifest.json').read_text(encoding='utf-8'))
    counts = Counter()

    def visit(suite):
        for spec in suite.get('specs', []):
            tests = spec['tests']
            assert spec['ok'] and len(tests) == 1, f'用例没有唯一成功执行：{spec["title"]}'
            test = tests[0]
            assert test['expectedStatus'] == 'passed' and test['status'] == 'expected', spec['title']
            assert len(test['results']) == 1 and test['results'][0]['status'] == 'passed', spec['title']
            counts[Path(spec['file']).name] += 1
        for child in suite.get('suites', []):
            visit(child)

    visit(data)
    assert dict(counts) == manifest['tests_per_suite'], f'用例集合变化：{dict(counts)}'
    stats = data['stats']
    assert stats['expected'] == sum(counts.values()) and all(stats.get(k, 0) == 0 for k in ('unexpected', 'skipped', 'flaky')), stats
    for name in manifest['required_app_screenshots']:
        matches = list(results.rglob(name + '.png'))
        assert len(matches) == 1, f'命名截图缺失或重复：{name}'
        assert matches[0].with_suffix('.metadata.json').is_file(), f'截图缺少来源侧车：{name}'
    return {'tests_per_suite': dict(counts), 'required_app_screenshots': len(manifest['required_app_screenshots'])}
