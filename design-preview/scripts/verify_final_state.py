# SPDX-License-Identifier: AGPL-3.0-only
"""核对云端实际观测与截图侧车；不复写生产 projection 作为运行证据。"""
import json
from collections import Counter
from pathlib import Path

FIXTURE = json.loads((Path(__file__).resolve().parents[1] / 'qa/fixtures/final-state.json').read_text(encoding='utf-8'))
SCENES = ('devices', 'assist', 'servers', 'mine')
MATRIX_SCENARIOS = ('signed-out', 'success', 'self-only', 'stale-identity', 'devices-empty', 'empty', 'multi-identity')
BUSINESS_MATRIX = {f'{platform}-{scenario}-{scene}': scene for platform in ('android', 'windows')
                   for scenario in MATRIX_SCENARIOS for scene in SCENES}


def expected_state(scenario, next_page=False):
    profiles = [] if scenario in FIXTURE['unsigned_scenarios'] else FIXTURE['profile_scenarios'].get(scenario, FIXTURE['default_profiles'])
    devices = [] if scenario in FIXTURE['empty_device_scenarios'] else [d for d in FIXTURE['devices'] if d['profile_id'] in profiles]
    if next_page and any(d['profile_id'] == FIXTURE['official_next_page']['profile_id'] for d in devices):
        devices.append(FIXTURE['official_next_page'])
    return profiles, devices


def device_signature(devices):
    return sorted((d['profile_id'], d['id'], d['online']) for d in devices)


def verify_observation(observation, platform, scenario):
    assert isinstance(observation, dict), '缺少正式最终快照'
    assert observation['schema_version'] == 1 and observation['source'] == 'compose-snapshot-apply'
    assert observation['evidence_kind'] == 'prototype_demo' and observation['demo'] is True
    assert observation['real_media_evidence'] is False
    assert (observation['platform'], observation['scenario']) == (platform, scenario)
    assert observation['root'] == ('PhoneApp' if platform == 'android' else 'DesktopRoot')
    assert observation['sequence'] > 0 and observation['observed_at_millis'] > 0
    assert len(observation['states']) == 2, '必须观测流收集和页面模型两个独立快照'
    assert sorted(s['slot'] for s in observation['states']) == [0, 1]


def verify_initial_state(observation, platform, scenario):
    verify_observation(observation, platform, scenario)
    profiles, devices = expected_state(scenario, observation.get('official_next_page'))
    for state in observation['states']:
        assert state['account_loaded'] is True and state['account_busy'] is False, '账号刷新尚未完成'
        assert state['engine_ready'] is True and state['tailscale_initialized'] is True
        assert state['tailscale_logged_in'] is False and state['direct_udp'] is False
        assert state['connection_busy'] is False and state['routes_busy'] is False
        for key in ('connection_error_code', 'route_error_code', 'tailscale_error_code'):
            assert state[key] is None, key
        if scenario != 'stale-identity':
            assert state['account_error_code'] is None
        assert state['now_millis'] > 0 and abs(state['now_millis'] / 1000 - state['account_now_seconds']) < 10, '秒/毫秒时钟不一致'
        for key in ('account_device_count', 'projected_device_count', 'phone_device_count', 'desktop_device_count'):
            assert state[key] == len(devices), f'{key} 与成功场景不符'
        assert state['online_device_count'] == sum(d['online'] for d in devices)
        assert device_signature(state['devices']) == device_signature(devices), '投影设备身份或租约在线状态不符'
        assert len({d['key'] for d in state['devices']}) == len(devices), '跨 profile 设备被合并'
        assert sorted(i['id'] for i in state['identities'] if i['valid_at_account_time']) == sorted(profiles)
        assert sorted(state['ordered_identity_ids']) == sorted(profiles)
        assert state['display_identity_id'] == (profiles[0] if profiles else None)
        for profile_id in profiles:
            identity = next(i for i in state['identities'] if i['id'] == profile_id)
            assert identity['status'] == 'Valid' and identity['valid_at_account_time'] is True and identity['valid_at_ui_time'] is True
            assert identity['expires_at_seconds'] is None or identity['expires_at_seconds'] > state['now_millis'] / 1000
            profile = next(p for p in state['profiles'] if p['id'] == profile_id)
            expected = [d for d in devices if d['profile_id'] == profile_id]
            assert profile['server_present'] is True and profile['server_loaded_at_millis'] > 0
            assert profile['control_registered'] is True and profile['control_usable'] is True
            assert profile['control_expires_at_seconds'] > state['now_millis'] / 1000
            assert profile['server_error_code'] is None and profile['control_error_code'] is None
            for key in ('server_device_count', 'account_device_count', 'projected_device_count'):
                assert profile[key] == len(expected), f'{profile_id} 的 {key} 不符'
            actual = [dict(d, online=d['online_at_ui_time']) for d in profile['devices']]
            assert device_signature(actual) == device_signature(expected)
            assert all(d['online_at_ui_time'] == (d['online_flag'] and d['lease_expires_at_seconds'] > state['now_millis'] / 1000) for d in actual)
        assert state['route_target'] is None and state['effective_route_id'] is None, '未选设备却出现默认线路'
        assert state['available_route_count'] == state['dialable_line_count'] == 0, '未选设备却出现可拨候选'


def verify_page_state(data, scene, reference=None):
    scenario, platform = data['scenario'], data['platform']
    verify_initial_state(data['final_state'], platform, scenario)
    page = data['page_state']
    assert page['scene'] == scene and page['root'] == data['root'], '页面身份不一致'
    _, devices = expected_state(scenario, data['final_state'].get('official_next_page'))
    if scene == 'devices':
        assert page['empty_devices'] == (len(devices) == 0)
        assert Counter(c['name'] for c in page['device_cards']) == Counter(d['name'] for d in devices), '页面设备卡片缺失'
        assert all(c['present'] is True for c in page['device_cards'])
        if devices:
            visible = [c for c in page['device_cards'] if c['visible'] is True]
            assert visible and all(c['box']['width'] > 0 and c['box']['height'] > 0 for c in visible), '页面没有可见设备正文'
    if scene == 'servers':
        assert page['empty_routes'] is True, '页面仍显示未绑定设备的线路'
    if reference is not None:
        assert (reference['scenario'], reference['platform'], reference['scene']) == (scenario, platform, scene)
        assert reference['available_route_count'] == 0
        # 静态参考只展示第一页，正式列表还需核对上方已加载的分页设备。
        _, first_page = expected_state(scenario)
        assert device_signature(reference['devices']) == device_signature(first_page), '参考夹具与正式场景不一致'
