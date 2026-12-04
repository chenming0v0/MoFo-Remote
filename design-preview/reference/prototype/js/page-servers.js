// 服务器页：当前线路卡（点开选线路）、登录、我的服务器
window.MF = window.MF || {};
MF.pages = MF.pages || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;

  MF.sparkPaths = function (id) {
    const h = MF.hist[id] || [];
    if (h.length < 2) return '';
    const W = 300;
    const H = 58;
    const max = Math.max(...h) * 1.12;
    const min = Math.min(...h) * 0.88;
    const pts = h.map((v, i) => [(i / (h.length - 1)) * W, H - 6 - ((v - min) / (max - min || 1)) * (H - 20)]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    return (
      '<defs><linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      `<path d="${line} L${W} ${H} L0 ${H} Z" fill="url(#spark-fill)"/>` +
      `<path d="${line}" fill="none" stroke="#fff" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`
    );
  };

  MF.heroLatInner = function (l) {
    const lv = MF.level(MF.latOf(l));
    return `${MF.bars(lv)}<b>${MF.measuring ? '--' : MF.latOf(l)}</b><span class="unit">ms</span><em>${MF.measuring ? '测速中' : MF.levelText(lv)}</em>`;
  };

  MF.heroHtml = function () {
    const l = MF.currentLine();
    const bg = `<div class="rc-bg"><img src="${MF.IMG.landscape}" alt="" draggable="false"></div>`;
    if (!l) {
      const signed = MF.identities().length > 0;
      return `<div class="route-card sink" role="button" tabindex="0" data-src="none" data-act="${signed ? 'open-route' : 'login-pick'}">${bg}
        <div class="rc-head"><span>默认线路</span></div>
        <div class="glass">
          <div class="rc-empty"><b>暂无可用线路</b>登录官方账号、添加自己的服务器或登录 Tailscale 后即可选择</div>
          <div class="g-bot"><span></span><span class="rc-switch">${signed ? '查看' : '去登录'} ${ic('chev-r', 16, 2)}</span></div>
        </div>
      </div>`;
    }
    const lv = MF.level(MF.latOf(l));
    return `<div class="route-card sink" role="button" tabindex="0" data-src="${l.src}" data-act="open-route">${bg}
      <div class="rc-head"><span>默认线路${MF.isAuto() ? ' · 自动' : ''}</span><span class="rc-live"><i></i>实时</span></div>
      <div class="glass">
        <svg class="spark" viewBox="0 0 300 58" preserveAspectRatio="none" data-spark="${l.id}">${MF.sparkPaths(l.id)}</svg>
        <div class="g-top"><b class="rc-name">${esc(l.name)}</b><span class="rc-chip">${MF.SOURCES[l.src].label}</span></div>
        <div class="rc-meta">${MF.lineMeta(l)}</div>
        <div class="g-bot">
          <div class="rc-lat lv-${lv}${MF.measuring ? ' measuring' : ''}" data-hero-lat="${l.id}">${MF.heroLatInner(l)}</div>
          <span class="rc-switch">切换线路 ${ic('chev-r', 16, 2)}</span>
        </div>
      </div>
    </div>`;
  };

  function loginRow(kind) {
    const a = S.auth;
    const src = MF.SOURCES[kind];
    let title;
    let sub;
    let on;
    if (kind === 'official') {
      on = a.official.loggedIn;
      title = '官方服务器';
      sub = on ? `${esc(a.official.account)} · 公益后端，永不收费` : '未登录 · 使用官方账号登录';
    } else {
      on = a.ts.loggedIn;
      title = 'Tailscale';
      sub = on ? `${esc(a.ts.name)} · ${esc(a.ts.tailnet)}` : '未登录 · 登录后数秒接入 Tailnet';
    }
    const end = on ? `<span class="tag ${src.cls}">已登录</span><span class="chev">${ic('chev-r', 18)}</span>` : '<span class="mini-btn">登录</span>';
    const act = on ? kind + '-detail' : 'login-' + kind;
    return `<button class="row" data-act="${act}">
      <span class="src-sq ${on ? src.cls : 'c-off'}">${ic(src.icon, 18, 2)}</span>
      <span class="row-main"><span class="row-title">${title}</span><span class="row-sub">${sub}</span></span>
      <span class="row-end">${end}</span>
    </button>`;
  }

  function serverRow(s) {
    const l = MF.line('srv-' + s.id);
    const state = !s.loggedIn ? '未登录' : !s.online ? '离线' : s.relay ? '中继可用' : '仅打洞';
    const end = s.loggedIn ? MF.latHtml(l) : '<span class="mini-btn">登录</span>';
    return `<button class="row" data-act="server-detail" data-id="${s.id}">
      <span class="src-sq ${s.loggedIn && s.online ? 'c-server' : 'c-off'}">${ic(MF.SOURCES.server.icon, 18, 2)}</span>
      <span class="row-main"><span class="row-title">${esc(s.name)}</span><span class="row-sub">${esc(MF.hostOf(s.url))} · ${state}</span></span>
      <span class="row-end">${end}<span class="chev">${ic('chev-r', 18)}</span></span>
    </button>`;
  }

  MF.pages.servers = function () {
    const servers = S.auth.servers;
    return `
      <div class="large-title"><h2>服务器</h2>
        <button class="pill-btn sink" data-act="add-server">${ic('plus', 18, 2)}添加</button>
      </div>
      ${MF.heroHtml()}
      <div class="small-title"><span>登录</span></div>
      <div class="card">${loginRow('official')}${loginRow('ts')}</div>
      <div class="small-title"><span>我的服务器${servers.length ? ' ' + servers.length : ''}</span></div>
      <div class="card">
        ${servers.map(serverRow).join('')}
        <button class="row" data-act="add-server">
          <span class="src-sq c-off" style="--c:var(--surface-3);color:var(--on-surface)">${ic('plus', 18, 2)}</span>
          <span class="row-main"><span class="row-title">添加服务器</span><span class="row-sub">粘贴 TUI 输出的地址和证书指纹，或扫码</span></span>
          <span class="row-end"><span class="chev">${ic('chev-r', 18)}</span></span>
        </button>
      </div>
    `;
  };
})(window.MF);
