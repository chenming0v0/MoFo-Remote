// 手机端远控画面（横屏，布局参照 UU 手机端）：左侧连接数据，中间远程桌面 + 鼠标按键，右侧工具条（操作 / 键盘 / 显示桌面 / 展示所有窗口）。
// 「操作」面板：快捷开关、当前线路（可换）、触控方式、按键映射，以及 显示 / 外设 / 更多 / 系统快捷操作 等二级页；
// 键盘面板：手机输入法 / 快捷键 / 电脑键盘；操控指南（三步提示）；工具条可以自动隐藏成一个小圆钮；小窗模式回到应用。
window.MF = window.MF || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;

  const fresh = () => ({
    panel: false,
    page: 'main',
    lineFrom: 'main',
    kb: null,
    kbTab: 'pc',
    kbPage: 0,
    combo: false,
    mods: [],
    touch: 'pointer',
    showMouse: true,
    tablet: false,
    vmouse: true,
    sound: true,
    watch: false,
    full: false,
    notch: false,
    mic: false,
    micBar: false,
    pipBar: true,
    autoPip: false,
    hideBar: 'keymap', // 自动隐藏工具栏：keymap 按键映射启用时 / all 全局 / never 不隐藏
    rmode: false, // 左侧热区按住时：单击变右键
    tasks: false,
    guide: 0, // 操控指南第几步，0 = 不显示
    echo: '',
    enter: '',
    intro: true, // 刚进远控：画面入场动画只播这一次
  });
  let U = fresh();
  let shownPage = '';
  let fabShown = false;
  MF.ps = {
    reset(init) {
      U = { ...fresh(), ...init };
      MF.km.reset();
      // 第一次进远控时自动弹出操控指南；看过就记住，和其他首次引导一起在评审面板里重看
      if (!MF.guide.seen('remote') && !U.watch) {
        MF.guide.done('remote');
        U.guide = 1;
      }
    },
    ui: () => U,
  };

  const MODS = ['Ctrl', 'Shift', 'Alt', 'Win'];
  const SHORTCUTS = [
    ['Alt+Space', '窗口菜单'],
    ['Ctrl+Alt+A', '截图'],
    ['Ctrl+Shift+Esc', '任务管理器'],
    ['Caps Lock', '大小写锁定'],
    ['Ctrl+C', '复制'],
    ['Ctrl+V', '粘贴'],
    ['Ctrl+X', '剪切'],
    ['Ctrl+A', '全选'],
    ['Ctrl+Z', '撤销'],
    ['Ctrl+S', '保存'],
    ['Win', '开始'],
    ['Win+D', '显示桌面'],
    ['Win+Tab', '切换窗口'],
    ['Win+L', '锁定屏幕'],
  ];
  // 电脑键盘两页，每个键：[显示, 发送的键名, 宽度]
  const keys = (s) => s.split(' ').map((x) => [x, x, 1]);
  const PC = [
    [keys('1 2 3 4 5 6 7 8 9 0'), keys('Q W E R T Y U I O P'), [...keys('A S D F G H J K L'), ['⌫', 'Backspace', 1]], [...keys('Z X C V B N M'), ['Space', 'Space', 1.5], ['Enter', 'Enter', 1.5]]],
    [
      [['- _', '-', 1], ['= +', '=', 1], ['[ {', '[', 1], ['] }', ']', 1], ['\\ |', '\\', 1], ['; :', ';', 1], [`' "`, "'", 1], [', <', ',', 1], ['. >', '.', 1], ['/ ?', '/', 1]],
      [...keys('F1 F2 F3 F4 PrtSc ScrLk Pause Esc Tab'), ['` ~', '`', 1]],
      [...keys('F5 F6 F7 F8 Ins Home PgUp'), ['Caps', 'CapsLock', 1], ['▲', '↑', 1], ['', '', 1]],
      [...keys('F9 F10 F11 F12 Del End PgDn'), ['◀', '←', 1], ['▼', '↓', 1], ['▶', '→', 1]],
    ],
  ];
  const IME = [
    [...'qwertyuiop'].map((c, i) => [c, '1234567890'[i]]),
    [...'asdfghjkl'].map((c, i) => [c, '~!@#%^&*?'[i]]),
    [...'zxcvbnm'].map((c, i) => [c, '()-_:;/'[i]]),
  ];
  const HIDE = { keymap: '按键映射启用时隐藏', all: '全局隐藏', never: '不隐藏' };
  const FPS_K = { 30: 0.75, 60: 1, 90: 1.2, 144: 1.45 };
  const Q_MBPS = { 自动: 10, 高清: 8, 超清: 14, 原画: 30 };
  // 每分钟大约用多少流量：码率最高 500 Mbps，上了 1000 MB 就按 GB 写
  const estimate = (s) => {
    const mb = Math.round((((s.qmode === 'custom' ? s.bitrate : Q_MBPS[s.quality] || 14) * 60) / 8) * (FPS_K[s.fps] || 1));
    return mb < 1000 ? mb + ' MB' : (mb / 1000).toFixed(1) + ' GB';
  };

  const CURSOR =
    '<svg class="ps-cursor" width="15" height="21" viewBox="0 0 15 21" aria-hidden="true"><path d="M1.2 1.2v15.6l4.1-3.9 2.8 6.4 2.7-1.2-2.8-6.2h5.7z" fill="#fff" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  // 鼠标按键：左 / 右半边点亮
  MF.mouseGlyph = (side, size = 22) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${
      side === 'l' ? 'M12 3.4A5.1 5.1 0 0 0 6.9 8.5v.8H12z' : side === 'r' ? 'M12 3.4a5.1 5.1 0 0 1 5.1 5.1v.8H12z' : 'M10.6 5.2h2.8v3.6h-2.8z'
    }" fill="var(--primary)" stroke="none"/><rect x="6.5" y="3" width="11" height="18" rx="5.5"/><path d="M12 3v6.5M6.5 9.5h11"/></svg>`;

  const chev = `<span class="ps-chev">${ic('chev-r', 16, 2)}</span>`;
  const sw = (key) => `<button class="switch${U[key] ? ' on' : ''}" data-act="ps-toggle" data-key="${key}" aria-label="开关"></button>`;
  const lead = (icon) => (icon ? ic(icon, 20, 1.7) : '');
  const navRow = (icon, label, page, end = '') =>
    `<button class="ps-row" data-act="ps-page" data-page="${page}">${lead(icon)}<span class="ps-rt">${label}</span>${end ? `<em>${end}</em>` : ''}${chev}</button>`;
  const actRow = (act, icon, label, end = '') => `<button class="ps-row" data-act="${act}">${lead(icon)}<span class="ps-rt">${label}</span>${end ? `<em>${end}</em>` : ''}${chev}</button>`;
  const stubRow = (icon, label, end = '') =>
    `<button class="ps-row" data-act="stub" data-title="${label}">${lead(icon)}<span class="ps-rt">${label}</span>${end ? `<em>${end}</em>` : ''}${chev}</button>`;
  const toggleRow = (icon, label, key, desc = '') =>
    `<div class="ps-row">${lead(icon)}<span class="ps-rt">${label}${desc ? `<small>${desc}</small>` : ''}</span>${sw(key)}</div>`;
  const seg = (key, opts, val, cls = '') =>
    `<div class="ps-seg ${cls}">${opts
      .map(([v, label, sub]) => `<button class="${String(v) === String(val) ? 'on' : ''}" data-act="ps-seg" data-key="${key}" data-val="${v}">${label}${sub ? `<small>${sub}</small>` : ''}</button>`)
      .join('')}</div>`;
  MF.ps.seg = seg;
  MF.ps.chev = chev;

  function latOf(s) {
    const l = s.lineId ? MF.line(s.lineId) : null;
    if (l) return MF.latHtml(l);
    const lv = MF.level(s.lat);
    return `<span class="lat lv-${lv}">${MF.bars(lv)}<span class="ms">${s.lat} ms</span></span>`;
  }

  // 工具条收成小圆钮：全局隐藏，或启用按键映射时隐藏
  const barHidden = () => U.hideBar === 'all' || (U.hideBar === 'keymap' && MF.km.on());

  /* —— 画面 —— */
  function stage(s) {
    const pointer = U.touch === 'pointer';
    const km = MF.km.on();
    const mouse = !U.watch && !km && (pointer ? U.showMouse : U.vmouse);
    const tasks = U.tasks
      ? `<div class="ps-tasks" data-act="ps-tasks-off"><div class="ps-task-row">
          ${['桌面 1', '桌面 2'].map((t, i) => `<span class="ps-task${i ? '' : ' on'}"><small>${t}</small><img src="${MF.IMG.landscape}" alt=""></span>`).join('')}
          <span class="ps-task"><small>新建桌面</small><i>${ic('plus', 18, 2)}</i></span></div></div>`
      : '';
    return `<div class="ps-stage${U.full ? ' full' : ''}${U.intro ? ' intro' : ''}">
      <div class="ps-stats" data-ss-stats>${MF.sessionStats()}</div>
      <div class="ps-zones">${[1, 2, 3].map((z) => `<span class="ps-zone" data-zone="${z}"></span>`).join('')}</div>
      <div class="ps-desk${U.rmode ? ' rmode' : ''}">
        <img src="${MF.IMG.landscape}" alt="" draggable="false">
        <div class="ps-taskbar"><i></i><i></i><i></i><i></i><i></i><span>${MF.clock()}</span></div>
        ${pointer && !U.watch ? CURSOR : ''}${tasks}
        ${
          mouse
            ? `<div class="ps-mouse">
            <button class="ps-mbtn" data-act="ps-mouse" data-b="${U.rmode ? '右键单击' : '左键单击'}" aria-label="鼠标左键">${MF.mouseGlyph('l')}</button>
            <button class="ps-mbtn" data-act="ps-mouse" data-b="右键单击" aria-label="鼠标右键">${MF.mouseGlyph('r')}</button>
            <span class="ps-wheel"><button data-act="ps-mouse" data-b="滚轮向上" aria-label="向上滚动">${ic('chev-u', 16, 2.4)}</button><i></i><button data-act="ps-mouse" data-b="滚轮向下" aria-label="向下滚动">${ic('chev-d', 16, 2.4)}</button></span>
          </div>`
            : ''
        }
        ${km ? MF.km.layer() : ''}
        ${U.watch ? '<span class="ps-badge">仅观看 · 不会操作对方</span>' : ''}
        ${U.rmode ? '<span class="ps-badge rmode">右键模式 · 松手恢复</span>' : ''}
        ${U.echo ? `<div class="ps-echo">${esc(U.echo)}</div>` : ''}
      </div>
    </div>`;
  }

  function rail() {
    const item = (key, icon, label, on) =>
      `<button class="ps-rail-item${on ? ' on' : ''}" data-act="ps-rail" data-key="${key}">${ic(icon, 24, 1.7)}<span>${label}</span></button>`;
    return `<nav class="ps-rail">${item('ops', 'sliders', '操作', U.panel)}${item('kb', 'keyboard', '键盘', !!U.kb)}${item('desk', 'desk', '显示桌面')}${item('tasks', 'grid', '展示所有窗口', U.tasks)}</nav>`;
  }

  /* —— 「操作」面板 —— */
  const PAGES = {
    main(s) {
      const tile = (act, icon, label, on, extra = '') => `<button class="ps-tile${on ? ' on' : ''}" data-act="${act}"${extra}>${ic(icon, 24, 1.8)}<span>${label}</span></button>`;
      const cls = s.path.src ? MF.SOURCES[s.path.src].cls : 'c-server';
      return [
        '',
        `<div class="ps-tiles">
          ${tile('ps-exit', 'exit', '退出远控')}
          ${tile('ps-rotate', 'rotate', '旋转屏幕')}
          ${tile('ps-toggle', 'volume', '声音', U.sound, ' data-key="sound"')}
          ${tile('ps-toggle', 'eye', '仅观看', U.watch, ' data-key="watch"')}
          ${U.micBar ? tile('ps-toggle', 'mic', '麦克风', U.mic, ' data-key="mic"') : ''}
          ${U.pipBar ? tile('ps-min', 'pip', '小窗模式') : ''}
          ${tile('ps-toggle', 'expand', '全屏窗口', U.full, ' data-key="full"')}
        </div>
        <button class="ps-line" data-act="ps-page" data-page="line">
          <span class="sq ${cls}">${ic(MF.SOURCES.server.icon, 15, 2.2)}</span>
          <span class="ps-rt">${esc(s.path.name)}<small>${esc(s.path.label)} · ${s.relay ? '中转' : '打洞直连'}</small></span>
          ${latOf(s)}${chev}
        </button>
        <div class="ps-sec">操作</div>
        <div class="ps-card">${MF.km.panelRows()}</div>
        <div class="ps-card">
          ${seg('touch', [['touch', '屏幕触控'], ['pointer', '鼠标指针']], U.touch)}
          ${
            U.touch === 'pointer'
              ? toggleRow('', '显示鼠标按键', 'showMouse')
              : toggleRow('', '平板触控模式', 'tablet', '支持多点触控，玩触屏版游戏时建议开启') + toggleRow('', '虚拟鼠标', 'vmouse')
          }
        </div>
        <div class="ps-card">${navRow('monitor', '显示', 'display')}${navRow('plug', '外设', 'periph')}${navRow('apps', '更多', 'more')}</div>
        <div class="ps-card">${navRow('win', '系统快捷操作', 'sys')}</div>`,
      ];
    },

    // 远控中换线路：列出这台设备绑定的账号里能走的线路
    line(s) {
      const ls = MF.sessionLines();
      if (!ls.length) return ['线路', `<div class="ps-hint">这次经 ${esc(s.path.name)}（${esc(s.path.label)}）连接，线路由服务器决定。</div>`];
      const rows = ls
        .map(
          (l) => `<button class="ps-opt${s.lineId === l.id ? ' sel' : ''}" data-act="ss-line" data-id="${l.id}">
            <span class="sq ${MF.SOURCES[l.src].cls}">${ic(MF.SOURCES[l.src].icon, 15, 2.2)}</span>
            <span class="ps-rt">${esc(l.name)}<small>${esc(l.sub)}</small></span>${MF.latHtml(l)}<span class="ps-ck">${ic('check', 18, 2.4)}</span></button>`,
        )
        .join('');
      return [
        '线路',
        `<div class="ps-hint" style="padding-top:0">现在经 ${esc(s.path.name)}（${s.relay ? '中转' : '打洞直连'}），换线路时画面不中断。</div>
        <div class="ps-card">${rows}</div>`,
      ];
    },

    display(s) {
      return [
        '显示',
        `<div class="ps-sec">帧率与画面</div>
        ${seg('fps', [[30, '30 帧'], [60, '60 帧'], [90, '90 帧'], [144, '144 帧']], s.fps)}
        ${seg('qmode', [['preset', '预设画质'], ['custom', '自定义码率']], s.qmode)}
        ${
          s.qmode === 'preset'
            ? seg('quality', [['自动', '自动'], ['高清', '高清', '8M'], ['超清', '超清', '14M'], ['原画', '原画', '30M']], s.quality, 'tall')
            : `<div class="ps-card ps-range"><div class="ps-row"><span class="ps-rt">码率</span><em data-ps-out>${s.bitrate} Mbps</em></div>
               <input type="range" ${MF.bitrate.attrs(s.bitrate)} data-ps-range="bitrate" aria-label="码率"></div>`
        }
        <div class="ps-hint">用流量时预计每分钟约 <b data-ps-est>${estimate(s)}</b></div>
        <div class="ps-sec">多显示屏</div>
        <div class="ps-card">
          <div class="ps-row"><span class="ps-radio"></span><span class="ps-rt">显示屏 1（主屏）</span></div>
          ${stubRow('', '分辨率', '跟随被控端（1920×1080）')}
          ${stubRow('', '缩放', '100%（推荐）')}
        </div>
        <div class="ps-card">${toggleRow('pip', '自适应防遮挡', 'notch', '开启后画面会避开摄像头挖孔等遮挡区域')}</div>`,
      ];
    },

    periph() {
      return [
        '外设',
        `<div class="ps-card">${stubRow('gamepad', '手柄', '未连接')}${stubRow('keyboard', '键盘', '未连接')}${stubRow('mouse', '鼠标', '未连接')}</div>
        <div class="ps-card">${toggleRow('mic', '麦克风', 'mic')}${toggleRow('', '在「操作」顶部快捷栏显示', 'micBar', '开启后可以在顶部快捷栏直接开关麦克风')}</div>`,
      ];
    },

    more(s) {
      const relayable = !!s.path.relayable;
      const why = relayable
        ? '打洞不稳时改由服务器中转，只对这次远控生效'
        : s.path.src === 'official'
          ? '官方线路不提供中转，换到自有服务器线路才行'
          : 'Tailscale 走 DERP 就是中转，在「线路」里选 DERP 即可';
      return [
        '更多',
        `<div class="ps-card">${navRow('globe', '网络状态', 'line', MF.sessionLat() + ' ms')}</div>
        <div class="ps-card"><div class="ps-row${relayable ? '' : ' dis'}">${lead('swap')}<span class="ps-rt">改走中转<small>${why}</small></span>
          <button class="switch${s.relay ? ' on' : ''}" data-act="ps-relay" aria-label="改走中转"${relayable ? '' : ' disabled'}></button></div></div>
        <div class="ps-card">
          ${navRow('pip', '小窗模式', 'pipset')}
          ${navRow('hide', '自动隐藏工具栏', 'hidebar', HIDE[U.hideBar].replace('隐藏', '') || '不隐藏')}
          ${stubRow('sliders', '高级选项')}
          ${actRow('ps-guide', 'hand', '操控指南')}
        </div>`,
      ];
    },

    pipset() {
      return [
        '小窗模式',
        `<div class="ps-card">
          <button class="ps-row" data-act="ps-min">${lead('pip')}<span class="ps-rt">进入小窗模式</span></button>
          ${toggleRow('desk', '后台运行自动进入小窗', 'autoPip', '切到别的应用时，远控画面自动缩成小窗')}
          ${toggleRow('', '在「操作」顶部快捷栏显示', 'pipBar', '开启后可以在顶部快捷栏一键进入小窗')}
        </div>`,
      ];
    },

    hidebar() {
      return [
        '自动隐藏工具栏',
        `<div class="ps-choices">${Object.entries(HIDE)
          .map(([k, t]) => `<button class="ps-choice${U.hideBar === k ? ' on' : ''}" data-act="ps-hide" data-key="${k}"><span>${t}</span>${ic('check', 20, 2.6)}</button>`)
          .join('')}</div>
        <div class="ps-hint">隐藏后右上角只留一个小圆钮，点一下展开「操作」。</div>`,
      ];
    },

    kmset: () => MF.km.settingsPage(),

    sys() {
      const row = (key, icon, label) => `<button class="ps-row" data-act="ps-sys" data-key="${key}">${lead(icon)}<span class="ps-rt">${label}</span></button>`;
      return [
        '系统快捷操作',
        `<div class="ps-card">${row('lock', 'lock', '锁定桌面')}${row('restart', 'restart', '重启电脑')}${row('shutdown', 'power', '关机')}</div>
        <div class="ps-card">${row('taskmgr', 'chart', '任务管理器')}</div>`,
      ];
    },
  };

  function panel(s) {
    const [title, body] = PAGES[U.page](s);
    const back = U.page === 'line' ? U.lineFrom : ['pipset', 'hidebar'].includes(U.page) ? 'more' : 'main';
    const head = U.page === 'main' ? '' : `<div class="ps-phead"><button class="ps-back" data-act="ps-page" data-page="${back}" aria-label="返回">${ic('chev-l', 22, 2)}</button><b>${title}</b></div>`;
    return `<aside class="ps-panel${U.enter === 'panel' ? ' enter' : ''}">${head}<div class="ps-pbody" data-page="${U.page}">${body}</div></aside>`;
  }

  /* —— 键盘面板 —— */
  const KB = {
    ime() {
      const key = (c, hint) => `<button class="ime-k" data-act="ps-type" data-k="${c}">${hint ? `<sup>${esc(hint)}</sup>` : ''}${c}</button>`;
      const fn = (k, label, cls = 'fn') => `<button class="ime-k ${cls}" data-act="ps-type" data-k="${k}">${label}</button>`;
      return `<div class="ime">
        <div class="ime-bar"><span>手机输入法</span><span class="ime-tools">${ic('keyboard', 18, 1.7)}${ic('mic', 18, 1.7)}</span><button data-act="ps-kbclose">收起</button></div>
        <div class="ime-row">${IME[0].map(([c, h]) => key(c, h)).join('')}</div>
        <div class="ime-row in">${IME[1].map(([c, h]) => key(c, h)).join('')}</div>
        <div class="ime-row">${fn('Shift', '⇧')}${IME[2].map(([c, h]) => key(c, h)).join('')}${fn('Backspace', ic('backspace', 18, 1.7))}</div>
        <div class="ime-row">${fn('符号', '符')}${fn('数字', '123')}${key('，')}${fn('空格', '空格', 'space')}${key('。')}${fn('中/英', '中/英')}${fn('回车', '回车', 'fn go')}</div>
      </div>`;
    },
    keys() {
      return `<div class="sc-grid">
        <button class="sc-tile edit" data-act="stub" data-title="编辑快捷键">${ic('pencil', 18, 1.8)}<span>编辑</span></button>
        ${SHORTCUTS.map(([k, t]) => `<button class="sc-tile" data-act="ps-sc" data-k="${k}"><b>${k}</b><span>${t}</span></button>`).join('')}
      </div>`;
    },
    pc() {
      const rows = PC[U.kbPage]
        .map(
          (r) =>
            `<div class="pc-row">${r
              .map(([label, key, w]) => (label ? `<button class="pc-k" style="flex:${w}" data-act="ps-key" data-k="${esc(key)}">${esc(label)}</button>` : `<span class="pc-k gap" style="flex:${w}"></span>`))
              .join('')}</div>`,
        )
        .join('');
      const mods = MODS.map((m) => `<button class="pc-k mod${U.mods.includes(m) ? ' on' : ''}" data-act="ps-mod" data-k="${m}" aria-label="${m}">${m === 'Win' ? ic('win', 17) : m}</button>`).join('');
      return `<div class="pc">
        <div class="pc-row"><button class="pc-combo${U.combo ? ' on' : ''}" data-act="ps-combo"><i>${U.combo ? ic('check', 13, 3) : ''}</i>组合键模式</button>${mods}</div>
        ${rows}
        <div class="pc-dots">${[0, 1].map((i) => `<button class="${U.kbPage === i ? 'on' : ''}" data-act="ps-kpage" data-i="${i}" aria-label="第 ${i + 1} 页"></button>`).join('')}</div>
      </div>`;
    },
  };

  function keyboard() {
    const tabs = [
      ['ime', '输入法'],
      ['keys', '快捷键'],
      ['pc', '电脑键盘'],
    ]
      .map(([k, t]) => `<button class="ps-kb-tab${U.kb === k ? ' on' : ''}" data-act="ps-kbtab" data-tab="${k}">${t}</button>`)
      .join('');
    return `<div class="ps-kb${U.enter === 'kb' ? ' enter' : ''}">
      <div class="ps-kb-head">${tabs}<button class="ps-kb-x" data-act="ps-kbclose" aria-label="收起键盘">${ic('close', 14, 2.8)}</button></div>
      <div class="ps-kb-body" data-tab="${U.kb}">${KB[U.kb]()}</div>
    </div>`;
  }

  /* —— 操控指南：三步提示 —— */
  function guide() {
    const n = U.guide;
    const step = (title, inner) => `<div class="gd-step gd-${n}">${title ? `<div class="gd-title">${title}</div>` : ''}${inner}</div>`;
    let body;
    if (n === 1) {
      const card = (cls, label, desc, inner) => `<div class="gd-card"><div class="gd-pad ${cls}">${inner}</div><b>${label}</b><span>${desc}</span></div>`;
      body = step(
        '指针模式下的手势',
        `<div class="gd-cards">
          ${card('drag', '按下拖动', '按住屏幕拖，相当于按住左键拖拽', '<i class="gd-trail"></i><i class="gd-dot"></i>')}
          ${card('pinch', '双指放大', '两指张开放大画面，捏合缩小', '<i class="gd-win"></i><i class="gd-dot a"></i><i class="gd-dot b"></i>')}
          ${card('scroll', '双指滚动', '两指上下滑，相当于滚动滚轮', '<i class="gd-list"><i></i><i></i><i></i><i></i><i></i></i><i class="gd-dot a"></i><i class="gd-dot b"></i>')}
        </div>`,
      );
    } else if (n === 2) {
      const zone = (z, title, desc) => `<div class="gd-zone z${z}"><span class="gd-pin"></span><div><b>${title}</b><span>${desc}</span></div></div>`;
      body = step('', `<div class="gd-zones">${zone(1, '右键模式', '按住这里时，单击变成右键')}${zone(2, '快捷操作键 2', '敬请期待')}${zone(3, '快捷操作键 3', '敬请期待')}</div>`);
    } else {
      body = step('', `<div class="gd-spot"><i></i></div><div class="gd-callout"><b>在「操作」里开启按键映射</b><span>为游戏和常用软件准备的键位方案，手机上也能像键盘鼠标一样操作</span></div>`);
    }
    return `<div class="ps-guide g${n}">${body}
      <div class="gd-btns">
        ${n > 1 ? `<button class="gd-back" data-act="ps-guide-go" data-n="${n - 1}" aria-label="上一步">${ic('chev-l', 22, 2.2)}</button>` : ''}
        <button class="gd-next" data-act="ps-guide-go" data-n="${n < 3 ? n + 1 : 0}">${n < 3 ? '下一步' : '知道了'}<small>${n}/3</small></button>
      </div>
    </div>`;
  }

  // 小窗：回到应用后悬浮在右上角
  const pip = (s) => `<button class="ps-pip" data-act="ss-restore" aria-label="回到远控">
      <img src="${MF.IMG.landscape}" alt="" draggable="false">
      <span class="ps-pip-bar"><i></i>${esc(s.name)}<span class="num" data-ss-time>${MF.fmtDur(Date.now() - s.start)}</span></span>
    </button>`;

  // 面板页的层级：往深处走从右推入，返回从左滑回
  const depth = (p) => (p === 'main' ? 0 : p === 'line' ? (U.lineFrom === 'main' ? 1 : 2) : ['pipset', 'hidebar'].includes(p) ? 2 : 1);
  let shownKb = '';

  MF.ps.render = function () {
    const slot = document.getElementById('session-slot');
    const host = document.getElementById('psess');
    const s = S.session;
    if (slot) slot.innerHTML = s && s.min ? pip(s) : '';
    if (!host || !s || s.min) return;
    const body = host.querySelector('.ps-pbody');
    const keep = body && shownPage === U.page ? body.scrollTop : 0;
    const nav = U.panel && shownPage && shownPage !== U.page ? (depth(U.page) > depth(shownPage) ? 'push' : 'back') : '';
    const kbNow = U.kb ? U.kb + U.kbPage : '';
    const swap = U.kb && shownKb && shownKb !== kbNow;
    const over = MF.km.over(); // 按键映射的编辑条 / 加键页 / 视角控制页
    let side = '';
    const fab = !U.full && !U.kb && !over && barHidden() && !U.panel && !U.guide;
    if (U.full) side = `<button class="ps-handle" data-act="ps-toggle" data-key="full" aria-label="显示工具条">${ic('chev-l', 18, 2.4)}</button>`;
    else if (fab) side = `<button class="ps-fab${fabShown ? '' : ' intro'}" data-act="ps-rail" data-key="ops" aria-label="操作">${ic('sliders', 22, 1.8)}</button>`;
    else if (!U.kb && !over) side = rail();
    fabShown = fab;
    host.innerHTML =
      stage(s) + side + (U.panel ? `<div class="ps-scrim" data-act="ps-close"></div>${panel(s)}` : '') + (U.kb ? keyboard() : '') + over + (U.guide ? guide() : '');
    const nb = host.querySelector('.ps-pbody');
    if (nb) {
      nb.scrollTop = keep;
      if (nav) nb.classList.add(nav);
    }
    if (swap) host.querySelector('.ps-kb-body').classList.add('swap');
    shownPage = U.panel ? U.page : '';
    shownKb = kbNow;
    U.enter = '';
    U.intro = false;
  };

  /* —— 动作 —— */
  const render = () => MF.ps.render();
  let echoTimer = 0;
  function echo(text) {
    U.echo = text;
    clearTimeout(echoTimer);
    echoTimer = setTimeout(() => {
      U.echo = '';
      const el = document.querySelector('.ps-echo');
      if (el) el.remove();
    }, 1500);
  }
  MF.ps.echo = echo;
  const send = (text) => {
    echo(text);
    render();
  };

  A['ps-rail'] = (el) => {
    const k = el.dataset.key;
    if (k === 'ops') {
      U.panel = !U.panel;
      U.page = 'main';
      U.enter = 'panel';
    } else if (k === 'kb') {
      U.kb = U.kbTab;
      U.panel = false;
      U.enter = 'kb';
    } else if (k === 'desk') {
      U.tasks = false;
      echo('Win + D');
    } else {
      U.tasks = !U.tasks;
      echo('Win + Tab');
    }
    render();
  };
  A['ps-close'] = () => {
    U.panel = false;
    render();
  };
  A['ps-page'] = (el) => {
    const p = el.dataset.page;
    if (p === 'line' && U.page !== 'line') U.lineFrom = U.page;
    U.page = p;
    render();
  };
  A['ps-toggle'] = (el) => {
    const k = el.dataset.key;
    U[k] = !U[k];
    if (k === 'full' && U.full) U.panel = false;
    render();
    const say = { sound: ['已打开声音', '已静音'], watch: ['仅观看：不会操作对方', '已恢复操作'], mic: ['麦克风已打开', '麦克风已关闭'] }[k];
    if (say) MF.toast(say[U[k] ? 0 : 1]);
  };
  A['ps-seg'] = (el) => {
    const { key, val } = el.dataset;
    if (key === 'fps') S.session.fps = +val;
    else if (key === 'quality' || key === 'qmode') S.session[key] = val;
    else U[key] = val;
    render();
  };
  A['ps-hide'] = (el) => {
    U.hideBar = el.dataset.key;
    render();
  };
  A['ps-relay'] = () => {
    const s = S.session;
    s.relay = !s.relay;
    render();
    MF.toast(s.relay ? `已改由 ${s.path.name} 中转` : '已改回打洞直连');
  };
  A['ps-rotate'] = () => MF.toast('原型里远控画面固定横屏');
  A['ps-exit'] = () => MF.confirm('退出远控？', `将断开与 ${S.session.name} 的连接`, '退出', () => MF.endSession());
  A['ps-min'] = () => {
    const s = S.session;
    s.min = true;
    U.panel = false;
    U.kb = null;
    if (s.deviceId && MF.visibleDevices().some((d) => d.id === s.deviceId)) {
      S.tab = 'devices';
      S.detail = s.deviceId;
    }
    MF.renderShell();
    MF.toast('已切到小窗，远控仍在进行');
  };
  A['ps-guide'] = () => {
    MF.guide.done('remote');
    U.panel = false;
    U.guide = 1;
    render();
  };
  A['ps-guide-go'] = (el) => {
    U.guide = +el.dataset.n;
    render();
  };
  A['ps-tasks-off'] = () => {
    U.tasks = false;
    render();
  };
  A['ps-mouse'] = (el) => send(el.dataset.b);
  A['ps-kbtab'] = (el) => {
    U.kb = U.kbTab = el.dataset.tab;
    render();
  };
  A['ps-kbclose'] = () => {
    U.kb = null;
    render();
  };
  A['ps-type'] = (el) => send('输入 ' + el.dataset.k);
  A['ps-sc'] = (el) => send(el.dataset.k.replace(/\+/g, ' + '));
  // 修饰键按下后亮着，按下一个普通键时一起发出；组合键模式下修饰键一直保持
  A['ps-mod'] = (el) => {
    const m = el.dataset.k;
    U.mods = U.mods.includes(m) ? U.mods.filter((x) => x !== m) : MODS.filter((x) => x === m || U.mods.includes(x));
    render();
  };
  A['ps-key'] = (el) => {
    echo([...U.mods, el.dataset.k].join(' + '));
    if (!U.combo) U.mods = [];
    render();
  };
  A['ps-combo'] = () => {
    U.combo = !U.combo;
    if (!U.combo) U.mods = [];
    render();
  };
  A['ps-kpage'] = (el) => {
    U.kbPage = +el.dataset.i;
    render();
  };
  A['ps-sys'] = (el) => {
    const k = el.dataset.key;
    const name = S.session.name;
    if (k === 'lock') return send('Win + L');
    if (k === 'taskmgr') return send('Ctrl + Shift + Esc');
    const what = k === 'restart' ? '重启' : '关机';
    MF.confirm(
      `${what} ${name}？`,
      k === 'restart' ? '远控会断开，对方重启完成后可以重新连接' : '远控会断开；关机后要等对方开机才能再连',
      what,
      () => MF.endSession(`已让 ${name} ${what}`),
    );
  };

  // 左侧热区：第一块按住时进入右键模式，松手恢复；另外两块预留
  document.addEventListener('pointerdown', (e) => {
    const z = e.target.closest && e.target.closest('.ps-zone');
    if (!z || !S.session) return;
    if (z.dataset.zone !== '1') return send('快捷操作键：敬请期待');
    U.rmode = true;
    render();
  });
  document.addEventListener('pointerup', () => {
    if (!U.rmode) return;
    U.rmode = false;
    render();
  });

  // 自定义码率滑块：只改数字，不重绘面板
  document.addEventListener('input', (e) => {
    const key = e.target.dataset && e.target.dataset.psRange;
    const s = S.session;
    if (!key || !s) return;
    s[key] = MF.bitrate.of(+e.target.value);
    const out = document.querySelector('[data-ps-out]');
    if (out) out.textContent = s[key] + ' Mbps';
    const est = document.querySelector('[data-ps-est]');
    if (est) est.textContent = estimate(s);
  });
})(window.MF);
