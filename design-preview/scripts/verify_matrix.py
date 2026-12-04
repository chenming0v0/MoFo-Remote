# SPDX-License-Identifier: AGPL-3.0-only
"""核对新根截图、参考来源、图集及真实共享测试报告，不宣称像素通过。"""
import json
import struct
import xml.etree.ElementTree as ET
from pathlib import Path
from verify_final_state import BUSINESS_MATRIX, verify_observation, verify_page_state

ROOT = Path(__file__).resolve().parents[1]
SIZES = {'phone': ('android', 390, 844), 'landscape': ('android', 844, 390),
         'desktop': ('windows', 1440, 900), 'compact': ('windows', 960, 640)}


def png_size(path):
    raw = path.read_bytes()
    assert raw[:8] == b'\x89PNG\r\n\x1a\n', path
    return struct.unpack('>II', raw[16:24])


def verify_binding(metadata, info):
    for key in ('root_commit', 'oreach_commit', 'run_id', 'run_attempt'):
        assert metadata[key] == info[key], f'截图来源不一致：{key}'
    assert metadata['shared_sources_sha256'] == info['shared_source_snapshot']['sha256']


def verify_matrix(results, info):
    metadata = list(results.rglob('*.metadata.json'))
    assert metadata, '缺少截图来源侧车'
    for path in metadata:
        data = json.loads(path.read_text(encoding='utf-8'))
        verify_binding(data, info)
        expected_root = 'PrototypeAssets' if data['entry'] in ('glyphs', 'images') else 'PhoneApp' if data['platform'] == 'android' else 'DesktopRoot'
        assert data['root'] == expected_root, '禁止旧根或其他入口充当正式截图'
        if data['entry'] == 'app':
            verify_observation(data['final_state'], data['platform'], data['scenario'])
            if data['name'] in BUSINESS_MATRIX:
                verify_page_state(data, BUSINESS_MATRIX[data['name']])
        assert png_size(path.with_name(data['name'] + '.png')) == (data['viewport']['width'], data['viewport']['height'])
    comparisons = {}
    source = json.loads((ROOT / 'reference/source-manifest.json').read_text(encoding='utf-8'))
    for path in results.rglob('*-comparison.json'):
        data = json.loads(path.read_text(encoding='utf-8')); verify_binding(data, info)
        assert data['reference_source'] == source, '参考素材来源不一致'
        verify_page_state(data, data['scene'], data['reference_state'])
        assert data['verdict'] == 'review-required' and data['pixel_pass'] is False, '未人工审图不得标像素通过'
        key = path.name.removesuffix('-comparison.json')
        assert key not in comparisons, key
        comparisons[key] = data
        for image in ('app_image', 'reference_image', 'difference_image'):
            assert png_size(path.parent / data[image]) == (data['viewport']['width'], data['viewport']['height'])
    required = {f'{size}-{theme}-{scenario}-{scene}' for size in SIZES for theme in ('Dark','Light')
                for scenario in ('signed-out','success') for scene in ('devices','assist','servers','mine')}
    assert set(comparisons) == required, f'参考对照缺失：{required - set(comparisons)}'
    for key, data in comparisons.items():
        size = SIZES[key.split('-')[0]]
        assert (data['platform'], data['viewport']['width'], data['viewport']['height']) == size
    glyphs = json.loads((ROOT / 'qa/glyphs.json').read_text())
    assert len(glyphs) == 74 and len(set(glyphs)) == 74 and glyphs[-1] == 'android'
    captures = [json.loads(line) for p in results.rglob('interactions.jsonl') for line in p.read_text(encoding='utf-8').splitlines() if line]
    captures = [c for c in captures if c['action'] == 'asset-capture']
    for theme in ('Dark','Light'):
        names = [n for c in captures if c['entry'] == 'glyphs' and c['theme'] == theme for n in c['glyphs']]
        assert sorted(names) == sorted(glyphs), f'{theme}图集缺失、重复或混入未知图标'
        for index in range(13):
            assert len(list(results.rglob(f'glyphs-{theme}-{index}.png'))) == 1
        for platform in ('android','windows'):
            assert len(list(results.rglob(f'images-{platform}-{theme}.png'))) == 1
    return {'comparisons': len(comparisons), 'glyphs_per_theme': len(glyphs), 'pixel_review': 'required'}


def verify_domain_results():
    directory = ROOT / 'build/test-results/wasmJsBrowserTest'
    reports = sorted(directory.glob('*.xml'))
    assert reports, '缺少 wasmJsBrowserTest 的实际共享测试 XML'
    classes = set(); count = 0
    for path in reports:
        tree = ET.parse(path)
        for case in tree.findall('.//testcase'):
            assert case.find('failure') is None and case.find('error') is None and case.find('skipped') is None, path
            count += 1; classes.add(case.attrib.get('classname', '').split('.')[-1])
    required = set(json.loads((ROOT / 'shared-ui-contract.json').read_text())['required_test_classes'])
    required |= {'PreviewFinalStateTest', 'PreviewObservationTest', 'DemoPreconnectConfigurationTest', 'DemoPreconnectRuntimeTest',
                 'DemoPreconnectApprovalTest'}
    assert count > 0 and required <= classes, f'共享业务测试未完整执行：{required - classes}'
    return {'testcases': count, 'classes': sorted(classes), 'runner': 'wasmJsBrowserTest'}
