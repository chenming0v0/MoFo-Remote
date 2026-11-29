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
        require(set(summary.get('tests', [])) == required and summary.get('passed') == len(required)
                and summary.get('ignored') == 0 and summary.get('filtered') == 0,
                label + '传输必测用例不完整')
        log = archive.read(label + '.log').decode('utf-8')
        actual = set(re.findall(r'^test ([\w:]+) \.\.\. ok$', log, re.M))
        require(actual == required and re.search(
            rf'test result: ok\. {len(required)} passed; 0 failed; 0 ignored;.*? 0 filtered out', log),
            label + '传输原始测试日志与结果不一致')
    check_cases(route, QUIC if route == 'quic' else TAILNET)
    if route == 'quic':
        check_cases('pmtu', PMTU)
    checks = result.get('checks', [])
    names = {'resolve', 'compile', 'unit', route}
    if route == 'quic':
        names.add('pmtu')
    if route == 'tailnet':
        names |= {'go-download', 'go-bridge', 'tsnet-build', 'abi', 'go-mod-verify'}
        require(result.get('tailnet_fin_gate') == 'passed' and result.get('testcontrol_exit_code') == 0,
                'Tailnet FIN或官方控制服务退出失败')
        native = archive.read('liboreach_tsnet.so')
        elf(native, 62)
        require(result.get('tsnet_library_sha256') == sha256(native), 'Tailnet原生库哈希不符')
        archive.need('go.mod', 'go.sum', 'testcontrol.log', 'generated-abi.h', 'oreach_tsnet.h')
    require({item.get('name') for item in checks} == names
            and all(item.get('exit_code') == 0 and not item.get('timeout') for item in checks),
            '传输构建或验证步骤缺失/失败')
    archive.need('Cargo.lock', 'Cargo.seed.lock', 'sources.tar.gz', 'sources-sha256.json',
                 'compile.log', 'unit.log', 'media-transport-control2.yml')
