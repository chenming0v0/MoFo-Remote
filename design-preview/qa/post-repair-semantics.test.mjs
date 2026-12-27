// SPDX-License-Identifier: AGPL-3.0-only
// 只在云端重放375实际失败树，验证目标仍是当前弹层的唯一真实控件。
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { RecordedLocator, recordedPanel } from './semantic-locators.test.mjs';
import { control, semanticText } from './semantic-locators.mjs';

if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('弹窗语义回归仅在 GitHub 云端执行');
const fixture = JSON.parse(fs.readFileSync(new URL('./fixtures/semantics-46746428828.json', import.meta.url), 'utf8'));

for (const item of fixture.cases) test(`修复后云端语义 ${item.name}`, () => {
  const page = new RecordedLocator(item.nodes);
  for (const [label, count] of Object.entries(item.global_controls || {})) {
    assert.equal(control(page, label).selected.length, count, label);
  }
  if (item.dialog) {
    const panel = recordedPanel(page, item.dialog.title);
    assert.equal(panel.selected.length, 1);
    for (const [label, count] of Object.entries(item.dialog.controls)) {
      const selected = control(page, label, panel).selected;
      assert.equal(selected.length, count, label);
      assert.ok(selected.every(node => panel.contains(panel.selected[0], node)));
    }
    for (const [label, count] of Object.entries(item.dialog.merged_texts || {})) {
      assert.equal(semanticText(panel, label).selected.length, count, label);
      assert.equal(panel.getByText(label, { exact: true }).selected.length, 0);
    }
  }
  if (item.password_toggle) {
    assert.equal(page.getByRole('button', { name: /^$/ }).selected.length, 2);
    const panel = recordedPanel(page, '我的账号');
    const toggle = panel.getByRole('button', { name: /^$/ });
    assert.equal(toggle.selected.length, 1);
    assert.ok(panel.contains(panel.selected[0], toggle.selected[0]));
  }
});
