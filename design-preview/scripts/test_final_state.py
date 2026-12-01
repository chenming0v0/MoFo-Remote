# SPDX-License-Identifier: AGPL-3.0-only
"""使用合成观测验证门禁拒绝坏证据，不把夹具当 Kotlin 运行结果。"""
import copy
import unittest
from verify_final_state import expected_state, verify_initial_state, verify_page_state


def observation(scenario='success', platform='android'):
    profiles, devices = expected_state(scenario)
    state = {
        'slot': 0, 'now_millis': 1_000_000, 'account_now_seconds': 1000,
        'account_loaded': True, 'account_busy': False, 'account_error_code': None,
        'display_identity_id': profiles[0] if profiles else None, 'ordered_identity_ids': profiles,
        'identities': [{'id': p, 'status': 'Valid', 'expires_at_seconds': 2000,
                        'valid_at_account_time': True, 'valid_at_ui_time': True} for p in profiles],
        'profiles': [{'id': p, 'server_present': True, 'server_loaded_at_millis': 999_000,
                      'server_error_code': None, 'control_registered': True, 'control_usable': True,
                      'control_expires_at_seconds': 2000, 'control_error_code': None,
                      **{key: sum(d['profile_id'] == p for d in devices) for key in
                         ('server_device_count', 'account_device_count', 'projected_device_count')},
                      'devices': [dict(d, online_at_ui_time=d['online'], online_flag=True,
                                       lease_expires_at_seconds=2000 if d['online'] else 900)
                                  for d in devices if d['profile_id'] == p]} for p in profiles],
        **{key: len(devices) for key in ('account_device_count', 'projected_device_count', 'phone_device_count', 'desktop_device_count')},
        'online_device_count': sum(d['online'] for d in devices),
        'devices': [dict(d, key=d['profile_id'] + ':' + d['id']) for d in devices],
        'engine_ready': True, 'direct_udp': False, 'tailscale_initialized': True, 'tailscale_logged_in': False,
        'connection_busy': False, 'routes_busy': False, 'connection_error_code': None,
        'route_error_code': None, 'tailscale_error_code': None,
        'route_target': None, 'effective_route_id': None, 'available_route_count': 0, 'dialable_line_count': 0,
    }
    second = copy.deepcopy(state); second['slot'] = 1
    return {'schema_version': 1, 'source': 'compose-snapshot-apply', 'evidence_kind': 'prototype_demo',
            'demo': True, 'real_media_evidence': False, 'platform': platform, 'scenario': scenario,
            'root': 'PhoneApp' if platform == 'android' else 'DesktopRoot',
            'sequence': 5, 'observed_at_millis': 1_000_100, 'states': [state, second]}


def metadata(scenario='success', scene='devices'):
    state = observation(scenario)
    _, devices = expected_state(scenario)
    return {'scenario': scenario, 'platform': 'android', 'root': 'PhoneApp', 'final_state': state,
            'page_state': {'scene': scene, 'root': 'PhoneApp', 'empty_devices': not devices,
                           'empty_routes': scene == 'servers',
                           'device_cards': [dict(name=d['name'], present=True, visible=True,
                                                 box={'x': 10, 'y': 100, 'width': 360, 'height': 96}) for d in devices]}}


class FinalStateGateTests(unittest.TestCase):
    def test_all_initial_scenarios_and_both_roots(self):
        for scenario in ('success', 'signed-out', 'self-only', 'stale-identity', 'devices-empty', 'empty', 'multi-identity'):
            for platform in ('android', 'windows'):
                with self.subTest(scenario=scenario, platform=platform):
                    verify_initial_state(observation(scenario, platform), platform, scenario)

    def test_rejects_empty_projection_busy_error_and_clock_mismatch(self):
        for key, bad in (('account_busy', True), ('account_loaded', False), ('projected_device_count', 0),
                         ('phone_device_count', 0), ('desktop_device_count', 0), ('online_device_count', 4),
                         ('account_now_seconds', 1_000_000), ('connection_error_code', 'invalid_response')):
            with self.subTest(field=key):
                value = observation(); value['states'][1][key] = bad
                with self.assertRaises(AssertionError): verify_initial_state(value, 'android', 'success')

    def test_rejects_missing_model_observation(self):
        value = observation(); value['states'].pop()
        with self.assertRaises(AssertionError): verify_initial_state(value, 'android', 'success')

    def test_rejects_failed_server_after_successful_list(self):
        value = observation(); value['states'][1]['profiles'][0]['server_error_code'] = 'invalid_response'
        with self.assertRaises(AssertionError): verify_initial_state(value, 'android', 'success')

    def test_rejects_identity_expired_between_account_and_ui(self):
        value = observation(); value['states'][1]['identities'][0]['expires_at_seconds'] = 900
        with self.assertRaises(AssertionError): verify_initial_state(value, 'android', 'success')

    def test_rejects_cross_profile_merge(self):
        value = observation('multi-identity'); value['states'][1]['devices'][-1]['key'] = value['states'][1]['devices'][-3]['key']
        with self.assertRaises(AssertionError): verify_initial_state(value, 'android', 'multi-identity')

    def test_rejects_incorrect_lease_units(self):
        value = observation(); value['states'][1]['profiles'][0]['devices'][1]['lease_expires_at_seconds'] = 900_000
        with self.assertRaises(AssertionError): verify_initial_state(value, 'android', 'success')

    def test_signed_out_rejects_capability_default_route_or_dialable_line(self):
        for key, bad in (('direct_udp', True), ('effective_route_id', 'direct'), ('available_route_count', 1), ('dialable_line_count', 1)):
            with self.subTest(field=key):
                value = observation('signed-out'); value['states'][0][key] = bad
                with self.assertRaises(AssertionError): verify_initial_state(value, 'android', 'signed-out')

    def test_success_requires_real_cards_beyond_snapshot(self):
        data = metadata(); verify_page_state(data, 'devices')
        data['page_state']['device_cards'] = []
        with self.assertRaises(AssertionError): verify_page_state(data, 'devices')

    def test_rejects_no_visible_card_and_wrong_empty_hero(self):
        data = metadata()
        for card in data['page_state']['device_cards']: card['visible'] = False
        with self.assertRaises(AssertionError): verify_page_state(data, 'devices')
        data = metadata(); data['page_state']['empty_devices'] = True
        with self.assertRaises(AssertionError): verify_page_state(data, 'devices')

    def test_valid_empty_scene_and_unsigned_line_page(self):
        verify_page_state(metadata('devices-empty'), 'devices')
        verify_page_state(metadata('signed-out', 'servers'), 'servers')

    def test_reference_must_agree_with_actual_scenario(self):
        data = metadata(); _, devices = expected_state('success')
        reference = {'scenario': 'success', 'platform': 'android', 'scene': 'devices', 'devices': devices, 'available_route_count': 0}
        verify_page_state(data, 'devices', reference)
        reference['devices'] = []
        with self.assertRaises(AssertionError): verify_page_state(data, 'devices', reference)


if __name__ == '__main__':
    unittest.main(verbosity=2)
