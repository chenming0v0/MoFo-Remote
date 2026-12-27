// SPDX-License-Identifier: AGPL-3.0-only
import { defineConfig } from '@playwright/test';
if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('原型浏览器验收只允许在 GitHub Actions 执行');
export default defineConfig({
  // 每次实际滚动都等待最多 1000ms 的语义同步；新版控制面增加审批与TS长表单，单组有界为六分钟。
  testDir: '.', testMatch: '*.spec.mjs', timeout: 360_000,
  // 各用例使用独立页面和结果目录，按用例切分到云端机器，每台机器使用四个进程。
  expect: { timeout: 20_000 }, workers: 4, fullyParallel: true, retries: 0,
  reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/results.json' }]],
  use: { baseURL: 'http://127.0.0.1:4173', locale: 'zh-CN', deviceScaleFactor: 1,
    trace: 'off', video: 'off', screenshot: 'off', browserName: 'chromium' },
  webServer: { command: 'python3 ../scripts/serve.py --directory ../build/dist/wasmJs/productionExecutable --port 4173',
    url: 'http://127.0.0.1:4173', reuseExistingServer: false, timeout: 15_000 },
});
