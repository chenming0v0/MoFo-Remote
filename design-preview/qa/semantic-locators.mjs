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
  // 同名子控件存在时，排除外层容器，保留实际点击目标。
  return namedControls(scope, label).filter({ hasNot: namedControls(page, label) });
}

export const semanticText = (scope, label) => scope.getByText(label, { exact: false });

export function dialogPanel(page, title) {
  return page.getByRole('dialog', { name: title, exact: true });
}
