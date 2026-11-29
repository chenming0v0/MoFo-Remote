// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from '@playwright/test';
import { boot, clickAction, navigate, enterText, capture } from './interactions.mjs';

const sizes = [
  { platform: 'windows', width: 1440, height: 900 },
  { platform: 'android', width: 390, height: 844 },
];
const invite = 'ornova://demo-only/not-a-real-invitation';

for (const size of sizes) {
  test(`${size.platform}：邀请、连接、诊断、断开及主题`, async ({ page }, info) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await boot(page, size);
    await navigate(page, '连接');
    await capture(page, info, `${size.platform}-01-light-connect`);
    await navigate(page, '本机');
    await clickAction(page, '开启监听并创建邀请');
    await expect(page.getByText(invite, { exact: true })).toBeAttached();
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'listening');
    await capture(page, info, `${size.platform}-02-invitation`);
    await clickAction(page, '断开 / 停止监听');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
    await navigate(page, '连接');
    await enterText(page, 0, invite);
    await clickAction(page, '验证邀请并连接');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'connecting');
    await capture(page, info, `${size.platform}-03-connecting`);
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'connected');
    await clickAction(page, '发送加密往返探测');
    await expect(page.getByText('往返时延：18.42 ms', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-04-diagnostics`);
    await clickAction(page, '断开 / 停止监听');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
    await navigate(page, '设置');
    await clickAction(page, '深色');
    await expect(page.locator('body')).toHaveAttribute('data-demo-theme', 'Dark');
    await capture(page, info, `${size.platform}-05-dark-settings`);
    await navigate(page, '连接');
    await capture(page, info, `${size.platform}-06-dark-connect`);
    expect(errors).toEqual([]);
  });

  test(`${size.platform}：账号登录、验证和退出`, async ({ page }, info) => {
    await boot(page, size);
    await navigate(page, '账号');
    await enterText(page, 0, '演示访客');
    await enterText(page, 1, 'demo-password');
    await clickAction(page, '登录此服务器');
    await expect(page.getByText('已验证账号：演示访客', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-07-account`);
    await clickAction(page, '验证账号会话');
    await expect(page.getByText(/^账号会话(?:已通过服务器验证。|与设备列表已更新。)$/)).toBeAttached();
    await clickAction(page, '退出并清除本地令牌');
    await expect(page.getByText('已退出账号。', { exact: true })).toBeAttached();
    await page.reload();
    await expect(page.locator('body')).toHaveAttribute('data-preview-ready', 'true');
    await navigate(page, '账号');
    await expect(page.getByText('已验证账号：演示访客', { exact: true })).toHaveCount(0);
  });

  test(`${size.platform}：超时、取消和账号空状态`, async ({ page }, info) => {
    await boot(page, size, 'timeout');
    await navigate(page, '连接');
    await enterText(page, 0, invite);
    await clickAction(page, '验证邀请并连接');
    await expect(page.getByText('诊断代码：timeout', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-08-timeout`);
    await boot(page, size, 'slow');
    await navigate(page, '连接');
    await enterText(page, 0, invite);
    await clickAction(page, '验证邀请并连接');
    await clickAction(page, '取消并关闭连接');
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
    await page.waitForTimeout(12_500);
    await expect(page.locator('body')).toHaveAttribute('data-demo-status', 'idle');
    await boot(page, size, 'empty');
    await navigate(page, '账号');
    await expect(page.getByText('公益服务器地址尚未发布。可在高级配置中添加自己的 HTTPS 服务器。', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-09-empty-account`);
  });
  test(`${size.platform}：邀请过期、身份不一致与账号失败`, async ({ page }, info) => {
    for (const [scenario, code] of [['expired', 'invitation_expired'], ['identity', 'identity_changed']]) {
      await boot(page, size, scenario);
      await navigate(page, '连接');
      await enterText(page, 0, invite);
      await clickAction(page, '验证邀请并连接');
      await expect(page.getByText(`诊断代码：${code}`, { exact: true })).toBeAttached();
      await capture(page, info, `${size.platform}-${scenario}`);
    }
    await boot(page, size, 'account-error');
    await navigate(page, '账号');
    await enterText(page, 0, '演示访客');
    await enterText(page, 1, 'demo-password');
    await clickAction(page, '登录此服务器');
    await expect(page.getByText('诊断代码：invalid_credentials', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-account-error`);
  });
}

test('外框尺寸、平台切换与源码入口', async ({ page }, info) => {
  await page.setViewportSize({ width: 1900, height: 1200 });
  await page.goto('/');
  for (const size of sizes) {
    const frame = page.frameLocator(`#${size.platform}-preview`);
    await expect(frame.locator('body')).toHaveAttribute('data-preview-ready', 'true', { timeout: 60_000 });
    expect(await frame.locator('body').evaluate(() => [innerWidth, innerHeight])).toEqual([size.width, size.height]);
  }
  await page.screenshot({ path: info.outputPath('dual-platform.png'), fullPage: true });
  await page.getByRole('button', { name: 'Android', exact: true }).click();
  await expect(page.locator('.windows')).toBeHidden();
  await page.getByLabel('初始外观').selectOption('Dark');
  await expect(page.frameLocator('#android-preview').locator('body')).toHaveAttribute('data-demo-theme', 'Dark');
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath('gallery-mobile.png'), fullPage: true });
});
