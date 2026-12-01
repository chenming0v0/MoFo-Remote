// 线路选择弹窗 + 通用单选弹窗（「我的」页显示身份、设备筛选）
window.MF = window.MF || {};
MF.modals = MF.modals || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;

  const group = (title, right) => `<div class="opt-group"><span>${title}</span><span>${right || ''}</span></div>`;

  function lineOpt(l, cur, auto) {
    const sel = !auto && cur && cur.id === l.id;
    const inUse = auto && cur && cur.id === l.id;
    const src = MF.SOURCES[l.src];
    return `<button class="opt${sel ? ' sel' : ''}${l.ok ? '' : ' dis'}" data-act="${l.ok ? 'pick-line' : 'noop'}" data-id="${l.id}">
      <span class="sq ${l.ok ? src.cls : 'c-off'}">${ic(src.icon, 14, 2.2)}</span>
      <span class="opt-main"><span class="opt-title">${esc(l.name)}${inUse ? ' <span class="tag" style="--c:var(--primary)">自动在用</span>' : ''}</span>
        <span class="opt-sub">${esc(l.offline ? MF.hostOf(l.server.url) + ' · 离线' : l.sub)}</span></span>
      ${MF.latHtml(l)}
      <span class="ck">${ic('check', 20, 2.2)}</span>
    </button>`;
  }

  function actionOpt(act, icon, title, sub, linkText) {
    return `<button class="opt" data-act="${act}">
      <span class="sq c-off">${ic(icon, 14, 2.2)}</span>
      <span class="opt-main"><span class="opt-title">${title}</span><span class="opt-sub">${sub}</span></span>
      <span class="link" style="font-size:14px;flex:none">${linkText}</span>
    </button>`;
  }

  MF.modals.route = function () {
    const a = S.auth;
    const lines = MF.lines();
    const cur = MF.currentLine();
    const auto = MF.isAuto();
    const best = MF.autoLine();
    const by = (src) => lines.filter((l) => l.src === src);

    let body = `<button class="opt${auto ? ' sel' : ''}" data-act="pick-auto">
      <span class="sq" style="--c:var(--primary)">${ic('bolt', 14, 2.2)}</span>
      <span class="opt-main"><span class="opt-title">自动选择</span>
        <span class="opt-sub">${best ? `按延迟优先，当前最快：${esc(best.name)}` : '登录后按延迟自动选择'}</span></span>
      <span class="ck">${ic('check', 20, 2.2)}</span>
    </button>`;

    body += group('官方服务器', a.official.loggedIn ? esc(a.official.account) : '');
    body += a.official.loggedIn
      ? by('official').map((l) => lineOpt(l, cur, auto)).join('')
      : actionOpt('login-official', MF.SOURCES.official.icon, '未登录', '登录官方账号后可选东京、大阪线路', '去登录');

    body += group('我的服务器', a.servers.length ? a.servers.length + ' 台' : '');
    body += a.servers.length
      ? by('server').map((l) => lineOpt(l, cur, auto)).join('')
      : actionOpt('add-server', 'plus', '还没有服务器', '粘贴 TUI 输出的两项凭证即可添加', '添加');

    body += group('Tailscale', a.ts.loggedIn ? esc(a.ts.name) : '');
    body += a.ts.loggedIn
      ? by('ts').map((l) => lineOpt(l, cur, auto)).join('')
      : actionOpt('login-ts', MF.SOURCES.ts.icon, '未登录', '登录后可选点对点直连或 DERP 中转', '去登录');

    return `<div class="dlg-title">默认线路</div>
      <div class="dlg-desc" style="padding-bottom:4px">连接设备时默认走这条，连接前还能临时换</div>
      <div class="dialog-body">${body}</div>
      <div class="btn-row">
        <button class="btn btn-secondary" data-act="remeasure"${MF.measuring ? ' disabled' : ''}>${MF.measuring ? '测速中…' : '重新测速'}</button>
        <button class="btn btn-primary" data-act="close">完成</button>
      </div>`;
  };

  // 单选弹窗外观（参照 SpinnerPreference 对话框）
  function spinner(title, desc, options, value, act, closeText) {
    return `<div class="dlg-title">${title}</div>${desc ? `<div class="dlg-desc">${desc}</div>` : '<div style="height:10px"></div>'}
      <div class="dialog-body">${options
        .map(
          (o) => `<button class="opt${o.key === value ? ' sel' : ''}" data-act="${act}" data-key="${o.key}">
            <span class="sq ${o.cls || ''}"${o.c ? ` style="--c:${o.c}"` : ''}>${ic(o.icon, 14, 2.2)}</span>
            <span class="opt-main"><span class="opt-title">${esc(o.title)}</span>${o.sub ? `<span class="opt-sub">${esc(o.sub)}</span>` : ''}</span>
            <span class="ck">${ic('check', 20, 2.2)}</span></button>`,
        )
        .join('')}</div>
      <div class="btn-row"><button class="btn btn-secondary" data-act="close">${closeText || '确定'}</button></div>`;
  }

  MF.modals.display = function () {
    const ids = MF.identities();
    const auto = MF.identities()[0];
    const options = [
      { key: 'auto', title: '自动', sub: '官方服务器 > 自有服务器 > Tailscale' + (auto ? `（现在是 ${auto.name}）` : ''), c: 'var(--primary)', icon: 'bolt' },
      ...ids.map((i) => ({
        key: i.key,
        title: `${i.label} · ${i.name}`,
        cls: MF.SOURCES[i.kind].cls,
        icon: MF.SOURCES[i.kind].icon,
      })),
    ];
    const value = ids.some((i) => i.key === S.display) ? S.display : 'auto';
    return spinner('「我的」页显示', '登录多个身份时，选择头部显示哪一个', options, value, 'set-display');
  };

  MF.modals.filter = function () {
    const src = (k) => [MF.SOURCES[k].icon, MF.SOURCES[k].cls];
    const icons = { all: ['devices', '', 'var(--primary)'], official: src('official'), server: src('server'), ts: src('ts') };
    const options = MF.FILTERS.map((f) => ({ key: f.key, title: f.label, icon: icons[f.key][0], cls: icons[f.key][1], c: icons[f.key][2] }));
    return spinner('筛选设备', '', options, S.filter, 'set-filter', '取消');
  };

  /* —— 动作 —— */
  A['open-route'] = () => MF.open({ type: 'route' });
  A['pick-auto'] = () => {
    S.route = { mode: 'auto', id: null };
    MF.refresh();
  };
  A['pick-line'] = (el) => {
    S.route = { mode: 'manual', id: el.dataset.id };
    MF.refresh();
    MF.toast('已切换到 ' + MF.line(el.dataset.id).name);
  };
  A.remeasure = () => MF.remeasure();
  A['display-pick'] = () => MF.open({ type: 'display' });
  A['set-display'] = (el) => {
    S.display = el.dataset.key;
    MF.refresh();
  };
  A['device-filter'] = () => MF.open({ type: 'filter' });
  A['set-filter'] = (el) => {
    S.filter = el.dataset.key;
    MF.closeAll();
    MF.renderPage();
  };
  A.close = () => MF.close();
  A.noop = () => {};
})(window.MF);
