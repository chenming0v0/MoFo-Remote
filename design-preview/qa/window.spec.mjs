// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, capture } from './interactions.mjs';
import { titleControl } from './title-controls.mjs';

test('windows C07 原生窗口动作明确反馈预览不可用', async ({ page }, info) => {
  await boot(page, sizes[0]);
  for (const [button, action] of [['minimize', 'Minimize'], ['maximize', 'ToggleMaximize'], ['close', 'Close']]) {
    await titleControl(page, button);
    await expect(page.locator('body')).toHaveAttribute('data-preview-window-action', action);
    await expect(page.getByText(`浏览器演示不支持原生窗口操作：${action}`, { exact: true })).toBeAttached();
  }
  await capture(page, info, 'windows-native-actions-unavailable');
});
