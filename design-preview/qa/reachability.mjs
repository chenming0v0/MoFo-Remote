// SPDX-License-Identifier: AGPL-3.0-only
import { expect, record } from './evidence.mjs';
import { clickAction, control, useForm, enterText } from './interactions.mjs';
import { dialogPanel } from './semantic-locators.mjs';

// 在原三联截图完成后检查首屏以下的操作，不改变参考图与应用图的拍摄状态。
export async function verifyMatrixReachability(page, size, scenario, scene) {
  let target, title;
  if (size.platform === 'android' && scene === 'assist') {
    target = '查看协助请求'; title = '协助请求';
    await clickAction(page, target);
  } else if (size.name === 'landscape' && scene === 'devices' && scenario === 'signed-out') {
    target = '去登录'; title = '登录';
    await clickAction(page, target);
  } else if (size.name === 'compact' && scene === 'assist') {
    await useForm(page, '伙伴的设备 ID', ['伙伴的设备 ID']);
    await enterText(page, '伙伴的设备 ID', '476c61dc468c3f6b16c8cfec500dc06c2edd42aaa2aca0353e7abab129a478c7');
    target = scenario === 'success' ? '连接' : '登录后连接';
    title = scenario === 'success' ? '查找伙伴设备' : '登录';
    await clickAction(page, target);
  } else return;
  const panel = dialogPanel(page, title);
  await expect(panel).toHaveCount(1);
  if (title === '登录') await expect(control(page, '官方账号', panel)).toHaveCount(1);
  await record(page, 'matrix-reachability', { size: size.name, scenario, scene, target, opened_dialog: title });
}
