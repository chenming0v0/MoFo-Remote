// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, navigate, clickAction, capture, dtoCalls } from './interactions.mjs';
import { assertZeroMedia } from './flows.mjs';

const states = ['signed-out', 'success', 'self-only', 'stale-identity', 'devices-empty', 'empty', 'multi-identity'];
for (const size of sizes) {
  for (const scenario of states) test(`${size.platform} C01/C02/C11 ${scenario} 正式根与四页面`, async ({ page }, info) => {
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await boot(page, size, scenario);
    for (const [scene, label] of [['devices', '我的设备'], ['assist', '远程协助'], ['servers', '服务器'], ['mine', '我的']]) {
      await navigate(page, label);
      await capture(page, info, `${size.platform}-${scenario}-${scene}`, scene);
    }
    const calls = await dtoCalls(page);
    assertZeroMedia(calls);
    const listed = calls.filter(c => c.operation === 'control_plane' && c.request.op === 'list' && c.response);
    if (['signed-out', 'empty'].includes(scenario)) {
      expect(listed).toEqual([]);
      expect(calls.filter(c => c.operation === 'backend' && c.request.path === '/v0/auth/login')).toEqual([]);
    } else if (scenario === 'devices-empty') expect(listed.every(c => c.response.items.length === 0)).toBe(true);
    else {
      const profiles = [...new Set(listed.map(c => c.request.profile_id))].sort();
      expect(profiles).toEqual(scenario === 'multi-identity' ? ['1', '2', 'demo-official'] : ['self-only', 'stale-identity'].includes(scenario) ? ['1'] : ['1', 'demo-official']);
    }
    expect(errors).toEqual([]);
  });
  test(`${size.platform} C01 浅色深色与返回页面`, async ({ page }, info) => {
    await boot(page, size, 'devices-empty');
    await navigate(page, '我的');
    if (size.platform === 'android') await clickAction(page, '设置');
    await clickAction(page, '浅色');
    await expect(page.locator('body')).toHaveAttribute('data-demo-theme', 'Light');
    if (size.platform === 'android') await clickAction(page, '关闭');
    await navigate(page, '我的设备');
    const light = await capture(page, info, `${size.platform}-theme-light`);
    await navigate(page, '我的');
    if (size.platform === 'android') await clickAction(page, '设置');
    await clickAction(page, '深色');
    await expect(page.locator('body')).toHaveAttribute('data-demo-theme', 'Dark');
    if (size.platform === 'android') await clickAction(page, '关闭');
    await navigate(page, '我的设备');
    const dark = await capture(page, info, `${size.platform}-theme-dark`);
    let changed = 0;
    for (let i = 0; i < light.data.length; i += 4) if (Math.abs(light.data[i] - dark.data[i]) + Math.abs(light.data[i + 1] - dark.data[i + 1]) + Math.abs(light.data[i + 2] - dark.data[i + 2]) > 120) changed++;
    expect(changed / (size.width * size.height)).toBeGreaterThan(.25);
  });
}

test('外框尺寸、默认未登录和正式根切换', async ({ page }, info) => {
  await page.setViewportSize({ width: 1900, height: 1200 }); await page.goto('/');
  for (const size of sizes) {
    const frame = page.frameLocator(`#${size.platform}-preview`);
    await expect(frame.locator('body')).toHaveAttribute('data-preview-ready', 'true', { timeout: 60_000 });
    await expect(frame.locator('body')).toHaveAttribute('data-preview-scenario', 'signed-out');
    await expect(frame.locator('body')).toHaveAttribute('data-preview-root', size.platform === 'android' ? 'PhoneApp' : 'DesktopRoot');
    expect(await frame.locator('#app').evaluate(el => [el.clientWidth, el.clientHeight])).toEqual([size.width, size.height]);
    await expect(frame.locator('#demo-watermark')).toBeVisible();
  }
  await page.screenshot({ path: info.outputPath('dual-platform.png'), fullPage: true });
  await page.getByRole('button', { name: 'Android', exact: true }).click();
  await expect(page.locator('.windows')).toBeHidden();
  await page.getByLabel('初始外观').selectOption('Light');
  await expect(page.frameLocator('#android-preview').locator('body')).toHaveAttribute('data-demo-theme', 'Light');
  await expect(page.getByRole('link', { name: '对应源码' })).toHaveAttribute('href', 'sources.zip');
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
