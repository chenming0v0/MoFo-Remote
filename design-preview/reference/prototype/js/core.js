// 状态、线路与延迟、登录身份、弹层栈、提示条
window.MF = window.MF || {};

(function (MF) {
  const S = (MF.state = {
    device: 'phone',
    theme: 'dark',
    motion: true,
    preset: 'all',
    tab: 'servers',
    auth: MF.seed('all'),
    display: 'auto', // 「我的」页显示哪个身份：auto = 官方 > 自有服务器 > TS
    route: { mode: 'auto', id: null },
    collapsed: {},
    filter: 'all',
    detail: null, // 我的设备里打开的设备详情
    partnerId: '',
    host: { allow: true, id: '590 276 318', code: 'k7m2q9', show: false },
    recent: MF.SEED_RECENT.map((r) => ({ ...r })),
    favorites: MF.SEED_FAVORITES.map((f) => ({ ...f })),
    modals: [],
  });

  MF.cur = {}; // 线路 id → 当前显示的延迟（在 base 附近抖动）
  MF.hist = {}; // 线路 id → 最近若干次采样，画迷你折线
  MF.measuring = false;
  MF.actions = {};

  MF.esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  MF.fpGroups = (fp) => String(fp).replace(/[^0-9A-F]/gi, '').toUpperCase().match(/.{1,4}/g) || [];
  MF.hostOf = (url) => String(url).replace(/^https?:\/\//, '').replace(/\/.*$/, '');

  /* —— 线路 —— */
  MF.lines = function () {
    const a = S.auth;
    const out = [];
    MF.officialLines.forEach((l) => out.push({ ...l, src: 'official', srcKey: 'official', ok: a.official.loggedIn }));
    a.servers.forEach((s) =>
      out.push({
        id: 'srv-' + s.id,
        name: s.name,
        sub: MF.hostOf(s.url) + (s.relay ? ' · 打洞 + 中继' : ' · 打洞'),
        base: s.base,
        src: 'server',
        srcKey: 'server:' + s.id,
        ok: s.loggedIn && s.online,
        offline: !s.online,
        server: s,
      }),
    );
    MF.tsLines.forEach((l) => out.push({ ...l, src: 'ts', srcKey: 'ts', ok: a.ts.loggedIn }));
    return out;
  };

  MF.line = (id) => MF.lines().find((l) => l.id === id) || null;

  // 自动：按测得的平均延迟选最快的一条（抖动不影响选择，避免卡片来回跳）
  MF.autoLine = function (filter) {
    const list = MF.lines().filter((l) => l.ok && (!filter || filter(l)));
    list.sort((x, y) => x.base - y.base);
    return list[0] || null;
  };

  MF.isAuto = function () {
    if (S.route.mode !== 'manual') return true;
    const l = MF.line(S.route.id);
    return !(l && l.ok);
  };

  MF.currentLine = () => (MF.isAuto() ? MF.autoLine() : MF.line(S.route.id));

  MF.lineMeta = function (l) {
    if (l.src === 'official') return l.sub.split(' · ')[0] + ' · 打洞直连 · 端到端加密';
    if (l.src === 'server') return (l.server.relay ? '打洞优先，失败走中继' : '仅打洞') + ' · 端到端加密';
    return (l.id === 'ts-direct' ? 'WireGuard 点对点' : 'DERP 中转') + ' · 端到端加密';
  };

  /* —— 延迟 —— */
  MF.latOf = (l) => (!l || !l.ok || l.base == null ? null : MF.cur[l.id] ?? l.base);
  MF.level = (ms) => (ms == null ? 'off' : ms <= 60 ? 'good' : ms <= 120 ? 'fair' : 'poor');
  MF.levelText = (lv) => ({ good: '流畅', fair: '一般', poor: '较差', off: '超时' })[lv];
  MF.bars = (lv) => `<span class="bars l${{ good: 3, fair: 2, poor: 1, off: 0 }[lv]}"><i></i><i></i><i></i></span>`;

  MF.latInner = function (l) {
    if (l.offline) return MF.bars('off') + '<span class="ms">超时</span>';
    const ms = MF.latOf(l);
    return MF.bars(MF.level(ms)) + `<span class="ms">${MF.measuring ? '测速中' : ms + ' ms'}</span>`;
  };

  MF.latClass = (l) => 'lat lv-' + (l.offline ? 'off' : MF.level(MF.latOf(l))) + (MF.measuring && !l.offline ? ' measuring' : '');

  MF.latHtml = (l) => (l.ok || l.offline ? `<span class="${MF.latClass(l)}" data-lat="${l.id}">${MF.latInner(l)}</span>` : '');

  /* —— 登录身份 —— */
  MF.identities = function () {
    const a = S.auth;
    const list = [];
    if (a.official.loggedIn)
      list.push({ key: 'official', kind: 'official', label: '官方服务器', name: a.official.account });
    a.servers
      .filter((s) => s.loggedIn)
      .forEach((s) => list.push({ key: 'server:' + s.id, kind: 'server', label: '自有服务器', name: s.name, extra: MF.hostOf(s.url) }));
    if (a.ts.loggedIn) list.push({ key: 'ts', kind: 'ts', label: 'Tailscale', name: a.ts.name, extra: a.ts.tailnet });
    return list;
  };

  MF.shownIdentity = function () {
    const ids = MF.identities();
    return (S.display !== 'auto' && ids.find((i) => i.key === S.display)) || ids[0] || null;
  };

  MF.srcOk = function (key) {
    const a = S.auth;
    if (key === 'official') return a.official.loggedIn;
    if (key === 'ts') return a.ts.loggedIn;
    const s = a.servers.find((x) => 'server:' + x.id === key);
    return !!(s && s.loggedIn);
  };

  MF.srcTag = function (key) {
    if (key === 'official') return '<span class="tag c-official">官方</span>';
    if (key === 'ts') return '<span class="tag c-ts">TS</span>';
    const s = S.auth.servers.find((x) => 'server:' + x.id === key);
    return `<span class="tag c-server">${MF.esc(s ? s.name : '自有')}</span>`;
  };

  /* —— 设备 —— */
  MF.visibleDevices = () => MF.DEVICES.filter((d) => d.via.some(MF.srcOk));

  /* —— 弹层栈 —— */
  MF.top = () => S.modals[S.modals.length - 1] || null;
  MF.open = (m) => {
    S.modals.push(m);
    MF.renderOverlay();
  };
  MF.close = () => {
    S.modals.pop();
    MF.renderOverlay();
  };
  MF.closeAll = () => {
    S.modals = [];
    MF.renderOverlay();
  };
  MF.update = (patch) => {
    Object.assign(MF.top(), patch);
    MF.renderOverlay();
  };

  /* —— 提示条 —— */
  let toastTimer = 0;
  MF.toast = function (msg) {
    const slot = document.getElementById('toast');
    if (!slot) return;
    slot.innerHTML = `<div class="toast">${MF.esc(msg)}</div>`;
    clearTimeout(toastTimer);
    // 停留一会儿后先淡出再移除
    toastTimer = setTimeout(() => {
      const t = slot.firstElementChild;
      if (t) t.classList.add('out');
      toastTimer = setTimeout(() => (slot.innerHTML = ''), 300);
    }, 2000);
  };
})(window.MF);
