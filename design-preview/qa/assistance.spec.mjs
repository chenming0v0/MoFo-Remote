// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, navigate, useForm, enterText, clickAction, capture } from './interactions.mjs';
import { lastCall } from './flows.mjs';

for (const size of sizes) test(`${size.platform} C05 使用账号和设备验证码发起协助`, async ({ page }, info) => {
  await boot(page, size, 'success'); await navigate(page, '远程协助');
  await useForm(page, '远控伙伴设备', ['账号', '设备验证码']);
  await enterText(page, '账号', 'demo_partner');
  await enterText(page, '设备验证码', 'D3M0HELP42');
  await clickAction(page, size.platform === 'android' ? '开始远控' : '连接');
  const call = await lastCall(page, 'control_plane', 'assist');
  expect(call.request).toMatchObject({target_username:'demo_partner', target_device_code:'[redacted]'});
  expect(call.response).toMatchObject({status:'media_authorized', role:'client', media_ready:false});
  await capture(page, info, `${size.platform}-assist-source-bound`);
});
