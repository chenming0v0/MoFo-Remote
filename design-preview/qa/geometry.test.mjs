// SPDX-License-Identifier: AGPL-3.0-only
// 仅在GitHub执行：重放云端保存的几何数据，不启动浏览器或应用。
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { inspectGeometry } from './geometry.mjs';
import './semantic-locators.test.mjs';
import './reference-adapter.test.mjs';
import './post-repair-semantics.test.mjs';

if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('几何回归仅在 GitHub 云端执行');
const fixtures = JSON.parse(fs.readFileSync(new URL('./fixtures/geometry-46259483299.json', import.meta.url), 'utf8'));

class SnapshotNode {
  constructor(data, parent = null) {
    Object.assign(this, data);
    this.tagName = data.tag;
    this.parentElement = parent;
    this.children = (data.children || []).map(c => new SnapshotNode(c, this));
    this.scrollTop = 0;
    this.scrollHeight = this.clientHeight = this.box.height;
  }
  get textContent() { return this.text + this.children.map(c => c.textContent).join(''); }
  getAttribute(name) { return ({ role: this.role, 'aria-label': this.label, id: this.id })[name] ?? null; }
  getBoundingClientRect() { return this.box; }
  querySelectorAll(selector) {
    const nodes = this.children.flatMap(c => [c, ...c.querySelectorAll('*')]);
    return selector === '*' ? nodes : nodes.filter(c => c.tagName.toLowerCase() === selector);
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  contains(node) { return node === this || this.children.some(c => c.contains(node)); }
  closest(selector) { return `#${this.id}` === selector ? this : this.parentElement?.closest(selector); }
  compareDocumentPosition(node) {
    let top = this;
    while (top.parentElement) top = top.parentElement;
    const nodes = [top, ...top.querySelectorAll('*')];
    return nodes.indexOf(node) < nodes.indexOf(this) ? 2 : 4;
  }
}

function scene(fixture) {
  const root = new SnapshotNode({ tag: 'DIV', text: '', box: { x: 0, y: 0, width: 1440, height: 900 }, children: [fixture.tree,
    { tag: 'CANVAS', text: '', box: { x: 0, y: 0, width: 1440, height: 900 }, children: [] }] });
  const canvas = root.querySelector('canvas');
  canvas.width = 1440; canvas.height = 900;
  Object.assign(globalThis, { innerWidth: 1440, innerHeight: 900,
    Node: { DOCUMENT_POSITION_PRECEDING: 2, DOCUMENT_POSITION_FOLLOWING: 4 },
    getComputedStyle: () => ({ overflowY: 'visible', pointerEvents: 'none' }),
    document: { getElementById: () => null, elementFromPoint: () => canvas } });
  const candidates = root.querySelectorAll('div').filter(n => n.role === fixture.target.role);
  return { root, target: fixture.target.text ? candidates.find(n => n.textContent === fixture.target.text) : candidates[fixture.target.index] };
}

for (const fixture of fixtures.cases) {
  test(`${fixture.case}：零矩形按左列向下滚动`, () => {
    const { target } = scene(fixture);
    const geometry = inspectGeometry(target);
    assert.equal(geometry.ready, false);
    assert.equal(geometry.scroll.direction, 1);
    assert.equal(geometry.scroll.point.canvasHit, true);
    assert.equal(geometry.scroll.point.x, 547.5);
    assert.equal(geometry.scroll.after.length, 0);
    assert.ok(geometry.scroll.before.every(n => n.box.x < 830));
  });
}

test('同列可见后继支持向上滚动，右列节点不改变方向', () => {
  const { root, target } = scene(fixtures.cases[0]);
  const section = target.parentElement;
  section.box = { x: 265, y: 126, width: 565, height: 200 };
  root.querySelectorAll('div').find(n => n.text === '收起高级诊断').box = { x: 0, y: 0, width: 0, height: 0 };
  for (const child of section.children) child.box = { x: 0, y: 0, width: 0, height: 0 };
  const after = section.children.at(-1);
  after.box = { x: 289, y: 150, width: 517, height: 51 };
  assert.equal(inspectGeometry(target).scroll.direction, -1);
});

test('真实双列语义将轮点和邻居限制在目标区域', () => {
  const { target } = scene(fixtures.cases[0]);
  const section = target.parentElement;
  section.label = '高级诊断区域';
  const geometry = inspectGeometry(target);
  assert.equal(geometry.scroll.scope.label, '高级诊断区域');
  assert.equal(geometry.scroll.direction, 1);
  assert.equal(geometry.scroll.after.length, 0);
  assert.ok(geometry.scroll.point.x < 830);
});

test('边缘仅13px的按钮继续滚动，完整51px按钮可真实点击', () => {
  const { target } = scene(fixtures.cases[0]);
  target.box = { x: 289, y: 887, width: 517, height: 13 };
  assert.equal(inspectGeometry(target).ready, false);
  assert.equal(inspectGeometry(target).scroll.direction, 1);
  // Playwright run 46281530828 中，窗口底边仅露12px的整宽设备卡曾被误判为向上。
  target.box = { x: 265, y: 888, width: 1151, height: 12 };
  target.parentElement.box = { x: 265, y: 888, width: 1151, height: 12 };
  const bottomClipped = inspectGeometry(target);
  assert.equal(bottomClipped.clip.y, 888);
  assert.equal(bottomClipped.clip.height, 12);
  assert.equal(bottomClipped.scroll.direction, 1);
  target.parentElement.box = { x: 265, y: 500, width: 565, height: 400 };
  target.box = { x: 289, y: 600, width: 517, height: 51 };
  assert.equal(inspectGeometry(target).ready, true);
  // 现行 Compose 对已离屏的控件保留非零坐标，不能依赖其前后兄弟是否可见。
  const scroller = target.parentElement;
  scroller.clientHeight = 400; scroller.scrollHeight = 1000;
  globalThis.getComputedStyle = node => ({ overflowY: node === scroller ? 'auto' : 'visible', pointerEvents: 'none' });
  target.box.y = 970;
  const below = inspectGeometry(target);
  assert.equal(below.ready, false);
  assert.equal(below.scroll.direction, 1);
  assert.equal(below.scroll.point.y, 700);
  target.box.y = 400;
  assert.equal(inspectGeometry(target).scroll.direction, -1);
});

test('整列离屏时用后续页面区块向上定位，不读取另一列顺序', () => {
  const { root, target } = scene(fixtures.cases[0]);
  const section = target.parentElement;
  section.label = '高级诊断区域';
  section.box = { x: 0, y: 0, width: 0, height: 0 };
  for (const n of section.querySelectorAll('div')) n.box = { x: 0, y: 0, width: 0, height: 0 };
  const right = root.querySelectorAll('div').find(n => n.text === '连接状态 · 等待连接').parentElement;
  right.label = '连接状态区域';
  // 正文只剩另一区域与同列后续“高级 · 创建诊断邀请”；含 BR 的卡片同样是语义叶节点。
  for (const n of root.querySelectorAll('div')) {
    if (!n.querySelector('div') && !right.contains(n)) n.box = { x: 0, y: 0, width: 0, height: 0 };
  }
  const following = root.querySelectorAll('div').find(n => n.text === '高级 · 创建诊断邀请');
  following.box = { x: 289, y: 600, width: 80, height: 29 };
  const geometry = inspectGeometry(target);
  assert.equal(geometry.scroll.direction, -1, JSON.stringify(geometry.scroll));
  assert.equal(geometry.scroll.before.length, 0);
  assert.ok(geometry.scroll.after.every(n => n.text !== '连接状态 · 等待连接'));
});
