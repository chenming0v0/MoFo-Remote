// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { boot, sizes, clickAction, capture, dtoCalls } from './interactions.mjs';
import { loginTailnet, openDevice, openRoute, callsFor, lastCall, assertZeroMedia } from './flows.mjs';

test.use({ trace: 'off', video: 'off', screenshot: 'off' });
for (const size of sizes) {
  for (const mode of ['远程控制', '观看模式']) test(`${size.platform} C06/C07 ${mode} 申请取消不启动媒体`, async ({ page }, info) => {
    await boot(page, size, 'tailnet-media'); await loginTailnet(page);
    await openDevice(page, '演示 Tailnet 工作站-mofo'); await openRoute(page, mode);
    await clickAction(page, '连接', true);
    expect((await lastCall(page, 'connect')).request).toMatchObject({ requested_grant: 'media_session', user_confirmed: true });
    await expect.poll(() => callsFor(page, 'tailnet_media', 'get').then(c => c.some(e => e.response?.state === 'pending'))).toBe(true);
    expect(await callsFor(page, 'preview.media_platform', 'start')).toEqual([]);
    await capture(page, info, `${size.platform}-${mode === '观看模式' ? 'view' : 'control'}-pending`);
    await clickAction(page, '取消');
    await expect.poll(() => callsFor(page, 'tailnet_media', 'cancel').then(c => c.at(-1)?.response.state)).toBe('cancelled');
    expect(await callsFor(page, 'preview.media_platform', 'start')).toEqual([]);
    assertZeroMedia(await dtoCalls(page));
    await capture(page, info, `${size.platform}-${mode === '观看模式' ? 'view' : 'control'}-cancelled`);
  });
  test(`${size.platform} C05 媒体批准超时不伪造首帧`, async ({ page }, info) => {
    await boot(page, size, 'tailnet-media-expired'); await loginTailnet(page);
    await openDevice(page, '演示 Tailnet 工作站-mofo'); await openRoute(page);
    await clickAction(page, '连接', true);
    await expect.poll(() => callsFor(page, 'tailnet_media', 'get').then(c => c.some(e => e.response?.state === 'expired')), { timeout: 30_000 }).toBe(true);
    expect(await callsFor(page, 'preview.media_platform', 'start')).toEqual([]);
    assertZeroMedia(await dtoCalls(page));
    await capture(page, info, `${size.platform}-tailnet-media-expired`);
  });
}
