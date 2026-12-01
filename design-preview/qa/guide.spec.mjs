// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickAction, capture, dtoCalls, navigate } from './interactions.mjs';
for (const size of sizes) test(`${size.platform} C09 首次引导跨弹窗后跳过不登录`, async ({ page }, info) => {
  await boot(page, size, 'signed-out', 'Dark', { guide: 'fresh' });
  if (size.platform === 'windows') {
    // 正式桌面先展示四步外壳引导，随后进入 WELCOME。
    for (const title of ['我的设备', '开始协助', '线路与登录', '右上角']) {
      await expect(page.getByText(title, { exact: true }).first()).toBeAttached();
      await clickAction(page, '下一步');
    }
  }
  await expect(page.getByText('从登录开始', { exact: true })).toBeAttached();
  await capture(page, info, `${size.platform}-guide-welcome`);
  await clickAction(page, '下一步');
  await expect(page.getByText('官方账号', { exact: true }).first()).toBeAttached();
  await capture(page, info, `${size.platform}-guide-login-scene`);
  await clickAction(page, '跳过');
  expect((await dtoCalls(page)).filter(c => c.operation === 'connect' || c.operation === 'backend' && c.request.path === '/v0/auth/login')).toEqual([]);
  await navigate(page, '我的设备');
  await expect(page.getByText('从登录开始', { exact: true })).toHaveCount(0);
});
