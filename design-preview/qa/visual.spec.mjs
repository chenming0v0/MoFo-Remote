// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs/promises';
import { PNG } from 'pngjs';
import { test, expect } from './evidence.mjs';
import { boot, navigate, capture } from './interactions.mjs';
import { visualSizes, themes, scenes, visualScenarios } from './visual-matrix.mjs';
import { deviceSignature, expectedState } from './final-state.mjs';
import { verifyMatrixReachability } from './reachability.mjs';

for (const size of visualSizes) for (const theme of themes) for (const scenario of visualScenarios) {
  for (const [scene, label] of Object.entries(scenes)) test(`C10/C11 ${size.name} ${theme} ${scenario} ${scene} 原型对照`, async ({ page, context }, info) => {
    await boot(page, size, scenario, theme); await navigate(page, label);
    const name = `${size.name}-${theme}-${scenario}-${scene}`;
    const app = await capture(page, info, `${name}-app`, scene);
    const reference = await context.newPage();
    try {
      await reference.setViewportSize({ width: size.width, height: size.height });
      await reference.goto(`/reference/index.html?${new URLSearchParams({ platform: size.platform, theme, scenario, scene })}`);
      await expect(reference.locator('body')).toHaveAttribute('data-reference-ready', 'true');
      await reference.evaluate(() => document.fonts.ready);
      await expect.poll(() => reference.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
      const referenceState = JSON.parse(await reference.locator('body').getAttribute('data-reference-state'));
      expect(referenceState).toMatchObject({ scenario, platform: size.platform, scene, available_route_count: 0 });
      expect(deviceSignature(referenceState.devices)).toEqual(deviceSignature(expectedState(scenario).devices));
      const bytes = await reference.locator('.screen').screenshot({ path: info.outputPath(`${name}-reference.png`), animations: 'disabled' });
      const ref = PNG.sync.read(bytes);
      expect([ref.width, ref.height]).toEqual([app.width, app.height]);
      const diff = new PNG({ width: app.width, height: app.height }); let sum = 0, changed = 0;
      for (let i = 0; i < app.data.length; i += 4) {
        const distance = Math.abs(app.data[i] - ref.data[i]) + Math.abs(app.data[i + 1] - ref.data[i + 1]) + Math.abs(app.data[i + 2] - ref.data[i + 2]);
        sum += distance;
        if (distance > 0) changed++;
        diff.data[i] = Math.min(255, distance); diff.data[i + 1] = 0; diff.data[i + 2] = 0; diff.data[i + 3] = 255;
      }
      await fs.writeFile(info.outputPath(`${name}-difference.png`), PNG.sync.write(diff));
      const metadata = JSON.parse(await fs.readFile(info.outputPath(`${name}-app.metadata.json`), 'utf8'));
      const source = await page.request.get('/reference/source-manifest.json').then(r => r.json());
      await fs.writeFile(info.outputPath(`${name}-comparison.json`), JSON.stringify({ ...metadata, scene, reference_entry: reference.url(),
        reference_source: source, reference_state: referenceState,
        app_image: `${name}-app.png`, reference_image: `${name}-reference.png`, difference_image: `${name}-difference.png`,
        changed_pixels: changed, mean_absolute_rgb_error: sum / (app.width * app.height * 3),
        verdict: 'review-required', pixel_pass: false,
        alignment: 'same logical viewport/theme/scenario; original shell chrome removed; independent fixture adapter',
        known_differences: ['参考页沿用原型字体栈，应用预载Noto CJK', '原型自建身份展示实例名，正式页展示账号名', '验证码与未实现设置的原型文案保留，正式页按能力显示'],
      }, null, 2));
      await fs.writeFile(info.outputPath(`${name}-reference.aria.yml`), await reference.locator('.screen').ariaSnapshot());
    } finally { await reference.close(); }
    await verifyMatrixReachability(page, size, scenario, scene);
  });
}
