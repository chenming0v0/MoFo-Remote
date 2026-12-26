// SPDX-License-Identifier: AGPL-3.0-only
import { expect, record } from './evidence.mjs';
import { clickAction, control, useForm, enterText } from './interactions.mjs';
import { dialogPanel } from './semantic-locators.mjs';

// 在原三联截图完成后检查首屏以下的操作，不改变参考图与应用图的拍摄状态。
export async function verifyMatrixReachability(page, size, scenario, scene) {
  let target, title;
  if (scene === 'assist' && (size.platform === 'android' || size.name === 'compact')) {
    const phone = size.platform === 'android';
    if (scenario === 'success') {
      await useForm(page, '远控伙伴设备', ['伙伴的设备 ID']);
      await enterText(page, '伙伴的设备 ID', '123456789');
      target = phone ? '开始远控' : '连接';
      title = '选择伙伴所在的服务器';
    } else {
      target = phone ? '登录后开始远控' : '登录后连接';
      title = '登录';
    }
    await clickAction(page, target, true);
  } else if (size.name === 'landscape' && scene === 'devices' && scenario === 'signed-out') {
    target = '去登录'; title = '登录';
    await clickAction(page, target);
  } else return;
  const panel = dialogPanel(page, title);
  await expect(panel).toHaveCount(1);
  if (title === '登录') await expect(control(page, '官方账号', panel)).toHaveCount(1);
  await record(page, 'matrix-reachability', { size: size.name, scenario, scene, target, opened_dialog: title });
}
