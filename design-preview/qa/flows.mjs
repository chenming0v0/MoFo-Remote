// SPDX-License-Identifier: AGPL-3.0-only
import { deviceSurface } from './title-controls.mjs';
import { expect } from './evidence.mjs';
import { dialogPanel } from './semantic-locators.mjs';
import { clickAction, clickDialogAction, navigate, enterText, dtoCalls, control, clickSemantic, useForm } from './interactions.mjs';

export const password = ['SYNTHETIC', '127', 'LOGIN'].join('_');
export const authKey = ['demo-only', 'auth-key'].join('-');
export const callsFor = async (page, operation, op) => (await dtoCalls(page)).filter(c => c.operation === operation && (!op || c.request.op === op));
export async function lastCall(page, operation, op) {
  await expect.poll(() => callsFor(page, operation, op).then(c => c.length)).toBeGreaterThan(0);
  return (await callsFor(page, operation, op)).at(-1);
}
export async function openOfficial(page) {
  await navigate(page, '服务器');
  await clickAction(page, '官方服务器');
  await useForm(page, '登录官方服务器', ['账号', '密码']);
}
export async function submitOfficial(page, username = '演示访客') {
  await enterText(page, '账号', username);
  await enterText(page, '密码', password);
  await clickDialogAction(page, '登录官方服务器', '登录', true);
}
export async function loginTailnet(page) {
  await navigate(page, '服务器');
  await clickAction(page, 'Tailscale');
  await clickAction(page, '使用 Auth Key');
  await useForm(page, '登录 Tailscale', ['Auth Key']);
  await enterText(page, 'Auth Key', authKey);
  await clickDialogAction(page, '登录 Tailscale', '登录', true);
  const login = await lastCall(page, 'tailscale', 'login_auth_key');
  expect(login.request.auth_key === '[redacted]').toBe(true);
  expect(login.response).toMatchObject({ logged_in: true, backend_state: 'Running' });
  await expect(dialogPanel(page, '登录 Tailscale')).toHaveCount(0);
  await expect(dialogPanel(page, '等待授权')).toHaveCount(0);
  // 手机登录后自动打开详情页，关闭后底部导航才能接收点击。
  if (await page.locator('body').getAttribute('data-preview-platform') === 'android') {
    await clickDialogAction(page, 'Tailscale', '关闭');
    await expect(dialogPanel(page, 'Tailscale')).toHaveCount(0);
  }
}
export async function openDevice(page, name = '演示工作站') {
  await navigate(page, '我的设备');
  // 桌面侧栏与列表都有设备名，选列表的最后一个真实可点击节点。
  await clickSemantic(page, control(page, name).last());
}
// 名下设备在详情页点击即可拨号。只有协助伙伴仍需先验证并在弹窗选线。
export async function connectDevice(page, mode = '远程控制') {
  if (mode === '远程控制') await clickSemantic(page, await deviceSurface(page));
  else await clickAction(page, mode, true);
}
export async function cancelConnection(page) {
  await clickAction(page, '取消连接', true);
  await expect(control(page, '取消连接')).toHaveCount(0);
  await expect(control(page, '画质设置')).toBeAttached();
}
export function assertZeroMedia(calls) {
  for (const call of calls) {
    expect(call).toMatchObject({ evidence_kind: 'prototype_demo', demo: true, real_media_evidence: false });
    if (call.operation === 'media.snapshot' && call.response) {
      expect(call.response.phase).not.toMatch(/^(streaming|host_active)$/);
      expect(call.response.statistics).toMatchObject({ frames_presented: 0, audio_frames_played: 0, last_presented_monotonic_us: null });
    }
    if (call.operation === 'media.events' && call.response) {
      expect(call.response.events).toEqual([]);
      expect(call.response.latest_seq).toBe(0);
    }
  }
}
