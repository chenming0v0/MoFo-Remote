// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs/promises';
import { test, expect, record } from './evidence.mjs';
import { boot, sizes, capture } from './interactions.mjs';
const glyphs = JSON.parse(await fs.readFile(new URL('./glyphs.json', import.meta.url), 'utf8'));
for (const theme of ['Dark', 'Light']) {
  for (let index = 0; index < Math.ceil(glyphs.length / 6); index++) test(`C10 glyphs ${theme} page-${index}`, async ({ page }, info) => {
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await boot(page, sizes[1], 'signed-out', theme, { entry: 'glyphs', glyphPage: String(index) });
    const expected = glyphs.slice(index * 6, index * 6 + 6);
    for (const name of expected) await expect(page.getByText(name, { exact: true })).toBeAttached();
    await capture(page, info, `glyphs-${theme}-${index}`);
    await record(page, 'asset-capture', { entry: 'glyphs', glyphs: expected, theme, page: index });
    expect(errors).toEqual([]);
  });
  for (const size of sizes) test(`C10 images ${size.platform} ${theme}`, async ({ page }, info) => {
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await boot(page, size, 'signed-out', theme, { entry: 'images' });
    await expect(page.getByText('原型素材 · 演示', { exact: true })).toBeAttached();
    await capture(page, info, `images-${size.platform}-${theme}`);
    await record(page, 'asset-capture', { entry: 'images', platform: size.platform, theme });
    expect(errors).toEqual([]);
  });
}
