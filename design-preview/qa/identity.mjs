// SPDX-License-Identifier: AGPL-3.0-only
import { titleControl } from './title-controls.mjs';
import { expect } from './evidence.mjs';
import { semanticText } from './semantic-locators.mjs';
import { clickAction, navigate, control } from './interactions.mjs';

export async function openAccount(page, size, username = '官方演示账号') {
  if (size.platform === 'android') {
    await navigate(page, '我的');
    await clickAction(page, username);
  } else {
    await titleControl(page, 'account');
    await clickAction(page, '我的账号');
  }
  await expect(semanticText(page, '我的账号')).toBeAttached();
}
export const identityCard = control;
export async function chooseIdentity(page, label) {
  await clickAction(page, '在「我的」页显示');
  await clickAction(page, label);
  const platform = await page.locator('body').getAttribute('data-preview-platform');
  await clickAction(page, platform === 'android' ? '确定' : '完成');
}
