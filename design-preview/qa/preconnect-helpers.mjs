// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs/promises';
import { expect, record, settleSemantics } from './evidence.mjs';
import { capture, clickSemantic, reveal, dtoCalls } from './interactions.mjs';
import { callsFor, assertZeroMedia } from './flows.mjs';
import { control, namePattern, routeDialog } from './semantic-locators.mjs';
import { inspectGeometry } from './geometry.mjs';

export const configurationLabel = '画质设置 · 下次连接';
export const defaultLabel = '恢复默认：720p · 30 帧 · 8 Mbps';
export const failureDialog = page => page.getByRole('button', { name: namePattern('连接失败') }).last();
export const option = (page, scope, label) => control(page, label, scope);
export async function choose(page, scope, label) {
  const target = option(page, scope, label);
  await expect(target).toHaveCount(1);
  await expect(target).toBeEnabled();
  await clickSemantic(page, target);
}
export async function expandConfiguration(page, scope = routeDialog(page)) {
  await choose(page, scope, configurationLabel);
  await expect(option(page, scope, '120 帧')).toHaveCount(1);
}
export const configurationCalls = (page, op) => callsFor(page, 'preview.stream_configuration', op);
export async function configurationState(page) {
  const calls = await configurationCalls(page);
  expect(calls.length, '必须取得实际 S0 owner 的只读记录').toBeGreaterThan(0);
  for (const call of calls) expect(call).toMatchObject({ evidence_kind: 'prototype_demo', demo: true, real_media_evidence: false });
  return calls.at(-1).response.state;
}
export async function preference(page, scope, value) {
  await expect.poll(() => configurationState(page).then(s => s.next)).toMatchObject(value);
  const state = await configurationState(page);
  await expect(option(page, scope, configurationLabel)).toHaveAccessibleName(
    new RegExp(`当前偏好：720p · ${state.next.fps} 帧 · ${state.next.bitrate_kbps / 1000} Mbps`));
  expect(state.confirmed).toBeNull();
  return state;
}
export async function noConnection(page, count = 0) {
  expect(await callsFor(page, 'connect')).toHaveLength(count);
  expect(await callsFor(page, 'preview.media_platform', 'start')).toEqual([]);
  for (const operation of ['control_plane', 'tailnet_media']) expect(await callsFor(page, operation, 'accept')).toEqual([]);
  expect(await callsFor(page, 'preview.tailnet_peer')).toEqual([]);
  assertZeroMedia(await dtoCalls(page));
}
export async function refreshRoute(page, scope, platform) {
  await choose(page, scope, platform === 'android' ? '重新查询' : '刷新');
  await settleSemantics(page);
  await choose(page, scope, '演示 Tailnet 工作站');
  await expect(option(page, scope, '连接')).toBeEnabled();
}

// OreachSlider 没有 slider 语义。依据 Controls.kt 的28dp轨道和相邻8dp间距，
// 从本次真实标签/按钮几何求中心；只读DOM，再用鼠标命中Canvas，不写草稿或业务状态。
export async function setBudgetDraft(page, scope, mbps) {
  expect([2, 14, 20]).toContain(mbps);
  const save = option(page, scope, '保存码率');
  await reveal(page, save);
  const label = scope.getByText(/^自定义偏好：\d+ Mbps$/, { exact: true });
  await reveal(page, label);
  const geometry = await save.evaluate(inspectGeometry);
  expect(geometry.ready, '保存按钮与滑块须同时可达').toBe(true);
  const text = await label.boundingBox();
  const box = geometry.target.box;
  const gap = box.y - (text.y + text.height);
  expect(gap, '相邻间距与28dp轨道发生变化，应重核实际控件几何').toBeGreaterThanOrEqual(42);
  expect(gap).toBeLessThanOrEqual(46);
  const point = { x: box.x + Math.max(1, Math.min(box.width - 1, box.width * (mbps - 2) / 18)),
    y: text.y + text.height + gap / 2 };
  const canvasHit = await page.evaluate(({ x, y }) => {
    let hit = document.elementFromPoint(x, y);
    while (hit?.shadowRoot) hit = hit.shadowRoot.elementFromPoint(x, y);
    return hit?.tagName === 'CANVAS';
  }, point);
  expect(canvasHit).toBe(true);
  await record(page, 'preconnect-slider-pointer', { mbps, point, canvasHit, label: text, save: box, gap });
  await page.mouse.click(point.x, point.y);
  await settleSemantics(page);
  await expect(label).toHaveText(`自定义偏好：${mbps} Mbps`);
}
export async function reachable(page, scope, label) {
  const geometry = await reveal(page, option(page, scope, label));
  expect(geometry.ready).toBe(true);
  await record(page, 'preconnect-reachable', { label, geometry });
}
export async function captureConfiguration(page, info, name, scope) {
  const before = await configurationState(page);
  await capture(page, info, name);
  const state = await configurationState(page);
  expect(state, '截图期间配置状态必须保持一致').toEqual(before);
  const evidence = { evidence_kind: 'prototype_demo', real_media_evidence: false,
    state, calls: await configurationCalls(page),
    dialog: await scope.ariaSnapshot() };
  if (new URL(page.url()).searchParams.get('scenario') === 'preconnect-approval') {
    evidence.approval_lifecycle = (await dtoCalls(page)).filter(call =>
      ['connect', 'tailnet_media', 'preview.tailnet_peer', 'preview.media_platform', 'media.snapshot', 'media.events'].includes(call.operation));
    evidence.peer_panel = await option(page, page, peerApprovalLabel).ariaSnapshot();
    assertZeroMedia(evidence.approval_lifecycle);
  }
  await fs.writeFile(info.outputPath(`${name}.preconnect.json`), JSON.stringify(evidence, null, 2));
  await record(page, 'preconnect-state', { name, ...evidence });
}

export const peerApprovalLabel = '演示伙伴：批准本次申请';
export const connectingDialog = page => page.getByRole('button', { name: namePattern('正在连接') }).last();
export async function pendingPeer(page, connectionCount) {
  await expect.poll(() => callsFor(page, 'connect').then(c => c.length)).toBe(connectionCount);
  const connected = (await callsFor(page, 'connect')).at(-1);
  expect(connected.request).toMatchObject({ user_confirmed: true, target_device_id: 'demo-tailnet-peer', requested_grant: 'media_session' });
  expect(connected.response).toMatchObject({ source: 'tailscale', state: 'connecting', role: 'client', media_ready: false });
  const id = connected.response.session_id;
  await expect.poll(() => callsFor(page, 'tailnet_media', 'get').then(c =>
    c.filter(call => call.response?.session_id === id).at(-1)?.response.state)).toBe('pending');
  await expect(page.getByText(`待批准：${id}`, { exact: true })).toBeAttached();
  await expect(option(page, page, peerApprovalLabel)).toBeEnabled();
  return id;
}
export async function approvePeer(page, id, approvalCount) {
  await choose(page, page, peerApprovalLabel);
  await expect.poll(() => callsFor(page, 'preview.tailnet_peer').then(c => c.length)).toBe(approvalCount);
  const approved = (await callsFor(page, 'preview.tailnet_peer')).at(-1);
  expect(approved).toMatchObject({ request: { session_id: id, decision: 'accept', user_confirmed: true },
    response: { session_id: id, state: 'accepted', source: 'tailscale', role: 'client', media_ready: false } });
  await expect(option(page, page, peerApprovalLabel)).toBeDisabled();
  return approved.response;
}
export async function assertApprovalLifecycle(page) {
  const calls = await dtoCalls(page);
  assertZeroMedia(calls);
  const peers = calls.filter(c => c.operation === 'preview.tailnet_peer');
  const configs = calls.filter(c => c.operation === 'preview.stream_configuration');
  const begins = configs.filter(c => c.request.op === 'begin');
  const rejected = configs.filter(c => c.request.op === 'rejected');
  const submitted = configs.filter(c => c.request.op === 'submitted');
  const starts = calls.filter(c => c.operation === 'preview.media_platform' && c.request.op === 'start');
  expect(peers).toHaveLength(2); expect(begins).toHaveLength(2);
  expect(rejected).toHaveLength(1); expect(submitted).toHaveLength(1); expect(starts).toHaveLength(1);
  expect(peers[0].response.session_id).not.toBe(peers[1].response.session_id);
  expect(peers[1].response.generation).toBeGreaterThan(peers[0].response.generation);
  for (const [i, begin] of begins.entries()) {
    expect(begin.response.state.attempt).toMatchObject({ session_id: peers[i].response.session_id,
      authorization_generation: peers[i].response.generation, revision: i + 1 });
    expect(calls.indexOf(peers[i])).toBeLessThan(calls.indexOf(begin));
  }
  const first = peers[0].response.session_id;
  const interrupt = calls.find(c => c.operation === 'preview.media_platform' && c.request.op === 'interrupt' && c.request.session_id === first);
  const cancel = calls.find(c => c.operation === 'tailnet_media' && c.request.op === 'cancel' && c.response?.session_id === first);
  const release = calls.find(c => c.operation === 'preview.media_platform' && c.request.op === 'release' && c.request.session_id === first);
  expect(interrupt).toBeTruthy(); expect(cancel?.response.state).toBe('cancelled'); expect(release).toBeTruthy();
  expect(calls.indexOf(rejected[0])).toBeLessThan(calls.indexOf(interrupt));
  expect(calls.indexOf(interrupt)).toBeLessThan(calls.indexOf(release));
  expect(calls.indexOf(cancel)).toBeLessThan(calls.indexOf(release));
  const closed = configs.find(c => c.request.op === 'closed' && c.response.state.attempt?.session_id === first);
  expect(closed?.response.state).toMatchObject({ phase: 'Closed', submitted: { fps: 120 }, confirmed: null });
  expect(calls.indexOf(release)).toBeLessThan(calls.indexOf(closed));
  expect(calls.indexOf(closed)).toBeLessThan(calls.indexOf(begins[1]));
  const restore = configs.find(c => c.request.op === 'save_result' && c.response.state.next.revision === 2);
  expect(restore?.response).toMatchObject({ result: 'saved', state: { next: { fps: 30, bitrate_kbps: 8000 },
    submitted: { fps: 120 }, attempt: begins[0].response.state.attempt, confirmed: null } });
  expect(calls.indexOf(rejected[0])).toBeLessThan(calls.indexOf(restore));
  expect(calls.indexOf(restore)).toBeLessThan(calls.indexOf(begins[1]));
  expect(starts[0]).toMatchObject({ request: { session_id: peers[1].response.session_id },
    response: { generation: peers[1].response.generation } });
  expect(submitted[0].response.state.attempt.target).toMatchObject({
    media_id: starts[0].response.media_id, generation: starts[0].response.generation });
  for (const call of configs) expect(call.response.state.confirmed).toBeNull();
  for (const operation of ['control_plane', 'tailnet_media'])
    expect(calls.filter(c => c.operation === operation && c.request.op === 'accept')).toEqual([]);
}
