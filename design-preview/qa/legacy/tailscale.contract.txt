// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { chooseIdentity, identityCard } from './identity.mjs';
import { boot, sizes, clickAction, clickSemantic, clickText, navigate, enterText, capture, dtoCalls, card, reveal, openDiagnostics } from './interactions.mjs';

test.use({ trace: 'off', video: 'off', screenshot: 'off' });

const syntheticAuthKey = ['demo-only', 'auth-key'].join('-');
const tsPeer = 'demo-tailnet-peer';
const tsName = '演示 Tailnet 工作站';
const tsIdentity = 'Tailnet 演示账号';
const tsCalls = async (page, op) => (await dtoCalls(page)).filter(e => e.operation === 'tailscale' && e.request.op === op);
async function initialize(page) {
  await navigate(page, '服务器');
  await clickAction(page, '初始化内置 Tailscale');
  await expect(page.getByText('未登录 · NeedsLogin', { exact: true })).toBeAttached();
  expect((await tsCalls(page, 'initialize')).at(-1).request).toEqual({ op: 'initialize' });
}
async function login(page) {
  await enterText(page, '一次性 Auth Key', syntheticAuthKey);
  await clickAction(page, '使用 Auth Key 登录', true);
  await expect(page.getByText(`已登录 · ${tsIdentity}`, { exact: true })).toBeAttached();
  expect((await tsCalls(page, 'login_auth_key')).at(-1).request.auth_key === '[redacted]').toBe(true);
}

for (const size of sizes) {
  test(`${size.platform}：TS授权URL、三身份优先级与置顶退出回退`, async ({ page }, info) => {
    await boot(page, size);
    await initialize(page);
    await clickAction(page, '使用浏览器授权登录');
    await expect(page.getByText('https://login.preview.example.invalid/demo-only', { exact: true })).toBeAttached();
    expect((await tsCalls(page, 'login_interactive')).at(-1).response).toMatchObject({ logged_in: false, backend_state: 'NeedsLogin' });
    await capture(page, info, `${size.platform}-tailscale-login-url`);
    await navigate(page, '我的');
    await clickText(page, '官方演示账号');
    await expect(page.getByRole('button', { name: `${tsIdentity} · 内置 Tailscale`, exact: true })).toHaveCount(0);
    await clickAction(page, '关闭');
    await navigate(page, '服务器');
    await login(page);
    await navigate(page, '我的');
    await expect(card(page, '官方演示账号')).toBeAttached();
    await clickText(page, '官方演示账号');
    await expect(page.getByRole('button', { name: '家庭演示账号 · 演示家庭服务器', exact: true })).toBeAttached();
    await chooseIdentity(page, `${tsIdentity} · 内置 Tailscale`, tsIdentity);
    await expect(identityCard(page)).toContainText('已置顶展示');
    await capture(page, info, `${size.platform}-tailscale-pinned`);
    await navigate(page, '远程协助');
    await expect(card(page, '自动推荐 · Ornova 直连')).toBeAttached();
    await navigate(page, '服务器');
    await clickAction(page, '退出 Tailscale');
    await expect(page.getByText('未登录 · NeedsLogin', { exact: true })).toBeAttached();
    await navigate(page, '我的');
    await expect(card(page, '官方演示账号')).toContainText('Tailscale 身份已失效，已恢复自动选择。');
    await capture(page, info, `${size.platform}-tailscale-fallback`);
    await navigate(page, '服务器');
    await login(page);
    await clickAction(page, '官方演示服务');
    await clickAction(page, '退出并清除本地令牌');
    await expect(page.getByText('本机注册与授权已关闭；服务器撤销处理中。', { exact: true })).toBeAttached();
    await navigate(page, '我的');
    await expect(card(page, '家庭演示账号')).toBeAttached();
    await navigate(page, '服务器');
    await clickAction(page, /^(?:✓\s*)?演示家庭服务器$/);
    await clickAction(page, '退出并清除本地令牌');
    await expect.poll(() => dtoCalls(page).then(c => c.filter(e => e.operation === 'control_plane' && e.request.op === 'logout').length)).toBe(2);
    await navigate(page, '我的');
    await expect(card(page, tsIdentity)).toContainText('自动选择身份');
    await expect(page.getByText('Tailscale 身份无密码凭据。', { exact: true })).toBeAttached();
    await expect(page.getByRole('button', { name: '显示密码', exact: true })).toHaveCount(0);
    await capture(page, info, `${size.platform}-tailscale-only`);
  });

  test(`${size.platform}：TS peer测速、缺端口拒选及隧道连接`, async ({ page }, info) => {
    await boot(page, size, 'tailscale-only');
    await initialize(page);
    await login(page);
    await expect(page.getByText(`${tsName} · 在线 · unknown`, { exact: true })).toBeAttached();
    await expect(page.getByText('到设备 · 加密 RTT · 待测速', { exact: true })).toBeAttached();
    await navigate(page, '远程协助');
    await enterText(page, '伙伴的设备 ID', tsPeer);
    await openDiagnostics(page);
    await clickAction(page, '查询 / 刷新真实线路');
    await expect.poll(() => dtoCalls(page).then(c => c.filter(e => e.operation === 'routes').at(-1)?.response?.target_device_id)).toBe(tsPeer);
    await expect.poll(() => dtoCalls(page).then(c => c.filter(e => e.operation === 'routes').at(-1)?.response?.routes.some(r => r.reason_code === 'invalid_input'))).toBe(true);
    await clickText(page, '连接线路');
    const missingPort = page.getByRole('radio').filter({ hasText: 'invalid_input' });
    await expect(missingPort).toContainText('当前不可选择');
    await clickSemantic(page, missingPort);
    await expect(page.getByText('选择连接线路', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-tailscale-port-required`);
    await clickAction(page, '完成');
    await enterText(page, 'TS 目标服务端口（使用 TS 时必填）', '47998');
    await clickAction(page, 'TS 网络：UDP · 点击切换');
    await clickAction(page, '查询 / 刷新真实线路');
    await expect.poll(() => dtoCalls(page).then(c => c.filter(e => e.operation === 'routes').at(-1)?.request.tailscale_port)).toBe(47998);
    const discovery = (await dtoCalls(page)).filter(e => e.operation === 'routes').at(-1);
    expect(discovery.request).toMatchObject({ target_device_id: tsPeer, tailscale_port: 47998, tailscale_network: 'tcp', sources: [], include_tailscale: true });
    const route = discovery.response.routes.find(r => r.available);
    expect(discovery).toMatchObject({ evidence_kind: 'prototype_demo', demo: true, real_media_evidence: false });
    expect(route).toMatchObject({ source: 'tailscale', grant: 'transport_socket', path: 'unknown' });
    expect(route.latency).toMatchObject({ target: 'device', measurement_state: 'unmeasured', rtt_ms: null, measured_at: null });
    await navigate(page, '服务器');
    await clickText(page, '连接线路');
    await clickSemantic(page, page.getByRole('radio').filter({ hasText: tsName }));
    const selectedRoute = card(page, `已选择 · ${tsName}`);
    await expect(selectedRoute).toBeAttached();
    await expect(selectedRoute).toContainText('到设备 · 加密 RTT：待测速');
    await capture(page, info, `${size.platform}-tailscale-server-route-selected`);
    await clickAction(page, '测量到此设备的延迟');
    await expect(page.getByText('到设备 · 加密 RTT：24.75 ms', { exact: true })).toBeAttached();
    expect((await tsCalls(page, 'ping')).at(-1).request).toEqual({ op: 'ping', peer_id: tsPeer, timeout_ms: 10000 });
    await capture(page, info, `${size.platform}-tailscale-peer`);
    await navigate(page, '远程协助');
    await clickAction(page, '按所选诊断线路连接设备');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'transport_ready');
    const connected = (await dtoCalls(page)).filter(e => e.operation === 'connect').at(-1);
    expect(connected.request).toEqual({ route_id: route.route_id, target_device_id: tsPeer, bind_addr: '0.0.0.0:0' });
    expect(connected.response).toMatchObject({ route_id: route.route_id, source: 'tailscale', peer_id: tsPeer, transport: 'tailscale', media_ready: false });
    await reveal(page, page.getByText('Tailscale 传输通路已就绪；尚无媒体画面、声音与输入会话。', { exact: true }));
    await capture(page, info, `${size.platform}-tailscale-transport`);
    await expect(page.getByRole('button', { name: '发送加密往返探测', exact: true })).toHaveCount(0);
    await navigate(page, '服务器');
    await clickAction(page, '退出 Tailscale');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
    await expect(page.getByText(tsPeer, { exact: true })).toHaveCount(0);
    await navigate(page, '远程协助');
    await expect(card(page, '原选择已失效，请刷新并重新选择线路。')).toBeAttached();
  });

  test(`${size.platform}：TS测量过期与不可达保留登录身份`, async ({ page }, info) => {
    await boot(page, size, 'tailscale-stale');
    await initialize(page);
    await login(page);
    await expect(page.getByText('到设备 · 加密 RTT：24.75 ms · 已过期', { exact: true })).toBeAttached();
    await reveal(page, page.getByText('到设备 · 加密 RTT：24.75 ms · 已过期', { exact: true }));
    await capture(page, info, `${size.platform}-tailscale-stale`);
    await boot(page, size, 'tailscale-unreachable');
    await initialize(page);
    await login(page);
    await clickAction(page, '测量到此设备的延迟');
    await expect(page.getByText('到设备 · 加密 RTT：不可达', { exact: true })).toBeAttached();
    await expect(page.getByText(`已登录 · ${tsIdentity}`, { exact: true })).toBeAttached();
    expect((await tsCalls(page, 'ping')).at(-1).error).toBe('timeout');
    await capture(page, info, `${size.platform}-tailscale-unreachable`);
  });
}
