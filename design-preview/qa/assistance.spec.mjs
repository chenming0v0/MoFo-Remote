// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, navigate, useForm, enterText, clickAction, clickDialogAction, capture } from './interactions.mjs';
import { lastCall } from './flows.mjs';

for (const size of sizes) test(`${size.platform} C05 使用九位设备 ID、验证码和线路发起协助`, async ({ page }, info) => {
  await boot(page, size, 'success'); await navigate(page, '远程协助');
  await useForm(page, '远控伙伴设备', ['伙伴的设备 ID']);
  await enterText(page, '伙伴的设备 ID', '123456789');
  await clickAction(page, size.platform === 'android' ? '开始远控' : '连接', true);
  await clickDialogAction(page, '选择伙伴所在的服务器', '演示家庭服务器 · home.preview.example.invalid', true);
  await useForm(page, '输入设备验证码', ['设备验证码']);
  await enterText(page, '设备验证码', 'D3M0HELP42');
  await clickDialogAction(page, '输入设备验证码', '验证', true);
  const verified = await lastCall(page, 'control_plane', 'verify_assist_code');
  expect(verified.request).toMatchObject({profile_id: '1', target_assist_id: '123456789', target_device_code: '[redacted]'});
  await clickDialogAction(page, '远程控制 · 选择线路', '连接', true);
  const call = await lastCall(page, 'control_plane', 'assist');
  expect(call.request).toMatchObject({profile_id: '1', target_assist_id: '123456789', target_device_code: '[redacted]'});
  expect(call.request.target_username).toBeUndefined();
  expect(call.response).toMatchObject({status:'media_authorized', role:'client', media_ready:false});
  await capture(page, info, `${size.platform}-assist-source-bound`);
});
