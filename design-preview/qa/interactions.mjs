// SPDX-License-Identifier: AGPL-3.0-only
import { expect } from '@playwright/test';
import { PNG } from 'pngjs';
import fs from 'node:fs/promises';

export const sizes = [
  { platform: 'windows', width: 1440, height: 900 },
  { platform: 'android', width: 390, height: 844 },
];
export const invite = 'ornova://demo-only/not-a-real-invitation';
export const peer = 'demo-workstation-b410';
export const navigation = ['我的设备', '远程协助', '服务器', '我的'];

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
  if (!['signed-out', 'empty', 'account-error'].includes(scenario)) {
    const last = scenario === 'self-only' ? '1' : 'demo-official';
    const path = scenario === 'stale-identity' ? '/v0/account' : '/v0/devices';
    await expect.poll(() => backendEvents(page).then(events => events.some(e => e.profile === last && e.path === path))).toBe(true);
  }
  await expect(page.getByRole('button', { name: '刷新设备', exact: true })).toBeAttached();
  await page.waitForTimeout(250);
}

export async function backendEvents(page) {
  return JSON.parse(await page.locator('body').getAttribute('data-demo-backend') || '[]');
}

// 语义DOM透明且不接受指针，按其边界向真实画布点击；滚轮同时适用于正文和弹层。
export async function reveal(page, locator) {
  await expect(locator).toHaveCount(1);
  const size = page.viewportSize();
  for (let attempt = 0; attempt < 28; attempt++) {
    const box = await locator.boundingBox();
    const bottom = size.height - (size.width < 720 ? 70 : 5);
    const center = box ? box.y + box.height / 2 : null;
    if (box && box.width > 0 && box.height > 8 && center >= 165 && center < bottom) return;
    await page.mouse.move(size.width * .6, size.height * .5);
    await page.mouse.wheel(0, center !== null && center < 165 ? -180 : 180);
    await page.waitForTimeout(160);
  }
  throw new Error(`无法滚动到控件：${await locator.textContent()}`);
}

export async function clickSemantic(page, locator, scroll = true) {
  if (scroll) await reveal(page, locator);
  else await expect(locator).toHaveCount(1);
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  expect(box.width).toBeGreaterThan(0);
  expect(box.height).toBeGreaterThan(0);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(150);
}

export async function clickAction(page, label) {
  await clickSemantic(page, page.getByRole('button', { name: label, exact: true }));
}

export function card(page, text) {
  return page.getByRole('button').filter({ hasText: text }).filter({ hasNot: page.locator('[role="button"]') });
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
  const positions = { '伙伴的设备 ID': 0, '连接凭据 · ornova:// 邀请': 1, '此服务器的用户名': 0, '密码': 1 };
  expect(Object.hasOwn(positions, label)).toBe(true);
  return textboxes(page).nth(positions[label]);
}

export async function enterText(page, label, value) {
  const account = ['此服务器的用户名', '密码'].includes(label);
  await expect(page.getByText(account ? '账号' : '协助伙伴的设备', { exact: true })).toBeAttached();
  if (account) await expect(textboxes(page)).toHaveCount(2);
  else expect(await textboxes(page).count()).toBeGreaterThanOrEqual(3);
  await clickSemantic(page, field(page, label));
  const backing = page.locator('.compose-backing-field');
  await expect(backing).toHaveCount(1);
  await backing.focus();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(value);
  await page.keyboard.press('Tab');
}

export async function capture(page, testInfo, name) {
  await page.waitForTimeout(350);
  await expect(page.locator('#demo-watermark')).toBeVisible();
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
