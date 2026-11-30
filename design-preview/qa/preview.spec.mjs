// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, invite, peer, clickAction, card, clickText, navigate, enterText, capture, field, clickSemantic, reveal } from './interactions.mjs';

for (const size of sizes) {
  test(`${size.platform}：邀请、显式直连、诊断和目标变更`, async ({ page }, info) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await boot(page, size);
    await navigate(page, '远程协助');
    await clickText(page, '连接线路');
    await clickSemantic(page, page.getByRole('radio').filter({ hasText: 'Ornova 直连' }));
    await expect(card(page, '已选择 · Ornova 直连  ›')).toBeAttached();
    await capture(page, info, `${size.platform}-dark-assistance`);
    await clickAction(page, '高级 · 创建诊断邀请');
    await clickAction(page, '开启监听并创建邀请');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'listening');
    await clickAction(page, '查看 / 复制设备连接凭据');
    await expect(page.getByText(invite, { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-invitation`);
    await clickAction(page, '断开 / 停止监听');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
    await enterText(page, '伙伴的设备 ID', peer);
    await enterText(page, '连接凭据 · ornova:// 邀请', invite);
    await clickAction(page, '使用手动邀请诊断直连');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'connecting');
    await capture(page, info, `${size.platform}-connecting`);
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'connected');
    await expect(page.locator('body')).toHaveAttribute('data-demo-connect-route', 'direct');
    await expect(page.locator('body')).toHaveAttribute('data-demo-connect-keys', 'invite');
    await clickAction(page, '发送加密往返探测');
    await expect(page.getByText('到设备 · 加密 RTT：18.42 ms', { exact: true }).first()).toBeAttached();
    await capture(page, info, `${size.platform}-diagnostics`);
    await clickText(page, /^当前线路 · /);
    await clickSemantic(page, page.getByRole('radio').filter({ hasText: '优先选择当前可用路径' }));
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'connected');
    await enterText(page, '伙伴的设备 ID', 'demo-another-target');
    await expect(page.getByText('到设备 · 加密 RTT：18.42 ms', { exact: true })).toHaveCount(0);
    await expect(page.getByText('到设备 · 加密 RTT · 待测速', { exact: true }).first()).toBeAttached();
    await capture(page, info, `${size.platform}-latency-cleared`);
    await clickAction(page, '断开 / 停止监听');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
    await clickAction(page, '最近连接');
    await clickAction(page, `${peer} · 手动配对`);
    await expect(field(page, '伙伴的设备 ID')).toContainText(peer);
    expect(errors).toEqual([]);
  });

  test(`${size.platform}：超时与取消`, async ({ page }, info) => {
    await boot(page, size, 'timeout');
    await navigate(page, '远程协助');
    await enterText(page, '连接凭据 · ornova:// 邀请', invite);
    await clickAction(page, '使用手动邀请诊断直连');
    await expect(page.getByText('诊断代码：timeout', { exact: true })).toBeAttached();
    await reveal(page, page.getByText('诊断代码：timeout', { exact: true }));
    await capture(page, info, `${size.platform}-timeout`);
    await boot(page, size, 'slow');
    await navigate(page, '远程协助');
    await enterText(page, '连接凭据 · ornova:// 邀请', invite);
    await clickAction(page, '使用手动邀请诊断直连');
    await clickAction(page, '取消并关闭连接');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
    await page.waitForTimeout(12_500);
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
    await capture(page, info, `${size.platform}-cancelled`);
    await boot(page, size, 'connected');
    await navigate(page, '远程协助');
    await clickAction(page, '发送加密往返探测');
    await expect(page.getByText('到设备 · 加密 RTT：18.42 ms', { exact: true }).first()).toBeAttached();
    await capture(page, info, `${size.platform}-preconnected`);
    await clickAction(page, '断开 / 停止监听');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
  });

  test.describe(`${size.platform}：账号失败凭据保护`, () => {
    test.use({ trace: 'off', video: 'off', screenshot: 'off' });
    test(`${size.platform}：邀请过期、身份错误和账号失败`, async ({ page }, info) => {
      for (const [scenario, code] of [['expired', 'invitation_expired'], ['identity', 'identity_changed']]) {
        await boot(page, size, scenario);
        await navigate(page, '远程协助');
        await enterText(page, '连接凭据 · ornova:// 邀请', invite);
        await clickAction(page, '使用手动邀请诊断直连');
        await expect(page.getByText(`诊断代码：${code}`, { exact: true })).toBeAttached();
        await reveal(page, page.getByText(`诊断代码：${code}`, { exact: true }));
        await capture(page, info, `${size.platform}-${scenario}`);
      }
      await boot(page, size, 'account-error');
      await navigate(page, '服务器');
      await enterText(page, '此服务器的用户名', '演示访客');
      await enterText(page, '密码', ['SYNTHETIC', '127', 'LOGIN'].join('_'));
      await clickAction(page, '登录此服务器');
      await expect(page.getByText('诊断代码：invalid_credentials', { exact: true })).toBeAttached();
      await reveal(page, page.getByText('诊断代码：invalid_credentials', { exact: true }));
      await capture(page, info, `${size.platform}-account-error`);
    });
  });
}

test('外框尺寸、默认深色、平台切换与源码入口', async ({ page }, info) => {
  await page.setViewportSize({ width: 1900, height: 1200 });
  await page.goto('/');
  for (const size of sizes) {
    const frame = page.frameLocator(`#${size.platform}-preview`);
    await expect(frame.locator('body')).toHaveAttribute('data-preview-ready', 'true', { timeout: 60_000 });
    await expect(frame.locator('#demo-watermark')).toBeVisible();
    expect(await frame.locator('#app').evaluate(el => [el.clientWidth, el.clientHeight])).toEqual([size.width, size.height]);
    await expect(frame.locator('body')).toHaveAttribute('data-demo-theme', 'Dark');
  }
  await page.screenshot({ path: info.outputPath('dual-platform.png'), fullPage: true });
  await page.getByRole('button', { name: 'Android', exact: true }).click();
  await expect(page.locator('.windows')).toBeHidden();
  await page.getByLabel('初始外观').selectOption('Light');
  await expect(page.frameLocator('#android-preview').locator('body')).toHaveAttribute('data-demo-theme', 'Light');
  await expect(page.getByRole('link', { name: '对应源码' })).toHaveAttribute('href', 'sources.zip');
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath('gallery-mobile.png'), fullPage: true });
});
