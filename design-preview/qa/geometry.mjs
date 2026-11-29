// SPDX-License-Identifier: AGPL-3.0-only
// 只读取浏览器 DOM；Compose 的 boundsInRoot 已经裁剪，离屏节点会变成全零矩形。
export function inspectGeometry(element) {
  const rect = node => {
    const { x, y, width, height } = node.getBoundingClientRect();
    return { x, y, width, height };
  };
  const positive = box => box.width > 0 && box.height > 0;
  const describe = node => ({ tag: node.tagName, role: node.getAttribute('role'),
    text: node.textContent.slice(0, 120), box: rect(node), scrollTop: node.scrollTop,
    scrollHeight: node.scrollHeight, clientHeight: node.clientHeight,
    overflowY: getComputedStyle(node).overflowY, pointerEvents: getComputedStyle(node).pointerEvents });
  const root = element.closest('#cmp_a11y_root');
  if (!root) throw new Error('控件不属于 Compose 语义树');
  const canvas = root.parentElement.querySelector('canvas');
  if (!canvas) throw new Error('语义树旁没有真实 Canvas');
  const canvasBox = rect(canvas);
  const viewport = { x: 0, y: 0, width: innerWidth, height: innerHeight };
  const intersect = (a, b) => {
    const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
    return { x, y, width: Math.max(0, Math.min(a.x + a.width, b.x + b.width) - x),
      height: Math.max(0, Math.min(a.y + a.height, b.y + b.height) - y) };
  };
  const ancestors = [];
  for (let node = element.parentElement; node && node !== root; node = node.parentElement) ancestors.push(node);
  // 当前版本没有导出 ARIA scroll 属性；从实际可见祖先选择滚轮区域。
  // 仅露出一个标题的卡片不足以定位滚动正文，继续向上找有多个可见语义项的祖先。
  const visibleLeaves = node => [...node.querySelectorAll('div')]
    .filter(child => !child.querySelector('div') && positive(rect(child)));
  const region = ancestors.find(node => positive(rect(node)) && visibleLeaves(node).length >= 2);
  if (!region) throw new Error('控件没有可见语义祖先');
  let clip = intersect(canvasBox, viewport);
  for (const node of ancestors) if (positive(rect(node))) clip = intersect(clip, rect(node));
  // 水印仍显示；点击区域避开实际覆盖文字的横幅和水印。
  const covers = ['demo-banner', 'demo-watermark'].map(id => document.getElementById(id))
    .filter(node => node && !node.hidden).map(rect);
  const at = point => {
    let hit = document.elementFromPoint(point.x, point.y);
    const path = [];
    while (hit) {
      path.push({ tag: hit.tagName, id: hit.id, role: hit.getAttribute('role') });
      const inner = hit.shadowRoot?.elementFromPoint(point.x, point.y);
      if (!inner || inner === hit) break;
      hit = inner;
    }
    return { path, canvasHit: hit === canvas };
  };
  const pointIn = box => {
    if (box.width <= 2 || box.height <= 8) return null;
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    if (covers.some(r => point.x >= r.x && point.x <= r.x + r.width && point.y >= r.y && point.y <= r.y + r.height)) return null;
    const hit = at(point);
    return { ...point, ...hit, canvasX: (point.x - canvasBox.x) * canvas.width / canvasBox.width,
      canvasY: (point.y - canvasBox.y) * canvas.height / canvasBox.height };
  };
  const box = rect(element);
  const visible = intersect(box, clip);
  const leaves = visibleLeaves(region);
  const before = leaves.filter(node => !element.contains(node) && Boolean(element.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING));
  const after = leaves.filter(node => !element.contains(node) && Boolean(element.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING));
  // 零面积没有方向；仅使用同一祖先内可见节点的文档顺序判定上方/下方。
  let direction = before.length && !after.length ? 1 : after.length && !before.length ? -1 : 0;
  if (positive(box)) {
    if (box.y <= clip.y + 1) direction = -1;
    else if (box.y + box.height >= clip.y + clip.height - 1) direction = 1;
  }
  const point = pointIn(visible);
  return { target: describe(element), ancestors: ancestors.map(describe), canvas: { box: canvasBox, width: canvas.width, height: canvas.height },
    viewport, clip, visible, point, ready: Boolean(point?.canvasHit),
    scroll: { region: describe(region), point: pointIn(intersect(rect(region), intersect(canvasBox, viewport))), direction,
      before: before.slice(-2).map(describe), after: after.slice(0, 2).map(describe) } };
}
