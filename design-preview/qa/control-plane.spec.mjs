// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickAction, control, capture, dtoCalls } from './interactions.mjs';
import { openDevice, connectDevice, cancelConnection, loginTailnet, lastCall, callsFor, assertZeroMedia } from './flows.mjs';
import { readFinalState } from './final-state.mjs';

async function expectRoute(page, id) {
  await expect.poll(async () => (await readFinalState(page)).states.map(state => ({
    target: state.route_target, route: state.effective_route_id, available: state.available_route_count,
  }))).toEqual(Array(2).fill({ target: 'demo-tailnet-peer', route: id, available: id ? 1 : 0 }));
}

for (const size of sizes) {
  for (const [name, profile, peer] of [
    ['演示工作站', 'demo-official', '01065ac0f622c3a31da586dbf53494b86ba0164be87db947b0eb35e8710cebdd'],
    ['演示家庭主机', '1', '476c61dc468c3f6b16c8cfec500dc06c2edd42aaa2aca0353e7abab129a478c7'],
  ]) test(`${size.platform} C05 ${profile} 媒体候选缺失不能拨号`, async ({ page }, info) => {
    await boot(page, size, 'success'); await openDevice(page, name);
    expect(await callsFor(page, 'connect')).toEqual([]);
    await connectDevice(page);
    await expect(page.getByText('连接失败', { exact: true })).toBeAttached();
    await expect(page.getByText('当前引擎尚未实现这项能力。', { exact: true })).toBeAttached();
    const discovery = await lastCall(page, 'routes');
    expect(discovery.request).toMatchObject({ target_device_id: peer, requested_grant: 'media_session' });
    expect(discovery.request.sources.some(s => s.profile_id === profile)).toBe(true);
    expect(discovery.response.routes.some(r => r.profile_id === profile && !r.available && r.reason_code === 'unsupported')).toBe(true);
    await expect(control(page, '返回设备')).toBeEnabled();
    expect(await callsFor(page, 'preview.media_platform', 'start')).toEqual([]);
    assertZeroMedia(await dtoCalls(page));
    expect(await callsFor(page, 'connect')).toEqual([]);
    await capture(page, info, `${size.platform}-${profile}-unsupported-route`);
    await clickAction(page, '返回设备');
    await expect(control(page, '画质设置')).toBeAttached();
  });

  test(`${size.platform} C05 Tailnet选线绑定目标、route_id和明确确认`, async ({ page }, info) => {
    await boot(page, size, 'tailscale-only'); await loginTailnet(page);
    await openDevice(page, '演示 Tailnet 工作站-mofo');
    const discovery = await lastCall(page, 'routes');
    expect(discovery.request).toMatchObject({ target_device_id: 'demo-tailnet-peer', requested_grant: 'media_session', include_tailscale: true, tailscale_port: 46980, tailscale_network: 'tcp' });
    const route = discovery.response.routes.find(r => r.available && r.source === 'tailscale');
    expect(route).toBeTruthy(); expect(route.expires_at - discovery.response.generated_at).toBe(30_000);
    expect(route.latency).toMatchObject({ target: 'device', measurement_state: 'unmeasured', rtt_ms: null });
    await expectRoute(page, route.route_id);
    expect(await callsFor(page, 'connect')).toEqual([]);
    await capture(page, info, `${size.platform}-route-selected`);
    await connectDevice(page);
    const connected = await lastCall(page, 'connect');
    expect(connected.request).toMatchObject({ route_id: route.route_id, target_device_id: 'demo-tailnet-peer', requested_grant: 'media_session', user_confirmed: true });
    expect(connected.request.expected_peer_public_key).toBeUndefined();
    expect(connected).toMatchObject({ evidence_kind: 'prototype_demo', demo: true, real_media_evidence: false });
    await expect.poll(() => callsFor(page, 'tailnet_media', 'get').then(c => c.some(e => e.response?.state === 'pending'))).toBe(true);
    await capture(page, info, `${size.platform}-route-awaiting`);
    await cancelConnection(page);
    await expect.poll(() => callsFor(page, 'tailnet_media', 'cancel').then(c => c.length)).toBeGreaterThan(0);
  });

  test(`${size.platform} C05 线路过期后仅在点击连接时重新查询并绑定新线路`, async ({ page }, info) => {
    await boot(page, size, 'tailscale-only'); await loginTailnet(page);
    await openDevice(page, '演示 Tailnet 工作站-mofo');
    const before = (await lastCall(page, 'routes')).response.routes.find(r => r.available);
    await expectRoute(page, before.route_id);
    // 按真实时钟等待 30 秒有效期结束，两个正式状态槽都必须丢弃这条候选。
    await page.waitForTimeout(31_000);
    await expectRoute(page, null);
    expect(await callsFor(page, 'connect')).toEqual([]);
    expect((await lastCall(page, 'routes')).response.routes.some(r => r.route_id === before.route_id)).toBe(true);
    await capture(page, info, `${size.platform}-route-expired`);
    await connectDevice(page);
    const connected = await lastCall(page, 'connect');
    const fresh = (await lastCall(page, 'routes')).response.routes.find(r => r.available && r.source === 'tailscale');
    expect(fresh.route_id).not.toBe(before.route_id);
    expect(connected.request).toMatchObject({ route_id: fresh.route_id, target_device_id: 'demo-tailnet-peer', user_confirmed: true });
    expect(await callsFor(page, 'connect')).toHaveLength(1);
    await cancelConnection(page);
  });
}
