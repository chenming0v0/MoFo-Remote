// SPDX-License-Identifier: AGPL-3.0-only
import { expect, settleSemantics } from './evidence.mjs';
import { clickSemantic, dismissGuides } from './interactions.mjs';
import { dialogPanel, semanticText, accountPasswordToggle } from './semantic-locators.mjs';

// 当前正式标题栏七个图标没有文本标签；按源码顺序核对其可见几何后点击。
export async function titleControl(page, name) {
  await settleSemantics(page);
  await dismissGuides(page);
  const buttons = page.getByRole('button');
  const candidates = [];
  for (let i = 0; i < await buttons.count(); i++) {
    const node = buttons.nth(i); const box = await node.boundingBox();
    if (box && box.y >= 0 && box.y + box.height <= 49 && box.width >= 30 && box.width <= 47 && !(await node.textContent()).trim()) candidates.push({ i, x: box.x });
  }
  candidates.sort((a, b) => a.x - b.x);
  expect(candidates, '标题栏必须包含副屏、通知、账号、菜单及三个窗口操作').toHaveLength(7);
  const index = ['screen', 'notice', 'account', 'menu', 'minimize', 'maximize', 'close'].indexOf(name);
  expect(index).toBeGreaterThanOrEqual(0);
  await clickSemantic(page, buttons.nth(candidates[index].i), false);
}

// 密码行会合并到整段文本；使用实际账号面板内唯一的无名显隐图标。
export async function passwordEye(page) {
  await settleSemantics(page);
  await dismissGuides(page);
  const panel = dialogPanel(page, '我的账号');
  await expect(panel).toHaveCount(1);
  await expect(semanticText(panel, '账号密码')).toHaveCount(1);
  const button = accountPasswordToggle(page);
  await expect(button).toHaveCount(1);
  const box = await button.boundingBox(); expect(box).toBeTruthy();
  expect(box.width).toBeGreaterThan(0); expect(box.width).toBeLessThanOrEqual(50);
  expect(box.height).toBeGreaterThan(0); expect(box.height).toBeLessThanOrEqual(50);
  await clickSemantic(page, button);
}

// 两端控制入口都是设备缩略图；手机仅有电源图标，桌面文案在 hover 后才出现。
export async function deviceSurface(page) {
  await settleSemantics(page); await dismissGuides(page);
  const buttons = page.getByRole('button'); const matches = [];
  for (let i = 0; i < await buttons.count(); i++) {
    const box = await buttons.nth(i).boundingBox();
    if (box && box.width >= 300 && box.height >= 180 && box.width / box.height > 1.5 && box.width / box.height < 1.9) matches.push(i);
  }
  expect(matches, '设备详情应有唯一16:10或16:9的可点击画面').toHaveLength(1);
  await clickSemantic(page, buttons.nth(matches[0]));
}
