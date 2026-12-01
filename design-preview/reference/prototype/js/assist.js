// 远程协助：用伙伴的设备 ID + 验证码发起远控。
// 伙伴可能在官方服务器，也可能只在对方自建的服务器上；按双方的登录情况决定怎么连。
window.MF = window.MF || {};
MF.pages = MF.pages || {};
MF.modals = MF.modals || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;

  const norm = (id) => String(id || '').replace(/\s/g, '');
  const fmtId = (id) => norm(id).replace(/(\d{3})(?=\d)/g, '$1 ');
  const field = (label, key, value, attrs = '', cls = '') =>
    `<div class="field"><label>${label}</label><input class="input ${cls}" data-mbind="${key}" value="${esc(value)}" autocomplete="off" ${attrs}></div>`;

  // 本机设备 ID 由谁分配：官方 > 自有服务器；只登录 TS 或没登录时没有设备 ID
  function hostHome() {
    if (S.auth.official.loggedIn) return '官方服务器';
    const s = S.auth.servers.find((x) => x.loggedIn);
    return s ? s.name : null;
  }

  const myFedServer = () => S.auth.servers.find((s) => s.loggedIn && s.online && s.fed) || null;
  const findPartner = (id) => MF.PARTNERS.find((p) => norm(p.id) === norm(id)) || { id: fmtId(id), home: 'official', name: '' };
  MF.hostHome = hostHome;
  MF.fmtId = fmtId;

  // 双方不在同一台服务器时：开了「接受官方转交」的自建服务器负责打洞，打不通由它中转；官方只转交申请
  function plan(p) {
    const official = S.auth.official.loggedIn;
    if (p.home === 'official') {
      if (official) return { kind: 'official' };
      const mine = myFedServer();
      return mine ? { kind: 'fed-mine', server: mine } : { kind: 'need-official' };
    }
    if (p.home === 'fed' && official) return { kind: 'fed-theirs' };
    return { kind: 'need-key' };
  }

  const flow = (nodes) =>
    `<div class="path-flow">${nodes
      .map((n, i) => `${i ? `<span class="pf-arrow">${ic('chev-r', 14, 2)}</span>` : ''}<span class="pf-node${n.hl ? ' hl' : ''}">${esc(n.t)}<small>${esc(n.s)}</small></span>`)
      .join('')}</div>`;

  /* —— 页面 —— */
  MF.pages.assist = function () {
    const signed = MF.identities().length > 0;
    const ready = norm(S.partnerId).length >= 6;
    const home = hostHome();
    const h = S.host;
    const start = signed
      ? `<button class="btn btn-primary" data-act="assist-start" data-ready-btn${ready ? '' : ' disabled'}>开始远控</button>`
      : '<button class="btn btn-primary" data-act="login-pick">登录后开始远控</button>';

    let host;
    if (!home) {
      host = `<div class="host-empty">${
        signed
          ? '只登录 Tailscale 时没有设备 ID，需要官方账号或自己的服务器来分配。'
          : '登录后会给本机分配设备 ID，对方用设备 ID 和验证码就能远控本机。'
      }</div>`;
    } else {
      host = `<div class="host-rows">
          <div class="host-row"><div class="hr-main"><small>本机设备 ID</small><b class="num">${h.id}</b></div>
            <button class="icon-btn" data-act="copy-id" aria-label="复制设备 ID">${ic('copy', 20)}</button></div>
          <div class="host-row"><div class="hr-main"><small>验证码</small><b class="num">${h.show ? esc(h.code) : '••••••'}</b></div>
            <button class="icon-btn" data-act="toggle-code" aria-label="显示验证码">${ic(h.show ? 'eye-off' : 'eye', 20)}</button>
            <button class="icon-btn" data-act="refresh-code" aria-label="刷新验证码">${ic('refresh', 20)}</button></div>
        </div>
        <div class="host-tip">${h.allow ? `设备 ID 由 ${esc(home)} 分配，把它和验证码告诉对方即可。` : '已关闭，其他设备无法远控本机。'}</div>`;
    }

    return `
      <div class="large-title"><h2>远程协助</h2></div>
      <div class="assist-card">
        <h3>远控伙伴设备</h3>
        <p>通过伙伴设备的【设备 ID】及【验证码】发起远程控制</p>
        <div class="field"><label>伙伴的设备 ID</label>
          <input class="input num" data-bind="partnerId" inputmode="numeric" autocomplete="off" placeholder="请输入设备 ID" value="${esc(S.partnerId)}"></div>
        ${start}
        <div class="assist-links">
          <button class="link" data-act="recent">最近连接</button><span class="sep"></span>
          <button class="link" data-act="favorites">收藏设备</button>
        </div>
      </div>
      <div class="assist-card${h.allow && home ? '' : ' disabled'}">
        <h3>允许远控本机${home ? `<button class="switch${h.allow ? ' on' : ''}" data-act="toggle-host" aria-label="允许远控本机"></button>` : ''}</h3>
        ${host}
      </div>`;
  };

  /* —— 查找伙伴 → 决定路径 → 输入验证码 —— */
  MF.modals.assist = (m) => {
    if (m.stage === 'lookup') {
      return `<div class="dlg-title">查找伙伴设备</div>
        <div class="dlg-desc">${esc(fmtId(m.id))}</div>
        <div class="waiting"><span class="spin" style="color:var(--primary)">${ic('refresh', 22, 2)}</span><span>正在查它登录在哪台服务器…</span></div>
        <div class="btn-row"><button class="btn btn-secondary" data-act="close">取消</button></div>`;
    }
    const p = findPartner(m.id);
    const pl = plan(p);
    const homeTag = p.home === 'official' ? '<span class="tag c-official">伙伴在官方服务器</span>' : `<span class="tag c-server">伙伴在对方自建的 ${esc(p.server)}</span>`;
    let body = '';
    let canGo = true;

    if (pl.kind === 'official') {
      const lines = MF.lines().filter((l) => l.src === 'official');
      if (!lines.some((l) => l.id === m.pick)) {
        const cur = MF.currentLine();
        m.pick = cur && cur.src === 'official' ? cur.id : lines.slice().sort((a, b) => a.base - b.base)[0].id;
      }
      const fast = lines.slice().sort((a, b) => a.base - b.base)[0];
      body = `<div class="dlg-section">选择线路</div>${lines.map((l) => MF.optRow(l, m.pick, fast, 'as-pick')).join('')}`;
    } else if (pl.kind === 'fed-theirs') {
      body =
        flow([{ t: '你', s: '官方账号' }, { t: '官方', s: '只转交申请' }, { t: p.server, s: '打洞 / 中转', hl: true }, { t: '伙伴', s: '自建账号' }]) +
        `<div class="notice">官方只转交连接申请，打洞和中转都由 ${esc(p.server)} 负责。</div>
         <div class="dlg-section">${esc(p.server)} 的证书指纹（第一次连请和对方核对）</div>
         <div class="fp-box">${MF.fpGroups(p.fp).map((g) => `<span>${g}</span>`).join('')}</div>`;
    } else if (pl.kind === 'fed-mine') {
      const name = pl.server.name;
      body =
        flow([{ t: '你', s: '自建账号' }, { t: name, s: '打洞 / 中转', hl: true }, { t: '官方', s: '只转交申请' }, { t: '伙伴', s: '官方账号' }]) +
        `<div class="notice">官方只转交连接申请，打洞和中转都由你的 ${esc(name)} 负责。</div>`;
    } else if (pl.kind === 'need-official') {
      canGo = false;
      body = `<div class="notice">伙伴在官方服务器，登录官方账号或让自己的服务器接受官方转交后才能连。</div>
        <div class="btn-row"><button class="btn btn-secondary" data-act="go-servers">去开转交</button><button class="btn btn-primary" data-act="login-official">登录官方账号</button></div>`;
    } else {
      body = `<div class="notice">${
        p.home === 'fed' ? `你没登录官方账号，请对方把 ${esc(p.server)} 的地址和访问密钥发给你。` : `${esc(p.server)} 没开官方转交，请对方把它的地址和访问密钥发给你。`
      }</div>
        <div style="height:12px"></div>
        ${field('对方服务器地址', 'url', m.url, 'placeholder="https://"')}
        ${field('访问密钥', 'key', m.key, 'placeholder="对方在 TUI 里生成的访问密钥"', 'mono')}
        <div style="padding:0 24px 4px;font-size:14px"><button class="link" data-act="as-paste">粘贴对方发来的凭证</button>${
          p.home === 'fed' ? '<span style="color:var(--on-surface-2)"> · 或 </span><button class="link" data-act="login-official">登录官方账号，让官方转交</button>' : ''
        }</div>`;
    }

    const code = canGo
      ? `${field('验证码', 'code', m.code, 'maxlength="6" placeholder="向对方要 6 位验证码"', 'num')}
         ${m.err ? `<div class="field-err" style="padding:0 24px 6px">${esc(m.err)}</div>` : ''}
         <div class="btn-row" style="padding-top:6px"><button class="btn btn-secondary" data-act="close">取消</button><button class="btn btn-primary" data-act="as-go">连接</button></div>`
      : '';
    return `<div class="dlg-title">${p.name ? esc(p.name) : '伙伴设备'}</div>
      <div class="dlg-desc">${esc(fmtId(p.id))}<br><span style="display:inline-block;margin-top:8px">${homeTag}</span></div>
      <div class="dialog-body">${body}${canGo ? '<div style="height:14px"></div>' : ''}${code}</div>`;
  };

  /* —— 最近连接 / 收藏设备 —— */
  MF.modals.recent = () => {
    const rows = S.recent
      .map(
        (r, i) => `<button class="row" data-act="recent-open" data-i="${i}">
          <span class="src-sq" style="--c:var(--surface-3);color:var(--on-surface)">${ic(r.device ? 'devices' : 'assist', 18, 1.8)}</span>
          <span class="row-main"><span class="row-title">${esc(r.name)}</span><span class="row-sub">${esc(r.device ? '我的设备' : r.id)} · ${esc(r.path)}</span></span>
          <span class="row-end">${esc(r.when)}</span></button>`,
      )
      .join('');
    return `<div class="dlg-title">最近连接</div><div style="height:6px"></div>
      <div class="dialog-body">${rows || '<div class="footnote" style="text-align:center">还没有连接记录</div>'}</div>
      <div class="btn-row"><button class="btn btn-secondary" data-act="close">关闭</button></div>`;
  };

  MF.modals.favorites = () => {
    const cur = norm(S.partnerId);
    const canAdd = cur.length >= 6 && !S.favorites.some((f) => norm(f.id) === cur);
    const rows = S.favorites
      .map(
        (f, i) => `<div class="row">
          <span class="src-sq" style="--c:#f5a524">${ic('star', 17, 2)}</span>
          <button class="row-main" data-act="fav-open" data-i="${i}" style="text-align:left"><span class="row-title">${esc(f.name)}</span><span class="row-sub num">${esc(f.id)}</span></button>
          <button class="icon-btn" data-act="fav-remove" data-i="${i}" aria-label="取消收藏">${ic('trash', 18)}</button></div>`,
      )
      .join('');
    return `<div class="dlg-title">收藏设备</div>
      <div class="dlg-desc">点一下把设备 ID 填进远程协助</div>
      <div class="dialog-body">${rows || '<div class="footnote" style="text-align:center">还没有收藏</div>'}</div>
      <div class="btn-row">${canAdd ? `<button class="btn btn-secondary" data-act="fav-add">${ic('star', 18, 1.8)}收藏 ${esc(fmtId(cur))}</button>` : ''}<button class="btn btn-${canAdd ? 'primary' : 'secondary'}" data-act="close">关闭</button></div>`;
  };

  /* —— 动作 —— */
  A['assist-start'] = () => {
    const m = { type: 'assist', id: S.partnerId, stage: 'lookup', code: '', url: '', key: '', pick: null };
    MF.open(m);
    setTimeout(() => MF.top() === m && MF.update({ stage: 'ready' }), 700);
  };
  A['as-pick'] = (el) => MF.update({ pick: el.dataset.id });
  A['as-paste'] = () => MF.update({ url: 'https://zhang-vps.example.org', key: 'mofo-ak-7Q2K9X4M3W', err: '' });
  A['as-go'] = () => {
    const m = MF.top();
    const p = findPartner(m.id);
    const pl = plan(p);
    if (!/^\w{6}$/.test(m.code || '')) return MF.update({ err: '验证码是 6 位' });
    const target = { name: p.name || '伙伴 ' + fmtId(p.id), nat: p.nat, partnerId: fmtId(p.id) };
    const via = (server, label, first) => ({
      name: server,
      label,
      stages: [first, `${server} 协调打洞`, '握手与端到端加密', ''],
      relayable: true,
      relayText: `打洞失败，已由 ${server} 中转`,
    });
    let path = null;
    if (pl.kind === 'fed-theirs') path = via(p.server, '对方服务器 · 官方转交', '官方服务器转交穿透申请');
    if (pl.kind === 'fed-mine') path = via(pl.server.name, '你的服务器 · 官方转交', '官方服务器转交穿透申请');
    if (pl.kind === 'need-key') {
      if (!/^https:\/\//i.test(m.url || '')) return MF.update({ err: '对方服务器地址要以 https:// 开头' });
      if (!m.key) return MF.update({ err: '请填写访问密钥' });
      path = via(p.server, '对方服务器', `连接 ${p.server}`);
    }
    MF.close();
    MF.startConnect(target, path ? null : MF.line(m.pick), 'control', path);
  };

  A.recent = () => MF.open({ type: 'recent' });
  A['recent-open'] = (el) => {
    const r = S.recent[+el.dataset.i];
    MF.closeAll();
    if (r.device) {
      if (!MF.visibleDevices().some((d) => d.id === r.device)) return MF.toast('这台设备绑定的账号都还没登录');
      if (S.device === 'desktop') return MF.setView('device:' + r.device);
      S.tab = 'devices';
      S.detail = r.device;
      MF.renderNav();
      return MF.renderPage();
    }
    S.partnerId = r.id;
    MF.setTab('assist');
    MF.renderReview();
  };
  A.favorites = () => MF.open({ type: 'favorites' });
  A['fav-open'] = (el) => {
    S.partnerId = S.favorites[+el.dataset.i].id;
    MF.closeAll();
    MF.renderPage();
    MF.renderReview();
  };
  A['fav-add'] = () => {
    const id = fmtId(S.partnerId);
    S.favorites.push({ name: findPartner(id).name || '伙伴 ' + id, id });
    MF.renderOverlay();
    MF.toast('已收藏');
  };
  A['fav-remove'] = (el) => {
    S.favorites.splice(+el.dataset.i, 1);
    MF.renderOverlay();
  };

  A['toggle-host'] = () => {
    S.host.allow = !S.host.allow;
    MF.renderPage();
  };
  A['toggle-code'] = () => {
    S.host.show = !S.host.show;
    MF.renderPage();
  };
  A['refresh-code'] = () => {
    S.host.code = Math.random().toString(36).slice(2, 8);
    S.host.show = true;
    MF.renderPage();
    MF.toast('验证码已刷新');
  };
  A['copy-id'] = () => MF.toast('设备 ID 已复制');
})(window.MF);
