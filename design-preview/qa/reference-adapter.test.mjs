// SPDX-License-Identifier: AGPL-3.0-only
// 执行独立参考适配器的实际 JS，尽早捕获作用域错误；不替代浏览器参考页截图。
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';

if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('参考适配器回归仅在 GitHub 云端执行');
const source = fs.readFileSync(new URL('../reference/adapter.js', import.meta.url), 'utf8');
const fixture = JSON.parse(fs.readFileSync(new URL('./fixtures/final-state.json', import.meta.url), 'utf8'));

function runAdapter(script, params) {
  const body = { dataset: {}, append() {} };
  const MF = { state: {}, LOCAL: {}, guide: { done() {} }, seed: () => ({ servers: [] }),
    renderShell() { this.lines(); }, setTab() { this.lines(); } };
  vm.runInNewContext(script, { window: { MF }, document: { body, createElement: () => ({}) },
    location: { search: '?' + new URLSearchParams(params) }, URLSearchParams });
  return { MF, body, state: JSON.parse(body.dataset.referenceState) };
}

const signature = devices => devices.map(d => `${d.profile_id}:${d.id}:${d.online}`).sort();
for (const platform of ['android', 'windows']) for (const scenario of ['signed-out', 'success']) {
  test(`参考适配器 ${platform}/${scenario} 在独立作用域初始化全部页面`, () => {
    const expected = scenario === 'success' ? fixture.devices.filter(d => fixture.default_profiles.includes(d.profile_id)) : [];
    for (const theme of ['Dark', 'Light']) for (const scene of ['devices', 'assist', 'servers', 'mine']) {
      const { MF, body, state } = runAdapter(source, { platform, scenario, theme, scene });
      assert.equal(body.dataset.referenceReady, 'true');
      assert.deepEqual({ platform: state.platform, scenario: state.scenario, scene: state.scene }, { platform, scenario, scene });
      assert.deepEqual(signature(state.devices), signature(expected));
      assert.equal(state.available_route_count, 0);
      assert.equal(MF.lines().length, 1);
      assert.equal(MF.lines()[0].ok, false);
      assert.equal(MF.lines()[0].server.id, '1');
    }
  });
}

test('旧未绑定 S 的参考回调必须失败，不能伪造 ready', () => {
  assert.ok(source.includes('MF.lines = () => MF.state.auth.servers.map'));
  const broken = source.replace('MF.lines = () => MF.state.auth.servers.map', 'MF.lines = () => S.auth.servers.map');
  assert.throws(() => runAdapter(broken, { platform: 'android', scenario: 'success', scene: 'devices' }), /S is not defined/);
});
