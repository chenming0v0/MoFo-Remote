// 动效脚本：分段控件 / 标签页的选中滑块——记住上一次的位置，换选项时用弹簧曲线滑过去。
// 各处渲染完会改 DOM，这里用 MutationObserver 统一补上，不用改每个渲染函数。
window.MF = window.MF || {};

(function (MF) {
  const KINDS = [
    ['.seg, .ps-seg, .kb-seg', 'pill'],
    ['.ps-kb-head, .km-tabs, .dk-tabs', 'line'],
  ];
  const last = new Map(); // 控件 key → 滑块上次的位置
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const spring = () => getComputedStyle(document.documentElement).getPropertyValue('--ease-spring').trim() || 'ease-out';

  // 同一个控件每次重绘都是新节点，用第一个按钮的动作和参数认出它
  function keyOf(box) {
    const b = box.querySelector(':scope > button');
    if (!b) return null;
    const d = b.dataset;
    return [box.classList[0], d.act, d.key || d.tab || d.side || ''].join('|');
  }

  function place(box, kind) {
    const on = box.querySelector(':scope > button.on');
    let g = box.querySelector(':scope > .glide');
    if (!on || !on.offsetWidth) {
      if (g) g.remove();
      return;
    }
    box.classList.add('has-glide');
    if (!g) {
      g = document.createElement('i');
      g.className = 'glide ' + kind;
      box.prepend(g);
    }
    const h = kind === 'pill' ? on.offsetHeight : 2.5;
    const to = { x: on.offsetLeft, y: kind === 'pill' ? on.offsetTop : on.offsetTop + on.offsetHeight - h, w: on.offsetWidth, h };
    const key = keyOf(box);
    const from = key && last.get(key);
    Object.assign(g.style, { width: to.w + 'px', height: to.h + 'px', transform: `translate(${to.x}px, ${to.y}px)` });
    if (from && (from.x !== to.x || from.y !== to.y || from.w !== to.w) && !reduce.matches) {
      g.animate(
        [
          { transform: `translate(${from.x}px, ${from.y}px)`, width: from.w + 'px', height: from.h + 'px' },
          { transform: `translate(${to.x}px, ${to.y}px)`, width: to.w + 'px', height: to.h + 'px' },
        ],
        { duration: 620, easing: spring() },
      );
    }
    if (key) last.set(key, to);
  }

  let queued = false;
  function sync() {
    queued = false;
    KINDS.forEach(([sel, kind]) => document.querySelectorAll(sel).forEach((box) => place(box, kind)));
    mo.takeRecords(); // 自己插入的滑块不再触发一轮
  }

  const mo = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sync);
  });
  mo.observe(document.body, { childList: true, subtree: true });
  MF.motionSync = sync;
})(window.MF);
