// 远控会话。桌面端是独立的远控窗口（仿 UU：标签栏 + 控制中心，多一项“线路”，远控中可以随时换线路）；
// 手机端是横屏远控画面（phone-session.js）。窗口最小化 / 小窗后，设备页显示“被控中”。
window.MF = window.MF || {};
MF.pops = MF.pops || {};
MF.modals = MF.modals || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;
  S.session = null; // 本机发起的远控
  S.ctlBy = {}; // 设备 id → 别的设备正在远控它（评审面板里模拟）：[{ name, path, start }]
  S.ctlOpen = false; // “被控中”横幅是否展开
  let winIntro = false; // 远控窗口刚打开 / 恢复：放大入场只播这一次

  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (ms) => {
    const t = Math.floor(ms / 1000);
    return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map(pad).join(':');
  };
  MF.fmtDur = fmt;
  MF.clock = () => {
    const d = new Date();
    return `${d.getHours()}:${pad(d.getMinutes())}`;
  };

  // 自定义码率 2–500 Mbps：跨度大，滑块走对数刻度（低码率调得细，高码率走得快），数值取整到好读的档位
  const BR = { min: 2, max: 500 };
  MF.bitrate = {
    of(pos) {
      const m = BR.min * (BR.max / BR.min) ** (pos / 100);
      const step = m < 50 ? 1 : m < 200 ? 5 : 10;
      return Math.round(m / step) * step;
    },
    // 滑块的属性：位置 0–100，对应 2–500 Mbps
    attrs: (m) => `min="0" max="100" step="0.1" value="${((100 * Math.log(m / BR.min)) / Math.log(BR.max / BR.min)).toFixed(1)}"`,
  };

  // 设备会话：可在它绑定账号的线路里切换；伙伴会话（跨服务器转交）路径由服务器决定
  MF.sessionLines = function () {
    const s = S.session;
    if (!s.deviceId) return [];
    const d = MF.DEVICES.find((x) => x.id === s.deviceId);
    return MF.lines().filter((l) => l.ok && d.via.includes(l.srcKey));
  };

  MF.sessionLat = () => {
    const s = S.session;
    return s.lineId ? MF.latOf(MF.line(s.lineId)) : s.lat;
  };

  MF.sessionStats = function () {
    const s = S.session;
    return [
      fmt(Date.now() - s.start),
      `UDP ${s.relay ? '中转' : '打洞直连'}`,
      esc(s.path.name),
      `${s.fps} fps`,
      // 示例数据：用自定义码率时，实际码率跟着设定值走（在它的四五成上下浮动）
      `${(s.qmode === 'custom' ? s.bitrate * (0.37 + Math.random() * 0.19) : 5.2 + Math.random() * 2.6).toFixed(1)} Mbps`,
      `${MF.sessionLat()} ms`,
      '0.0% loss',
      s.res,
      ...(S.device === 'phone' ? ['Wi-Fi'] : []),
    ].join('<br>');
  };

  MF.renderSession = function () {
    const slot = document.getElementById('session-slot');
    if (!slot) return;
    if (S.device === 'phone') return MF.ps.render();
    const s = S.session;
    if (!s || s.min) {
      slot.innerHTML = '';
      return;
    }
    const lv = MF.level(MF.sessionLat());
    slot.innerHTML = `<div class="session${winIntro ? ' intro' : ''}">
      <div class="ss-bar">
        <span class="tb-logo"></span>
        <span class="ss-tab">${ic('shield', 15, 1.8)}<span>${esc(s.name)}</span><button data-act="ss-exit" aria-label="退出远控">${ic('close', 13, 2)}</button></span>
        <button class="ss-add" data-act="stub" data-title="新建标签">${ic('plus', 16, 2)}</button>
        <span class="ss-net lv-${lv}" data-ss-net>${MF.bars(lv)}<span data-ss-time>${fmt(Date.now() - s.start)}</span></span>
        <span class="ss-right">
          <button class="tb-btn" data-act="stub" data-title="语音">${ic('mic', 18, 1.7)}</button>
          <button class="ss-cc" data-act="pop" data-pop="cc">${ic('sliders', 17, 1.7)}控制中心</button>
          <span class="win-ctl"><span data-act="ss-min" title="最小化">${ic('min', 14)}</span><span>${ic('max', 13)}</span><span data-act="ss-exit" title="退出远控">${ic('close', 14)}</span></span>
        </span>
      </div>
      <div class="ss-screen">
        <img src="${MF.IMG.landscape}" alt="" draggable="false">
        <div class="ss-taskbar"><i></i><i></i><i></i><i></i><i></i><span class="ss-clock">${MF.clock()}</span></div>
        <div class="ss-stats" data-ss-stats>${MF.sessionStats()}</div>
      </div>
    </div>`;
    winIntro = false;
  };

  // 每秒刷新：远控计时、数据、“被控中”里各条远控的时长
  function tick() {
    document.querySelectorAll('[data-since]').forEach((el) => (el.textContent = fmt(Date.now() - +el.dataset.since)));
    const s = S.session;
    if (!s) return;
    document.querySelectorAll('[data-ss-time]').forEach((t) => (t.textContent = fmt(Date.now() - s.start)));
    const st = document.querySelector('[data-ss-stats]');
    if (st) st.innerHTML = MF.sessionStats();
    const net = document.querySelector('[data-ss-net]');
    if (net) {
      const lv = MF.level(MF.sessionLat());
      net.className = 'ss-net lv-' + lv;
      net.firstElementChild.outerHTML = MF.bars(lv);
    }
  }
  setInterval(tick, 1000);

  // info: { name, deviceId, path, lineId, relay, lat }
  // opts: { min, ago } 评审面板直接造一个在后台运行的会话；{ ui } 手机远控画面的初始开关（如观看模式）
  MF.openSession = function (info, opts = {}) {
    S.session = { ...info, start: Date.now() - (opts.ago || 0), quality: '超清', qmode: 'preset', bitrate: 20, fps: 60, view: '自适应', min: !!opts.min, res: S.device === 'phone' ? '1080P' : '2K' };
    MF.renderReview();
    if (S.device === 'phone') {
      MF.ps.reset(opts.ui);
      return MF.renderShell();
    }
    winIntro = true;
    MF.renderSession();
    MF.renderNav();
    MF.renderPage();
  };

  MF.endSession = function (msg = '已退出远控') {
    S.session = null;
    MF.closeAll();
    if (S.device === 'phone') MF.renderShell();
    else {
      MF.renderSession();
      MF.refresh();
    }
    MF.renderReview();
    MF.toast(msg);
  };

  /* —— 被控中：本机（会话在后台也算）+ 别的设备 —— */
  MF.controllers = function (d) {
    const list = [];
    const s = S.session;
    if (s && s.deviceId === d.id) list.push({ local: true, name: '本机', path: s.relay ? s.path.name + ' 中转' : s.path.name, start: s.start });
    (S.ctlBy[d.id] || []).forEach((c, i) => list.push({ ...c, i }));
    return list;
  };

  MF.ctlBar = function (d) {
    const list = MF.controllers(d);
    if (!list.length) return '';
    const others = list.filter((c) => !c.local).map((c) => c.name);
    const who = list[0].local ? (others.length ? `本机和 ${others.join('、')}` : '本机') : others.join('、');
    const text = `${who}${/[ -~]$/.test(who) ? ' ' : ''}正在控制${d.os === 'win' ? '此电脑' : '此设备'}`;
    const me = S.device === 'phone' ? '这台手机' : MF.LOCAL.name;
    const rows = list
      .map(
        (c) => `<div class="ctl-row"><span class="ctl-who">${c.local ? `本机（${esc(me)}）` : esc(c.name)}</span>
          <span class="ctl-meta">经 ${esc(c.path)} · <span class="num" data-since="${c.start}">${fmt(Date.now() - c.start)}</span></span>
          <button class="link" data-act="ctl-stop" data-id="${d.id}" data-i="${c.local ? -1 : c.i}">断开</button></div>`,
      )
      .join('');
    return `<div class="ctl-bar${S.ctlOpen ? ' open' : ''}">
      <div class="ctl-main">
        <span class="ctl-ic">${ic('cast', 20, 1.8)}</span>
        <span class="ctl-t"><b>被控中</b><i class="ctl-sep"></i><span class="ctl-text">${esc(text)}</span></span>
        <button class="ctl-btn" data-act="ctl-stop-all" data-id="${d.id}">${S.device === 'phone' ? '全部断开' : '断开所有远控'}</button>
        <button class="ctl-more" data-act="ctl-more" aria-label="${S.ctlOpen ? '收起' : '展开'}">${ic('chev-d', 18, 2)}</button>
      </div>
      ${S.ctlOpen ? `<div class="ctl-list">${rows}</div>` : ''}
    </div>`;
  };

  // 本机正在远控（窗口在后台）时盖在画面上的提示
  MF.ctlCover = (act, label) =>
    `<div class="ctl-cover">${ic('cast', 40, 1.5)}<span>已建立远程连接</span><button class="btn btn-primary" data-act="${act}">${label}</button></div>`;

  /* —— 通用确认框 —— */
  MF.modals.confirm = (m) => `<div class="dlg-title">${esc(m.title)}</div><div class="dlg-desc">${esc(m.desc)}</div>
    <div class="btn-row"><button class="btn btn-secondary" data-act="close">取消</button><button class="btn ${m.danger ? 'btn-danger' : 'btn-primary'}" data-act="confirm-ok">${esc(m.ok)}</button></div>`;
  MF.confirm = (title, desc, ok, run, danger = true) => MF.open({ type: 'confirm', title, desc, ok, run, danger });
  A['confirm-ok'] = () => {
    const m = MF.top();
    MF.close();
    m.run();
  };

  /* —— 控制中心 —— */
  const mark = (on) => (on ? ic('check', 16, 2.2) : '<span class="pop-blank"></span>');
  MF.pops.cc = {
    align: 'right',
    cls: 'cc',
    html() {
      const s = S.session;
      const ls = MF.sessionLines();
      const custom = s.qmode === 'custom';
      const radio = (key, val, label, on = String(s[key]) === String(val)) => `<button class="pop-item" data-act="ss-set" data-key="${key}" data-val="${val}">${mark(on)}<span>${label}</span></button>`;
      const sub = (icon, label, inner, hint = '') =>
        `<div class="cc-item has-sub" data-cc="${icon}">${ic(icon, 18, 1.7)}<span>${label}</span>${hint ? `<span class="pop-end">${hint}</span>` : ''}<span class="cc-arr">${ic('chev-r', 14, 2)}</span><div class="cc-sub popover">${inner}</div></div>`;
      const lineMenu = ls.length
        ? `<div class="pop-sec">${s.relay ? '当前走中转' : '当前打洞直连'}，选一条换过去</div>` +
          ls.map((l) => `<button class="pop-item" data-act="ss-line" data-id="${l.id}">${mark(s.lineId === l.id)}<span>${esc(l.name)}</span><span class="pop-end">${MF.latHtml(l)}</span></button>`).join('')
        : `<div class="pop-empty">这次经 ${esc(s.path.name)}（${esc(s.path.label)}）连接，线路由服务器决定</div>`;
      // 画质：选预设档位，或者自己定码率（点那一行或拖滑块都算选中，菜单不收起）
      const quality =
        ['自动（高清）', '原画', '超清', '高清'].map((q) => radio('quality', q, q, !custom && s.quality === q)).join('') +
        `<button class="pop-item" data-act="ss-bitrate" data-keep>${mark(custom)}<span>自定义码率</span><span class="pop-end">${s.bitrate} Mbps</span></button>
        <div class="pop-slider wide"><input type="range" ${MF.bitrate.attrs(s.bitrate)} data-ss-range aria-label="码率"></div>
        <div class="pop-sep"></div>` +
        [144, 90, 60, 30].map((f) => radio('fps', f, f + ' 帧')).join('');
      return (
        sub('route', '线路', lineMenu, esc(s.path.name)) +
        sub('image', '画质', quality, custom ? s.bitrate + ' Mbps' : s.quality) +
        sub('window', '窗口', ['自适应', '实际大小 1:1', '小窗模式'].map((v) => radio('view', v, v)).join('')) +
        sub('volume', '声音', `<div class="pop-slider">${ic('volume', 16, 1.7)}<span>音量</span><input type="range" value="80" aria-label="音量"></div>`) +
        sub(
          'shield',
          '安全',
          [
            ['lockAfter', '远控结束后被控端自动锁屏'],
            ['mute', '被控端静音运行'],
            ['privacy', '防窥：关闭被控端显示屏'],
          ]
            .map(([k, t]) => `<button class="pop-item" data-act="ss-pref" data-key="${k}">${mark(S.prefs[k])}<span>${t}</span></button>`)
            .join(''),
        ) +
        sub('cube', '工具', `<button class="pop-item" data-act="stub" data-title="文件传输">${ic('folder', 18, 1.7)}<span>文件传输</span></button><button class="pop-item" data-act="stub" data-title="观看模式">${ic('play', 18, 1.7)}<span>启用观看模式</span></button>`) +
        `<button class="pop-item" data-act="stub" data-title="全屏">${ic('expand', 18, 1.7)}<span>全屏</span><span class="pop-end">Ctrl+Alt+F</span></button>
        <button class="pop-item" data-act="ss-min">${ic('min', 18, 1.7)}<span>最小化到后台</span></button>
        <div class="pop-sep"></div>
        <button class="pop-item danger" data-act="ss-exit">${ic('exit', 18, 1.7)}<span>退出远控</span></button>`
      );
    },
  };

  /* —— 动作 —— */
  A['ss-exit'] = () => MF.endSession();
  // 最小化：远控继续在后台跑，回到主窗口能看到“被控中”
  A['ss-min'] = () => {
    const s = S.session;
    s.min = true;
    MF.closeAll();
    MF.renderSession();
    if (s.deviceId && MF.visibleDevices().some((d) => d.id === s.deviceId)) MF.setView('device:' + s.deviceId);
    else MF.refresh();
    MF.toast('远控窗口已最小化，远控仍在进行');
  };
  A['ss-restore'] = () => {
    S.session.min = false;
    MF.closeAll();
    if (S.device === 'phone') return MF.renderShell();
    winIntro = true;
    MF.renderSession();
  };
  A['ss-line'] = (el) => {
    const s = S.session;
    const l = MF.line(el.dataset.id);
    const d = MF.DEVICES.find((x) => x.id === s.deviceId);
    // 打不通的设备走官方线路会失败（官方不中转），保持原线路
    if (d.nat === 'hard' && l.src === 'official') return MF.toast(`${l.name} 打洞失败，官方线路不提供中转，保持 ${s.path.name}`);
    Object.assign(s, { lineId: l.id, path: MF.pathOf(l), relay: d.nat === 'hard' && l.src === 'server' });
    MF.renderSession();
    MF.toast(`已切换到 ${l.name}${s.relay ? '（中转）' : ''}，画面没有中断`);
  };
  A['ss-set'] = (el) => {
    const { key, val } = el.dataset;
    S.session[key] = key === 'fps' ? +val : val;
    if (key === 'quality') S.session.qmode = 'preset';
    MF.renderSession();
  };
  // 用自定义码率：原地改菜单上的勾选和数字，不重绘（重绘会打断拖动、收起子菜单）
  function setBitrate(menu, v = S.session.bitrate) {
    Object.assign(S.session, { qmode: 'custom', bitrate: v });
    menu.querySelectorAll('[data-key="quality"] > :first-child').forEach((m) => (m.outerHTML = mark(false)));
    const row = menu.querySelector('[data-act="ss-bitrate"]');
    row.firstElementChild.outerHTML = mark(true);
    row.lastElementChild.textContent = v + ' Mbps';
    menu.parentElement.querySelector('.pop-end').textContent = v + ' Mbps'; // 一级菜单「画质」右边的当前值
  }
  A['ss-bitrate'] = (el) => setBitrate(el.closest('.cc-sub'));
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset && 'ssRange' in t.dataset && S.session) setBitrate(t.closest('.cc-sub'), MF.bitrate.of(+t.value));
  });
  A['ss-pref'] = (el) => {
    S.prefs[el.dataset.key] = !S.prefs[el.dataset.key];
  };

  A['ctl-more'] = () => {
    S.ctlOpen = !S.ctlOpen;
    MF.renderPage();
  };
  function stopOne(id, i) {
    if (i < 0) return MF.endSession('已断开本机的远控');
    S.ctlBy[id].splice(i, 1);
    MF.refresh();
    MF.renderReview();
    MF.toast('已断开这条远控');
  }
  A['ctl-stop'] = (el) => {
    const d = MF.DEVICES.find((x) => x.id === el.dataset.id);
    const i = +el.dataset.i;
    const name = i < 0 ? '本机' : S.ctlBy[d.id][i].name;
    MF.confirm(`断开${name === '本机' ? '本机的' : ` ${name} 的`}远控？`, `${d.name} 上的这条远控会立即结束`, '断开', () => stopOne(d.id, i));
  };
  A['ctl-stop-all'] = (el) => {
    const d = MF.DEVICES.find((x) => x.id === el.dataset.id);
    MF.confirm('断开所有远控？', `正在远控 ${d.name} 的 ${MF.controllers(d).length} 个连接都会立即结束`, '全部断开', () => {
      delete S.ctlBy[d.id];
      if (S.session && S.session.deviceId === d.id) return MF.endSession('已断开所有远控');
      MF.refresh();
      MF.renderReview();
      MF.toast('已断开所有远控');
    });
  };
})(window.MF);
