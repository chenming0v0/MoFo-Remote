// SPDX-License-Identifier: AGPL-3.0-only
import { expect, settleSemantics } from './evidence.mjs';
import { clickSemantic, dismissGuides } from './interactions.mjs';
import { control } from './semantic-locators.mjs';

// 按标题栏按钮的读屏名称定位，点击仍须命中真实 Canvas。
const titleLabels = { screen: '无线副屏', notice: '通知', account: '账号', menu: '菜单',
  minimize: '最小化', maximize: '最大化或还原', close: '关闭窗口' };
export async function titleControl(page, name) {
  await settleSemantics(page);
  await dismissGuides(page);
  const labels = Object.values(titleLabels);
  for (const label of labels) await expect(page.getByRole('button', { name: label, exact: true })).toHaveCount(1);
  await clickSemantic(page, page.getByRole('button', { name: titleLabels[name], exact: true }), false);
}

// 两端都给设备画面设置了明确的读屏名称，紧凑布局同样可以按名称滚动到画面。
export async function deviceSurface(page) {
  const platform = await page.locator('body').getAttribute('data-preview-platform');
  return control(page, platform === 'android' ? '连接' : '进入桌面');
}
