// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickAction, clickSemantic, clickText, navigate, enterText, capture, dtoCalls, card, reveal, openDiagnostics } from './interactions.mjs';

const homePeer = '476c61dc468c3f6b16c8cfec500dc06c2edd42aaa2aca0353e7abab129a478c7';
const officialPeer = '01065ac0f622c3a31da586dbf53494b86ba0164be87db947b0eb35e8710cebdd';
const controlCalls = async (page, op) => (await dtoCalls(page)).filter(e => e.operation === 'control_plane' && e.request.op === op);
const selectedRoute = async page => (await dtoCalls(page)).filter(e => e.operation === 'routes').at(-1)?.response?.routes.find(r => r.available && r.profile_id === '1');
const officialRoute = async page => (await dtoCalls(page)).filter(e => e.operation === 'routes').at(-1)?.response?.routes.find(r => r.available && r.profile_id === 'demo-official');

async function selfRoutes(page, size) {
  await boot(page, size);
  await navigate(page, '远程协助');
  await enterText(page, '伙伴的设备 ID', homePeer);
  await openDiagnostics(page);
  await clickAction(page, '查询 / 刷新真实线路');
  await expect.poll(() => selectedRoute(page)).toBeTruthy();
  await clickText(page, '连接线路');
  const option = page.getByRole('radio').filter({ hasText: '演示家庭服务器' });
  await expect(option).toContainText('可连接 · 30 秒内有效');
  await expect(option).toContainText('到服务器 · HTTPS 请求：6.25 ms');
  await clickSemantic(page, option);
  return selectedRoute(page);
}

for (const size of sizes) {
  test(`${size.platform}：控制面监听、明确批准与关闭`, async ({ page }, info) => {
    await boot(page, size, 'self-only');
    await navigate(page, '远程协助');
    await clickAction(page, '开启两分钟协助窗口');
    await expect(page.getByText('待审批 · 收到的请求', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-control-pending`);
    await clickAction(page, '核对并批准');
    await expect(page.getByText('确认本次诊断授权', { exact: true })).toBeAttached();
    expect(await controlCalls(page, 'accept')).toEqual([]);
    await capture(page, info, `${size.platform}-control-confirmation`);
    await clickAction(page, '取消');
    expect(await controlCalls(page, 'accept')).toEqual([]);
    await clickAction(page, '核对并批准');
    await clickAction(page, '确认身份并批准');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'connected');
    const accepted = (await controlCalls(page, 'accept')).at(-1);
    expect(accepted.request).toMatchObject({ profile_id: '1', expected_revision: 1, expected_grant: 'diagnostic_echo', user_confirmed: true, bind_addr: '0.0.0.0:0' });
    expect(accepted.request.expected_peer_public_key).toBe(accepted.response.initiator.identity_key.public_key);
    expect(accepted.request.session_id).toBe(accepted.response.session_id);
    expect(accepted.request.idempotency_key).toMatch(/^[0-9a-f]{32}$/);
    expect(accepted.response).toMatchObject({ state: 'accepted', revision: 2, requested_grant: 'diagnostic_echo' });
    await clickAction(page, '刷新注册与会话状态');
    await expect(page.getByText('已批准，等待连接 · 收到的请求', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-control-accepted`);
    await clickAction(page, '关闭此会话');
    await clickAction(page, '刷新注册与会话状态');
    await expect(page.getByText('已关闭 · 收到的请求', { exact: true })).toBeAttached();
    await expect(page.getByText('关闭原因：用户取消', { exact: true })).toBeAttached();
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
    await capture(page, info, `${size.platform}-control-closed`);
    await clickAction(page, '停止接受请求');
    await expect(page.getByText('已注册 · 当前未开启审批窗口', { exact: true })).toBeAttached();
    expect((await controlCalls(page, 'listen')).at(-1).request).toEqual({ op: 'listen', profile_id: '1', listen_window_seconds: 120 });
    expect((await controlCalls(page, 'stop_listening')).at(-1).request.profile_id).toBe('1');
  });

  test(`${size.platform}：拒绝请求按所属profile处理`, async ({ page }, info) => {
    await boot(page, size);
    // 默认当前服务器仍是官方；点击第一个注册（自建）窗口不能串到官方。
    await navigate(page, '远程协助');
    await clickSemantic(page, page.getByRole('button', { name: '开启两分钟协助窗口', exact: true }).first());
    await expect.poll(() => controlCalls(page, 'listen').then(c => c.at(-1)?.request.profile_id)).toBe('1');
    await clickAction(page, '拒绝此请求');
    await clickAction(page, '刷新注册与会话状态');
    await expect(page.getByText('已拒绝 · 收到的请求', { exact: true })).toBeAttached();
    const rejected = (await controlCalls(page, 'reject')).at(-1);
    expect(rejected.request).toMatchObject({ profile_id: '1', expected_revision: 1 });
    expect(rejected.response).toMatchObject({ state: 'rejected', revision: 2 });
    expect(await controlCalls(page, 'accept')).toEqual([]);
    const official = (await controlCalls(page, 'sessions')).filter(e => e.request.profile_id === 'demo-official').at(-1);
    expect(official.response.items).toEqual([]);
    await reveal(page, page.getByText('已拒绝 · 收到的请求', { exact: true }));
    await capture(page, info, `${size.platform}-control-rejected`);
  });

  test(`${size.platform}：route_id选线、审批等待与设备测量绑定`, async ({ page }, info) => {
    const route = await selfRoutes(page, size);
    await expect(card(page, '已选择 · 演示家庭服务器')).toBeAttached();
    await capture(page, info, `${size.platform}-route-selected`);
    await clickAction(page, '按所选诊断线路连接设备');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'awaiting_approval');
    await capture(page, info, `${size.platform}-route-awaiting`);
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'connected');
    await expect(page.locator('body')).toHaveAttribute('data-demo-connect-route', route.route_id);
    const connected = (await dtoCalls(page)).filter(e => e.operation === 'connect').at(-1);
    expect(connected.request).toEqual({ route_id: route.route_id, target_device_id: homePeer, bind_addr: '0.0.0.0:0' });
    expect(connected.response).toMatchObject({ route_id: route.route_id, source: 'self_hosted', profile_id: '1', peer_device_id: homePeer });
    expect(route.expires_at - (await dtoCalls(page)).find(e => e.operation === 'routes').response.generated_at).toBe(30_000);
    await clickAction(page, '发送加密往返探测');
    await expect(page.getByText('到设备 · 加密 RTT：18.42 ms', { exact: true }).first()).toBeAttached();
    const probe = (await dtoCalls(page)).filter(e => e.operation === 'probe').at(-1).response;
    expect(probe).toMatchObject({ route_id: route.route_id, target: 'device', peer_device_id: homePeer, session_id: connected.response.session_id });
    await capture(page, info, `${size.platform}-route-probe`);
    await clickText(page, /^当前线路 · /);
    await clickSemantic(page, page.getByRole('radio').filter({ hasText: '优先选择当前可用路径' }));
    await expect(page.locator('body')).toHaveAttribute('data-demo-connect-route', route.route_id);
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'connected');
    await clickAction(page, '断开 / 停止监听');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
  });

  test(`${size.platform}：官方线路在服务器页选中并沿同一route_id拨号`, async ({ page }, info) => {
    await boot(page, size);
    await navigate(page, '远程协助');
    await enterText(page, '伙伴的设备 ID', officialPeer);
    await openDiagnostics(page);
    await clickAction(page, '查询 / 刷新真实线路');
    await expect.poll(() => officialRoute(page).then(route => route?.route_id)).toBeTruthy();

    const discovery = (await dtoCalls(page)).filter(e => e.operation === 'routes').at(-1);
    const route = discovery.response.routes.find(item => item.available && item.profile_id === 'demo-official');
    expect(route).toMatchObject({ source: 'official', profile_id: 'demo-official', path: 'direct-quic', available: true });
    expect(route.latency).toMatchObject({
      target: 'server', target_id: 'https://official.preview.example.invalid',
      measurement_state: 'success', rtt_ms: 6.25,
    });
    expect(discovery).toMatchObject({ evidence_kind: 'prototype_demo', demo: true, real_media_evidence: false });

    await navigate(page, '服务器');
    await clickText(page, '连接线路');
    const option = page.getByRole('radio').filter({ hasText: '官方演示服务' });
    await expect(option).toContainText('可连接 · 30 秒内有效');
    await expect(option).toContainText('到服务器 · HTTPS 请求：6.25 ms');
    await clickSemantic(page, option);
    await expect(card(page, '已选择 · 官方演示服务')).toBeAttached();
    await capture(page, info, `${size.platform}-official-route-selected`);

    await navigate(page, '远程协助');
    await clickAction(page, '按所选诊断线路连接设备');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'awaiting_approval');
    await expect(page.locator('body')).toHaveAttribute('data-demo-connect-route', route.route_id);
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'connected');
    const connected = (await dtoCalls(page)).filter(e => e.operation === 'connect').at(-1);
    expect(connected.request).toEqual({ route_id: route.route_id, target_device_id: officialPeer, bind_addr: '0.0.0.0:0' });
    expect(connected.response).toMatchObject({
      route_id: route.route_id, source: 'official', profile_id: 'demo-official',
      peer_device_id: officialPeer, status: 'connected',
    });
    expect(connected).toMatchObject({ evidence_kind: 'prototype_demo', demo: true, real_media_evidence: false });
    await expect(page.getByText('到设备 · 待测速', { exact: true }).first()).toBeAttached();
  });

  test(`${size.platform}：刷新及过期后显式线路不自动回退`, async ({ page }, info) => {
    const previous = await selfRoutes(page, size);
    await clickAction(page, '查询 / 刷新真实线路');
    await expect.poll(() => selectedRoute(page).then(r => r?.route_id)).not.toBe(previous.route_id);
    await expect(card(page, '原选择已失效，请刷新并重新选择线路。')).toBeAttached();
    await clickAction(page, '按所选诊断线路连接设备');
    expect((await dtoCalls(page)).filter(e => e.operation === 'connect')).toEqual([]);
    await clickText(page, '连接线路');
    await clickSemantic(page, page.getByRole('radio').filter({ hasText: '演示家庭服务器' }));
    await page.waitForTimeout(31_000);
    await expect(card(page, '原选择已失效，请刷新并重新选择线路。')).toBeAttached();
    await clickText(page, '连接线路');
    const expired = page.getByRole('radio').filter({ hasText: '演示家庭服务器' });
    await expect(expired).toContainText('线路已过期，请刷新');
    await clickSemantic(page, expired);
    await expect(page.getByText('选择连接线路', { exact: true })).toBeAttached();
    expect((await dtoCalls(page)).filter(e => e.operation === 'connect')).toEqual([]);
    await capture(page, info, `${size.platform}-route-expired`);
  });
}
