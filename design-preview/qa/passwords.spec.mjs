// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickAction, capture, dtoCalls } from './interactions.mjs';
import { passwordEye } from './title-controls.mjs';
import { openAccount, chooseIdentity } from './identity.mjs';

for (const size of sizes) test(`${size.platform} C04 密码显隐、身份隔离和离页清理`, async ({ page }, info) => {
  await boot(page, size, 'password-visibility'); await openAccount(page, size);
  const official = ['SYNTHETIC', '127', 'OFFICIAL'].join('_');
  const home = ['SYNTHETIC', '127', 'SELF_HOSTED'].join('_');
  const show = () => size.platform === 'android' ? passwordEye(page) : clickAction(page, '显示', true);
  const hide = () => size.platform === 'android' ? passwordEye(page) : clickAction(page, '隐藏');
  const contains = async value => (await page.locator('#app').ariaSnapshot()).includes(value);
  expect(await contains(official)).toBe(false);
  await show();
  try { await expect.poll(() => contains(official), { message: '按需显示当前profile合成密码' }).toBe(true); }
  finally { await hide(); }
  await expect.poll(() => contains(official)).toBe(false);
  await chooseIdentity(page, '演示家庭服务器 · 家庭演示账号');
  await show();
  try {
    await expect.poll(() => contains(home), { message: '切换后仅显示对应profile合成密码' }).toBe(true);
    expect(await contains(official)).toBe(false);
  } finally { await hide(); }
  await clickAction(page, '完成');
  await openAccount(page, size, '家庭演示账号');
  expect(await contains(home)).toBe(false);
  expect((await dtoCalls(page)).filter(c => c.operation === 'connect')).toEqual([]);
  await capture(page, info, `${size.platform}-password-hidden`);
});
