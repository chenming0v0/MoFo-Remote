// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickAction, navigate, enterText, capture, dtoCalls, useForm, control, clickSemantic } from './interactions.mjs';
import { openOfficial, submitOfficial, lastCall, callsFor } from './flows.mjs';

for (const size of sizes) {
  test(`${size.platform} C03 空表单不请求，真实登录注册后退出`, async ({ page }, info) => {
    await boot(page, size); await openOfficial(page);
    await clickAction(page, '登录');
    await expect(page.getByText('请填写账号和密码', { exact: true })).toBeAttached();
    expect((await callsFor(page, 'backend')).filter(c => c.request.path === '/v0/auth/login')).toEqual([]);
    await capture(page, info, `${size.platform}-login-empty`);
    await submitOfficial(page);
    const registered = await lastCall(page, 'control_plane', 'register');
    expect(registered.request).toMatchObject({ source: { profile_id: 'demo-official' }, platform: size.platform,
      display_name: size.platform === 'android' ? '演示 Android 手机' : '演示 Windows 电脑', token: '[redacted]' });
    expect(registered.response).toMatchObject({ registered: true, source: 'official' });
    const login = (await callsFor(page, 'backend')).find(c => c.request.path === '/v0/auth/login');
    expect(login.request).toMatchObject({ method: 'POST', body: { username: '演示访客', password: '[redacted]' } });
    await expect(page.getByText('登录官方服务器', { exact: true })).toHaveCount(0);
    await capture(page, info, `${size.platform}-login-success`);
    await clickAction(page, '官方服务器'); await clickAction(page, '退出登录', true);
    await expect.poll(() => callsFor(page, 'control_plane', 'logout').then(c => c.at(-1)?.request.profile_id)).toBe('demo-official');
    await navigate(page, '我的设备');
    await expect(page.getByText('还没有可控设备', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-logout`);
  });

  for (const scenario of ['account-error', 'account-recovery']) test(`${size.platform} C03 ${scenario} 错误反馈与重试`, async ({ page }, info) => {
    await boot(page, size, scenario); await openOfficial(page); await submitOfficial(page);
    await expect.poll(() => callsFor(page, 'backend').then(c => c.filter(e => e.request.path === '/v0/auth/login').at(-1)?.error)).toBe('invalid_credentials');
    await expect(page.getByText('登录官方服务器', { exact: true })).toBeAttached();
    expect(await callsFor(page, 'control_plane', 'register')).toEqual([]);
    // 正式表单必须恢复可操作；再次提交仍经过同一真实 store。
    await clickAction(page, '登录', true);
    if (scenario === 'account-recovery') {
      const registered = await lastCall(page, 'control_plane', 'register');
      expect(registered.request.source.profile_id).toBe('demo-official');
      await expect(page.getByText('登录官方服务器', { exact: true })).toHaveCount(0);
    } else {
      await expect.poll(() => callsFor(page, 'backend').then(c => c.filter(e => e.request.path === '/v0/auth/login' && e.error).length)).toBe(2);
      await clickAction(page, '取消');
    }
    await capture(page, info, `${size.platform}-${scenario}`);
  });

  test(`${size.platform} C04 双身份退出按profile隔离`, async ({ page }, info) => {
    await boot(page, size, 'success'); await navigate(page, '服务器');
    await clickAction(page, '演示家庭服务器'); await clickAction(page, '退出登录', true);
    await expect.poll(() => callsFor(page, 'control_plane', 'logout').then(c => c.at(-1)?.request.profile_id)).toBe('1');
    expect((await callsFor(page, 'control_plane', 'logout')).map(c => c.request.profile_id)).toEqual(['1']);
    await clickAction(page, '关闭'); await navigate(page, '我的设备');
    await expect(page.getByText('演示家庭主机', { exact: true })).toHaveCount(0);
    await expect(page.getByText('演示工作站', { exact: true }).first()).toBeAttached();
    await capture(page, info, `${size.platform}-identity-isolation`);
  });

  test(`${size.platform} C03 自建表单输入错误修复与返回`, async ({ page }, info) => {
    await boot(page, size, 'empty'); await navigate(page, '服务器');
    await clickSemantic(page, control(page, '添加服务器').last());
    await useForm(page, '添加服务器', size.platform === 'android' ? ['服务器名称', '服务器地址', '证书指纹（SHA-256）', '证书 PEM（可选）'] : ['服务器地址', '证书指纹（SHA-256）', '证书 PEM（自签证书可选）']);
    await clickAction(page, '下一步');
    expect(await callsFor(page, 'backend')).toEqual([]);
    if (size.platform === 'android') await enterText(page, '服务器名称', '演示新增服务器');
    await enterText(page, '服务器地址', 'http://unsafe.preview.example.invalid');
    await clickAction(page, '下一步');
    await expect(page.getByText('核对证书指纹', { exact: true })).toHaveCount(0);
    await enterText(page, '服务器地址', 'https://new.preview.example.invalid');
    await enterText(page, '证书指纹（SHA-256）', 'A1'.repeat(32));
    await clickAction(page, '下一步');
    await expect(page.getByText('核对证书指纹', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-server-fingerprint`);
    await clickAction(page, '返回');
    await expect(page.getByText('服务器地址', { exact: true })).toBeAttached();
    expect((await dtoCalls(page)).filter(c => ['connect', 'listen'].includes(c.operation))).toEqual([]);
  });
}
