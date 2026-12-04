// 外壳渲染、事件分发、延迟刷新、评审面板、缩放适配
window.MF = window.MF || {};

(function (MF) {
  const S = MF.state;
  const ic = MF.ic;
  const A = MF.actions;
  const $ = (sel) => document.querySelector(sel);

  const TABS = [
    { key: 'devices', label: '我的设备', icon: 'devices' },
    { key: 'assist', label: '远程协助', icon: 'assist' },
    { key: 'servers', label: '服务器', icon: 'server' },
    { key: 'me', label: '我的', icon: 'me' },
  ];
  const scrollMemo = {};

  /* —— 外壳 —— */
  // 手机远控时整机横过来，只显示远控画面；小窗时回到竖屏应用
  MF.renderShell = function () {
    const phone = S.device === 'phone';
    const land = phone && S.session && !S.session.min;
    const now = new Date();
    const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    const top = phone ? `<div class="statusbar"><span class="num">${time}</span><span class="sb-icons">${MF.statusIcons()}</span></div>` : MF.desk.titlebar();
    const app = phone ? '<div class="page" id="page"></div><nav class="navbar" id="nav"></nav>' : '<nav class="side" id="nav"></nav><div class="page" id="page"></div>';
    $('#fit').innerHTML = `<div class="${phone ? 'phone' : 'desktop'}${land ? ' land' : ''}"><div class="screen" data-motion="${S.motion ? 'on' : 'off'}">
      ${land ? '<div class="psess" id="psess"></div>' : `${top}<div class="app">${app}</div>${phone ? '<div class="home-indicator"></div>' : ''}`}
      <div id="session-slot"></div><div id="overlay-slot"></div><div id="toast"></div>
    </div></div>`;
    MF.renderNav();
    MF.renderPage();
    MF.renderSession();
    MF.renderOverlay();
    fit();
  };

  let navTab = null; // 上次渲染时的 Tab，切换时图标弹一下
  MF.renderNav = function () {
    if (!$('#nav')) return;
    if (S.device === 'desktop') {
      $('#nav').innerHTML = MF.desk.sidebar();
      $('#tb-acts').innerHTML = MF.desk.titleActs();
      return;
    }
    const bump = navTab !== S.tab;
    navTab = S.tab;
    $('#nav').innerHTML = TABS.map(
      (t) =>
        `<button class="nav-item${S.tab === t.key ? ' active' + (bump ? ' bump' : '') : ''}" data-act="tab" data-tab="${t.key}">${ic(t.icon, 26, S.tab === t.key ? 2 : 1.7)}<span>${t.label}</span></button>`,
    ).join('');
  };

  MF.renderPage = function () {
    const page = $('#page');
    if (!page) return;
    let view;
    let html;
    let detail = false;
    if (S.device === 'desktop') {
      view = 'd:' + MF.desk.view();
      html = MF.desk.page();
    } else {
      detail = S.tab === 'devices' && S.detail && MF.visibleDevices().some((d) => d.id === S.detail);
      if (!detail) S.detail = null;
      view = detail ? 'device:' + S.detail : S.tab;
      html = detail ? MF.pages.deviceDetail() : MF.pages[S.tab]();
    }
    const prev = page.dataset.view;
    if (prev && prev !== view) scrollMemo[prev] = page.scrollTop;
    const keep = prev === view ? page.scrollTop : scrollMemo[view] || 0;
    page.innerHTML = `<div class="page-inner">${html}</div>`;
    page.dataset.view = view;
    page.scrollTop = keep;
    // 换页时内容依次升起；手机进设备页从右推入，返回从左滑回
    if (prev !== view) {
      const inner = page.firstElementChild;
      const into = view.startsWith('device:');
      const from = (prev || '').startsWith('device:');
      inner.classList.add(S.device === 'phone' && into && !from ? 'push' : S.device === 'phone' && from && !into ? 'back' : 'enter');
      [...inner.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 8)));
    }
    // 手机上设备详情是推入的二级页，隐藏底部导航
    page.closest('.screen').classList.toggle('in-detail', !!detail);
  };

  let lastModal = null;
  MF.renderOverlay = function () {
    const slot = $('#overlay-slot');
    if (!slot) return;
    const m = MF.top();
    if (!m) {
      // 关掉时先播下沉淡出，再移除
      const ov = slot.querySelector('.overlay');
      if (ov && !ov.classList.contains('leaving')) {
        ov.classList.add('leaving');
        ov.removeAttribute('data-scrim');
        setTimeout(() => !MF.top() && ov.isConnected && ov.remove(), 260);
      } else if (!ov) slot.innerHTML = '';
      lastModal = null;
      return;
    }
    if (m.type === 'pop') {
      slot.innerHTML = MF.desk.popHtml(m);
      lastModal = m;
      return;
    }
    // 扫一扫是整屏页面，不套弹窗外壳
    if (m.type === 'scan') {
      slot.innerHTML = MF.scanHtml(m, m === lastModal);
      lastModal = m;
      return;
    }
    const same = m === lastModal;
    const body = slot.querySelector('.dialog-body');
    const keep = same && body ? body.scrollTop : 0;
    const wide = m.type === 'route' || m.type === 'connect-route' || m.type === 'assist';
    slot.innerHTML = `<div class="overlay" data-scrim style="${same ? 'animation:none' : ''}">
      <div class="dialog${wide ? ' wide' : ''}${same ? ' still' : ''}" role="dialog" aria-modal="true" style="${same ? 'animation:none' : ''}">${MF.modals[m.type](m)}</div></div>`;
    const nb = slot.querySelector('.dialog-body');
    if (nb) nb.scrollTop = keep;
    lastModal = m;
  };

  MF.refresh = function () {
    MF.renderNav();
    MF.renderPage();
    MF.renderOverlay();
  };

  // 手机的 Tab 在桌面端对应侧栏里的页面
  MF.setTab = function (tab) {
    if (S.device === 'desktop') {
      const cur = MF.desk.view();
      return MF.setView(tab === 'devices' ? (cur.startsWith('device:') ? cur : 'all') : tab === 'me' ? 'settings' : tab);
    }
    S.tab = tab;
    S.detail = null;
    MF.renderNav();
    MF.renderPage();
  };

  MF.setTheme = function (t) {
    S.theme = t;
    document.documentElement.dataset.theme = t;
    savePrefs();
    MF.renderReview();
    MF.renderPage();
    MF.renderOverlay();
  };

  // 应用里登录/退出后，评审面板的预设不再准确，标成“自定义”
  MF.authChanged = function () {
    S.preset = 'custom';
    MF.renderReview();
  };

  /* —— 延迟：每 4 秒在测得值附近抖动，原地更新数字，不重绘页面 —— */
  function sample() {
    MF.lines().forEach((l) => {
      if (l.base == null) return;
      const v = Math.max(3, Math.round(l.base * (0.86 + Math.random() * 0.28)));
      MF.cur[l.id] = v;
      const h = (MF.hist[l.id] = MF.hist[l.id] || []);
      h.push(v);
      if (h.length > 24) h.shift();
    });
  }

  function patchLatency() {
    document.querySelectorAll('[data-lat]').forEach((el) => {
      const l = MF.line(el.dataset.lat);
      if (!l) return;
      el.className = MF.latClass(l);
      el.innerHTML = MF.latInner(l);
    });
    const hero = document.querySelector('[data-hero-lat]');
    if (hero) {
      const l = MF.line(hero.dataset.heroLat);
      if (l) {
        hero.className = `rc-lat lv-${MF.level(MF.latOf(l))}${MF.measuring ? ' measuring' : ''}`;
        hero.innerHTML = MF.heroLatInner(l);
      }
    }
    const spark = document.querySelector('[data-spark]');
    if (spark) spark.innerHTML = MF.sparkPaths(spark.dataset.spark);
  }

  MF.remeasure = function () {
    if (MF.measuring) return;
    MF.measuring = true;
    MF.renderOverlay();
    patchLatency();
    setTimeout(() => {
      sample();
      MF.measuring = false;
      MF.refresh();
      MF.toast('测速完成');
    }, 1300);
  };

  /* —— 评审面板 —— */
  function seg(act, options, value) {
    return `<div class="seg">${options.map(([k, label]) => `<button class="${k === value ? 'on' : ''}" data-act="${act}" data-key="${k}">${label}</button>`).join('')}</div>`;
  }

  function renderReview() {
    const signedIn = MF.identities().length > 0;
    const presets = MF.PRESETS.filter((p) => p.key !== 'none');
    const ctl = S.session ? 'local' : Object.values(S.ctlBy).some((l) => l.length) ? 'other' : 'none';
    $('#review').innerHTML = `
      <div><h1>辰夕易达 · 界面原型</h1><div class="rv-sub">对照组 3 · 仿 UU 远程布局 + miuix 视觉</div></div>
      <div class="rv-group"><span>账号状态</span>${seg('rv-login', [['out', '未登录'], ['in', '已登录']], signedIn ? 'in' : 'out')}</div>
      <div class="rv-group${signedIn ? '' : ' rv-dim'}"><span>已登录哪些${S.preset === 'custom' ? '（已在应用里改过）' : ''}</span>${seg('rv-preset', presets.map((p) => [p.key, p.label]), S.preset)}</div>
      <div class="rv-group"><span>设备形态</span>${seg('rv-device', [['phone', '手机'], ['desktop', '桌面（Windows）']], S.device)}</div>
      <div class="rv-group"><span>外观</span>${seg('rv-theme', [['dark', '深色'], ['light', '浅色']], S.theme)}</div>
      <div class="rv-group"><span>动态背景</span>${seg('rv-motion', [['on', '开'], ['off', '关']], S.motion ? 'on' : 'off')}</div>
      <div class="rv-group"><span>远程协助：伙伴在哪</span>${seg('rv-partner', MF.PARTNERS.map((p) => [p.id, p.label]), S.partnerId)}</div>
      <div class="rv-group"><span>远控状态（${MF.DEVICES[0].name}）</span>${seg('rv-ctl', [['none', '无'], ['local', '本机正在远控'], ['other', '别的设备在控']], ctl)}</div>
      ${S.device === 'phone' ? `<div class="rv-group"><span>扫一扫：扫到什么</span>${seg('rv-scan', MF.SCAN_KINDS.map((k) => [k.key, k.label]), S.scanKind)}</div>` : ''}
      <div class="rv-group"><span>首次引导</span><button class="mini-btn" data-act="rv-guide">重看引导</button></div>
      <div class="rv-note">数据都是示例，怎么看这份原型见 <a href="注意事项.md" target="_blank" rel="noopener">注意事项.md</a>。</div>`;
  }
  MF.renderReview = renderReview;

  function applyPreset(key) {
    S.preset = key;
    S.auth = MF.seed(key);
    S.route = { mode: 'auto', id: null };
    S.display = 'auto';
    S.filter = 'all';
    S.detail = null;
    S.modals = [];
    S.session = null;
    S.ctlBy = {};
    renderReview();
    MF.renderShell();
  }

  function savePrefs() {
    try {
      localStorage.setItem('mofo-proto-3', JSON.stringify({ device: S.device, theme: S.theme, motion: S.motion }));
    } catch (e) {
      /* 无痕模式等场景存不了，忽略 */
    }
  }

  function loadPrefs() {
    try {
      const p = JSON.parse(localStorage.getItem('mofo-proto-3') || '{}');
      if (p.device === 'phone' || p.device === 'desktop') S.device = p.device;
      if (p.theme === 'dark' || p.theme === 'light') S.theme = p.theme;
      if (typeof p.motion === 'boolean') S.motion = p.motion;
    } catch (e) {
      /* 忽略损坏的本地记录 */
    }
  }

  A['rv-login'] = (el) => applyPreset(el.dataset.key === 'out' ? 'none' : 'all');
  A['rv-preset'] = (el) => applyPreset(el.dataset.key);
  A['rv-device'] = (el) => {
    S.device = el.dataset.key;
    S.session = null;
    S.ctlBy = {};
    S.modals = [];
    savePrefs();
    renderReview();
    MF.renderShell();
  };
  // 直接造出“被控中”：本机远控着第一台设备（窗口在后台），或别的设备正在远控它
  A['rv-ctl'] = (el) => {
    const k = el.dataset.key;
    const d = MF.DEVICES[0];
    if (k !== 'none' && !MF.visibleDevices().includes(d)) applyPreset('all');
    S.modals = [];
    S.session = null;
    S.ctlBy = {};
    S.ctlOpen = k !== 'none';
    if (k === 'other') S.ctlBy[d.id] = [{ name: S.device === 'phone' ? MF.LOCAL.name : 'Redmi K60', path: 'Tailscale 直连', start: Date.now() - 12 * 60e3 - 8e3 }];
    if (k !== 'none') {
      if (S.device === 'desktop') S.dview = 'device:' + d.id;
      else {
        S.tab = 'devices';
        S.detail = d.id;
      }
    }
    if (k === 'local') {
      const l = MF.lines().filter((x) => x.ok && d.via.includes(x.srcKey)).sort((a, b) => a.base - b.base)[0];
      MF.openSession({ name: d.name, deviceId: d.id, path: MF.pathOf(l), lineId: l.id, relay: false, lat: l.base }, { min: true, ago: 3 * 60e3 + 26e3 });
    }
    renderReview();
    MF.renderShell();
  };
  A['rv-theme'] = (el) => MF.setTheme(el.dataset.key);
  A['rv-motion'] = (el) => {
    S.motion = el.dataset.key === 'on';
    savePrefs();
    renderReview();
    $('.screen').dataset.motion = el.dataset.key;
  };
  A['rv-partner'] = (el) => {
    S.partnerId = el.dataset.key;
    MF.closeAll();
    MF.setTab('assist');
    renderReview();
  };
  // 选好这次扫到哪种码，直接打开扫一扫（手机横屏远控时没有这个入口，只记下选择）
  A['rv-scan'] = (el) => {
    S.scanKind = el.dataset.key;
    renderReview();
    if (S.session && !S.session.min) return;
    MF.closeAll();
    A.scan();
  };
  A['rv-guide'] = () => MF.guide.reset();
  A.tab = (el) => MF.setTab(el.dataset.tab);

  /* —— 事件 —— */
  document.addEventListener('click', (e) => {
    const scrim = e.target.closest('[data-scrim]');
    if (scrim && e.target === scrim) return MF.close();
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = A[el.dataset.act];
    // 弹出菜单里的项：先收起菜单再执行（标了 data-keep 的除外）
    if (el.closest('.popover') && !el.hasAttribute('data-keep') && MF.top() && MF.top().type === 'pop') MF.close();
    if (fn) fn(el, e);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && MF.top()) return MF.close();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-act]')) {
      e.preventDefault();
      e.target.click();
    }
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.bind) {
      S[t.dataset.bind] = t.value;
      const btn = document.querySelector('[data-ready-btn]');
      if (btn) btn.disabled = S.partnerId.replace(/\s/g, '').length < 6;
    } else if (t.dataset.mbind && MF.top()) {
      MF.top()[t.dataset.mbind] = t.value;
    }
  });

  /* —— 按视口等比缩放外框 —— */
  function fit() {
    const stage = $('#stage');
    const frame = $('#fit').firstElementChild;
    if (!frame) return;
    const pad = 48;
    const k = Math.min(1, (stage.clientWidth - pad) / frame.offsetWidth, (stage.clientHeight - pad) / frame.offsetHeight);
    $('#fit').style.transform = `translate(-50%, -50%) scale(${Math.max(0.3, k)})`;
  }

  window.addEventListener('resize', fit);

  /* —— 启动 —— */
  loadPrefs();
  const fromHash = location.hash.slice(1);
  if (TABS.some((t) => t.key === fromHash)) S.tab = fromHash;
  else S.tab = 'devices';
  document.documentElement.dataset.theme = S.theme;
  for (let i = 0; i < 20; i++) sample();
  renderReview();
  MF.renderShell();
  setInterval(() => {
    if (MF.measuring) return;
    sample();
    patchLatency();
  }, 4000);
})(window.MF);
