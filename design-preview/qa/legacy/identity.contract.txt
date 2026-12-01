// SPDX-License-Identifier: AGPL-3.0-only
import { expect, record, settleSemantics } from './evidence.mjs';
import { clickSemantic } from './interactions.mjs';

export function identityCard(page) {
  // 首页卡片有独立的“切换身份”提示；弹层容器和选项都不含这段文案。
  return page.getByRole('button').filter({ hasText: /(?:自动选择身份 · 切换|已置顶展示 · 切换身份|登录后展示账号身份)/ });
}

export async function chooseIdentity(page, label, username) {
  const title = page.getByText('展示哪个身份', { exact: true });
  const choices = page.getByLabel('可选择的展示身份', { exact: true });
  const syncing = page.getByLabel('账号身份同步中', { exact: true });
  await expect(title).toBeAttached();
  // 定时账号同步期间选项禁用。最多三次真实指针，每次都等待弹层可选并核对关闭结果。
  for (let attempt = 0; attempt < 3; attempt++) {
    // 上次点击的关闭语义也可能在等待期间到达，关闭后直接核对首页结果。
    await expect.poll(async () => !await title.count() || await choices.count() === 1).toBe(true);
    if (!await title.count()) break;
    // reveal 的语义稳定等待可能跨过一次后台刷新；稳定范围不随 busy 更名而丢失。
    const panel = choices.or(syncing);
    const option = panel.getByRole('button', { name: label, exact: true });
    await clickSemantic(page, option, true, choices);
    await settleSemantics(page);
    if (!await title.count()) break;
    await record(page, 'identity-selection-pending', { attempt, syncing: await syncing.count() });
  }
  await expect(title).toHaveCount(0);
  await expect(identityCard(page)).toHaveCount(1);
  await expect(identityCard(page)).toContainText(username);
  await expect(identityCard(page)).toContainText('已置顶展示');
}
