// SPDX-License-Identifier: AGPL-3.0-only
// 新版 Compose 保留离屏节点的内容坐标，旧版语义快照用零矩形表示裁剪。
export function inspectGeometry(element) {
  const rect = node => {
    const { x, y, width, height } = node.getBoundingClientRect();
    return { x, y, width, height };
  };
  const positive = box => box.width > 0 && box.height > 0;
  const describe = node => ({ tag: node.tagName, role: node.getAttribute('role'), label: node.getAttribute('aria-label'),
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
  // Compose 由 Canvas 分派滚动，DOM 的高度和裁剪区域用于定位滚轮落点。
  // 双列优先使用真实区域语义；旧 trace 则以最近可见祖先的横向范围定位所属列。
  const scope = ancestors.find(node => ['高级诊断区域', '连接状态区域'].includes(node.getAttribute('aria-label')));
  const anchor = [scope, ...ancestors].find(node => node && positive(rect(node)));
  if (!anchor) throw new Error('控件没有可见语义祖先');
  const band = rect(anchor);
  const inColumn = node => {
    if (scope && positive(rect(scope)) && !scope.contains(node)) return false;
    // 整列已离屏时，用列外的前后页面区块定位；仍排除另一列的所有子项。
    if (scope && !positive(rect(scope))) {
      for (let owner = node; owner && owner !== root; owner = owner.parentElement) {
        if (owner !== scope && ['高级诊断区域', '连接状态区域'].includes(owner.getAttribute('aria-label'))) return false;
      }
    }
    const box = rect(node), center = box.x + box.width / 2;
    return positive(box) && center >= band.x && center <= band.x + band.width;
  };
  const visibleLeaves = node => [...node.querySelectorAll('div')]
    .filter(child => !child.querySelector('div') && inColumn(child));
  // 只有37/42px露出的卡片仍提供列信息，但滚轮应落在更高的可见正文上。
  const scroller = ancestors.find(node => ['scroll', 'auto'].includes(getComputedStyle(node).overflowY) &&
    node.scrollHeight > node.clientHeight && positive(rect(node)));
  const region = scroller || ancestors.find(node => rect(node).height >= Math.min(160, viewport.height / 3) && visibleLeaves(node).length)
    || ancestors.find(node => positive(rect(node)) && visibleLeaves(node).length);
  if (!region) throw new Error('目标所在区域没有可见语义项');
  const regionBox = intersect(rect(region), { x: band.x, y: 0, width: band.width, height: viewport.height });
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
  // 零面积使用同一区域内可见节点顺序；部分裁剪时按滚动区域的上下边缘判向。
  let direction = before.length && !after.length ? 1 : after.length && !before.length ? -1 : 0;
  if (scroller && positive(box) && !positive(visible)) {
    // 整张卡片可能已在视口外，滚轮落在实际滚动容器内，避开底栏。
    if (box.y >= regionBox.y + regionBox.height) direction = 1;
    if (box.y + box.height <= regionBox.y) direction = -1;
  } else if (positive(visible)) {
    const nearTop = visible.y <= regionBox.y + 1;
    const nearBottom = visible.y + visible.height >= regionBox.y + regionBox.height - 1;
    // 目标本身也可能是裁剪边界；不能用裁剪矩形顶部误判底部只露出的控件。
    if (nearTop !== nearBottom) direction = nearTop ? -1 : 1;
  }
  const point = pointIn(visible);
  const interactive = ['button', 'textbox', 'radio'].includes(element.getAttribute('role'));
  // 桌面弹窗中的文字按钮只有 20px 高。允许完整可见的短按钮，裁剪到边缘的仍需滚动。
  const textButton = element.getAttribute('role') === 'button' && box.height >= 20 && visible.height === box.height;
  const enoughHeight = textButton || visible.height >= (interactive ? 24 : 9);
  return { target: describe(element), ancestors: ancestors.map(describe), canvas: { box: canvasBox, width: canvas.width, height: canvas.height },
    viewport, clip, visible, point, ready: Boolean(point?.canvasHit && enoughHeight),
    scroll: { region: describe(region), scope: scope ? describe(scope) : null, band, bounds: regionBox,
      point: pointIn(intersect(regionBox, intersect(canvasBox, viewport))), direction,
      before: before.slice(-2).map(describe), after: after.slice(0, 2).map(describe) } };
}
