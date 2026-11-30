// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './evidence.mjs';
import { chooseIdentity, identityCard } from './identity.mjs';
import { boot, sizes, peer, navigation, navItem, clickAction, card, clickText, clickSemantic, navigate,
  enterText, capture, field, reveal, backendEvents, dtoCalls } from './interactions.mjs';

const syntheticPrefix = ['SYNTHETIC', '127'].join('_') + '_';
const syntheticOfficialPassword = syntheticPrefix + 'OFFICIAL';
const syntheticSelfHostedPassword = syntheticPrefix + 'SELF_HOSTED';
const syntheticLoginPassword = syntheticPrefix + 'LOGIN';
const hiddenPasswordHint = '密码默认隐藏；点击后查看已保存状态。';

async function verifyPasswordRevealAndHide(page, expected) {
  await clickAction(page, '显示密码', true);
  try {
    await expect.poll(async () => (await page.locator('#app').ariaSnapshot()).includes(expected)).toBe(true);
  } finally {
    await clickAction(page, '隐藏密码');
  }
  await expect.poll(async () => !(await page.locator('#app').ariaSnapshot()).includes(expected)).toBe(true);
}

for (const size of sizes) {
  test(`${size.platform}：四导航、在线离线设备、分页与收藏`, async ({ page }, info) => {
    await boot(page, size);
    await expect(page.locator('body')).toHaveAttribute('data-demo-theme', 'Dark');
    const boxes = [];
    for (const label of navigation) {
      await expect(navItem(page, label)).toHaveCount(1);
      boxes.push(await navItem(page, label).boundingBox());
    }
    for (let i = 1; i < boxes.length; i++) {
      if (size.platform === 'android') {
        expect(boxes[i].x).toBeGreaterThan(boxes[i - 1].x);
        expect(Math.abs(boxes[i].y - boxes[0].y)).toBeLessThan(4);
      } else {
        expect(boxes[i].y).toBeGreaterThan(boxes[i - 1].y);
        expect(boxes[i].x).toBeLessThan(250);
      }
    }
    await expect(page.getByText('在线设备  2', { exact: true })).toBeAttached();
    await expect(page.getByText('离线设备  2', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-dark-devices`);
    await reveal(page, card(page, '演示租约过期设备'));
    await capture(page, info, `${size.platform}-offline-devices`);
    await clickAction(page, '加载更多 · 官方演示服务');
    await expect(page.getByText('离线设备  3', { exact: true })).toBeAttached();
    await expect(card(page, '演示平板')).toBeAttached();
    expect(await dtoCalls(page)).toContainEqual(expect.objectContaining({ operation: 'control_plane', request: { op: 'list', profile_id: 'demo-official', cursor: 'demo page/2+' }, response: expect.objectContaining({ items: expect.any(Array) }) }));
    await clickSemantic(page, card(page, '演示工作站').getByRole('button', { name: '设备详情 / 收藏 / 撤销', exact: true }));
    await expect(page.getByText(peer, { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-device-details`);
    await clickAction(page, '收藏设备');
    await expect(page.getByRole('button', { name: '取消收藏', exact: true })).toBeAttached();
    await clickAction(page, '在远程协助中打开');
    await expect(field(page, '伙伴的设备 ID')).toContainText(peer);
    await expect(page.getByText('远程控制伙伴设备', { exact: true })).toBeAttached();
    await expect(page.getByText('当前平台尚未接入远程画面', { exact: true })).toBeAttached();
    await clickAction(page, '请求远程控制');
    expect((await dtoCalls(page)).filter(e => e.operation === 'connect' || e.operation.startsWith('media.'))).toEqual([]);
    await clickAction(page, '收藏设备');
    await clickAction(page, '演示工作站 · 服务器 demo-official');
    await expect(field(page, '伙伴的设备 ID')).toContainText(peer);
  });

  test.describe(`${size.platform}：密码查看时关闭浏览器敏感录制`, () => {
    test.use({ trace: 'off', video: 'off', screenshot: 'off' });
    test(`${size.platform}：双身份自动优先级、置顶、密码显隐与注销隔离`, async ({ page }, info) => {
      await boot(page, size, 'password-visibility');
      await navigate(page, '我的');
      await expect(card(page, '官方演示账号')).toBeAttached();
      await expect(page.getByRole('button', { name: /^✓\s*深色$/ })).toBeAttached();
      await expect(page.getByText(hiddenPasswordHint, { exact: true })).toBeAttached();
      await capture(page, info, `${size.platform}-dark-mine`);
      await verifyPasswordRevealAndHide(page, syntheticOfficialPassword);
      await clickText(page, '官方演示账号');
      await expect(page.getByText('展示哪个身份', { exact: true })).toBeAttached();
      await capture(page, info, `${size.platform}-identity-dialog`);
      await chooseIdentity(page, '家庭演示账号 · 演示家庭服务器', '家庭演示账号');
      await expect(identityCard(page)).toContainText('已置顶展示 · 切换身份');
      await expect(page.getByText(hiddenPasswordHint, { exact: true })).toBeAttached();
      await expect.poll(async () => (await page.locator('#app').ariaSnapshot()).includes(syntheticOfficialPassword)).toBe(false);
      await verifyPasswordRevealAndHide(page, syntheticSelfHostedPassword);
      await expect.poll(async () => (await page.locator('#app').ariaSnapshot()).includes(syntheticOfficialPassword)).toBe(false);
      await navigate(page, '远程协助');
      await expect(card(page, '自动推荐 · Ornova 直连  ›')).toBeAttached();
      await navigate(page, '服务器');
      await clickAction(page, /^(?:✓\s*)?演示家庭服务器$/, true);
      await expect(page.getByRole('button', { name: /^✓\s*演示家庭服务器$/ })).toBeAttached();
      await expect(page.getByText('已验证账号：家庭演示账号', { exact: true })).toBeAttached();
      await clickAction(page, '验证账号并注册 / 刷新设备');
      await expect(page.getByText('账号会话与设备列表已更新。', { exact: true })).toBeAttached();
      await clickAction(page, '退出并清除本地令牌');
      await expect(page.getByText('本机注册与授权已关闭；服务器撤销处理中。', { exact: true })).toBeAttached();
      await navigate(page, '我的');
      await expect(card(page, '官方演示账号')).toBeAttached();
      await expect(card(page, '置顶身份已失效或退出，已恢复自动选择。')).toBeAttached();
      await capture(page, info, `${size.platform}-identity-fallback`);
      await navigate(page, '我的设备');
      await clickAction(page, '刷新设备');
      await expect(page.getByText('在线设备  1', { exact: true })).toBeAttached();
      await expect(card(page, '演示家庭主机')).toHaveCount(0);
      await navigate(page, '服务器');
      await clickAction(page, '官方演示服务', true);
      await clickAction(page, '验证账号并注册 / 刷新设备');
      await expect(page.getByText('账号会话与设备列表已更新。', { exact: true })).toBeAttached();
      expect((await backendEvents(page)).filter(e => e.outcome !== 'ok')).toEqual([]);
      const calls = await dtoCalls(page);
      expect(calls.filter(e => e.operation === 'control_plane' && e.request.op === 'logout').map(e => e.request.profile_id)).toEqual(['1']);
      expect(calls.filter(e => e.operation === 'control_plane' && e.request.op === 'register').map(e => e.request.source.profile_id).sort()).toEqual(['1', 'demo-official']);
    });
  });

  test(`${size.platform}：线路弹层和不可用线路拒选`, async ({ page }, info) => {
    await boot(page, size);
    await navigate(page, '远程协助');
    await clickText(page, '连接线路');
    await expect(page.getByText('选择连接线路', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-route-dialog`);
    for (const [name, reason] of [
      ['官方演示服务', /已注册；输入目标后向引擎查询线路/],
      ['演示家庭服务器', /已注册；输入目标后向引擎查询线路/],
      ['Tailscale', /在服务器页登录，选择真实 peer 并填写目标端口后查询线路/],
    ]) {
      const option = page.getByRole('radio').filter({ hasText: name });
      await expect(option).toHaveCount(1);
      await expect(option).toContainText(reason);
      await expect(option).toContainText('当前不可选择');
      await clickSemantic(page, option);
      await expect(page.getByText('选择连接线路', { exact: true })).toBeAttached();
      await expect(card(page, '自动推荐 · Ornova 直连  ›')).toBeAttached();
      await capture(page, info, `${size.platform}-route-disabled-${name === 'Tailscale' ? 'tailscale' : name === '官方演示服务' ? 'official' : 'self'}`);
    }
    await clickAction(page, '完成');
    await expect(page.getByText('选择连接线路', { exact: true })).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveAttribute('data-demo-connect-route');
  });

  test.describe(`${size.platform}：提交合成口令时关闭浏览器敏感录制`, () => {
    test.use({ trace: 'off', video: 'off', screenshot: 'off' });
    test(`${size.platform}：未登录、登录与刷新重置`, async ({ page }, info) => {
      await boot(page, size, 'signed-out');
      await navigate(page, '我的');
      await expect(card(page, '登录后展示账号身份')).toBeAttached();
      await capture(page, info, `${size.platform}-signed-out`);
      await navigate(page, '服务器');
      await enterText(page, '此服务器的用户名', '演示访客');
      await enterText(page, '密码', syntheticLoginPassword);
      await clickAction(page, '登录此服务器');
      await expect(page.getByText('账号已验证，当前设备已注册。', { exact: true })).toBeAttached();
      await clickAction(page, '验证账号并注册 / 刷新设备');
      await expect(page.getByText('账号会话与设备列表已更新。', { exact: true })).toBeAttached();
      const registered = (await dtoCalls(page)).find(e => e.operation === 'control_plane' && e.request.op === 'register');
      expect(registered.request).toMatchObject({ platform: size.platform, display_name: size.platform === 'android' ? '演示 Android 手机' : '演示 Windows 电脑', token: '[redacted]' });
      expect(registered.response).toMatchObject({ registered: true, source: 'official' });
      await capture(page, info, `${size.platform}-account-login`);
      await navigate(page, '我的');
      await expect(card(page, '演示访客')).toBeAttached();
      await expect(page.getByText(hiddenPasswordHint, { exact: true })).toBeAttached();
      await verifyPasswordRevealAndHide(page, syntheticLoginPassword);
      await page.reload();
      await expect(page.locator('body')).toHaveAttribute('data-preview-ready', 'true');
      await navigate(page, '我的');
      await expect(card(page, '登录后展示账号身份')).toBeAttached();
    });
  });

  test(`${size.platform}：身份验证失效、设备空态及主题保存`, async ({ page }, info) => {
    await boot(page, size, 'self-only');
    await navigate(page, '我的');
    await expect(card(page, '家庭演示账号')).toBeAttached();
    await expect(page.getByText(hiddenPasswordHint, { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-self-only`);
    await clickAction(page, '显示密码', true);
    await expect(page.getByText('密码未保存，可重新登录保存。', { exact: true })).toBeAttached();
    await clickAction(page, '隐藏密码');
    await expect(page.getByText('密码未保存，可重新登录保存。', { exact: true })).toHaveCount(0);
    await boot(page, size, 'stale-identity');
    await navigate(page, '我的');
    await expect(card(page, '家庭演示账号')).toBeAttached();
    await expect(card(page, '置顶身份已失效或退出，已恢复自动选择。')).toBeAttached();
    await capture(page, info, `${size.platform}-stale-identity`);
    await boot(page, size, 'devices-empty');
    await expect(page.getByText('在线设备  0', { exact: true })).toBeAttached();
    await expect(page.getByText('离线设备  0', { exact: true })).toBeAttached();
    await capture(page, info, `${size.platform}-empty-devices`);
    await navigate(page, '我的');
    await clickAction(page, '浅色');
    await expect(page.locator('body')).toHaveAttribute('data-demo-theme', 'Light');
    await navigate(page, '我的设备');
    const light = await capture(page, info, `${size.platform}-light-devices`);
    await navigate(page, '我的');
    await expect(page.getByRole('button', { name: /^✓\s*浅色$/ })).toBeAttached();
    await clickAction(page, '深色');
    await expect(page.locator('body')).toHaveAttribute('data-demo-theme', 'Dark');
    await navigate(page, '我的设备');
    const dark = await capture(page, info, `${size.platform}-theme-dark-devices`);
    let changed = 0;
    for (let i = 0; i < light.data.length; i += 4) {
      if (Math.abs(light.data[i] - dark.data[i]) + Math.abs(light.data[i + 1] - dark.data[i + 1]) + Math.abs(light.data[i + 2] - dark.data[i + 2]) > 120) changed++;
    }
    expect(changed / (size.width * size.height)).toBeGreaterThan(.25);
    await boot(page, size, 'empty');
    await navigate(page, '服务器');
    await expect(page.getByRole('button', { name: '官方演示服务', exact: true })).toBeAttached();
    await expect(page.getByRole('button', { name: /演示家庭服务器/ })).toHaveCount(0);
    await capture(page, info, `${size.platform}-empty-config`);
  });
}
