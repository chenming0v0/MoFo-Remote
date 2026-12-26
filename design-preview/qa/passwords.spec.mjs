// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickDialogAction, capture, dtoCalls } from './interactions.mjs';
import { openAccount, chooseIdentity } from './identity.mjs';
import { dialogPanel, control } from './semantic-locators.mjs';
import { readFinalState } from './final-state.mjs';

async function checkAccount(page, id, label) {
  const panel = dialogPanel(page, '我的账号');
  await expect.poll(async () => (await readFinalState(page)).states.map(s => s.display_identity_id)).toEqual([id, id]);
  await expect(control(page, '在「我的」页显示', panel)).toHaveAccessibleName(`在「我的」页显示 ${label}`);
  await expect(panel.getByRole('textbox')).toHaveCount(0);
  await expect(panel.getByRole('button', { name: /^(显示|隐藏|显示密码|隐藏密码)$/ })).toHaveCount(0);
  const tree = await page.locator('#app').ariaSnapshot();
  for (const suffix of ['OFFICIAL', 'SELF_HOSTED']) {
    expect(tree.includes(['SYNTHETIC', '127', suffix].join('_')), '账号面板不得暴露已保存的密码').toBe(false);
  }
}

for (const size of sizes) test(`${size.platform} C04 身份切换及重开账号面板均不展示已保存密码`, async ({ page }, info) => {
  await boot(page, size, 'password-visibility'); await openAccount(page, size);
  await checkAccount(page, 'demo-official', '自动');
  await chooseIdentity(page, '自有服务器 · 演示家庭服务器');
  await checkAccount(page, '1', '演示家庭服务器');
  await clickDialogAction(page, '我的账号', '完成');
  await expect(dialogPanel(page, '我的账号')).toHaveCount(0);
  await openAccount(page, size, '演示家庭服务器');
  await checkAccount(page, '1', '演示家庭服务器');
  expect((await dtoCalls(page)).filter(c => c.operation === 'connect')).toEqual([]);
  await capture(page, info, `${size.platform}-password-hidden`);
});
