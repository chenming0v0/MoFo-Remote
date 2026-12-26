// SPDX-License-Identifier: AGPL-3.0-only
// 只在 GitHub 回放真实 ARIA 树；实际 DOM、点击和业务结果仍由完整 Playwright 用例验证。
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { control, namePattern } from './semantic-locators.mjs';

if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('语义回归仅在 GitHub 云端执行');
const fixture = JSON.parse(fs.readFileSync(new URL('./fixtures/semantics-46729564900.json', import.meta.url), 'utf8'));

export class RecordedLocator {
  constructor(nodes, selected = [null]) { this.nodes = nodes; this.selected = selected; }
  contains(parent, child) {
    for (let id = child.parent; id !== null; id = this.nodes[id].parent) if (id === parent.id) return true;
    return false;
  }
  getByRole(role, { name }) {
    return new RecordedLocator(this.nodes, this.nodes.filter(node => node.role === role && name.test(node.name) &&
      this.selected.some(parent => parent === null || this.contains(parent, node))));
  }
  getByText(text, { exact }) {
    return new RecordedLocator(this.nodes, this.nodes.filter(node => node.role === 'text' &&
      (exact ? node.name === text : node.name.includes(text)) &&
      this.selected.some(parent => parent === null || this.contains(parent, node))));
  }
  or(other) {
    return new RecordedLocator(this.nodes, [...new Set([...this.selected, ...other.selected])].sort((a, b) => a.id - b.id));
  }
  filter({ hasNot }) {
    return new RecordedLocator(this.nodes, this.selected.filter(node => !hasNot.selected.some(child => this.contains(node, child))));
  }
  last() { return new RecordedLocator(this.nodes, this.selected.slice(-1)); }
}

// 这两批历史录制来自旧版 Compose，面板和遮罩当时都是按钮。保留原树和当时的定位规则。
export const recordedPanel = (page, title) => page.getByRole('button', { name: namePattern(title) }).last();

for (const item of fixture.cases) test(`云端合并语义 ${item.name}：保留真实控件数量和弹层范围`, () => {
  const page = new RecordedLocator(item.nodes);
  for (const [label, count] of Object.entries(item.expected_controls)) {
    assert.equal(control(page, label).selected.length, count, label);
  }
  if (item.route_dialog) {
    const dialog = recordedPanel(page, '远程控制 · 选择线路');
    assert.equal(dialog.selected.length, 1);
    const selected = control(page, '连接', dialog).selected;
    assert.equal(selected.length, 1);
    assert.equal(selected[0].name, '连接');
    assert.ok(dialog.contains(dialog.selected[0], selected[0]));
  }
});

test('可访问名称匹配保留中文词段边界和字面标点', () => {
  assert.ok(namePattern('下一步').test('下一步 1/4'));
  assert.ok(namePattern('官方服务器').test('官方服务器 未登录 · 使用官方账号登录 登录'));
  assert.equal(namePattern('服务器').test('官方服务器 未登录'), false);
  assert.equal(namePattern('Tailscale').test('默认线路 登录官方账号、自建服务器或 Tailscale 后选择目标'), false);
  assert.ok(namePattern('演示工作站').test('在线 演示工作站 官方'));
  assert.equal(namePattern('演示工作').test('在线 演示工作站 官方'), false);
  assert.ok(namePattern('证书 PEM（可选）').test('证书 PEM（可选）'));
  assert.ok(namePattern('a.b [x]').test('a.b [x] 状态'));
  assert.equal(namePattern('a.b [x]').test('axb x 状态'), false);
});
