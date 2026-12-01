// 按键映射（布局参照 UU 手机端）：在远程画面上叠一层虚拟键位（方向轮盘、单键、组合键、鼠标键、滚轮）。
// 编辑模式：拖动换位置、点选后删除、加单个按键 / 组合键、3D 视角控制；另有键位透明度、按键放大等设置。
window.MF = window.MF || {};

(function (MF) {
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;

  // 默认方案：坐标是键位中心在画面里的百分比
  const SCHEME = () => [
    { id: 1, t: 'key', k: 'Esc', x: 4.5, y: 9 },
    { id: 2, t: 'wheel', x: 4.5, y: 45 },
    { id: 3, t: 'joy', k: 'WASD', x: 16, y: 70 },
    { id: 4, t: 'key', k: 'Alt', x: 33, y: 88 },
    { id: 5, t: 'key', k: 'Ctrl', x: 41, y: 88 },
    { id: 6, t: 'key', k: '1', x: 95, y: 22 },
    { id: 7, t: 'key', k: '2', x: 95, y: 35 },
    { id: 8, t: 'key', k: '3', x: 95, y: 48 },
    { id: 9, t: 'key', k: '4', x: 95, y: 61 },
    { id: 10, t: 'mouse', k: 'L', x: 74, y: 72 },
    { id: 11, t: 'mouse', k: 'R', x: 83, y: 72 },
    { id: 12, t: 'key', k: 'Space', x: 78, y: 89 },
    { id: 13, t: 'key', k: 'Enter', x: 90, y: 89 },
  ];
  const fresh = () => ({
    on: false,
    name: '默认方案',
    keys: SCHEME(),
    edit: false,
    snap: null,
    sel: null,
    barUp: false,
    pick: null, // single 单个按键 / combo 组合键 / view3d 视角控制
    tab: 'main',
    side: 'ctrl',
    combo: [],
    alpha: 85,
    scale: 0,
    sens: 50,
    pinch: false,
    vibrate: true,
    v3d: { on: true, mode: 'follow', area: 'full', x: 40, y: 30, autoHide: false, noTap: false },
  });
  let K = fresh();
  let nextId = 100;
  const render = () => MF.ps.render();
  // 一次性的入场动画标记：下一次渲染带上 intro，之后的重绘不重放
  const fx = {};
  const once = (k) => (fx[k] ? (delete fx[k], ' intro') : '');

  MF.km = { reset: () => (K = fresh()), on: () => K.on };

  // 选键页的整块键盘：[显示, 宽度, 发送的键名]
  const k1 = (s) => s.split(' ').map((x) => [x, 1]);
  const FULL = [
    [['Esc', 1], ['', 0.75], ...k1('F1 F2 F3 F4'), ['', 0.75], ...k1('F5 F6 F7 F8'), ['', 0.5], ...k1('F9 F10 F11 F12')],
    [...k1('` 1 2 3 4 5 6 7 8 9 0 - ='), ['⌫', 2, 'Backspace']],
    [['Tab', 1.5], ...k1('Q W E R T Y U I O P [ ]'), ['\\', 1.5]],
    [['Caps', 1.8], ...k1(`A S D F G H J K L ; '`), ['Enter', 2.2]],
    [['Shift', 2.3], ...k1('Z X C V B N M , . /'), ['Shift', 2.7]],
    [...k1('Ctrl Win Alt').map(([x]) => [x, 1.25]), ['Space', 6.25], ...k1('Alt Win Menu Ctrl').map(([x]) => [x, 1.25])],
  ];
  const SIDE = {
    ctrl: [['PrtSc', 'ScrLk', 'Pause'], ['Ins', 'Home', 'PgUp'], ['Del', 'End', 'PgDn'], ['', '↑', ''], ['←', '↓', '→']],
    num: [['NumLk', '/', '*'], ['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], ['0', '.', 'Enter']],
  };
  const MOUSE = [
    ['mouse', 'L', '鼠标左键'],
    ['mouse', 'R', '鼠标右键'],
    ['mouse', 'M', '鼠标中键'],
    ['wheel', '', '滚轮'],
    ['joy', 'WASD', '方向轮盘 WASD'],
    ['joy', '↑↓←→', '方向轮盘 方向键'],
  ];
  const FN = [
    ['keyboard', '呼出键盘'],
    ['desk', '显示桌面'],
    ['image', '截图'],
    ['eye-off', '隐藏键位'],
  ];

  const label = (k) => ({ joy: '方向轮盘', wheel: '滚轮', mouse: { L: '鼠标左键', R: '鼠标右键', M: '鼠标中键' }[k.k] }[k.t] || k.k);

  /* —— 画面上的键位层 —— */
  MF.km.layer = function () {
    const one = (k) => {
      const sel = K.edit && K.sel === k.id;
      let inner;
      if (k.t === 'joy') {
        const [n, w, s, e] = k.k === 'WASD' ? ['W', 'A', 'S', 'D'] : ['↑', '←', '↓', '→'];
        inner = `<b class="n">${n}</b><b class="w">${w}</b><b class="s">${s}</b><b class="e">${e}</b><i class="km-knob"></i>`;
      } else if (k.t === 'wheel') inner = `${ic('chev-u', 14, 2.6)}<i></i>${ic('chev-d', 14, 2.6)}`;
      else if (k.t === 'mouse') inner = MF.mouseGlyph(k.k === 'L' ? 'l' : k.k === 'R' ? 'r' : 'm', 24);
      else if (k.t === 'fn') inner = `${ic(k.icon, 18, 1.8)}`;
      else inner = `<span>${esc(k.k)}</span>`;
      const del = sel ? `<button class="km-del" data-act="km-del" data-id="${k.id}" aria-label="删除">${ic('close', 11, 3)}</button>` : '';
      const act = K.edit ? '' : ` data-act="km-tap" data-id="${k.id}" role="button" aria-label="${esc(label(k))}"`;
      const wide = k.t === 'key' && String(k.k).length >= 5 ? ' wide' : '';
      return `<div class="km km-${k.t}${wide}${sel ? ' sel' : ''}" style="left:${k.x}%;top:${k.y}%" data-id="${k.id}"${act}>${inner}${del}</div>`;
    };
    return `<div class="km-layer${K.edit ? ' edit' : ''}${once('layer')}" style="--km-alpha:${K.alpha / 100};--km-scale:${1 + K.scale / 200}">${K.keys.map(one).join('')}</div>`;
  };

  /* —— 「操作」面板里的按键映射 —— */
  const sw = (act, key, on) => `<button class="switch${on ? ' on' : ''}" data-act="${act}" data-key="${key}" aria-label="开关"></button>`;
  MF.km.panelRows = () =>
    `<div class="ps-row">${ic('keymap', 20, 1.7)}<span class="ps-rt">启用按键映射${K.on ? `<small>${esc(K.name)} · ${K.keys.length} 个键位</small>` : ''}</span>${sw('km-toggle', 'on', K.on)}</div>
    ${
      K.on
        ? `<button class="ps-row" data-act="km-edit">${ic('pencil', 20, 1.7)}<span class="ps-rt">编辑键位</span>${MF.ps.chev}</button>
           <button class="ps-row" data-act="ps-page" data-page="kmset">${ic('sliders', 20, 1.7)}<span class="ps-rt">其他设置</span>${MF.ps.chev}</button>`
        : ''
    }`;

  MF.km.settingsPage = () => {
    const range = (key, labelText, min, max) =>
      `<div class="ps-row"><span class="ps-rt">${labelText}</span><input type="range" min="${min}" max="${max}" value="${K[key]}" data-km-range="${key}" aria-label="${labelText}"></div>`;
    return [
      '其他设置',
      `<div class="ps-sec">基础设置</div>
      <div class="ps-card ps-sliders">
        ${range('alpha', '键位透明度', 20, 100)}${range('scale', '按键放大', 0, 100)}${range('sens', '镜头灵敏度', 0, 100)}
        <div class="ps-row"><span class="ps-rt">双指缩放</span>${sw('km-set', 'pinch', K.pinch)}</div>
      </div>
      <div class="ps-sec">操作反馈</div>
      <div class="ps-card"><div class="ps-row"><span class="ps-rt">点击按键时震动</span>${sw('km-set', 'vibrate', K.vibrate)}</div></div>`,
    ];
  };

  /* —— 编辑条、加键页、视角控制页 —— */
  function editBar() {
    const tool = (act, inner, extra = '') => `<button class="km-tool" data-act="${act}"${extra}>${inner}</button>`;
    const intro = once('bar');
    return `<div class="km-bar${K.barUp ? ' up' : ''}${intro}">
        <button class="km-name" data-act="stub" data-title="重命名方案">${esc(K.name)}${ic('pencil', 14, 2)}</button>
        <span class="km-sep"></span>
        ${tool('km-pick', `${ic('plus', 15, 2.4)}单个按键`, ' data-p="single"')}
        ${tool('km-pick', `${ic('plus', 15, 2.4)}组合键`, ' data-p="combo"')}
        ${tool('km-pick', `${ic('cube', 15, 2)}3D 视角控制`, ' data-p="view3d"')}
        <span class="km-sep"></span>
        ${tool('km-clear', '清空')}${tool('km-cancel', '取消')}
        <button class="km-tool primary" data-act="km-save">保存</button>
      </div>
      <button class="km-fold${K.barUp ? ' up' : ''}" data-act="km-fold" aria-label="${K.barUp ? '展开编辑条' : '收起编辑条'}">${ic(K.barUp ? 'chev-d' : 'chev-u', 16, 2.4)}</button>
      ${K.sel == null ? `<div class="km-tip${intro}">拖动键位调整位置，点一下选中后可以删除</div>` : ''}`;
  }

  function keyBoard() {
    if (K.tab === 'mouse') {
      const list = K.pick === 'combo' ? MOUSE.filter(([t]) => t === 'mouse') : MOUSE;
      return `<div class="km-tiles${once('tiles')}">${list
        .map(([t, k, text]) => `<button class="km-tile" data-act="km-add" data-t="${t}" data-k="${k}">${t === 'mouse' ? MF.mouseGlyph(k === 'L' ? 'l' : k === 'R' ? 'r' : 'm', 26) : ic(t === 'wheel' ? 'chev-u' : 'apps', 24, 1.8)}<span>${text}</span></button>`)
        .join('')}</div>`;
    }
    if (K.tab === 'fn') {
      return `<div class="km-tiles${once('tiles')}">${FN.map(([icon, text]) => `<button class="km-tile" data-act="km-add" data-t="fn" data-k="${text}" data-icon="${icon}">${ic(icon, 24, 1.8)}<span>${text}</span></button>`).join('')}</div>`;
    }
    const key = (text, w, sendKey) =>
      text ? `<button class="kb-k" style="flex:${w}" data-act="km-add" data-k="${esc(sendKey || text)}">${text === '⌫' ? ic('backspace', 16, 1.8) : esc(text)}</button>` : `<span class="kb-gap" style="flex:${w}"></span>`;
    const main = FULL.map((r) => `<div class="kb-row">${r.map(([t, w, s]) => key(t, w, s)).join('')}</div>`).join('');
    const side = SIDE[K.side].map((r) => `<div class="kb-row">${r.map((t) => key(t, 1)).join('')}</div>`).join('');
    const seg = [
      ['ctrl', '控制键'],
      ['num', '数字键'],
    ]
      .map(([k, t]) => `<button class="${K.side === k ? 'on' : ''}" data-act="km-side" data-side="${k}">${t}</button>`)
      .join('');
    return `<div class="km-board"><div class="kb-main">${main}</div><div class="kb-side"><div class="kb-seg">${seg}</div>${side}</div></div>`;
  }

  function pickPage() {
    const combo = K.pick === 'combo';
    const tabs = (combo ? [['main', '主键盘'], ['mouse', '鼠标按键']] : [['main', '主键盘'], ['mouse', '鼠标按键与轮盘'], ['fn', '功能键']])
      .map(([k, t]) => `<button class="${K.tab === k ? 'on' : ''}" data-act="km-tab" data-tab="${k}">${t}</button>`)
      .join('');
    let slots = '';
    if (combo) {
      const n = Math.min(4, Math.max(2, K.combo.length + 1));
      const newest = once('slot') ? K.combo.length - 1 : -1; // 刚加进来的那一格弹一下
      slots = `<div class="km-slots">${Array.from({ length: n }, (_, i) =>
        i < K.combo.length ? `<span class="km-slot on${i === newest ? ' new' : ''}">${esc(K.combo[i])}</span>` : `<span class="km-slot${i === K.combo.length ? ' next' : ''}">请添加</span>`,
      ).join('<i>+</i>')}</div>`;
    }
    return `<div class="km-page${once('page')}">
      <div class="km-phead">
        <button class="ps-back" data-act="km-pick" data-p="" aria-label="返回">${ic('chev-l', 22, 2)}</button>
        <span class="km-ptitle">${combo ? '点击下方按键，<em>添加 2~4 个按键</em>组成组合键' : '点击下方按键，<em>添加对应按键</em>到画面'}</span>
        ${combo ? `<span class="km-pacts"><button data-act="km-combo-clear">清空</button><button class="primary" data-act="km-combo-save"${K.combo.length >= 2 ? '' : ' disabled'}>保存</button></span>` : ''}
      </div>
      ${slots}
      <div class="km-tabs">${tabs}</div>
      ${keyBoard()}
    </div>`;
  }

  function view3dPage() {
    const v = K.v3d;
    const sw3 = (key) => sw('km-v3d', key, v[key]);
    const seg = (key, opts, cls = '') =>
      `<div class="ps-seg ${cls}">${opts.map(([val, text]) => `<button class="${v[key] === val ? 'on' : ''}" data-act="km-v3d-seg" data-key="${key}" data-val="${val}">${text}</button>`).join('')}</div>`;
    const range = (key, icon, text) =>
      `<div class="ps-row">${ic(icon, 20, 1.7)}<span class="ps-rt">${text}</span><input type="range" min="0" max="100" value="${v[key]}" data-v3d-range="${key}" aria-label="${text}"></div>`;
    return `<div class="km-page${once('page')}">
      <div class="km-phead"><button class="ps-back" data-act="km-pick" data-p="" aria-label="返回">${ic('chev-l', 22, 2)}</button><span class="km-ptitle"><b>视角控制</b></span></div>
      <div class="km-scroll">
        <div class="ps-card"><div class="ps-row">${ic('cube', 20, 1.7)}<span class="ps-rt">开启 3D 视角控制</span>${sw3('on')}</div></div>
        <div class="ps-sec">基础设置</div>
        <div class="ps-card ps-sliders${v.on ? '' : ' off'}">
          ${seg('mode', [['follow', '跟随鼠标移动'], ['left', '左键按住拖拽'], ['right', '右键按住拖拽'], ['mid', '中键按住拖拽']])}
          <div class="ps-row">${ic('pip', 20, 1.7)}<span class="ps-rt">控制区域</span>${seg('area', [['full', '全屏'], ['right', '右半屏']], 'mini')}</div>
          ${range('x', 'swap', 'X 轴灵敏度')}${range('y', 'chev-u', 'Y 轴灵敏度')}
        </div>
        <div class="ps-sec">按键隐藏</div>
        <div class="ps-card"><div class="ps-row">${ic('hide', 20, 1.7)}<span class="ps-rt">自动隐藏虚拟按键<small>游戏解锁鼠标时自动隐藏虚拟按键，回到触控 / 指针操作</small></span>${sw3('autoHide')}</div></div>
        <div class="ps-sec">其他设置</div>
        <div class="ps-card"><div class="ps-row">${ic('mouse', 20, 1.7)}<span class="ps-rt">禁用游戏画面点击<small>游戏锁定鼠标时，只有虚拟按键能点，避免误触</small></span>${sw3('noTap')}</div></div>
      </div>
    </div>`;
  }

  MF.km.over = () => {
    if (!K.edit) return '';
    if (K.pick === 'view3d') return view3dPage();
    if (K.pick) return pickPage();
    return editBar();
  };

  /* —— 动作 —— */
  A['km-toggle'] = () => {
    K.on = !K.on;
    if (K.on) fx.layer = true;
    const U = MF.ps.ui();
    if (K.on && U.hideBar !== 'never') U.panel = false; // 关上面板，能直接看到键位和收起的工具条
    render();
    MF.toast(K.on ? `已启用按键映射 · ${K.name}${U.hideBar !== 'never' ? '，工具条收在右上角' : ''}` : '已关闭按键映射');
  };
  A['km-tap'] = (el) => {
    const k = K.keys.find((x) => x.id === +el.dataset.id);
    MF.ps.echo(k.t === 'joy' ? `方向轮盘 ${k.k === 'WASD' ? 'W A S D' : '↑ ↓ ← →'}` : label(k));
    render();
  };
  A['km-edit'] = () => {
    K.edit = true;
    K.snap = JSON.stringify(K.keys);
    K.sel = null;
    K.pick = null;
    fx.bar = true;
    MF.ps.ui().panel = false;
    render();
  };
  A['km-fold'] = () => {
    K.barUp = !K.barUp;
    render();
  };
  A['km-pick'] = (el) => {
    K.pick = el.dataset.p || null;
    K.tab = 'main';
    K.combo = [];
    if (K.pick) fx.page = fx.tiles = true;
    render();
  };
  A['km-tab'] = (el) => {
    K.tab = el.dataset.tab;
    fx.tiles = true;
    render();
  };
  A['km-side'] = (el) => {
    K.side = el.dataset.side;
    render();
  };
  A['km-add'] = (el) => {
    const { t = 'key', k, icon } = el.dataset;
    if (K.pick === 'combo') {
      if (K.combo.length >= 4) return MF.toast('组合键最多 4 个按键');
      K.combo.push(t === 'mouse' ? { L: '左键', R: '右键', M: '中键' }[k] : k);
      fx.slot = true;
      return render();
    }
    const key = { id: nextId++, t, k: t === 'wheel' ? '' : k, icon, x: 50, y: 42 };
    K.keys.push(key);
    K.sel = key.id;
    K.pick = null;
    render();
    MF.toast(`已添加「${label(key)}」，拖到合适的位置`);
  };
  A['km-combo-clear'] = () => {
    K.combo = [];
    render();
  };
  A['km-combo-save'] = () => {
    const key = { id: nextId++, t: 'key', k: K.combo.join('+'), x: 50, y: 42 };
    K.keys.push(key);
    K.sel = key.id;
    K.pick = null;
    render();
    MF.toast(`已添加组合键「${key.k}」`);
  };
  A['km-del'] = (el) => {
    K.keys = K.keys.filter((x) => x.id !== +el.dataset.id);
    K.sel = null;
    render();
  };
  A['km-clear'] = () =>
    MF.confirm('清空所有键位？', '只清空正在编辑的方案，点「取消」可以恢复', '清空', () => {
      K.keys = [];
      K.sel = null;
      render();
    });
  A['km-cancel'] = () => {
    K.keys = JSON.parse(K.snap);
    K.edit = false;
    K.sel = null;
    render();
    MF.toast('已放弃这次修改');
  };
  A['km-save'] = () => {
    K.edit = false;
    K.sel = null;
    render();
    MF.toast(`键位已保存到「${K.name}」`);
  };
  A['km-set'] = (el) => {
    K[el.dataset.key] = !K[el.dataset.key];
    render();
  };
  A['km-v3d'] = (el) => {
    K.v3d[el.dataset.key] = !K.v3d[el.dataset.key];
    render();
  };
  A['km-v3d-seg'] = (el) => {
    K.v3d[el.dataset.key] = el.dataset.val;
    render();
  };

  // 滑块：只改数值和键位层的样式变量，不重绘
  document.addEventListener('input', (e) => {
    const d = e.target.dataset || {};
    if (d.kmRange) {
      K[d.kmRange] = +e.target.value;
      const layer = document.querySelector('.km-layer');
      if (layer) {
        layer.style.setProperty('--km-alpha', K.alpha / 100);
        layer.style.setProperty('--km-scale', 1 + K.scale / 200);
      }
    } else if (d.v3dRange) K.v3d[d.v3dRange] = +e.target.value;
  });

  // 编辑模式：按住键位拖动换位置；没怎么动就算点选（再点一下取消）
  let drag = null;
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest && e.target.closest('.km-layer.edit .km');
    if (!el || e.target.closest('[data-act]')) return;
    drag = { el, id: +el.dataset.id, box: el.closest('.ps-desk').getBoundingClientRect(), x0: e.clientX, y0: e.clientY, moved: false };
    el.classList.add('dragging');
    e.preventDefault();
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) < 5) return;
    drag.moved = true;
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    drag.x = clamp(((e.clientX - drag.box.left) / drag.box.width) * 100, 3, 97);
    drag.y = clamp(((e.clientY - drag.box.top) / drag.box.height) * 100, 5, 95);
    drag.el.style.left = drag.x + '%';
    drag.el.style.top = drag.y + '%';
  });
  document.addEventListener('pointerup', () => {
    if (!drag) return;
    const k = K.keys.find((x) => x.id === drag.id);
    if (drag.moved && k) {
      k.x = +drag.x.toFixed(1);
      k.y = +drag.y.toFixed(1);
      K.sel = k.id;
    } else K.sel = K.sel === drag.id ? null : drag.id;
    drag = null;
    render();
  });
})(window.MF);
