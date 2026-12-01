// SPDX-License-Identifier: AGPL-3.0-only
// Compose 合并同一控件的标题、状态和说明；按可访问名称定位，不能依赖独立文本节点。
export function namePattern(label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^(?:在线\\s+)?${escaped}(?=\\s|$)`);
}

function namedControls(scope, label) {
  const name = namePattern(label);
  return ['button', 'link', 'tab', 'radio'].map(role => scope.getByRole(role, { name }))
    .reduce((left, right) => left.or(right));
}

export function control(page, label, scope = page) {
  // 弹层遮罩和面板也带 button 语义；同名子控件存在时，不把包装层作为点击目标。
  return namedControls(scope, label).filter({ hasNot: namedControls(page, label) });
}

export const semanticText = (scope, label) => scope.getByText(label, { exact: false });

export function dialogPanel(page, title) {
  // PrototypeModal 的遮罩在前、面板在后；完整标题限定实际前景面板。
  return page.getByRole('button', { name: namePattern(title) }).last();
}

export const routeDialog = (page, mode = '远程控制') => dialogPanel(page, `${mode} · 选择线路`);

// 手机账号面板只有一个无名按钮，即密码显隐图标；背景扫码图标不在面板内。
export const accountPasswordToggle = page => dialogPanel(page, '我的账号').getByRole('button', { name: /^$/ });
