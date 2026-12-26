// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs/promises';
import { expect, record } from './evidence.mjs';
import { control, semanticText } from './semantic-locators.mjs';

const fixture = JSON.parse(await fs.readFile(new URL('./fixtures/final-state.json', import.meta.url), 'utf8'));
export function expectedState(scenario, nextPage = false) {
  const profiles = fixture.unsigned_scenarios.includes(scenario) ? [] : fixture.profile_scenarios[scenario] || fixture.default_profiles;
  const devices = fixture.empty_device_scenarios.includes(scenario) ? [] : fixture.devices.filter(d => profiles.includes(d.profile_id));
  if (nextPage && devices.some(d => d.profile_id === fixture.official_next_page.profile_id)) devices.push(fixture.official_next_page);
  return { profiles, devices, display: profiles[0] || null };
}
export const deviceSignature = devices => devices.map(d => `${d.profile_id}:${d.id}:${d.online}`).sort();
export async function readFinalState(page) {
  return page.locator('body').evaluate(body => {
    const state = JSON.parse(body.dataset.previewState || 'null');
    if (!state) return null;
    // 用成功的分页响应独立推导预期数量，两个状态槽及页面卡片仍须逐项匹配。
    const calls = JSON.parse(body.dataset.demoCalls || '[]');
    state.official_next_page = calls.some(c => c.operation === 'control_plane' && c.request.op === 'list' &&
      c.request.profile_id === 'demo-official' && c.request.cursor === 'demo page/2+' && c.response?.items?.length === 1);
    return state;
  });
}

function assertFinalState(observation, scenario, platform) {
  const expected = expectedState(scenario, observation?.official_next_page);
  expect(observation, '缺少正式 Compose 状态观测').toMatchObject({ schema_version: 1, source: 'compose-snapshot-apply',
    evidence_kind: 'prototype_demo', demo: true, real_media_evidence: false, scenario, platform,
    root: platform === 'android' ? 'PhoneApp' : 'DesktopRoot' });
  // 两个独立对象分别来自正式根 collectAsState 和页面模型；不能只等流收集端。
  expect(observation.states, '流收集和页面模型都必须发布快照').toHaveLength(2);
  expect(observation.states.map(s => s.slot).sort()).toEqual([0, 1]);
  for (const state of observation.states) {
    expect(state).toMatchObject({ account_loaded: true, account_busy: false, engine_ready: true,
      tailscale_initialized: true, tailscale_logged_in: false, direct_udp: false,
      account_device_count: expected.devices.length, projected_device_count: expected.devices.length,
      phone_device_count: expected.devices.length, desktop_device_count: expected.devices.length,
      online_device_count: expected.devices.filter(d => d.online).length, display_identity_id: expected.display,
      route_target: null, effective_route_id: null, available_route_count: 0, dialable_line_count: 0,
      connection_busy: false, routes_busy: false, connection_error_code: null, route_error_code: null, tailscale_error_code: null });
    if (scenario !== 'stale-identity') expect(state.account_error_code).toBeNull();
    expect(new Set(state.devices.map(d => d.key)).size).toBe(expected.devices.length);
    expect(state.now_millis).toBeGreaterThan(0);
    expect(Math.abs(state.now_millis / 1000 - state.account_now_seconds)).toBeLessThan(10);
    expect(state.identities.filter(i => i.valid_at_account_time).map(i => i.id).sort()).toEqual([...expected.profiles].sort());
    expect(state.ordered_identity_ids.slice().sort()).toEqual([...expected.profiles].sort());
    expect(deviceSignature(state.devices)).toEqual(deviceSignature(expected.devices));
    for (const id of expected.profiles) {
      const identity = state.identities.find(i => i.id === id);
      expect(identity).toMatchObject({ status: 'Valid', valid_at_account_time: true, valid_at_ui_time: true });
      if (identity.expires_at_seconds !== null) expect(identity.expires_at_seconds).toBeGreaterThan(state.now_millis / 1000);
      const profile = state.profiles.find(p => p.id === id);
      const devices = expected.devices.filter(d => d.profile_id === id);
      expect(profile).toMatchObject({ server_present: true, control_registered: true, control_usable: true,
        server_error_code: null, control_error_code: null, server_device_count: devices.length,
        account_device_count: devices.length, projected_device_count: devices.length });
      expect(profile.server_loaded_at_millis).toBeGreaterThan(0);
      expect(profile.control_expires_at_seconds).toBeGreaterThan(state.now_millis / 1000);
      expect(deviceSignature(profile.devices.map(d => ({ ...d, online: d.online_at_ui_time })))).toEqual(deviceSignature(devices));
      for (const device of profile.devices) expect(device.online_at_ui_time).toBe(device.online_flag && device.lease_expires_at_seconds > state.now_millis / 1000);
    }
  }
}

export async function waitForFinalState(page) {
  const scenario = await page.locator('body').getAttribute('data-preview-scenario');
  const platform = await page.locator('body').getAttribute('data-preview-platform');
  let observation;
  await expect(async () => {
    observation = await readFinalState(page);
    assertFinalState(observation, scenario, platform);
  }).toPass({ timeout: 20_000, intervals: [100, 250, 500] });
  return observation;
}

// 只检查矩阵初态；登录、退出、分页等交互后的截图保留当时的真实状态。
export async function assertScenarioPage(page, scene) {
  const observation = await waitForFinalState(page);
  const { scenario, platform } = observation;
  const expected = expectedState(scenario, observation?.official_next_page);
  const result = { scene, root: observation.root, device_cards: [], empty_devices: false, empty_routes: false };
  if (scene === 'devices') {
    const empty = page.getByText('还没有可控设备', { exact: true });
    await expect(empty).toHaveCount(expected.devices.length ? 0 : 1);
    result.empty_devices = expected.devices.length === 0;
    if (result.empty_devices) {
      const signedIn = expected.profiles.length > 0;
      await expect(control(page, signedIn ? '刷新设备' : '去登录')).toHaveCount(1);
      if (signedIn) await expect(control(page, '去登录')).toHaveCount(0);
    }
    for (const name of [...new Set(expected.devices.map(d => d.name))]) {
      // 桌面侧栏也显示设备名，正文副本位于语义顺序末尾；数量按 profile 保留。
      const count = expected.devices.filter(d => d.name === name).length;
      const nodes = control(page, name);
      await expect(nodes).toHaveCount(count * (platform === 'windows' ? 2 : 1));
      for (let i = 0; i < count; i++) {
        const card = nodes.nth((platform === 'windows' ? count : 0) + i);
        const box = await card.boundingBox();
        const visible = Boolean(box && box.width > 0 && box.height > 0);
        if (visible && platform === 'windows') expect(box.x, '可见设备必须来自正文，不能用侧栏替代').toBeGreaterThanOrEqual(236);
        result.device_cards.push({ name, present: true, visible, box });
      }
    }
    expect(result.device_cards).toHaveLength(expected.devices.length);
    if (expected.devices.length) {
      expect(result.device_cards.some(c => c.visible), '设备正文必须实际渲染可见卡片').toBe(true);
      const labels = platform === 'android'
        ? [`在线设备 ${expected.devices.filter(d => d.online).length}`, `离线设备 ${expected.devices.filter(d => !d.online).length}`]
        : [`电脑 ${expected.devices.filter(d => d.platform === 'windows').length + 1}`,
          ...(expected.devices.some(d => d.platform === 'android') ? [`手机与平板 ${expected.devices.filter(d => d.platform === 'android').length}`] : [])];
      for (const label of labels) await expect(page.getByText(label, { exact: true }).last()).toBeAttached();
    }
  }
  if (scene === 'servers') {
    await expect(semanticText(page, '暂无可用线路')).toHaveCount(1);
    await expect(semanticText(page, 'Ornova 直连')).toHaveCount(0);
    result.empty_routes = true;
  }
  await record(page, 'final-page-state', { observation, page_state: result });
  return { final_state: observation, page_state: result };
}
