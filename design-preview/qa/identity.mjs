// SPDX-License-Identifier: AGPL-3.0-only
import { titleControl } from './title-controls.mjs';
import { expect } from './evidence.mjs';
import { dialogPanel } from './semantic-locators.mjs';
import { clickAction, clickDialogAction, navigate, control } from './interactions.mjs';

export async function openAccount(page, size, username = '官方演示账号') {
  if (size.platform === 'android') {
    await navigate(page, '我的');
    await clickAction(page, username);
  } else {
    await titleControl(page, 'account');
    await clickAction(page, '我的账号');
  }
  await expect(dialogPanel(page, '我的账号')).toBeAttached();
}
export const identityCard = control;
export async function chooseIdentity(page, label) {
  await clickAction(page, '在「我的」页显示');
  await clickDialogAction(page, '「我的」页显示', label);
  // 桌面选项提交成功后自行关闭；手机保留弹层，需点击确定返回账号面板。
  const platform = await page.locator('body').getAttribute('data-preview-platform');
  if (platform === 'android') await clickDialogAction(page, '「我的」页显示', '确定');
  await expect(dialogPanel(page, '「我的」页显示')).toHaveCount(0);
  await expect(dialogPanel(page, '我的账号')).toBeAttached();
}
