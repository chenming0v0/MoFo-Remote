// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, navigate, useForm, enterText, clickAction, capture, control } from './interactions.mjs';
import { callsFor, lastCall } from './flows.mjs';
import { routeDialog } from './semantic-locators.mjs';

for (const size of sizes) test(`${size.platform} C05 协助查询携带指定账号和伙伴ID`, async ({ page }, info) => {
  await boot(page, size, 'success'); await navigate(page, '远程协助');
  const peer = '476c61dc468c3f6b16c8cfec500dc06c2edd42aaa2aca0353e7abab129a478c7';
  await useForm(page, '伙伴的设备 ID', ['伙伴的设备 ID']);
  await enterText(page, '伙伴的设备 ID', peer);
  await clickAction(page, size.platform === 'android' ? '开始远控' : '连接');
  await expect(page.getByText('查找伙伴设备', { exact: false }).first()).toBeVisible();
  await clickAction(page, size.platform === 'android' ? '演示家庭服务器' : '演示家庭服务器 · 家庭演示账号');
  await clickAction(page, size.platform === 'android' ? '查询线路' : '查找线路');
  const discovery = await lastCall(page, 'routes');
  expect(discovery.request).toMatchObject({ target_device_id: peer, requested_grant: 'media_session' });
  expect(discovery.request.sources.some(s => s.profile_id === '1')).toBe(true);
  expect(discovery.response.routes.some(r => r.profile_id === '1' && !r.available && r.reason_code === 'unsupported')).toBe(true);
  expect(await callsFor(page, 'connect')).toEqual([]);
  const dialog = routeDialog(page);
  await expect(dialog).toBeAttached();
  await expect(control(page, '连接', dialog)).toBeDisabled();
  await capture(page, info, `${size.platform}-assist-source-bound`);
});
