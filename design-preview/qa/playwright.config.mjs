// SPDX-License-Identifier: AGPL-3.0-only
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '.', testMatch: '*.spec.mjs', timeout: 90_000,
  expect: { timeout: 20_000 }, workers: 1, retries: 0,
  reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/results.json' }]],
  use: { baseURL: 'http://127.0.0.1:4173', locale: 'zh-CN', deviceScaleFactor: 1,
    trace: 'retain-on-failure', screenshot: 'only-on-failure', browserName: 'chromium' },
  webServer: { command: 'python3 ../scripts/serve.py --directory ../build/dist/wasmJs/productionExecutable --port 4173',
    url: 'http://127.0.0.1:4173', reuseExistingServer: false, timeout: 15_000 },
});
