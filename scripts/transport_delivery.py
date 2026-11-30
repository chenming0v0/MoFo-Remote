#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""验证六通道传输发布证据与已审核提交、运行身份和真实日志的一致性。"""
import re

QUIC = {
    'six_channels_fin_boundaries_mtu_and_port_ownership',
    'conflict_rolls_back_whole_group_and_lease_revocation_releases_ports',
    'oversize_is_terminal_and_records_actual_length',
    'route_ids_source_mappings_and_old_generation_are_isolated',
    'cancellation_breaks_tcp_backpressure_and_does_not_close_media_session',
    'authenticated_sessions_reusing_wire_number_remain_isolated',
    'shutdown_is_final_and_rejects_later_open',
    'quic_faults::asymmetric_receive_keeps_half_closed_tcp_and_routes_alive',
    'quic_faults::server_fin_preserves_client_upload_on_all_tcp_channels',
    'mtu::production_packet_budget_keeps_real_error_boundary',
    'mtu::production_1400_packets_cross_all_proxy_channels',
    'mtu::pmtu_wait_is_revocable_and_does_not_take_readers',
    'mtu::pmtu_unavailable_returns_bounded_error_with_actual_limit',
}
PMTU = {
    'default_1500_ipv4_and_ipv6_carry_full_upstream_packets',
    'lowered_paths_keep_exact_packets_and_reject_1400_plus_envelope',
    'asymmetric_path_does_not_cap_receive_by_reverse_send_mtu',
    'live_path_shrink_returns_real_smaller_limit',
}
TAILNET = {
    'tailnet_fin_contract_gate',
    'tailnet_six_channels_native_sockets_and_cancel',
    'tailnet_socket::tailnet_socket_fin_idempotence_cancel_udp_and_bind',
    'tailnet_socket::tailnet_conflict_rolls_back_and_revocation_releases_ports',
    'tailnet_limits::tailnet_mtu_and_operation_cancel_release_six_ports',
}
TAILNET_MEDIA = {
    'tailnet_media_consent': {
        'tailnet_explicit_consent_rejection_cancel_and_fresh_retry',
        'tailnet_pending_expires_and_never_revives',
        'tailnet_live_lease_survives_initial_window_and_logout_revokes',
        'tailnet_stop_busy_retains_owner_until_cleanup_retry',
    },
    'tailnet_media_control': {'tailnet_real_offer_pairing_bytes_and_generation_isolation'},
    'tailnet_media_faults': {
        'tailnet_missing_confirmation_and_unacknowledged_lease_expire',
        'tailnet_wire_replay_spoofing_and_wrong_offer_are_rejected',
        'tailnet_netmap_peer_removal_revokes_without_waiting_for_heartbeat',
        'tailnet_one_sided_peer_removal_keeps_remote_lease_bounded',
    },
    'tailnet_media_transport': {
        'tailnet_approved_lease_six_channels_fin_and_revocation',
        'tailnet_approved_failure_releases_ports_and_old_lease_stays_revoked',
    },
}
TAILNET_MEDIA_EVIDENCE = {
    'result.json', 'go-version.log', 'rust-version.log', 'compile.log', 'native-build.log',
    'testcontrol.log', 'go-mod-verify.log', 'tailnet_media_consent.log',
    'tailnet_media_control.log', 'tailnet_media_faults.log', 'tailnet_media_transport.log',
    'sha256.json',
}
TAILNET_MEDIA_SOURCE_FILES = {
    'engine/Cargo.toml', 'engine/Cargo.lock', 'engine/core/Cargo.toml',
    'engine/native/tsnet/go.mod', 'engine/native/tsnet/go.sum',
    'engine/media-api/schema/media-v1.schema.json', 'engine/media-api/src/native.rs',
}


def _check_tailnet_media_evidence(archive, oreach_sha, expected, require, sha256, parse_json):
    prefix = 'tailnet-media-consent/'
    nested = {name[len(prefix):] for name in archive.hashes if name.startswith(prefix)}
    require(nested == TAILNET_MEDIA_EVIDENCE, 'Tailnet媒体证据文件集合不完整或含额外文件')

    result = parse_json(archive.read(prefix + 'result.json'))
    require(result.get('status') == 'tailnet_consent_control_transport_passed'
            and result.get('oreach_sha') == oreach_sha, 'Tailnet媒体结果状态或源码SHA不符')
    require(str(result.get('run_id')) == str(expected['run_id'])
            and str(result.get('run_attempt')) == str(expected['run_attempt']),
            'Tailnet媒体run/attempt不符')
    require(result.get('testcontrol_exit_code') == 0, 'Tailnet媒体官方控制服务未成功退出')

    check_names = [item.get('name') for item in result.get('checks', []) if isinstance(item, dict)]
    required_checks = {'go-version', 'rust-version', 'compile', 'native-build', 'go-mod-verify'} | set(TAILNET_MEDIA)
    require(len(check_names) == len(required_checks) and len(set(check_names)) == len(check_names)
            and set(check_names) == required_checks
            and all(item.get('exit_code') == 0 and not item.get('timeout') for item in result['checks']),
            'Tailnet媒体编译、原生构建或用例步骤缺失、重复或失败')

    source_hashes = result.get('source_sha256', {})
    require(set(source_hashes) == TAILNET_MEDIA_SOURCE_FILES
            and all(isinstance(value, str) and re.fullmatch(r'[0-9a-f]{64}', value)
                    for value in source_hashes.values()), 'Tailnet媒体源码指纹不完整')
    require(isinstance(result.get('native_sha256'), str)
            and re.fullmatch(r'[0-9a-f]{64}', result['native_sha256']), 'Tailnet媒体原生库指纹无效')

    for label, required in TAILNET_MEDIA.items():
        log = archive.read(prefix + label + '.log').decode('utf-8')
        actual = re.findall(r'^test ([\w:]+) \.\.\. ok$', log, re.M)
        summary = re.search(
            rf'test result: ok\. {len(required)} passed; 0 failed; 0 ignored;.*? 0 filtered out', log)
        require(len(actual) == len(required) and len(set(actual)) == len(actual)
                and set(actual) == required and summary,
                label + '真实Tailnet媒体用例或原始日志不完整、重复')

    control_log = archive.read(prefix + 'testcontrol.log').decode('utf-8')
    require(re.search(r'(?m)^--- PASS: TestTailnetMediaControl(?:\s|$)', control_log) is not None,
            'Tailnet媒体真实testcontrol未通过')
    checksums = parse_json(archive.read(prefix + 'sha256.json'))
    nested_hashes = {name[len(prefix):]: digest for name, digest in archive.hashes.items()
                     if name.startswith(prefix) and name != prefix + 'sha256.json'}
    require(checksums == nested_hashes
            and all(checksums[name] == sha256(archive.read(prefix + name)) for name in checksums),
            'Tailnet媒体证据原始SHA256清单不符')


def verify_transport(archive, spec, plan):
    # 延迟导入避免主策略模块的互相初始化。
    from delivery_policy import elf, parse_json, require, sha256
    archive.original_sums()
    route = spec['target']
    require(route in ('quic', 'tailnet'), '传输目标无效')
    repo = plan['repositories']['oreach']
    expected = repo['workflows'][spec['workflow']]
    sources = {'Chenova-Oreach': repo['reviewed_sha'],
               'Chenova-Ornova': plan['repositories']['ornova']['reviewed_sha']}
    info = parse_json(archive.read('BUILD-INFO.json'))
    result = parse_json(archive.read('results.json'))
    require(info.get('sources') == sources and parse_json(archive.read('source-revisions.json')) == sources,
            '传输证据源提交不符')
    require(info.get('runner_environment') == 'github-hosted' and info.get('route') == route,
            '传输云端环境或线路不符')
    for data, attempt_key in ((info, 'run_attempt'), (result, 'attempt')):
        require(str(data.get('run_id')) == str(expected['run_id'])
                and str(data.get(attempt_key)) == str(expected['run_attempt']), '传输run/attempt不符')
    require(result.get('route') == route and result.get('event_sha') == repo['reviewed_sha'],
            '传输事件提交或线路不符')
    require(result.get('status') == 'selected_transport_tests_passed', '完整传输门禁未通过')
    require(result.get('media_presented') is False and result.get('input_feedback_verified') is False,
            '传输字节测试不得声称真实画面或输入验收')

    def check_cases(label, required):
        summary = result.get(label, {})
        tests = summary.get('tests', [])
        require(isinstance(tests, list) and len(tests) == len(required) and len(set(tests)) == len(tests)
                and set(tests) == required and summary.get('passed') == len(required)
                and summary.get('ignored') == 0 and summary.get('filtered') == 0,
                label + '传输必测用例不完整或重复')
        log = archive.read(label + '.log').decode('utf-8')
        actual = re.findall(r'^test ([\w:]+) \.\.\. ok$', log, re.M)
        summary_line = re.search(
            rf'test result: ok\. {len(required)} passed; 0 failed; 0 ignored;.*? 0 filtered out', log)
        require(len(actual) == len(required) and len(set(actual)) == len(actual)
                and set(actual) == required and summary_line,
                label + '传输原始测试日志与结果不一致或重复')

    check_cases(route, QUIC if route == 'quic' else TAILNET)
    if route == 'quic':
        check_cases('pmtu', PMTU)

    checks = result.get('checks', [])
    names = {'resolve', 'compile', 'unit', route}
    if route == 'quic':
        names.add('pmtu')
    if route == 'tailnet':
        names |= {'go-download', 'go-bridge', 'tsnet-build', 'abi', 'go-mod-verify', 'tailnet-media-consent'}
        require(result.get('tailnet_fin_gate') == 'passed' and result.get('testcontrol_exit_code') == 0,
                'Tailnet FIN或官方控制服务退出失败')
        native = archive.read('liboreach_tsnet.so')
        elf(native, 62)
        require(result.get('tsnet_library_sha256') == sha256(native), 'Tailnet原生库哈希不符')
        _check_tailnet_media_evidence(archive, sources['Chenova-Oreach'], expected, require, sha256, parse_json)
        archive.need('liboreach_tsnet.so', 'go.mod', 'go.sum', 'testcontrol.log', 'generated-abi.h',
                     'oreach_tsnet.h')
    check_names = [item.get('name') for item in checks if isinstance(item, dict)]
    require(len(check_names) == len(names) and len(set(check_names)) == len(check_names)
            and set(check_names) == names
            and all(item.get('exit_code') == 0 and not item.get('timeout') for item in checks),
            '传输构建或验证步骤缺失、重复或失败')
    archive.need('Cargo.lock', 'Cargo.seed.lock', 'sources.tar.gz', 'sources-sha256.json',
                 'compile.log', 'unit.log', 'media-transport-control2.yml')
