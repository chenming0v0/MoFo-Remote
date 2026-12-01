// 设备详情页（仿 UU 布局）：点画面或电源键 → 列出这台设备绑定的账号里、你已登录的线路 → 选一条连接
window.MF = window.MF || {};
MF.pages = MF.pages || {};
MF.modals = MF.modals || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;

  MF.MODES = {
    control: { label: '远程控制', last: '进入远控画面' },
    files: { label: '文件传输', last: '打开文件传输' },
    view: { label: '观看模式', last: '进入观看模式' },
    term: { label: '终端', last: '打开终端' },
  };

  const device = (id) => MF.DEVICES.find((d) => d.id === id);
  const order = (k) => (k === 'official' ? 0 : k === 'ts' ? 2 : 1);
  const boundKeys = (d) => [...d.via].sort((a, b) => order(a) - order(b));
  const reachable = (d) => MF.lines().filter((l) => l.ok && d.via.includes(l.srcKey));
  const fastest = (d) => reachable(d).sort((a, b) => a.base - b.base)[0] || null;

  // 默认选中：手动指定过默认线路且能到达这台设备就用它，否则选最快的
  function defaultPick(d) {
    const cur = MF.isAuto() ? null : MF.currentLine();
    if (cur && d.via.includes(cur.srcKey)) return cur.id;
    const f = fastest(d);
    return f ? f.id : null;
  }

  function accountName(key) {
    if (key === 'official') return S.auth.official.account;
    if (key === 'ts') return S.auth.ts.name;
    const s = S.auth.servers.find((x) => 'server:' + x.id === key);
    return s ? s.name : '';
  }

  const keyLabel = (key) => (key === 'official' ? '官方服务器' : key === 'ts' ? 'Tailscale' : '自有服务器');
  const keyLogin = (key) => (key === 'official' ? 'login-official' : key === 'ts' ? 'login-ts' : 'add-server');

  /* —— 详情页 —— */
  MF.pages.deviceDetail = function () {
    const d = device(S.detail);
    const on = d.online;
    // 本机正在远控它（小窗在后台）：画面上提示“已建立远程连接”，点一下回到远控
    const mine = MF.controllers(d).some((c) => c.local);
    const head = `<div class="dd-head">
      <button class="icon-btn dd-back" data-act="dd-back" aria-label="返回">${ic('chev-l', 26, 2)}</button>
      <span class="dd-pill${on ? ' on' : ''}">${on ? '在线' : '离线'}</span>
      <h2 class="dd-name">${esc(d.name)}</h2>
      <button class="icon-btn" data-act="dd-info" aria-label="更多">${ic('more', 22)}</button>
    </div>${MF.ctlBar(d)}`;
    const power = mine ? MF.ctlCover('ss-restore', '回到远控') : d.noShare ? '' : `<span class="dd-power${on ? '' : ' off'}">${ic('power', 34, 2.2)}</span>`;
    const screen = (cls) =>
      `<div class="dd-screen${cls}" role="button" tabindex="0" data-act="${mine ? 'ss-restore' : 'dd-connect'}" data-mode="control" aria-label="${mine ? '回到远控' : '连接'}">${MF.thumbHtml(d)}${power}</div>`;

    if (d.os === 'win') {
      const acts = [
        ['files', 'folder', '文件传输'],
        ['view', 'play', '观看模式'],
        ['term', 'terminal', '终端'],
      ];
      return `${head}
        <div class="dd-card${on ? '' : ' offline'}">
          ${screen('')}
          <div class="dd-actions">
            ${acts.map(([mode, icon, label]) => `<button class="dd-act" data-act="dd-connect" data-mode="${mode}"${on ? '' : ' disabled'}>${ic(icon, 26, 1.6)}<span>${label}</span></button>`).join('')}
            <button class="dd-act" data-act="dd-info">${ic('grid', 26, 1.6)}<span>更多</span></button>
          </div>
        </div>
        <div class="small-title dd-sub"><span>快速启动</span></div>
        <button class="dd-quick" data-act="stub" data-title="添加应用"><span class="dd-plus">${ic('plus', 26, 1.8)}</span>添加应用</button>`;
    }

    const notice = d.noShare
      ? `<div class="dd-notice"><span class="dd-i">${ic('info', 22, 2)}</span>
          <div><b>该设备没有允许屏幕共享</b><p>请在该设备的辰夕易达【设置】里打开屏幕共享权限。</p></div></div>`
      : '';
    return `${head}${notice}
      <div class="dd-card dd-portrait${on ? '' : ' offline'}">
        ${screen(' tall')}
        <button class="dd-foot" data-act="dd-info">${ic('info', 24, 1.6)}<span>设备详情</span></button>
      </div>`;
  };

  /* —— 连接前选线路 —— */
  MF.optRow = function (l, pick, fast, act = 'cr-pick') {
    const src = MF.SOURCES[l.src];
    const tag = fast && fast.id === l.id ? ' <span class="tag" style="--c:var(--good)">最快</span>' : '';
    return `<button class="opt${l.id === pick ? ' sel' : ''}${l.ok ? '' : ' dis'}" data-act="${l.ok ? act : 'noop'}" data-id="${l.id}">
      <span class="sq ${l.ok ? src.cls : 'c-off'}">${ic(src.icon, 14, 2.2)}</span>
      <span class="opt-main"><span class="opt-title">${esc(l.name)}${tag}</span><span class="opt-sub">${esc(l.offline ? '服务器离线' : l.sub)}</span></span>
      ${MF.latHtml(l)}
      <span class="ck">${ic('check', 20, 2.2)}</span>
    </button>`;
  };

  MF.modals['connect-route'] = (m) => {
    const d = device(m.id);
    if (!(MF.line(m.pick) || {}).ok) m.pick = defaultPick(d);
    const fast = fastest(d);
    const groups = boundKeys(d)
      .map((key) => {
        const ok = MF.srcOk(key);
        const lines = MF.lines().filter((l) => l.srcKey === key);
        const rows =
          ok && lines.length
            ? lines.map((l) => MF.optRow(l, m.pick, fast)).join('')
            : `<button class="opt" data-act="${keyLogin(key)}">
                <span class="sq c-off">${ic(MF.SOURCES[key.startsWith('server:') ? 'server' : key].icon, 14, 2.2)}</span>
                <span class="opt-main"><span class="opt-title">未登录</span><span class="opt-sub">这台设备也绑定了${keyLabel(key)}，登录后可多一条路</span></span>
                <span class="link" style="font-size:14px;flex:none">去登录</span></button>`;
        return `<div class="opt-group"><span>${keyLabel(key)}</span><span>${ok ? esc(accountName(key)) : '未登录'}</span></div>${rows}`;
      })
      .join('');
    return `<div class="dlg-title">${MF.MODES[m.mode].label} · 选择线路</div>
      <div class="dlg-desc" style="padding-bottom:4px">${esc(d.name)} 绑定了 ${d.via.length} 个账号，下面是你已登录的线路</div>
      <div class="dialog-body">${groups}</div>
      <div class="btn-row">
        <button class="btn btn-secondary" data-act="close">取消</button>
        <button class="btn btn-primary" data-act="cr-go"${m.pick ? '' : ' disabled'}>连接</button>
      </div>`;
  };

  /* —— 设备信息 —— */
  MF.modals['device-info'] = (m) => {
    const d = device(m.id);
    const rows = boundKeys(d)
      .map((key) => {
        const ok = MF.srcOk(key);
        return `<div class="dlg-row">${MF.srcTag(key)}<span class="v">${ok ? esc(accountName(key)) : '<span style="color:var(--on-surface-2)">未登录</span>'}</span></div>`;
      })
      .join('');
    return `<div class="dlg-title">${esc(d.name)}</div>
      <div class="dlg-desc">${d.os === 'win' ? 'Windows' : 'Android'} · ${d.online ? '在线' : esc(d.seen || '离线')}</div>
      <div class="dialog-body">
        <div class="dlg-row"><span class="k">${d.did.includes('.') ? 'Tailnet IP' : '设备 ID'}</span><span class="v num">${d.did}</span></div>
        <div class="dlg-section">绑定账号 ${d.via.length}</div>
        ${rows}
      </div>
      <div class="btn-row"><button class="btn btn-secondary" data-act="stub" data-title="重命名">重命名</button><button class="btn btn-primary" data-act="close">完成</button></div>`;
  };

  /* —— 动作 —— */
  A['open-device'] = (el) => {
    S.detail = el.dataset.id;
    MF.renderPage();
  };
  A['dd-back'] = () => {
    S.detail = null;
    MF.renderPage();
  };
  A['dd-info'] = () => MF.open({ type: 'device-info', id: S.detail });
  A['dd-connect'] = (el) => {
    const d = device(S.detail);
    if (!d.online) return MF.toast('设备离线，暂时连不上');
    if (d.noShare) return MF.toast('该设备没有允许屏幕共享');
    MF.open({ type: 'connect-route', id: d.id, mode: el.dataset.mode || 'control', pick: null });
  };
  A['cr-pick'] = (el) => MF.update({ pick: el.dataset.id });
  A['cr-go'] = () => {
    const m = MF.top();
    const d = device(m.id);
    MF.close();
    MF.startConnect(d, MF.line(m.pick), m.mode);
  };
})(window.MF);
