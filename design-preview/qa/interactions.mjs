// SPDX-License-Identifier: AGPL-3.0-only
import { expect } from '@playwright/test';
import { PNG } from 'pngjs';
import fs from 'node:fs/promises';

export async function boot(page, { width, height, platform }, scenario = 'success', theme = 'Light') {
  // 独立入口的演示提示占 32px，额外留出后保持共享应用的目标尺寸。
  await page.setViewportSize({ width, height: height + 32 });
  await page.goto(`/app.html?${new URLSearchParams({ platform, scenario, theme })}`);
  await expect(page.locator('body')).toHaveAttribute('data-preview-ready', 'true', { timeout: 60_000 });
  await expect(page.locator('canvas').first()).toBeVisible();
  expect(await page.locator('#app').evaluate(element => [element.clientWidth, element.clientHeight])).toEqual([width, height]);
  await expect(page.locator('body')).toHaveAttribute('data-demo-status', scenario === 'connected' ? 'connected' : 'idle');
}

// Compose 的语义 DOM 映射到画布；按钮走真实鼠标点击，离屏元素用应用滚动。
async function reveal(page, locator) {
  await expect(locator).toBeAttached();
  const size = page.viewportSize();
  for (let attempt = 0; attempt < 18; attempt++) {
    const box = await locator.boundingBox();
    if (box && box.width > 0 && box.height > 0 && box.y >= 90 && box.y + box.height < size.height - 90) return;
    await page.mouse.move(size.width * .72, size.height * .55);
    // 被裁剪的语义节点可能只有零面积；先回到页首，再顺序向下寻找。
    await page.mouse.wheel(0, attempt === 0 ? -10_000 : 300);
    await page.waitForTimeout(180);
  }
  throw new Error(`无法滚动到控件：${await locator.textContent()}`);
}

export async function clickAction(page, label) {
  const button = page.getByRole('button', { name: label, exact: true });
  await reveal(page, button);
  const box = await button.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

export async function navigate(page, label) {
  // 两种正式导航组件都包含中文标签，由 Compose 提供点击处理。
  const aliases = { '连接': '远程协助', '本机': '远程协助', '账号': '服务器', '设置': '我的' };
  const item = page.getByRole('button', { name: new RegExp(`^(${label}|${aliases[label] || label})$`) });
  await expect(item).toBeAttached();
  const box = await item.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(250);
}

export async function enterText(page, index, value) {
  const field = page.getByRole('textbox').nth(index);
  await reveal(page, field);
  const box = await field.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  // 输入事件进入 Compose 自己创建的原生 backing field，避免只改语义 DOM 文本。
  const backing = page.locator('.compose-backing-field');
  await expect(backing).toHaveCount(1);
  await backing.focus();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(value);
}

export async function capture(page, testInfo, name) {
  await page.waitForTimeout(350);
  const bytes = await page.locator('#app').screenshot({ path: testInfo.outputPath(`${name}.png`) });
  const png = PNG.sync.read(bytes);
  const colors = new Set();
  // 排除顶部演示提示，确认应用区域确实渲染出多种颜色。
  for (let y = 100; y < png.height - 40; y += 3) {
    for (let x = 10; x < png.width - 10; x += 3) {
      const i = (y * png.width + x) * 4;
      colors.add(`${png.data[i] >> 4},${png.data[i + 1] >> 4},${png.data[i + 2] >> 4}`);
    }
  }
  expect(colors.size, '应用画布应具有文字与组件，而非空白').toBeGreaterThan(16);
  await testInfo.attach(name, { body: bytes, contentType: 'image/png' });
  await fs.writeFile(testInfo.outputPath(`${name}.aria.yml`), await page.locator('body').ariaSnapshot());
}
