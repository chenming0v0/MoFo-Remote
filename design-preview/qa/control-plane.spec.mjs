// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickAction, clickSemantic, control, capture, dtoCalls } from './interactions.mjs';
import { openDevice, openRoute, loginTailnet, lastCall, callsFor } from './flows.mjs';

for (const size of sizes) {
  for (const [name, profile, peer] of [
    ['演示工作站', 'demo-official', '01065ac0f622c3a31da586dbf53494b86ba0164be87db947b0eb35e8710cebdd'],
    ['演示家庭主机', '1', '476c61dc468c3f6b16c8cfec500dc06c2edd42aaa2aca0353e7abab129a478c7'],
  ]) test(`${size.platform} C05 ${profile} 媒体候选缺失不能拨号`, async ({ page }, info) => {
    await boot(page, size, 'success'); await openDevice(page, name); await openRoute(page);
    const discovery = await lastCall(page, 'routes');
    expect(discovery.request).toMatchObject({ target_device_id: peer, requested_grant: 'media_session' });
    expect(discovery.request.sources.some(s => s.profile_id === profile)).toBe(true);
    expect(discovery.response.routes.some(r => r.profile_id === profile && !r.available && r.reason_code === 'unsupported')).toBe(true);
    await expect(control(page, '连接')).toBeDisabled();
    expect(await callsFor(page, 'connect')).toEqual([]);
    await capture(page, info, `${size.platform}-${profile}-unsupported-route`);
    await clickAction(page, '取消');
  });

  test(`${size.platform} C05 Tailnet选线绑定目标、route_id和明确确认`, async ({ page }, info) => {
    await boot(page, size, 'tailscale-only'); await loginTailnet(page);
    await openDevice(page, '演示 Tailnet 工作站-mofo'); await openRoute(page);
    const discovery = await lastCall(page, 'routes');
    expect(discovery.request).toMatchObject({ target_device_id: 'demo-tailnet-peer', requested_grant: 'media_session', include_tailscale: true, tailscale_port: 46980, tailscale_network: 'tcp' });
    const route = discovery.response.routes.find(r => r.available && r.source === 'tailscale');
    expect(route).toBeTruthy(); expect(route.expires_at - discovery.response.generated_at).toBe(30_000);
    expect(route.latency).toMatchObject({ target: 'device', measurement_state: 'unmeasured', rtt_ms: null });
    await clickSemantic(page, control(page, '演示 Tailnet 工作站-mofo').last());
    expect(await callsFor(page, 'connect')).toEqual([]);
    await capture(page, info, `${size.platform}-route-selected`);
    await clickAction(page, '连接', true);
    const connected = await lastCall(page, 'connect');
    expect(connected.request).toMatchObject({ route_id: route.route_id, target_device_id: 'demo-tailnet-peer', requested_grant: 'media_session', user_confirmed: true });
    expect(connected.request.expected_peer_public_key).toBeUndefined();
    expect(connected).toMatchObject({ evidence_kind: 'prototype_demo', demo: true, real_media_evidence: false });
    await expect.poll(() => callsFor(page, 'tailnet_media', 'get').then(c => c.some(e => e.response?.state === 'pending'))).toBe(true);
    await capture(page, info, `${size.platform}-route-awaiting`);
    await clickAction(page, '取消');
    await expect.poll(() => callsFor(page, 'tailnet_media', 'cancel').then(c => c.length)).toBeGreaterThan(0);
  });

  test(`${size.platform} C05 过期线路拒选且不自动换线`, async ({ page }, info) => {
    await boot(page, size, 'tailscale-only'); await loginTailnet(page);
    await openDevice(page, '演示 Tailnet 工作站-mofo'); await openRoute(page);
    const before = (await lastCall(page, 'routes')).response.routes.find(r => r.available);
    await clickSemantic(page, control(page, '演示 Tailnet 工作站-mofo').last());
    // TTL 本身是被测协议；此等待不会制造成功状态。
    await page.waitForTimeout(31_000);
    await expect(control(page, '连接')).toBeDisabled();
    expect(await callsFor(page, 'connect')).toEqual([]);
    expect((await lastCall(page, 'routes')).response.routes.find(r => r.route_id === before.route_id)).toBeTruthy();
    await capture(page, info, `${size.platform}-route-expired`);
  });
}
