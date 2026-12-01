// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs/promises';
import { test as base, expect } from '@playwright/test';

const failureRedactions = [
  ['demo-only', 'auth-key'].join('-'),
  ['SYNTHETIC', '127', 'OFFICIAL'].join('_'),
  ['SYNTHETIC', '127', 'SELF_HOSTED'].join('_'),
  ['SYNTHETIC', '127', 'LOGIN'].join('_'),
  ['demo', 'password'].join('-'),
];
const journals = new WeakMap();

function redactFailureEvidence(value) {
  return failureRedactions.reduce((safe, secret) => safe.split(secret).join('[redacted]'), value);
}
export async function record(page, action, details) {
  const journal = journals.get(page);
  if (journal) await fs.appendFile(journal, redactFailureEvidence(JSON.stringify({ time: new Date().toISOString(), action, ...details })) + '\n');
}

export const test = base.extend({
  page: async ({ page }, use, info) => {
    const journal = info.outputPath('interactions.jsonl');
    await fs.mkdir(info.outputDir, { recursive: true });
    await fs.writeFile(journal, '');
    journals.set(page, journal);
    // 只旁听浏览器真实派发的事件；不派发事件、不写应用状态，不记录输入内容。
    await page.exposeBinding('__recordPreviewInput', (_, event) => record(page, 'browser-event', event));
    await page.addInitScript(() => {
      for (const type of ['pointerdown', 'wheel', 'beforeinput', 'keyup']) {
        document.addEventListener(type, event => {
          const target = event.composedPath()[0];
          void window.__recordPreviewInput({ type, trusted: event.isTrusted,
            target: { tag: target.tagName, id: target.id, class: target.className },
            x: event.clientX, y: event.clientY, deltaY: event.deltaY,
            inputType: event.inputType, inputLength: event.data?.length });
        }, { capture: true, passive: true });
      }
    });
    try { await use(page); }
    finally {
      if (!page.isClosed()) {
        const calls = await page.locator('body').getAttribute('data-demo-calls');
        await fs.writeFile(info.outputPath('demo-dto.json'), redactFailureEvidence(calls || '[]'));
        const state = await page.locator('body').getAttribute('data-preview-state');
        const history = await page.locator('body').getAttribute('data-preview-state-history');
        await fs.writeFile(info.outputPath('preview-state.json'), redactFailureEvidence(state || 'null'));
        await fs.writeFile(info.outputPath('preview-state-history.json'), redactFailureEvidence(history || '[]'));
      }
      await info.attach('真实交互坐标与命中证据', { path: journal, contentType: 'application/x-ndjson' });
      if (info.status !== info.expectedStatus && !page.isClosed()) {
        const snapshot = await page.locator('body').ariaSnapshot();
        await fs.writeFile(info.outputPath('failure.aria.yml'), redactFailureEvidence(snapshot));
      }
      journals.delete(page);
    }
  },
});
export { expect };

// Compose 1.12.2 的语义同步最多防抖 1000ms，不能用输入前的旧 bbox 点布局变化后的控件。
export async function settleSemantics(page) {
  await page.waitForTimeout(1_000);
  let previous, repeats = 0;
  await expect.poll(async () => {
    const current = await page.locator('#cmp_a11y_root').evaluateAll(roots => roots.map(root => root.innerHTML).join('\n'));
    repeats = current === previous ? repeats + 1 : 0;
    previous = current;
    return repeats >= 2;
  }, { timeout: 3_000, intervals: [100] }).toBe(true);
}
