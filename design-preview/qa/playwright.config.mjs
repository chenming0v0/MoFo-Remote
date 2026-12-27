// SPDX-License-Identifier: AGPL-3.0-only
import { defineConfig } from '@playwright/test';
if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('原型浏览器验收只允许在 GitHub Actions 执行');
export default defineConfig({
  // 八台云端机器各生成两组对照图，浏览器只执行页面定位和截图。
  testDir: '.', testMatch: 'visual.spec.mjs', timeout: 120_000,
  expect: { timeout: 20_000 }, workers: 2, fullyParallel: true, retries: 0,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4173', locale: 'zh-CN', deviceScaleFactor: 1,
    trace: 'off', video: 'off', screenshot: 'off', browserName: 'chromium' },
  webServer: { command: 'python3 ../scripts/serve.py --directory ../build/dist/wasmJs/productionExecutable --port 4173',
    url: 'http://127.0.0.1:4173', reuseExistingServer: false, timeout: 15_000 },
});
