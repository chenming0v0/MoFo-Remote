// SPDX-License-Identifier: AGPL-3.0-only
import { expect, record, settleSemantics } from './evidence.mjs';
import { inspectGeometry } from './geometry.mjs';
import { PNG } from 'pngjs';
import fs from 'node:fs/promises';

export const sizes = [
  { platform: 'windows', width: 1440, height: 900 },
  { platform: 'android', width: 390, height: 844 },
];
export const invite = 'ornova://demo-only/not-a-real-invitation';
export const peer = '01065ac0f622c3a31da586dbf53494b86ba0164be87db947b0eb35e8710cebdd';
export const navigation = ['我的设备', '远程协助', '服务器', '我的'];
const screenshotCredentialMarkers = [
  ['SYNTHETIC', '127', 'OFFICIAL'].join('_'),
  ['SYNTHETIC', '127', 'SELF_HOSTED'].join('_'),
  ['SYNTHETIC', '127', 'LOGIN'].join('_'),
  ['demo', 'password'].join('-'),
  ['demo-only', 'auth-key'].join('-'),
];

export async function boot(page, { width, height, platform }, scenario = 'success', theme) {
  await page.setViewportSize({ width, height });
  const params = new URLSearchParams({ platform, scenario });
  if (theme) params.set('theme', theme);
  await page.goto(`/app.html?${params}`);
  await expect(page.locator('body')).toHaveAttribute('data-preview-ready', 'true', { timeout: 60_000 });
  await expect(page.locator('canvas').first()).toBeVisible();
  expect(await page.locator('#app').evaluate(el => [el.clientWidth, el.clientHeight])).toEqual([width, height]);
  await expect(page.locator('#demo-watermark')).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-demo-status', scenario === 'connected' ? 'connected' : 'idle');
  // 等待共享层完成全部账户恢复，避免点击落在 busy 门禁中。
  if (!['signed-out', 'empty', 'account-error', 'tailscale-only', 'tailnet-media', 'tailnet-media-expired'].includes(scenario)) {
    const last = scenario === 'self-only' ? '1' : 'demo-official';
    if (scenario === 'stale-identity') {
      await expect.poll(() => backendEvents(page).then(events => events.some(e => e.profile === last && e.path === '/v0/account' && e.outcome === 'rejected'))).toBe(true);
    } else {
      await expect.poll(() => dtoCalls(page).then(events => events.some(e => e.operation === 'control_plane' && e.request.op === 'sessions' && e.request.profile_id === last && e.response))).toBe(true);
    }
  }
  await expect(page.getByRole('button', { name: '刷新设备', exact: true })).toBeAttached();
  await page.waitForTimeout(250);
}

export async function backendEvents(page) {
  return JSON.parse(await page.locator('body').getAttribute('data-demo-backend') || '[]');
}

// 只用鼠标滚轮移动 Canvas；不改 DOM scrollTop，也不调用 Compose 的语义动作。
export async function reveal(page, locator) {
  await expect(locator).toHaveCount(1);
  await settleSemantics(page);
  let previous, unchanged = 0;
  for (let attempt = 0; attempt < 48; attempt++) {
    const geometry = await locator.evaluate(inspectGeometry);
    await record(page, 'reveal', { attempt, geometry });
    if (geometry.ready) return geometry;
    const { point, direction } = geometry.scroll;
    if (!point?.canvasHit || !direction) throw new Error(`无法从可见语义顺序确定滚动方向：${JSON.stringify(geometry)}`);
    const signature = JSON.stringify([geometry.target.box, geometry.scroll.before, geometry.scroll.after]);
    unchanged = signature === previous ? unchanged + 1 : 0;
    if (unchanged >= 3) throw new Error(`滚轮未移动目标区域：${JSON.stringify(geometry)}`);
    previous = signature;
    const deltaY = direction * Math.min(240, geometry.scroll.region.box.height / 2);
    await record(page, 'wheel', { point, deltaY, region: geometry.scroll.region });
    await page.mouse.move(point.x, point.y);
    await page.mouse.wheel(0, deltaY);
    await settleSemantics(page);
  }
  throw new Error(`48 次真实滚轮后仍未显示控件：${await locator.textContent()}`);
}

export async function clickSemantic(page, locator, scroll = true, ready, waitEnabled = false) {
  let geometry;
  if (scroll) geometry = await reveal(page, locator);
  else {
    await expect(locator).toHaveCount(1);
    await settleSemantics(page);
    geometry = await locator.evaluate(inspectGeometry);
  }
  if (ready) await expect(ready).toHaveCount(1);
  if (waitEnabled) await expect(locator).toBeEnabled();
  if (ready || waitEnabled) {
    // 状态门禁可能等待后台操作结束，完成后重新量取，不复用等待前的坐标。
    geometry = await locator.evaluate(inspectGeometry);
    if (ready) expect(geometry.ready, '等待可选状态后控件仍须可见').toBe(true);
  }
  // 导航本身与父容器同高，不要求其边界远离父容器边缘。
  expect(geometry.point?.canvasHit, '真实指针必须命中 Canvas').toBe(true);
  await record(page, 'click', { geometry });
  await page.mouse.click(geometry.point.x, geometry.point.y);
}

export async function clickAction(page, label, waitEnabled = false) {
  await clickSemantic(page, page.getByRole('button', { name: label, exact: true }), true, undefined, waitEnabled);
}

export function card(page, text) {
  return page.getByRole('button').filter({ hasText: text });
}

export async function clickText(page, label) {
  // 可点击卡片合并子文本，整块卡片的button语义保留全部文案。
  await clickSemantic(page, card(page, label));
}

export function navItem(page, label) {
  // 固定版Compose将有OnClick的Tab映射为button，兼容保留tab的语义实现。
  return page.getByRole('button', { name: label, exact: true }).or(page.getByRole('tab', { name: label, exact: true }));
}

export async function navigate(page, label) {
  expect(navigation).toContain(label);
  await clickSemantic(page, navItem(page, label), false);
  await page.waitForTimeout(200);
}

function textboxes(page) {
  // 排除Compose用于真实键盘输入的临时原生input/textarea。
  return page.getByRole('textbox').and(page.locator('div[contenteditable="true"]'));
}

export function field(page, label) {
  // 固定版Web映射用EditableText覆盖合并标签，字段没有可用的aria-label。
  // 此处只映射已核对的共享表单顺序；填入前由enterText检查当前表单。
  const positions = {
    // 85将远控申请放到诊断表单之前；两张卡共享设备ID，但各自有端口输入。
    '伙伴的设备 ID': 0, 'TS 目标服务端口（使用 TS 时必填）': 3, '连接凭据 · ornova:// 邀请': 4,
    '本机名称': 0, '此服务器的用户名': 1, '密码': 2,
  };
  if (label === '一次性 Auth Key') return textboxes(page).last();
  expect(Object.hasOwn(positions, label)).toBe(true);
  return textboxes(page).nth(positions[label]);
}

export async function enterText(page, label, value) {
  if (['TS 目标服务端口（使用 TS 时必填）', '连接凭据 · ornova:// 邀请'].includes(label)) await openDiagnostics(page);
  const account = ['本机名称', '此服务器的用户名', '密码'].includes(label);
  const tailscale = label === '一次性 Auth Key';
  await expect(page.getByText(tailscale ? '内置 Tailscale' : account ? '本机设备注册' : '远程控制伙伴设备', { exact: true })).toBeAttached();
  // 服务器表单多了本机名称；TS初始化后Auth Key位于最后。高级编辑器另有字段，禁止误定位。
  if (account || tailscale) await expect(page.getByText('高级服务器配置', { exact: true })).toHaveCount(0);
  if (['此服务器的用户名', '密码'].includes(label)) {
    await expect(page.getByRole('button', { name: '登录此服务器', exact: true })).toBeAttached();
    expect(await textboxes(page).count()).toBeGreaterThanOrEqual(3);
  } else if (!account && !tailscale) expect(await textboxes(page).count()).toBeGreaterThanOrEqual(label === '伙伴的设备 ID' ? 1 : 4);

  await clickSemantic(page, field(page, label));
  const backing = page.locator('.compose-backing-field');
  await expect(backing).toHaveCount(1);
  await expect(backing).toBeFocused();
  const previousLength = (await backing.inputValue()).length;
  await page.keyboard.press('ControlOrMeta+A');
  await expect.poll(() => backing.evaluate(el => [el.selectionStart, el.selectionEnd]))
    .toEqual([0, previousLength]);
  await page.keyboard.insertText(value);
  const masked = ['密码', '连接凭据 · ornova:// 邀请', '一次性 Auth Key'].includes(label);
  if (masked) {
    // 只比较布尔结果，避免断言失败时把输入凭据写入 Playwright 报告。
    await expect.poll(async () => (await backing.inputValue()) === value,
      { message: '敏感字段已接收完整输入' }).toBe(true);
  } else {
    await expect(backing).toHaveValue(value);
  }
  // 密码语义返回遮蔽字符；布尔断言避免失败报告包含输入值。
  if (masked) {
    const hidden = '•'.repeat(value.length);
    await expect.poll(async () => (await field(page, label).textContent()) === hidden,
      { message: '敏感字段已按界面策略遮蔽' }).toBe(true);
  } else {
    await expect(field(page, label)).toHaveText(value);
  }
  await record(page, 'input-accepted', { label, length: value.length, masked,
    geometry: await field(page, label).evaluate(inspectGeometry) });
  await page.keyboard.press('Tab');
  await settleSemantics(page);
}

export async function capture(page, testInfo, name) {
  await page.waitForTimeout(350);
  await expect(page.locator('#demo-watermark')).toBeVisible();
  const visibleText = await page.locator('#app').ariaSnapshot();
  if (screenshotCredentialMarkers.some(marker => visibleText.includes(marker))) {
    throw new Error('凭据仍以明文显示，拒绝保存演示截图');
  }
  const bytes = await page.locator('#app').screenshot({ path: testInfo.outputPath(`${name}.png`) });
  const png = PNG.sync.read(bytes);
  const size = sizes.find(s => name.startsWith(s.platform + '-'));
  expect([png.width, png.height]).toEqual([size.width, size.height]);
  const colors = new Set();
  for (let y = 100; y < png.height - 40; y += 3) {
    for (let x = 10; x < png.width - 10; x += 3) {
      const i = (y * png.width + x) * 4;
      colors.add(`${png.data[i] >> 4},${png.data[i + 1] >> 4},${png.data[i + 2] >> 4}`);
    }
  }
  expect(colors.size, '应用画布应具有文字与组件，而非空白').toBeGreaterThan(16);
  await testInfo.attach(name, { body: bytes, contentType: 'image/png' });
  await fs.writeFile(testInfo.outputPath(`${name}.aria.yml`), await page.locator('body').ariaSnapshot());
  return png;
}

export async function dtoCalls(page) {
  return JSON.parse(await page.locator('body').getAttribute('data-demo-calls') || '[]');
}

export async function openDiagnostics(page) {
  const open = page.getByRole('button', { name: '高级 · 邀请与通路诊断', exact: true });
  const close = page.getByRole('button', { name: '收起高级诊断', exact: true });
  // routes 的响应可早于页面语义树；必须等真实折叠状态出现后再作分支。
  await expect(open.or(close)).toHaveCount(1);
  await settleSemantics(page);
  if (await open.count()) await clickSemantic(page, open);
  await expect(close).toBeAttached();
  await expect(page.getByText('高级 · 诊断连接', { exact: true })).toBeAttached();
}
