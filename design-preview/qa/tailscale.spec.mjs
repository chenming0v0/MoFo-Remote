// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickAction, navigate, capture, dtoCalls, control } from './interactions.mjs';
import { loginTailnet, lastCall, callsFor, assertZeroMedia } from './flows.mjs';
import { dialogPanel } from './semantic-locators.mjs';

test.use({ trace: 'off', video: 'off', screenshot: 'off' });
for (const size of sizes) {
  test(`${size.platform} C03 TS授权URL保持未登录，取消不授权`, async ({ page }, info) => {
    await boot(page, size, 'tailscale-only'); await navigate(page, '服务器');
    await clickAction(page, 'Tailscale'); await clickAction(page, '浏览器授权登录');
    const pending = await lastCall(page, 'tailscale', 'login_interactive');
    expect(pending.response).toMatchObject({ logged_in: false, backend_state: 'NeedsLogin', login_url: 'https://login.preview.example.invalid/demo-only' });
    await expect(dialogPanel(page, '等待授权')).toBeAttached();
    await capture(page, info, `${size.platform}-tailscale-login-url`);
    await clickAction(page, '关闭');
    await expect(dialogPanel(page, '等待授权')).toHaveCount(0);
    expect(await callsFor(page, 'tailnet_media', 'accept')).toEqual([]);
    expect(await callsFor(page, 'preview.media_platform', 'start')).toEqual([]);
  });
  test(`${size.platform} C03 TS登录退出不混入服务器注册`, async ({ page }, info) => {
    await boot(page, size, 'tailscale-only'); await loginTailnet(page);
    expect(await callsFor(page, 'control_plane', 'register')).toEqual([]);
    const listening = await lastCall(page, 'tailnet_media', 'listen');
    expect(listening).toMatchObject({ request: { same_account_only: true }, response: { listening: true, source: 'tailscale' } });
    expect((await lastCall(page, 'tailnet_media', 'sessions')).response.sessions).toEqual([]);
    expect(await callsFor(page, 'preview.media_platform', 'start')).toEqual([]);
    expect(await callsFor(page, 'tailnet_media', 'accept')).toEqual([]);
    await capture(page, info, `${size.platform}-tailscale-only`);
    await clickAction(page, 'Tailscale'); await clickAction(page, '退出登录', true);
    expect((await lastCall(page, 'tailscale', 'logout')).response.logged_in).toBe(false);
    await navigate(page, '我的设备');
    await expect(control(page, '演示 Tailnet 工作站-mofo')).toHaveCount(0);
    await capture(page, info, `${size.platform}-tailscale-logout`);
  });
  test(`${size.platform} C04 三服务器与TS身份同时存在`, async ({ page }, info) => {
    await boot(page, size, 'multi-identity'); await loginTailnet(page);
    const list = await callsFor(page, 'control_plane', 'list');
    expect([...new Set(list.map(c => c.request.profile_id))].sort()).toEqual(['1', '2', 'demo-official']);
    expect((await lastCall(page, 'tailscale', 'login_auth_key')).response.display_name).toBe('Tailnet 演示账号');
    await navigate(page, '我的设备');
    await expect(control(page, '演示 Tailnet 工作站-mofo').first()).toBeAttached();
    await capture(page, info, `${size.platform}-multi-identity-tailnet`);
    assertZeroMedia(await dtoCalls(page));
  });
}
