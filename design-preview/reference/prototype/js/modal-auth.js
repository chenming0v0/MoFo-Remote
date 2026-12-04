// 登录与服务器：官方账号、Tailscale、添加/查看自有服务器、我的账号
window.MF = window.MF || {};
MF.modals = MF.modals || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;
  const chev = `<span class="chev">${ic('chev-r', 18)}</span>`;

  const field = (label, key, value, attrs = '', cls = '') =>
    `<div class="field"><label>${label}</label><input class="input ${cls}" data-mbind="${key}" value="${esc(value)}" autocomplete="off" ${attrs}></div>`;
  const err = (m) => (m.err ? `<div class="field-err" style="padding:0 24px">${esc(m.err)}</div>` : '');

  /* —— 官方服务器 —— */
  MF.modals['login-official'] = (m) => `
    <div class="dlg-title">登录官方服务器</div>
    <div class="dlg-desc">永不收费的公益后端，只做打洞，不提供中转。</div>
    ${field('账号', 'account', m.account, 'placeholder="用户名或邮箱"')}
    ${field('密码', 'password', m.password, 'type="password" placeholder="密码"')}
    ${err(m)}
    <div class="btn-row"><button class="btn btn-secondary" data-act="close">取消</button><button class="btn btn-primary" data-act="do-login-official">登录</button></div>
    <div style="margin-top:14px;text-align:center;font-size:14px"><button class="link" data-act="stub" data-title="注册账号">注册账号</button></div>`;

  MF.modals['official-detail'] = () => `
    <div class="dlg-title">官方服务器</div>
    <div class="dlg-desc">公益后端 · 日本 · 永不收费</div>
    <div class="dialog-body">
      <div class="dlg-row"><span class="k">账号</span><span class="v">${esc(S.auth.official.account)}</span></div>
      <div class="dlg-row"><span class="k">线路</span><span class="v">${MF.officialLines.map((l) => l.name).join(' / ')}</span></div>
      <div class="dlg-row"><span class="k">提供</span><span class="v">账号、信令、打洞判定（不提供中继）</span></div>
    </div>
    <div class="btn-row"><button class="btn btn-danger" data-act="logout" data-kind="official">退出登录</button><button class="btn btn-secondary" data-act="close">关闭</button></div>`;

  /* —— Tailscale —— */
  MF.modals['login-ts'] = (m) => {
    if (m.waiting) {
      return `<div class="dlg-title">等待授权</div>
        <div class="dlg-desc">已在浏览器打开 Tailscale 登录页，完成授权后会自动回到这里</div>
        <div class="waiting"><span class="spin" style="color:var(--src-ts)">${ic('refresh', 22, 2)}</span>
          <span>login.tailscale.com/a/7f3k2q9d<br><span style="color:var(--on-surface-2);font-size:12.5px">正在接入 Tailnet…</span></span></div>
        <div class="btn-row"><button class="btn btn-secondary" data-act="close">取消</button></div>`;
    }
    return `<div class="dlg-title">登录 Tailscale</div>
      <div class="dlg-desc">不用装 Tailscale 客户端，也不占系统 VPN。</div>
      <button class="method sink" data-act="ts-browser"><span class="src-sq c-ts">${ic('globe', 18, 2)}</span>
        <span class="row-main"><span class="row-title">浏览器授权登录</span><span class="row-sub">打开 Tailscale 登录页完成授权</span></span>${chev}</button>
      <button class="method sink" data-act="ts-key-mode"><span class="src-sq c-ts">${ic('key', 18, 2)}</span>
        <span class="row-main"><span class="row-title">使用 Auth Key</span><span class="row-sub">粘贴 Tailscale 管理后台生成的密钥</span></span>${chev}</button>
      ${m.keyMode ? field('Auth Key', 'key', m.key, 'placeholder="tskey-auth-…"', 'mono') + err(m) : ''}
      <div class="btn-row"><button class="btn btn-secondary" data-act="close">取消</button>${m.keyMode ? '<button class="btn btn-primary" data-act="ts-key-login">登录</button>' : ''}</div>`;
  };

  MF.modals['ts-detail'] = () => `
    <div class="dlg-title">Tailscale</div>
    <div class="dlg-desc">进程内 Tailnet · 不占系统 VPN</div>
    <div class="dialog-body">
      <div class="dlg-row"><span class="k">账号</span><span class="v">${esc(S.auth.ts.name)}</span></div>
      <div class="dlg-row"><span class="k">Tailnet</span><span class="v">${esc(S.auth.ts.tailnet)}</span></div>
      <div class="dlg-row"><span class="k">本机名</span><span class="v">${esc(S.auth.ts.machine)}</span></div>
      <div class="dlg-row"><span class="k">线路</span><span class="v">直连优先，打不通时走 DERP 中转</span></div>
    </div>
    <div class="btn-row"><button class="btn btn-danger" data-act="logout" data-kind="ts">退出登录</button><button class="btn btn-secondary" data-act="close">关闭</button></div>`;

  /* —— 添加服务器：粘贴两项凭证 → 核对指纹 → 输入密码 —— */
  MF.modals['add-server'] = (m) => {
    const steps = `<div class="steps">${[1, 2, 3].map((i) => `<i class="${i === m.step ? 'on' : ''}"></i>`).join('')}</div>`;
    if (m.step === 1) {
      return `${steps}<div class="dlg-title">添加服务器</div>
        <div class="dlg-desc">在服务器上运行部署 TUI，把它输出的两项凭证（地址和证书指纹）粘贴到这里</div>
        ${field('服务器地址', 'url', m.url, 'placeholder="https://"')}
        ${field('证书指纹（SHA-256）', 'fp', m.fp, 'placeholder="64 位十六进制"', 'mono')}
        ${err(m)}
        <div class="btn-row"><button class="btn btn-secondary" data-act="paste-cred">${ic('paste', 18, 1.8)}粘贴凭证</button><button class="btn btn-primary" data-act="server-next">下一步</button></div>`;
    }
    if (m.step === 2) {
      return `${steps}<div class="dlg-title">核对证书指纹</div>
        <div class="dlg-desc">请与 TUI 输出逐段核对，一致才信任。</div>
        <div class="fp-box">${MF.fpGroups(m.fp).map((g) => `<span>${g}</span>`).join('')}</div>
        <div class="dlg-row" style="justify-content:center;font-size:14px;color:var(--on-surface-2)">${ic('shield', 18, 1.8)}${esc(MF.hostOf(m.url))}</div>
        <div class="btn-row"><button class="btn btn-secondary" data-act="server-back">返回</button><button class="btn btn-primary" data-act="server-next">信任并继续</button></div>`;
    }
    return `${steps}<div class="dlg-title">登录 ${esc(MF.hostOf(m.url))}</div>
      <div class="dlg-desc">账号只存在你自己的服务器上，数据不经过官方后端</div>
      ${field('名称', 'name', m.name, 'placeholder="部署时在 TUI 里填的名字"')}
      ${field('密码', 'pwd', m.pwd, 'type="password" placeholder="TUI 部署时设置的密码"')}
      ${err(m)}
      <div class="btn-row"><button class="btn btn-secondary" data-act="server-back">返回</button><button class="btn btn-primary" data-act="server-next">登录</button></div>`;
  };

  MF.modals['server-detail'] = (m) => {
    const s = S.auth.servers.find((x) => x.id === m.id);
    if (!s) return '';
    const l = MF.line('srv-' + s.id);
    return `<div class="dlg-title">${esc(s.name)}</div>
      <div class="dlg-desc">自有服务器 · ${s.relay ? '打洞 + 中继' : '仅打洞'}${s.loggedIn ? '' : ' · 未登录'}</div>
      <div class="dialog-body">
        <div class="dlg-row"><span class="k">地址</span><span class="v">${esc(s.url)}</span></div>
        <div class="dlg-row"><span class="k">延迟</span><span class="v">${MF.latHtml(l) || '未登录'}</span></div>
        <div class="dlg-row" style="align-items:flex-start"><span class="k">证书指纹</span>
          <span class="v num" style="font-family:Consolas,monospace;font-size:13px;line-height:1.7">${MF.fpGroups(s.fp).join(' ')}</span></div>
        <div class="dlg-row" style="align-items:flex-start"><span class="k">官方转交</span>
          <span class="v"><span style="display:block">接受官方转交的穿透申请</span>
          <span style="display:block;margin-top:3px;font-size:12.5px;line-height:1.55;color:var(--on-surface-2)">开启后，只登录官方账号的伙伴也能连过来。</span></span>
          <button class="switch${s.fed ? ' on' : ''}" data-act="toggle-fed" data-id="${s.id}" aria-label="接受官方转交"></button></div>
      </div>
      ${
        !s.loggedIn
          ? `<div class="btn-row"><button class="btn btn-primary" data-act="server-login" data-id="${s.id}">登录这台服务器</button></div>`
          : s.online
            ? `<div class="btn-row"><button class="btn btn-primary" data-act="pick-line" data-id="srv-${s.id}">设为默认线路</button></div>`
            : ''
      }
      <div class="btn-row"><button class="btn btn-danger" data-act="remove-server" data-id="${s.id}">删除服务器</button><button class="btn btn-secondary" data-act="close">关闭</button></div>`;
  };

  /* —— 未登录时的登录入口：三种方式任选，可以同时登录多个 —— */
  MF.modals['login-pick'] = () => {
    const item = (act, kind, title, sub) => `<button class="method sink" data-act="${act}">
      <span class="src-sq ${MF.SOURCES[kind].cls}">${ic(MF.SOURCES[kind].icon, 18, 2)}</span>
      <span class="row-main"><span class="row-title">${title}</span><span class="row-sub">${sub}</span></span>${chev}</button>`;
    return `<div class="dlg-title">登录</div>
      <div class="dlg-desc">三种方式任选，也可以都登录。</div>
      ${item('login-official', 'official', '官方账号', '永不收费，只做打洞')}
      ${item('add-server', 'server', '自己的服务器', '自建默认带中继')}
      ${item('login-ts', 'ts', 'Tailscale', '不用装客户端，不占系统 VPN')}
      <div class="btn-row" style="padding-top:6px"><button class="btn btn-secondary" data-act="close">稍后再说</button></div>`;
  };

  /* —— 我的账号：只列名字和登录在哪，不显示密码 —— */
  MF.modals.account = () => {
    const ids = MF.identities();
    const shown = MF.shownIdentity();
    const rows = ids
      .map(
        (i) => `<div class="dlg-row"><span class="src-sq sm ${MF.SOURCES[i.kind].cls}">${ic(MF.SOURCES[i.kind].icon, 14, 2)}</span>
          <span class="v"><span style="display:block;font-weight:500">${esc(i.name)}</span>
          <span style="display:block;font-size:12.5px;color:var(--on-surface-2)">${i.label}${i.extra ? ' · ' + esc(i.extra) : ''}</span></span>
          ${shown && shown.key === i.key ? '<span class="tag" style="--c:var(--primary)">显示中</span>' : ''}</div>`,
      )
      .join('');
    return `<div class="dlg-title">我的账号</div>
      <div class="dlg-desc">「我的」页默认按 官方服务器 > 自有服务器 > Tailscale 显示</div>
      <div class="dialog-body">
        <div class="dlg-section">已登录 ${ids.length}</div>
        ${rows}
        <button class="row plain" data-act="display-pick" style="padding-left:24px;padding-right:20px">
          <span class="row-main"><span class="row-title">在「我的」页显示</span></span>
          <span class="row-end">${S.display === 'auto' || !ids.some((i) => i.key === S.display) ? '自动' : esc(shown.name)}${chev}</span></button>
      </div>
      <div class="btn-row"><button class="btn btn-secondary" data-act="go-servers">管理登录</button><button class="btn btn-primary" data-act="close">完成</button></div>
      <div style="margin-top:14px;text-align:center;font-size:14px"><button class="link" style="color:var(--poor)" data-act="logout-all">退出全部登录</button></div>`;
  };

  /* —— 动作 —— */
  // 从“登录”入口进来的，登录成功后连入口一起关掉
  const closeLogin = () => {
    MF.close();
    if (MF.top() && MF.top().type === 'login-pick') MF.close();
  };
  const changed = (msg) => {
    MF.refresh();
    MF.authChanged();
    if (msg) MF.toast(msg);
  };

  A['login-pick'] = () => MF.open({ type: 'login-pick' });
  A['login-official'] = () => MF.open({ type: 'login-official', account: 'chenming0v0', password: 'mofo-jp-2026' });
  A['official-detail'] = () => MF.open({ type: 'official-detail' });
  A['do-login-official'] = () => {
    const m = MF.top();
    if (!m.account || !m.password) return MF.update({ err: '请填写账号和密码' });
    S.auth.official = { loggedIn: true, account: m.account.trim() };
    closeLogin();
    changed('已登录官方服务器');
  };
  A.logout = (el) => {
    const kind = el.dataset.kind;
    S.auth[kind].loggedIn = false;
    MF.close();
    changed(kind === 'ts' ? '已退出 Tailscale' : '已退出官方服务器');
  };
  A['logout-all'] = () => {
    S.auth.official.loggedIn = false;
    S.auth.ts.loggedIn = false;
    S.auth.servers.forEach((s) => (s.loggedIn = false));
    MF.closeAll();
    changed('已退出全部登录');
  };

  A['login-ts'] = () => MF.open({ type: 'login-ts', key: '' });
  A['ts-detail'] = () => MF.open({ type: 'ts-detail' });
  A['ts-key-mode'] = () => MF.update({ keyMode: true, key: 'tskey-auth-kQ7xN2CNTRL-9fG3hV6pLwR8mZt' });
  const tsDone = () => {
    S.auth.ts.loggedIn = true;
    closeLogin();
    changed('已接入 Tailnet · ' + S.auth.ts.tailnet);
  };
  A['ts-browser'] = () => {
    const m = MF.top();
    MF.update({ waiting: true });
    setTimeout(() => MF.top() === m && tsDone(), 1800);
  };
  A['ts-key-login'] = () => (/^tskey-/.test(MF.top().key || '') ? tsDone() : MF.update({ err: 'Auth Key 应以 tskey- 开头' }));

  A['add-server'] = () => MF.open({ type: 'add-server', step: 1, url: '', fp: '', name: '', pwd: '' });
  A['paste-cred'] = () => MF.update({ url: MF.SAMPLE_CRED.url, fp: MF.SAMPLE_CRED.fp, err: '' });
  A['server-back'] = () => MF.update({ step: MF.top().step - 1, err: '' });
  A['server-next'] = () => {
    const m = MF.top();
    if (m.step === 1) {
      const url = (m.url || '').trim();
      if (!url) return MF.update({ err: '请填写服务器地址' });
      if (!/^https:\/\//i.test(url)) return MF.update({ err: '只支持 https:// 地址，明文 http 连接会被拒绝' });
      if (MF.fpGroups(m.fp).join('').length !== 64) return MF.update({ err: '指纹应为 64 位十六进制（SHA-256）' });
      return MF.update({ step: 2, url, err: '', name: m.name || (url === MF.SAMPLE_CRED.url ? MF.SAMPLE_CRED.name : MF.hostOf(url).split(/[.:]/)[0]) });
    }
    if (m.step === 2) return MF.update({ step: 3, err: '', pwd: m.pwd || 'home-relay-2026' });
    if (!m.name || !m.pwd) return MF.update({ err: '请填写名称和密码' });
    const s = { id: 'u' + Date.now(), name: m.name.trim(), url: m.url, fp: MF.fpGroups(m.fp).join(''), loggedIn: true, online: true, relay: true, fed: false, base: 22 + Math.round(Math.random() * 30) };
    S.auth.servers.push(s);
    closeLogin();
    changed('已添加 ' + s.name);
  };
  A['server-detail'] = (el) => MF.open({ type: 'server-detail', id: el.dataset.id });
  A['server-login'] = (el) => {
    S.auth.servers.find((s) => s.id === el.dataset.id).loggedIn = true;
    MF.close();
    changed('已登录');
  };
  A['toggle-fed'] = (el) => {
    const s = S.auth.servers.find((x) => x.id === el.dataset.id);
    s.fed = !s.fed;
    MF.renderOverlay();
    MF.toast(s.fed ? `${s.name} 已接受官方转交` : `${s.name} 不再接受官方转交`);
  };
  A['remove-server'] = (el) => {
    S.auth.servers = S.auth.servers.filter((s) => s.id !== el.dataset.id);
    MF.close();
    changed('已删除服务器');
  };

  A.account = () => MF.open({ type: 'account' });
})(window.MF);
