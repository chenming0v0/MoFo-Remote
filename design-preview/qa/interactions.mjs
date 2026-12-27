// SPDX-License-Identifier: AGPL-3.0-only
import { expect, record, settleSemantics } from './evidence.mjs';
import { inspectGeometry } from './geometry.mjs';
import { waitForFinalState, readFinalState, assertScenarioPage } from './final-state.mjs';
import { PNG } from 'pngjs';
import fs from 'node:fs/promises';
import { control, semanticText, dialogPanel } from './semantic-locators.mjs';
export { control } from './semantic-locators.mjs';

export const sizes = [
  { platform: 'windows', width: 1440, height: 900 },
  { platform: 'android', width: 390, height: 844 },
];
export const invite = 'ornova://demo-only/not-a-real-invitation';
export const peer = '01065ac0f622c3a31da586dbf53494b86ba0164be87db947b0eb35e8710cebdd';
export const navigation = ['我的设备', '远程协助', '服务器', '我的'];
const screenshotCredentialMarkers = [
  ['SYNTHETIC', '127', 'OFFICIAL'].join('_'),
  ['SYNTHETIC', '127', 'SELF_HOSTED'].join('_'),
  ['SYNTHETIC', '127', 'LOGIN'].join('_'),
  ['demo', 'password'].join('-'),
  ['demo-only', 'auth-key'].join('-'),
];

export async function boot(page, { width, height, platform }, scenario = 'signed-out', theme = 'Dark', extra = {}) {
  await page.setViewportSize({ width, height });
  const params = new URLSearchParams({ platform, scenario, theme, framed: '1', motion: 'still', ...extra });
  await page.goto(`/app.html?${params}`);
  await expect(page.locator('body')).toHaveAttribute('data-preview-ready', 'true', { timeout: 60_000 });
  await expect(page.locator('canvas').first()).toBeVisible();
  expect(await page.locator('#app').evaluate(el => [el.clientWidth, el.clientHeight])).toEqual([width, height]);
  await expect(page.locator('#demo-watermark')).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-preview-root', extra.entry ? 'PrototypeAssets' : platform === 'android' ? 'PhoneApp' : 'DesktopRoot');
  if (!extra.entry) {
    await expect.poll(() => dtoCalls(page).then(c => c.some(e => e.operation === 'info'))).toBe(true);
    await expect.poll(() => dtoCalls(page).then(c => c.some(e => e.operation === 'tailscale' && e.request.op === 'initialize'))).toBe(true);
    await waitForFinalState(page);
  }
  await settleSemantics(page);
  await dismissGuides(page);
}

// 桌面现有引导使用进程内已读；业务用例通过真实“跳过”按钮关闭，fresh 用例保留全部步骤。
export async function dismissGuides(page) {
  if (new URL(page.url()).searchParams.get("guide") === "fresh") return;
  for (let i = 0; i < 8; i++) {
    const skip = control(page, "跳过");
    if (await skip.count() === 0) return;
    await expect(skip).toHaveCount(1);
    const geometry = await skip.evaluate(inspectGeometry);
    expect(geometry.ready, "引导跳过按钮应在当前视口内").toBe(true);
    await record(page, "click", { geometry, purpose: "dismiss-guide" });
    await page.mouse.click(geometry.point.x, geometry.point.y);
    await settleSemantics(page);
  }
  throw new Error("引导连续关闭后仍覆盖业务页面");
}

export async function backendEvents(page) {
  return JSON.parse(await page.locator('body').getAttribute('data-demo-backend') || '[]');
}

// 只用鼠标滚轮移动 Canvas；不改 DOM scrollTop，也不调用 Compose 的语义动作。
export async function reveal(page, locator) {
  await expect(locator).toHaveCount(1);
  await settleSemantics(page, locator);
  let previous, unchanged = 0;
  for (let attempt = 0; attempt < 48; attempt++) {
    const geometry = await locator.evaluate(inspectGeometry);
    await record(page, 'reveal', { attempt, geometry });
    if (geometry.ready) return geometry;
    const { point, direction } = geometry.scroll;
    if (!point?.canvasHit || !direction) throw new Error(`无法从可见语义顺序确定滚动方向：${JSON.stringify(geometry)}`);
    const signature = JSON.stringify([geometry.target.box, geometry.scroll.before, geometry.scroll.after]);
    unchanged = signature === previous ? unchanged + 1 : 0;
    if (unchanged >= 3) throw new Error(`滚轮未移动目标区域：${JSON.stringify(geometry)}`);
    previous = signature;
    const deltaY = direction * Math.min(240, geometry.scroll.region.box.height / 2);
    await record(page, 'wheel', { point, deltaY, region: geometry.scroll.region });
    await page.mouse.move(point.x, point.y);
    await page.mouse.wheel(0, deltaY);
    await settleSemantics(page, locator);
  }
  throw new Error(`48 次真实滚轮后仍未显示控件：${await locator.textContent()}`);
}

export async function clickSemantic(page, locator, scroll = true, ready, waitEnabled = false) {
  await settleSemantics(page);
  await dismissGuides(page);
  let geometry;
  if (scroll) geometry = await reveal(page, locator);
  else {
    await expect(locator).toHaveCount(1);
    await settleSemantics(page, locator);
    geometry = await locator.evaluate(inspectGeometry);
  }
  if (ready) await expect(ready).toHaveCount(1);
  if (waitEnabled) await expect(locator).toBeEnabled();
  if (ready || waitEnabled) {
    // 状态门禁可能等待后台操作结束，完成后重新量取，不复用等待前的坐标。
    geometry = await locator.evaluate(inspectGeometry);
    if (ready) expect(geometry.ready, '等待可选状态后控件仍须可见').toBe(true);
  }
  // 导航本身与父容器同高，不要求其边界远离父容器边缘。
  expect(geometry.point?.canvasHit, '真实指针必须命中 Canvas').toBe(true);
  await record(page, 'click', { geometry });
  await page.mouse.click(geometry.point.x, geometry.point.y);
}

// 定位使用合并后的可访问名称；实际操作仍通过 Canvas 的鼠标坐标执行。
export async function clickAction(page, label, waitEnabled = false) {
  await clickSemantic(page, control(page, label), true, undefined, waitEnabled);
}

export async function clickDialogAction(page, title, label, waitEnabled = false) {
  const panel = dialogPanel(page, title);
  await expect(panel).toHaveCount(1);
  await clickSemantic(page, control(page, label, panel), true, undefined, waitEnabled);
}
export const card = control;
export const clickText = clickAction;
export const navItem = control;

export async function navigate(page, label) {
  expect(navigation).toContain(label);
  const platform = await page.locator('body').getAttribute('data-preview-platform');
  const desktop = { '我的设备': '全部设备', '远程协助': '开始协助', '服务器': '线路与登录', '我的': '设置' };
  const target = platform === 'windows' ? desktop[label] : label;
  await settleSemantics(page);
  await dismissGuides(page);
  // 侧栏可能与页标题同名，仅最近 button 祖先参与去重。
  // 设置页面正文也有“线路与登录”按钮；导航限定到实际侧栏范围。
  let locator = control(page, target);
  if (platform === 'windows') {
    const indices = [];
    for (let i = 0; i < await locator.count(); i++) {
      const box = await locator.nth(i).boundingBox();
      if (box && box.x < 240) indices.push(i);
    }
    expect(indices, '侧栏导航必须唯一').toHaveLength(1);
    locator = locator.nth(indices[0]);
  }
  await clickSemantic(page, locator, false);
  await settleSemantics(page);
}

const forms = new WeakMap();
export async function useForm(page, title, labels) {
  await expect(semanticText(page, title).first()).toBeAttached();
  // 验证码弹窗下方仍保留设备 ID 输入框，只检查前景表单。
  const scope = title === '远控伙伴设备' ? page : dialogPanel(page, title);
  const boxes = scope.getByRole('textbox').and(page.locator('div[contenteditable="true"]'));
  await expect(boxes).toHaveCount(labels.length);
  forms.set(page, { title, labels, boxes });
}
export function field(page, label) {
  const form = forms.get(page);
  expect(form?.labels, '必须先核对当前正式表单及完整字段顺序').toContain(label);
  return form.boxes.nth(form.labels.indexOf(label));
}

export async function enterText(page, label, value) {
  const form = forms.get(page);
  await expect(semanticText(page, form.title).first()).toBeAttached();
  await expect(form.boxes).toHaveCount(form.labels.length);
  await expect(field(page, label)).toHaveCount(1);
  await clickSemantic(page, field(page, label));
  const backing = page.locator('.compose-backing-field');
  await expect(backing).toHaveCount(1);
  await expect(backing).toBeFocused();
  // Compose 的实际键盘输入节点是可编辑的 span 或 div，选区属于所在的文档或影子根。
  await expect(backing).toHaveAttribute('contenteditable', 'true');
  if (await backing.evaluate(el => el.textContent.length > 0)) {
    await page.keyboard.press('ControlOrMeta+A');
    await expect.poll(() => backing.evaluate(el => {
      const selection = el.getRootNode().getSelection?.() ?? document.getSelection();
      return selection?.toString() === el.textContent && el.contains(selection.anchorNode) && el.contains(selection.focusNode);
    })).toBe(true);
  }
  await page.keyboard.insertText(value);
  const masked = ['密码', '账号密码', '设备验证码', 'Auth Key', '访问密钥'].includes(label);
  if (masked) {
    // 只比较布尔结果，避免断言失败时把输入凭据写入 Playwright 报告。
    await expect.poll(async () => (await backing.textContent()) === value,
      { message: '敏感字段已接收完整输入' }).toBe(true);
  } else {
    await expect(backing).toHaveText(value);
  }
  // 密码语义返回遮蔽字符；布尔断言避免失败报告包含输入值。
  if (masked) {
    const hidden = '•'.repeat(value.length);
    await expect.poll(async () => (await field(page, label).textContent()) === hidden,
      { message: '敏感字段已按界面策略遮蔽' }).toBe(true);
  } else {
    await expect(field(page, label)).toHaveText(value);
  }
  await record(page, 'input-accepted', { label, length: value.length, masked,
    geometry: await field(page, label).evaluate(inspectGeometry) });
  await page.keyboard.press('Tab');
  await settleSemantics(page);
}

export async function capture(page, testInfo, name, scene = null) {
  await settleSemantics(page);
  await dismissGuides(page);
  await page.waitForTimeout(350);
  await expect(page.locator('#demo-watermark')).toBeVisible();
  const visibleText = await page.locator('#app').ariaSnapshot();
  if (screenshotCredentialMarkers.some(marker => visibleText.includes(marker))) {
    throw new Error('凭据仍以明文显示，拒绝保存演示截图');
  }
  const stateEvidence = scene ? await assertScenarioPage(page, scene) : { final_state: await readFinalState(page) };
  const bytes = await page.locator('#app').screenshot({ path: testInfo.outputPath(`${name}.png`) });
  const png = PNG.sync.read(bytes);
  const size = page.viewportSize();
  expect([png.width, png.height]).toEqual([size.width, size.height]);
  const colors = new Set();
  for (let y = 100; y < png.height - 40; y += 3) {
    for (let x = 10; x < png.width - 10; x += 3) {
      const i = (y * png.width + x) * 4;
      colors.add(`${png.data[i] >> 4},${png.data[i + 1] >> 4},${png.data[i + 2] >> 4}`);
    }
  }
  const assets = await page.locator('body').getAttribute('data-preview-entry') === 'glyphs';
  expect(colors.size, '应用画布应具有文字与组件，而非空白').toBeGreaterThan(assets ? 2 : 16);
  await testInfo.attach(name, { body: bytes, contentType: 'image/png' });
  await fs.writeFile(testInfo.outputPath(`${name}.aria.yml`), await page.locator('body').ariaSnapshot());
  const build = await page.request.get('/BUILD-INFO.json').then(r => r.json());
  const data = await page.locator('body').evaluate(el => {
    const { previewPlatform, previewScenario, demoTheme, previewEntry, previewRoot } = el.dataset;
    return { previewPlatform, previewScenario, demoTheme, previewEntry, previewRoot };
  });
  await fs.writeFile(testInfo.outputPath(`${name}.metadata.json`), JSON.stringify({
    name, kind: 'app', platform: data.previewPlatform, scenario: data.previewScenario,
    theme: data.demoTheme, entry: data.previewEntry, root: data.previewRoot, viewport: size,
    url: page.url(), root_commit: build.root_commit, oreach_commit: build.oreach_commit,
    run_id: build.run_id, run_attempt: build.run_attempt,
    ...stateEvidence,
  }, null, 2));
  return png;
}

export async function dtoCalls(page) {
  return JSON.parse(await page.locator('body').getAttribute('data-demo-calls') || '[]');
}
