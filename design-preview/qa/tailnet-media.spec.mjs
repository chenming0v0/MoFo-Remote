// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickAction, clickSemantic, clickText, navigate, enterText, capture, dtoCalls } from './interactions.mjs';

test.use({ trace: 'off', video: 'off', screenshot: 'off' });

const syntheticAuthKey = ['demo-only', 'auth-key'].join('-');
const tsPeer = 'demo-tailnet-peer';
const tsName = '演示 Tailnet 工作站';
const tsIdentity = 'Tailnet 演示账号';
const callsFor = async (page, operation) => (await dtoCalls(page)).filter(call => call.operation === operation);
const tailnetCalls = async (page, op) => (await callsFor(page, 'tailnet_media')).filter(call => call.request.op === op);
const platformCalls = async (page, op) => (await callsFor(page, 'preview.media_platform')).filter(call => call.request.op === op);

async function loginTailnet(page) {
  await navigate(page, '服务器');
  await clickAction(page, '初始化内置 Tailscale');
  await expect(page.getByText('未登录 · NeedsLogin', { exact: true })).toBeAttached();
  expect((await callsFor(page, 'tailscale')).filter(call => call.request.op === 'initialize').at(-1).request)
    .toEqual({ op: 'initialize' });
  await enterText(page, '一次性 Auth Key', syntheticAuthKey);
  await clickAction(page, '使用 Auth Key 登录', true);
  await expect(page.getByText(`已登录 · ${tsIdentity}`, { exact: true })).toBeAttached();
  expect((await callsFor(page, 'tailscale')).filter(call => call.request.op === 'login_auth_key').at(-1).request.auth_key === '[redacted]')
    .toBe(true);
  await expect.poll(() => tailnetCalls(page, 'sessions').then(entries => entries.at(-1)?.response?.sessions)).toEqual([]);
  expect(await tailnetCalls(page, 'listen')).toEqual([]);
  expect(await tailnetCalls(page, 'accept')).toEqual([]);
}

async function requestClientMedia(page) {
  await navigate(page, '我的设备');
  await clickAction(page, '申请此设备远程控制');
  await expect.poll(async () => {
    const routes = (await callsFor(page, 'routes')).at(-1);
    return routes?.response?.routes?.find(route => route.source === 'tailscale' && route.available && route.grant === 'media_session');
  }).toBeTruthy();
  const routeCall = (await callsFor(page, 'routes')).at(-1);
  expect(routeCall.request).toMatchObject({
    target_device_id: tsPeer, requested_grant: 'media_session', include_tailscale: true,
    tailscale_port: 46980, tailscale_network: 'tcp',
  });
  const route = routeCall.response.routes.find(item => item.source === 'tailscale' && item.available);
  expect(route).toMatchObject({ source: 'tailscale', grant: 'media_session', target_device_id: tsPeer });
  await clickText(page, '连接线路');
  await expect(page.getByText('选择连接线路', { exact: true })).toBeAttached();
  await clickSemantic(page, page.getByRole('radio').filter({ hasText: tsName }));
  await expect(page.getByRole('button').filter({ hasText: `已选择 · ${tsName}` })).toHaveCount(1);
  await clickAction(page, '请求远程控制');
  await expect(page.getByText('确认请求远程控制', { exact: true })).toBeAttached();
  await clickAction(page, '确认并发送远控请求');
  await expect.poll(() => callsFor(page, 'connect').then(entries => entries.length)).toBeGreaterThan(0);
  const connect = (await callsFor(page, 'connect')).at(-1);
  expect(connect.request).toMatchObject({
    route_id: route.route_id, target_device_id: tsPeer, requested_grant: 'media_session', user_confirmed: true,
  });
  expect(connect.request.expected_peer_public_key).toBeUndefined();
  await expect.poll(async () => (await tailnetCalls(page, 'get')).some(call => call.response?.state === 'pending')).toBe(true);
  await expect(page.getByRole('button', { name: '演示伙伴：批准本次申请', exact: true })).toBeAttached();
  return { route, connect };
}

async function waitForMedia(page, phase) {
  await expect.poll(async () => (await callsFor(page, 'media.snapshot')).at(-1)?.response?.phase).toBe(phase);
  await expect(page.getByText(`远控 · ${phase === 'waiting_for_frame' ? '等待第一帧画面' : '等待系统权限 / 画面挂载'}`, { exact: true })).toBeAttached();
  expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
  assertNoPresentedMedia(await dtoCalls(page));
}

function assertNoPresentedMedia(calls) {
  const snapshots = calls.filter(call => call.operation === 'media.snapshot').map(call => call.response);
  for (const snapshot of snapshots) {
    expect(snapshot.phase).not.toMatch(/^(streaming|host_active)$/);
    expect(snapshot.statistics).toMatchObject({ frames_presented: 0, audio_frames_played: 0, last_presented_monotonic_us: null });
  }
  for (const events of calls.filter(call => call.operation === 'media.events').map(call => call.response)) {
    expect(events.events).toEqual([]);
    expect(events.latest_seq).toBe(0);
  }
}

async function listenForHost(page) {
  await navigate(page, '远程协助');
  await clickAction(page, '开启 Tailnet 协助监听');
  await expect.poll(() => tailnetCalls(page, 'listen').then(entries => entries.at(-1)?.request.port)).toBe(46980);
  const listen = (await tailnetCalls(page, 'listen')).at(-1);
  expect(listen.request).toEqual({ op: 'listen', port: 46980 });
  await expect.poll(async () => (await tailnetCalls(page, 'sessions')).at(-1)?.response?.sessions?.some(
    session => session.role === 'host' && session.state === 'pending')).toBe(true);
  const session = (await tailnetCalls(page, 'sessions')).at(-1).response.sessions.find(
    item => item.role === 'host' && item.state === 'pending');
  expect(session).toMatchObject({ source: 'tailscale', grant: 'media_session', peer_id: tsPeer, peer_device_id: tsPeer, media_ready: false });
  return session;
}

for (const size of sizes) {
  test(`${size.platform}：Tailnet媒体申请取消后刷新线路并重新确认`, async ({ page }, info) => {
    await boot(page, size, 'tailnet-media');
    await loginTailnet(page);
    const first = await requestClientMedia(page);
    await capture(page, info, `${size.platform}-tailnet-media-client-pending`);
    expect(await tailnetCalls(page, 'accept')).toEqual([]);

    await clickAction(page, '取消远控申请');
    await expect.poll(() => tailnetCalls(page, 'cancel').then(entries => entries.at(-1)?.response?.state)).toBe('cancelled');
    await expect(page.getByText(/已取消/)).toBeAttached();
    expect(await platformCalls(page, 'start')).toEqual([]);
    await capture(page, info, `${size.platform}-tailnet-media-client-cancelled`);

    const previousRoutes = (await callsFor(page, 'routes')).length;
    await clickAction(page, '查询 / 刷新远控线路');
    await expect.poll(() => callsFor(page, 'routes').then(entries => entries.length)).toBeGreaterThan(previousRoutes);
    await expect(page.getByText('原选择已失效，请刷新并重新选择线路。', { exact: true })).toBeAttached();
    expect(await callsFor(page, 'connect')).toHaveLength(1);
    await clickText(page, '原选择已失效，请刷新并重新选择线路。');
    await expect(page.getByText('选择连接线路', { exact: true })).toBeAttached();
    const refreshedRoute = page.getByRole('radio').filter({ hasText: tsName });
    await clickSemantic(page, refreshedRoute);
    await expect(page.getByText(`已选择 · ${tsName}`, { exact: false })).toBeAttached();
    await capture(page, info, `${size.platform}-tailnet-media-route-refresh`);

    await clickAction(page, '请求远程控制');
    await expect(page.getByText('确认请求远程控制', { exact: true })).toBeAttached();
    await clickAction(page, '确认并发送远控请求');
    await expect.poll(() => callsFor(page, 'connect').then(entries => entries.length)).toBe(2);
    const second = (await callsFor(page, 'connect')).at(-1);
    expect(second.request.route_id).not.toBe(first.route.route_id);
    expect(second.request).toMatchObject({ requested_grant: 'media_session', user_confirmed: true });
    await expect.poll(async () => (await tailnetCalls(page, 'get')).some(call => call.response?.state === 'pending')).toBe(true);
    await clickAction(page, '演示伙伴：批准本次申请');
    await expect.poll(async () => (await tailnetCalls(page, 'get')).some(
      call => call.response?.state === 'active' && call.response?.status === 'media_authorized')).toBe(true);
    await waitForMedia(page, 'waiting_for_frame');
    const start = (await platformCalls(page, 'start')).at(-1);
    expect(start.request).toMatchObject({ source: 'tailscale', profile_id: '', peer_public_key: '', role: 'client' });
    await capture(page, info, `${size.platform}-tailnet-media-client-approved`);

    await clickAction(page, '取消 / 停止远控');
    await expect.poll(() => platformCalls(page, 'release').then(entries => entries.length)).toBe(1);
    await expect.poll(() => tailnetCalls(page, 'cancel').then(entries => entries.at(-1)?.response?.state)).toBe('cancelled');
    assertNoPresentedMedia(await dtoCalls(page));
  });

  test(`${size.platform}：Tailnet客户端明确拒绝并保持无媒体授权`, async ({ page }, info) => {
    await boot(page, size, 'tailnet-media');
    await loginTailnet(page);
    await requestClientMedia(page);
    await clickAction(page, '演示伙伴：拒绝本次申请');
    await expect.poll(async () => (await tailnetCalls(page, 'get')).some(call => call.response?.state === 'rejected')).toBe(true);
    await expect(page.getByText(/已拒绝/)).toBeAttached();
    expect(await platformCalls(page, 'start')).toEqual([]);
    expect((await callsFor(page, 'preview.tailnet_peer')).at(-1).request).toMatchObject({ decision: 'reject', user_confirmed: true });
    await capture(page, info, `${size.platform}-tailnet-media-client-rejected`);
  });

  test(`${size.platform}：Tailnet客户端批准期限到期后不启动媒体`, async ({ page }, info) => {
    await boot(page, size, 'tailnet-media-expired');
    await loginTailnet(page);
    await requestClientMedia(page);
    await expect.poll(async () => (await tailnetCalls(page, 'get')).some(call => call.response?.state === 'expired'),
      { timeout: 30_000 }).toBe(true);
    await expect(page.getByText(/批准已过期/)).toBeAttached();
    await expect(page.getByRole('button', { name: '演示伙伴：批准本次申请', exact: true })).toHaveCount(0);
    expect(await platformCalls(page, 'start')).toEqual([]);
    await capture(page, info, `${size.platform}-tailnet-media-client-expired`);
  });

  test(`${size.platform}：Tailnet主机只在明确监听后核对并批准稳定peer`, async ({ page }, info) => {
    await boot(page, size, 'tailnet-media');
    await loginTailnet(page);
    await listenForHost(page);
    await clickAction(page, '核对 Tailnet 伙伴并批准');
    await expect(page.getByText('确认 Tailnet 屏幕共享', { exact: true })).toBeAttached();
    await expect(page.getByText(tsPeer, { exact: true })).toBeAttached();
    expect(await tailnetCalls(page, 'accept')).toEqual([]);
    await capture(page, info, `${size.platform}-tailnet-media-host-confirmation`);
    await clickAction(page, '确认伙伴身份并允许共享');
    await expect.poll(async () => (await tailnetCalls(page, 'accept')).at(-1)?.request.user_confirmed).toBe(true);
    const accepted = (await tailnetCalls(page, 'accept')).at(-1);
    expect(accepted.request).toMatchObject({
      op: 'accept', expected_revision: 1, expected_peer_id: tsPeer, expected_grant: 'media_session', user_confirmed: true,
    });
    await expect.poll(async () => (await tailnetCalls(page, 'get')).some(
      call => call.response?.state === 'active' && call.response?.status === 'media_authorized')).toBe(true);
    await waitForMedia(page, 'awaiting_permission');
    expect((await platformCalls(page, 'start')).at(-1).request).toMatchObject({
      source: 'tailscale', profile_id: '', peer_public_key: '', role: 'host',
    });
    await capture(page, info, `${size.platform}-tailnet-media-host-approved`);
    await clickAction(page, '取消 / 停止远控');
    await expect.poll(() => platformCalls(page, 'release').then(entries => entries.length)).toBe(1);
    assertNoPresentedMedia(await dtoCalls(page));
  });

  test(`${size.platform}：Tailnet主机拒绝前显示真实peer与用途`, async ({ page }, info) => {
    await boot(page, size, 'tailnet-media');
    await loginTailnet(page);
    const session = await listenForHost(page);
    expect(session.peer_name).toBe(tsName);
    await clickAction(page, '拒绝 Tailnet 请求');
    await expect.poll(() => tailnetCalls(page, 'reject').then(entries => entries.at(-1)?.response?.state)).toBe('rejected');
    const rejected = (await tailnetCalls(page, 'reject')).at(-1);
    expect(rejected.request).toMatchObject({ op: 'reject', expected_revision: 1, expected_peer_id: tsPeer });
    expect(await tailnetCalls(page, 'accept')).toEqual([]);
    expect(await platformCalls(page, 'start')).toEqual([]);
    await expect(page.getByText(/已拒绝/)).toBeAttached();
    await capture(page, info, `${size.platform}-tailnet-media-host-rejected`);
  });
}
