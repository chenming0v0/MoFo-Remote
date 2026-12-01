// SPDX-License-Identifier: AGPL-3.0-only
import { expect, settleSemantics } from './evidence.mjs';
import { clickSemantic, dismissGuides } from './interactions.mjs';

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

// 手机密码眼睛没有文本语义；依据实际密码行的边界定位唯一相邻图标。
export async function passwordEye(page) {
  await settleSemantics(page);
  await dismissGuides(page);
  const label = page.getByText('账号密码', { exact: true });
  await expect(label).toHaveCount(1);
  const row = await label.boundingBox(); expect(row).toBeTruthy();
  const buttons = page.getByRole('button'); const matches = [];
  for (let i = 0; i < await buttons.count(); i++) {
    const node = buttons.nth(i); const box = await node.boundingBox();
    if (box && box.width <= 50 && box.height <= 50 && box.x > row.x + row.width &&
        Math.abs(box.y + box.height / 2 - row.y - row.height / 2) < 25 && !(await node.textContent()).trim()) matches.push(i);
  }
  expect(matches, '密码行必须有唯一相邻显隐图标').toHaveLength(1);
  await clickSemantic(page, buttons.nth(matches[0]));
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
