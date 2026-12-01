// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickSemantic } from './interactions.mjs';
import { openDevice, openRoute, loginTailnet, callsFor, lastCall } from './flows.mjs';
import { routeDialog } from './semantic-locators.mjs';
import { configurationLabel, defaultLabel, failureDialog, option, choose, expandConfiguration,
  configurationCalls, configurationState, preference, noConnection, refreshRoute,
  setBudgetDraft, reachable, captureConfiguration, peerApprovalLabel, connectingDialog,
  pendingPeer, approvePeer, assertApprovalLifecycle } from './preconnect-helpers.mjs';

test.use({ trace: 'off', video: 'off', screenshot: 'off' });
for (const size of sizes) {
  test(`${size.platform} C05 连接前保存120帧偏好与14000kbps`, async ({ page }, info) => {
    await boot(page, size, 'success'); await openDevice(page); await openRoute(page);
    const scope = routeDialog(page);
    await preference(page, scope, { revision: 0, fps: 30, bitrate_kbps: 8000 });
    await expandConfiguration(page, scope);
    await expect(option(page, scope, '原画')).toBeDisabled();
    await choose(page, scope, '120 帧');
    const high = await preference(page, scope, { revision: 1, fps: 120, bitrate_kbps: 8000 });
    expect(high).toMatchObject({ phase: 'Idle', submitted: null, confirmed: null, attempt: null });
    expect(high.capability.modes).toEqual([]);
    await captureConfiguration(page, info, `${size.platform}-preconnect-120-preference`, scope);
    await choose(page, scope, '超清');
    await preference(page, scope, { revision: 2, fps: 120, bitrate_kbps: 14000, quality_preset: '超清' });
    expect((await configurationCalls(page, 'save_result')).map(c => c.request.value.bitrate_kbps)).toEqual([8000, 14000]);
    await noConnection(page);
    await captureConfiguration(page, info, `${size.platform}-preconnect-14000-saved`, scope);
  });

  test(`${size.platform} C05 自定义2到20Mbps只在保存后写入`, async ({ page }, info) => {
    await boot(page, size, 'success'); await openDevice(page); await openRoute(page);
    const scope = routeDialog(page);
    await expandConfiguration(page, scope); await choose(page, scope, '自定义码率');
    for (const [index, mbps] of [2, 14, 20].entries()) {
      const before = await configurationState(page);
      await setBudgetDraft(page, scope, mbps);
      expect(await configurationState(page)).toEqual(before);
      await choose(page, scope, '保存码率');
      await preference(page, scope, { revision: index + 1, fps: 30, bitrate_kbps: mbps * 1000, quality_preset: null });
      if (mbps === 2) await captureConfiguration(page, info, `${size.platform}-preconnect-budget-2`, scope);
      if (mbps === 20) await captureConfiguration(page, info, `${size.platform}-preconnect-budget-20`, scope);
    }
    expect((await configurationCalls(page, 'save_result')).map(c => c.request.value.bitrate_kbps)).toEqual([2000, 14000, 20000]);
    await noConnection(page);
  });

  test(`${size.platform} C05 revision冲突重读后须再次显式保存`, async ({ page }, info) => {
    await boot(page, size, 'preconnect-conflict'); await openDevice(page); await openRoute(page);
    const scope = routeDialog(page);
    await expandConfiguration(page, scope); await choose(page, scope, '120 帧');
    await expect(scope.getByText('配置已更新，请重新选择', { exact: true })).toBeAttached();
    await preference(page, scope, { revision: 1, fps: 60 });
    const failed = (await configurationCalls(page, 'save_result')).at(-1);
    expect(failed).toMatchObject({ request: { value: { revision: 0, fps: 120 } }, response: { result: 'failed' } });
    await captureConfiguration(page, info, `${size.platform}-preconnect-conflict`, scope);
    expect(await configurationCalls(page, 'save_started')).toHaveLength(1);
    await choose(page, scope, '重读当前设置');
    await expect(scope.getByText('配置已更新，请重新选择', { exact: true })).toHaveCount(0);
    await preference(page, scope, { revision: 1, fps: 60 });
    expect(await configurationCalls(page, 'save_started')).toHaveLength(1);
    await choose(page, scope, '120 帧');
    await preference(page, scope, { revision: 2, fps: 120 });
    expect(await configurationCalls(page, 'save_started')).toHaveLength(2);
    await noConnection(page);
    await captureConfiguration(page, info, `${size.platform}-preconnect-conflict-reselected`, scope);
  });

  test(`${size.platform} C05 保存期间连接禁用且不提前更新偏好`, async ({ page }, info) => {
    await boot(page, size, 'preconnect-saving'); await loginTailnet(page);
    await openDevice(page, '演示 Tailnet 工作站'); await openRoute(page);
    const scope = routeDialog(page);
    await expandConfiguration(page, scope); await refreshRoute(page, scope, size.platform);
    await choose(page, scope, '120 帧');
    await expect(scope.getByText('正在保存下次连接偏好…', { exact: true })).toBeAttached();
    await expect(option(page, scope, '连接')).toBeDisabled();
    await expect(option(page, scope, '120 帧')).toBeDisabled();
    await preference(page, scope, { revision: 0, fps: 30 });
    // 对禁用项仍派发真实鼠标输入，重复请求必须被组件阻止。
    await clickSemantic(page, option(page, scope, '120 帧'));
    expect(await configurationCalls(page, 'save_started')).toHaveLength(1);
    expect(await configurationCalls(page, 'save_result')).toHaveLength(0);
    await captureConfiguration(page, info, `${size.platform}-preconnect-saving`, scope);
    expect(await configurationCalls(page, 'save_result')).toHaveLength(0);
    await expect.poll(() => configurationCalls(page, 'save_result').then(c => c.length), { timeout: 30_000 }).toBe(1);
    await preference(page, scope, { revision: 1, fps: 120 });
    // 保存耗时可能跨过既有30秒候选有效期；由用户刷新取得新线路。
    await refreshRoute(page, scope, size.platform);
    await noConnection(page);
    await captureConfiguration(page, info, `${size.platform}-preconnect-save-complete`, scope);
  });

  test(`${size.platform} C05 批准过期失败页恢复默认后显式重新连接`, async ({ page }, info) => {
    await boot(page, size, 'tailnet-media-expired'); await loginTailnet(page);
    await openDevice(page, '演示 Tailnet 工作站'); await openRoute(page);
    let scope = routeDialog(page);
    await expandConfiguration(page, scope); await choose(page, scope, '120 帧');
    await preference(page, scope, { revision: 1, fps: 120 });
    await refreshRoute(page, scope, size.platform); await choose(page, scope, '连接');
    await expect.poll(() => callsFor(page, 'tailnet_media', 'get').then(c => c.some(e => e.response?.state === 'expired')),
      { timeout: 30_000 }).toBe(true);
    scope = failureDialog(page);
    await expect(scope).toHaveCount(1);
    await preference(page, scope, { revision: 1, fps: 120 });
    expect(await configurationState(page)).toMatchObject({ submitted: null, confirmed: null, attempt: null });
    await captureConfiguration(page, info, `${size.platform}-preconnect-approval-expired`, scope);
    await choose(page, scope, defaultLabel);
    await preference(page, scope, { revision: 2, width: 1280, height: 720, fps: 30, bitrate_kbps: 8000, quality_preset: '高清' });
    await noConnection(page, 1);
    await captureConfiguration(page, info, `${size.platform}-preconnect-default-restored`, scope);
    await choose(page, scope, size.platform === 'android' ? '重新选线' : '切换线路');
    scope = routeDialog(page);
    await expect(scope).toHaveCount(1);
    await preference(page, scope, { revision: 2, fps: 30, bitrate_kbps: 8000 });
    await refreshRoute(page, scope, size.platform);
    await noConnection(page, 1);
    await choose(page, scope, '连接');
    await expect.poll(() => callsFor(page, 'connect').then(c => c.length)).toBe(2);
    expect((await lastCall(page, 'connect')).request).toMatchObject({ user_confirmed: true, target_device_id: 'demo-tailnet-peer', requested_grant: 'media_session' });
    await noConnection(page, 2);
    const pending = page.getByRole('button', { name: /^正在连接(?=\s|$)/ }).last();
    await captureConfiguration(page, info, `${size.platform}-preconnect-explicit-reconnect`, pending);
    await choose(page, pending, '取消');
  });

  test(`${size.platform} C05 更换设备保留偏好并重新声明能力未知`, async ({ page }, info) => {
    await boot(page, size, 'success'); await openDevice(page); await openRoute(page);
    let scope = routeDialog(page);
    await expandConfiguration(page, scope); await choose(page, scope, '120 帧');
    await preference(page, scope, { revision: 1, fps: 120 });
    await choose(page, scope, '取消'); await openDevice(page, '演示家庭主机'); await openRoute(page);
    scope = routeDialog(page);
    await expandConfiguration(page, scope);
    await expect(scope.getByText('这是下次连接的偏好，连接时核验双方能力。', { exact: true })).toBeAttached();
    for (const fps of [30, 60, 90, 120, 144]) await expect(option(page, scope, `${fps} 帧`)).toBeEnabled();
    await preference(page, scope, { revision: 1, fps: 120 });
    expect((await lastCall(page, 'routes')).request.target_device_id).toBe('476c61dc468c3f6b16c8cfec500dc06c2edd42aaa2aca0353e7abab129a478c7');
    expect((await configurationState(page)).capability.modes).toEqual([]);
    expect(await configurationCalls(page, 'save_started')).toHaveLength(1);
    await noConnection(page);
    await captureConfiguration(page, info, `${size.platform}-preconnect-target-changed`, scope);
  });
}

for (const size of [
  { name: 'phone', platform: 'android', width: 390, height: 844 },
  { name: 'landscape', platform: 'android', width: 844, height: 390 },
  { name: 'compact', platform: 'windows', width: 960, height: 640 },
]) for (const theme of ['Dark', 'Light']) {
  test(`${size.name} ${theme} C05 连接前设置展开收起与按钮可达`, async ({ page }, info) => {
    await boot(page, size, 'success', theme); await openDevice(page); await openRoute(page);
    const scope = routeDialog(page);
    await expandConfiguration(page, scope);
    await choose(page, scope, '120 帧'); await preference(page, scope, { revision: 1, fps: 120 });
    await expect(option(page, scope, '原画')).toBeDisabled();
    await reachable(page, scope, defaultLabel); await reachable(page, scope, '连接');
    await captureConfiguration(page, info, `${size.name}-${theme}-preconnect-expanded`, scope);
    await choose(page, scope, configurationLabel);
    await expect(option(page, scope, '120 帧')).toHaveCount(0);
    await reachable(page, scope, '连接'); await reachable(page, scope, '取消');
    await noConnection(page);
    await captureConfiguration(page, info, `${size.name}-${theme}-preconnect-collapsed`, scope);
  });
}

for (const size of sizes) {
  test(`${size.platform} C05 显式伙伴批准拒绝120并恢复30后二次批准等待首帧`, async ({ page }, info) => {
    await boot(page, size, 'preconnect-approval');
    await expect(page.getByText('演示验收 · 连接前伙伴批准', { exact: true })).toBeAttached();
    await expect(option(page, page, peerApprovalLabel)).toBeDisabled();
    await loginTailnet(page); await openDevice(page, '演示 Tailnet 工作站'); await openRoute(page);
    let scope = routeDialog(page);
    await expandConfiguration(page, scope); await choose(page, scope, '120 帧');
    await preference(page, scope, { revision: 1, fps: 120, bitrate_kbps: 8000 });
    // 收起草稿区域后显式刷新并选线，保留完整的连接确认动作。
    await choose(page, scope, configurationLabel); await refreshRoute(page, scope, size.platform);
    await noConnection(page); await choose(page, scope, '连接');
    const firstId = await pendingPeer(page, 1);
    await noConnection(page, 1);
    expect(await configurationState(page)).toMatchObject({ phase: 'Idle', submitted: null, attempt: null, confirmed: null });
    await captureConfiguration(page, info, `${size.platform}-preconnect-approval-first-pending`, connectingDialog(page));
    const first = await approvePeer(page, firstId, 1);
    await expect.poll(() => configurationCalls(page, 'rejected').then(c => c.length)).toBe(1);
    const rejected = (await configurationCalls(page, 'rejected'))[0];
    expect(rejected.response).toMatchObject({ result: 'unsupported', state: { phase: 'Failed',
      submitted: { fps: 120 }, confirmed: null, attempt: { session_id: firstId, authorization_generation: first.generation, target: null } } });
    expect(rejected.response.reason).toBe('双方尚未确认 1280×720@120 可用');
    expect(rejected.response.state.capability.modes.map(mode => [mode.role, mode.fps])).toEqual([['Host', 30], ['Client', 30]]);
    await expect.poll(() => configurationState(page).then(s => s.phase)).toBe('Closed');
    scope = failureDialog(page);
    await expect(scope).toHaveCount(1);
    await expect(scope).toHaveAccessibleName(/当前引擎尚未实现这项能力。/);
    await preference(page, scope, { revision: 1, fps: 120 });
    await captureConfiguration(page, info, `${size.platform}-preconnect-approval-rejected-120`, scope);
    await choose(page, scope, defaultLabel);
    const restored = await preference(page, scope, { revision: 2, width: 1280, height: 720, fps: 30, bitrate_kbps: 8000, quality_preset: '高清' });
    expect(restored).toMatchObject({ phase: 'Closed', submitted: { fps: 120 }, attempt: rejected.response.state.attempt, confirmed: null });
    expect(await callsFor(page, 'connect')).toHaveLength(1);
    expect(await callsFor(page, 'preview.tailnet_peer')).toHaveLength(1);
    expect(await callsFor(page, 'preview.media_platform', 'start')).toHaveLength(0);
    await captureConfiguration(page, info, `${size.platform}-preconnect-approval-default-restored`, scope);
    await choose(page, scope, size.platform === 'android' ? '重新选线' : '切换线路');
    scope = routeDialog(page); await expect(scope).toHaveCount(1);
    await preference(page, scope, { revision: 2, fps: 30, bitrate_kbps: 8000 });
    await refreshRoute(page, scope, size.platform);
    expect(await callsFor(page, 'connect')).toHaveLength(1);
    await choose(page, scope, '连接');
    const secondId = await pendingPeer(page, 2);
    expect(secondId).not.toBe(firstId);
    // 等待两次实际查询仍不得沿用第一次批准，旧冻结值也不能提前变成30。
    await expect.poll(() => callsFor(page, 'tailnet_media', 'get').then(c =>
      c.filter(call => call.response?.session_id === secondId && call.response.state === 'pending').length)).toBeGreaterThanOrEqual(2);
    expect(await callsFor(page, 'preview.tailnet_peer')).toHaveLength(1);
    expect(await callsFor(page, 'preview.media_platform', 'start')).toHaveLength(0);
    expect(await configurationCalls(page, 'begin')).toHaveLength(1);
    expect(await configurationState(page)).toEqual(restored);
    await captureConfiguration(page, info, `${size.platform}-preconnect-approval-second-pending`, connectingDialog(page));
    const second = await approvePeer(page, secondId, 2);
    expect(second.generation).toBeGreaterThan(first.generation);
    await expect.poll(() => configurationState(page).then(s => s.phase)).toBe('Submitted');
    const submitted = await configurationState(page);
    expect(submitted).toMatchObject({ next: restored.next, submitted: restored.next, confirmed: null,
      attempt: { session_id: secondId, authorization_generation: second.generation, revision: 2 } });
    await expect.poll(() => callsFor(page, 'media.snapshot').then(c => c.at(-1)?.response)).toMatchObject({
      phase: 'waiting_for_frame', context: { session_id: secondId, generation: second.generation },
      statistics: { frames_presented: 0, audio_frames_played: 0, last_presented_monotonic_us: null } });
    await assertApprovalLifecycle(page);
    scope = connectingDialog(page); await expect(scope).toHaveCount(1);
    await expect(scope).toHaveAccessibleName(size.platform === 'android' ? /双方已批准 · 媒体准备中/ : /等待首帧呈现/);
    await expect(failureDialog(page)).toHaveCount(0);
    await captureConfiguration(page, info, `${size.platform}-preconnect-approval-submitted-30`, scope);
    await choose(page, scope, '取消');
    await expect.poll(() => configurationState(page).then(s => s.phase)).toBe('Closed');
    expect((await callsFor(page, 'preview.media_platform', 'release')).map(c => c.request.session_id)).toEqual([firstId, secondId]);
    await expect(option(page, page, peerApprovalLabel)).toBeDisabled();
    await assertApprovalLifecycle(page);
  });
}
