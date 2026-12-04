// 桌面端各页面（仿 UU 电脑端）：设备详情、全部设备、开始协助、收藏设备、设置，以及配套弹窗
window.MF = window.MF || {};
MF.desk = MF.desk || {};
MF.desk.pages = MF.desk.pages || {};
MF.modals = MF.modals || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;
  const D = MF.desk;

  MF.LOCAL = { name: 'CHEN-LAPTOP', os: 'win' }; // 本机
  S.apps = { d1: ['VS Code', 'Steam'] }; // 快速启动
  S.stab = 'general'; // 设置页标签
  S.prefs = { autostart: true, nosleep: true, autoupdate: false, autoMeasure: true, autoRelay: true, lockAfter: true, mute: false, privacy: false, fpAlert: true };

  const APP_COLORS = { 'VS Code': '#2f80ed', Steam: '#1b2838', 浏览器: '#0ea5e9', 文件管理器: '#f59e0b', 终端: '#111827', 记事本: '#10b981', 画图: '#ec4899' };
  const appIcon = (name) => `<span class="app-ic" style="--c:${APP_COLORS[name] || '#6366f1'}">${esc(name.slice(0, 2))}</span>`;
  const title = (t, right = '') => `<div class="large-title dk-title"><h2>${t}</h2>${right}</div>`;

  /* —— 设备详情 —— */
  D.devicePage = function (d) {
    const on = d.online;
    const phone = d.os === 'android';
    // 本机正在远控它（远控窗口在后台）：画面上提示“已建立远程连接”，观看模式换成重启
    const mine = MF.controllers(d).some((c) => c.local);
    const tags = [...new Set(d.via.filter(MF.srcOk))].map(MF.srcTag).join('');
    let hover = `<span class="dk-hover">进入桌面 ${ic('chev-r', 18, 2)}</span>`;
    if (d.noShare) hover = `<span class="dk-hover static">${ic('info', 18, 1.8)}该设备没有允许屏幕共享</span>`;
    else if (!on) hover = '<span class="dk-hover static">设备离线</span>';
    if (mine) hover = MF.ctlCover('ss-restore', '显示远控窗口');
    const tools = phone
      ? [['files', 'folder', '文件传输'], ['view', 'play', '观看模式']]
      : mine
        ? [['files', 'folder', '文件传输'], ['term', 'terminal', '终端'], ['restart', 'restart', '重启'], ['port', 'port', '端口映射']]
        : [['files', 'folder', '文件传输'], ['view', 'play', '观看模式'], ['term', 'terminal', '终端'], ['port', 'port', '端口映射']];
    const bar =
      tools.map(([k, i, t]) => `<button class="dk-tool" data-act="dk-tool" data-tool="${k}"${on ? '' : ' disabled'}>${ic(i, 19, 1.7)}<span>${t}</span></button>`).join('') +
      `<button class="dk-tool more" data-act="dk-more" aria-label="更多工具">${ic('grid', 19, 1.7)}</button>`;
    const apps = S.apps[d.id] || [];
    const quick = phone
      ? ''
      : `<div class="dk-sec"><span>快速启动</span>${apps.length ? `<button class="link" data-act="dk-apps">${ic('grid', 15, 1.8)}应用管理</button>` : ''}</div>
        ${
          apps.length
            ? `<div class="dk-apps">${apps.map((a) => `<button class="dk-app" data-act="dd-connect" data-mode="control">${appIcon(a)}<span>${esc(a)}</span></button>`).join('')}
               <button class="dk-app" data-act="dk-apps"><span class="dd-plus">${ic('plus', 22, 1.8)}</span><span>添加</span></button></div>`
            : `<button class="dd-quick" data-act="dk-apps"><span class="dd-plus">${ic('plus', 26, 1.8)}</span>添加应用</button>`
        }`;
    return `<div class="dk-head">
        <span class="dd-pill${on ? ' on' : ''}">${on ? '<i></i>在线' : '离线'}</span>
        <h2 class="dk-name">${esc(d.name)}</h2>
        <button class="icon-btn dk-more" data-act="pop" data-pop="devmenu" aria-label="更多">${ic('more', 22)}</button>
      </div>
      <div class="dk-bound">绑定了 ${d.via.length} 个账号 ${tags}</div>
      ${MF.ctlBar(d)}
      <div class="dk-card${on ? '' : ' offline'}">
        <div class="dk-screen" role="button" tabindex="0" data-act="${mine ? 'ss-restore' : 'dd-connect'}" data-mode="control">${MF.thumbHtml(d)}${hover}</div>
        <div class="dk-tools">${bar}</div>
      </div>
      ${quick}`;
  };

  /* —— 全部设备 —— */
  function row(d) {
    const tags = [...new Set(d.via.filter(MF.srcOk))].map(MF.srcTag).join('');
    const ctl = MF.controllers(d).length;
    const state = ctl ? '被控中' : d.online ? '在线' : esc(d.seen || '离线');
    return `<div class="dk-row" role="button" tabindex="0" data-act="dview" data-view="device:${d.id}">
      <span class="os-sq lg ${d.os}${d.online ? ' on' : ''}">${ic(d.os, 16)}</span>
      <span class="dk-row-name">${esc(d.name)}</span>${tags}
      <span class="dk-row-state${ctl ? ' ctl' : d.online ? ' on' : ''}">${state}</span>
      <button class="icon-btn" data-act="dk-info" data-id="${d.id}" aria-label="设备详情">${ic('info', 20, 1.7)}</button>
      <span class="chev">${ic('chev-r', 18)}</span>
    </div>`;
  }

  function group(key, label, rows) {
    const col = !!S.collapsed[key];
    return `<button class="dev-sec dk-group${col ? ' collapsed' : ''}" data-act="toggle-sec" data-key="${key}"><span class="arr">${ic('chev-u', 16, 2)}</span>${label}</button>
      ${col ? '' : `<div class="dk-list">${rows}</div>`}`;
  }

  D.pages.all = function () {
    const devs = MF.visibleDevices();
    if (!devs.length) {
      return `${title('全部设备')}
        <div class="empty-hero"><img src="${MF.IMG.landscape}" alt="" draggable="false">
          <div class="empty-glass"><b>还没有可控设备</b>
            <p>登录后，你名下的设备会出现在这里。</p>
            <button class="btn" data-act="login-pick">去登录</button></div></div>`;
    }
    const banner = S.banner
      ? `<div class="dk-banner"><span class="dk-banner-i">${ic('info', 20, 2)}</span>
          <div><b>添加你的其他设备</b><p>在另一台设备上安装辰夕易达并登录同一个账号，就能在这里远控它。</p>
          <button class="btn btn-secondary dk-sm" data-act="how-add">如何添加设备</button></div>
          <button class="icon-btn" data-act="banner-close" aria-label="关闭">${ic('close', 18)}</button></div>`
      : '';
    const local = `<div class="dk-row local"><span class="os-sq lg win on">${ic('win', 16)}</span>
      <span class="dk-row-name">${MF.LOCAL.name}</span><span class="tag" style="--c:var(--primary)">本机</span>
      <span class="dk-row-state on">在线</span></div>`;
    const pcs = devs.filter((d) => d.os === 'win');
    const phones = devs.filter((d) => d.os === 'android');
    return `${title('全部设备')}${banner}
      ${group('all-pc', `电脑 ${pcs.length + 1}`, local + pcs.map(row).join(''))}
      ${phones.length ? group('all-phone', `手机与平板 ${phones.length}`, phones.map(row).join('')) : ''}`;
  };

  /* —— 开始协助 —— */
  D.pages.assist = function () {
    const h = S.host;
    const home = MF.hostHome();
    const signed = MF.identities().length > 0;
    const ready = String(S.partnerId).replace(/\s/g, '').length >= 6;
    const chips = S.recent.filter((r) => r.id);
    const fav = (id) => S.favorites.some((f) => f.id.replace(/\s/g, '') === id.replace(/\s/g, ''));
    const self = home
      ? `<div class="dk-host${h.allow ? '' : ' off'}">
          <div><small>本设备 ID</small><b class="num">${h.id}</b></div>
          <div><small>验证码</small><b class="num">${h.show ? esc(h.code) : '••••••'}</b>
            <span class="dk-host-acts"><button class="icon-btn" data-act="toggle-code" aria-label="显示验证码">${ic(h.show ? 'eye-off' : 'eye', 18)}</button>
            <button class="icon-btn" data-act="refresh-code" aria-label="刷新验证码">${ic('refresh', 18)}</button></span></div>
          <button class="btn btn-secondary dk-sm" data-act="share-id">${ic('share', 16, 1.8)}复制并分享</button>
        </div>
        <div class="host-tip">${h.allow ? `设备 ID 由 ${esc(home)} 分配，验证码可以随时刷新。` : '已关闭，其他设备无法远控本机。'}</div>`
      : `<div class="host-empty">${signed ? '只登录 Tailscale 时没有设备 ID，需要官方账号或自己的服务器来分配。' : '登录后会给本机分配设备 ID，对方用设备 ID 和验证码就能远控本机。'}</div>`;
    return `${title('远程协助')}
      <div class="dk-panel">
        <div class="dk-panel-head"><h3>本设备</h3>${home ? `<span class="dk-panel-end">允许他人远程协助<button class="switch${h.allow ? ' on' : ''}" data-act="toggle-host" aria-label="允许他人远程协助"></button></span>` : ''}</div>
        <div class="dk-panel-body">${self}</div>
      </div>
      <div class="dk-panel">
        <div class="dk-panel-head"><div><h3>远控伙伴设备</h3><p>通过伙伴设备的【设备 ID】及【验证码】发起远程控制</p></div></div>
        <div class="dk-panel-body">
          <label class="dk-label">伙伴的设备 ID</label>
          <div class="dk-inline">
            <input class="input num" data-bind="partnerId" inputmode="numeric" autocomplete="off" placeholder="请输入设备 ID" value="${esc(S.partnerId)}">
            ${signed ? `<button class="btn btn-primary" data-act="assist-start" data-ready-btn${ready ? '' : ' disabled'}>连接</button>` : '<button class="btn btn-primary" data-act="login-pick">登录后连接</button>'}
          </div>
          <div class="dk-recent-head"><span>最近连接</span>${chips.length ? `<button class="link" data-act="recent-clear">${ic('trash', 15, 1.8)}清除记录</button>` : ''}</div>
          <div class="dk-chips">${
            chips
              .map(
                (r) => `<span class="dk-chip"><button class="dk-chip-star${fav(r.id) ? ' on' : ''}" data-act="chip-fav" data-id="${esc(r.id)}" aria-label="收藏">${ic('star', 15, 1.8)}</button>
                <button data-act="chip-use" data-id="${esc(r.id)}">${esc(r.id)}</button>
                <button class="dk-chip-x" data-act="chip-del" data-id="${esc(r.id)}" aria-label="删除">${ic('close', 13, 2)}</button></span>`,
              )
              .join('') || '<span class="si-muted">还没有记录</span>'
          }</div>
        </div>
      </div>`;
  };

  /* —— 收藏设备 —— */
  D.pages.favorites = function () {
    const rows = S.favorites
      .map(
        (f, i) => `<div class="dk-row">
          <span class="src-sq" style="--c:#f5a524">${ic('star', 17, 2)}</span>
          <span class="dk-row-name">${esc(f.name)}</span><span class="dk-row-id num">${esc(f.id)}</span>
          <button class="btn btn-primary dk-sm" data-act="fav-connect" data-i="${i}">连接</button>
          <button class="icon-btn" data-act="fav-remove-page" data-i="${i}" aria-label="取消收藏">${ic('trash', 18)}</button>
        </div>`,
      )
      .join('');
    return `${title('收藏设备', `<button class="btn btn-secondary dk-sm" data-act="fav-new">${ic('plus', 16, 2)}添加收藏设备</button>`)}
      ${rows ? `<div class="dk-list">${rows}</div>` : '<div class="footnote" style="text-align:center;padding-top:60px">还没有收藏设备</div>'}`;
  };

  /* —— 设置 —— */
  const TABS = [['general', '常规'], ['route', '线路'], ['safe', '安全'], ['about', '关于']];
  const setRow = (icon, t, desc, end) => `<div class="set-row">${icon ? `<span class="set-ic">${ic(icon, 22, 1.7)}</span>` : '<span class="set-ic"></span>'}
    <div class="set-main"><b>${t}</b>${desc ? `<small>${desc}</small>` : ''}</div><div class="set-end">${end}</div></div>`;
  const toggle = (key, locked) =>
    `<span class="set-state">${S.prefs[key] ? '开' : '关'}</span><button class="switch${S.prefs[key] ? ' on' : ''}" data-act="${locked ? 'pref-locked' : 'pref'}" data-key="${key}" aria-label="切换"></button>`;
  const go = (act, label, extra = '') => `<button class="btn btn-secondary dk-sm" data-act="${act}"${extra}>${label}</button>`;

  D.pages.settings = function () {
    const cur = MF.currentLine();
    const shown = MF.shownIdentity();
    const auto = S.display === 'auto' || !MF.identities().some((i) => i.key === S.display);
    let body;
    if (S.stab === 'general') {
      body =
        setRow('power', '开机自动启动', '', toggle('autostart')) +
        setRow('bolt', '防止电脑休眠', '休眠后无法被远控，建议开启', toggle('nosleep')) +
        setRow('refresh', '自动更新', '空闲时自动更新，不打扰正在进行的远控', toggle('autoupdate')) +
        setRow('image', '外观', '', `<div class="seg dk-seg">${[['light', '浅色'], ['dark', '深色']].map(([k, l]) => `<button class="${S.theme === k ? 'on' : ''}" data-act="set-theme" data-key="${k}">${l}</button>`).join('')}</div>`) +
        setRow('me', '显示哪个身份', '默认按 官方服务器 > 自有服务器 > Tailscale', go('display-pick', auto ? '自动' : esc(shown.name)));
    } else if (S.stab === 'route') {
      body =
        setRow('route', '默认线路', cur ? `${esc(cur.name)} · ${MF.SOURCES[cur.src].label}${MF.isAuto() ? '（自动）' : ''}` : '登录后可选', go('open-route', '选择')) +
        setRow('bolt', '自动测速', '每 4 秒测一次各线路延迟', toggle('autoMeasure')) +
        setRow('server', '打洞失败时自动改走中继', '只对支持中继的线路生效，官方线路除外', toggle('autoRelay')) +
        setRow('shield', '接受官方转交', '在每台自建服务器的详情里单独设置', go('dview', '线路与登录', ' data-view="servers"'));
    } else if (S.stab === 'safe') {
      body =
        setRow('lock', '远控结束后被控端自动锁屏', '', toggle('lockAfter')) +
        setRow('volume', '被控端静音运行', '被控端设为静音，控制端仍能听到声音', toggle('mute')) +
        setRow('eye-off', '防窥模式', '远控时关闭被控端显示屏', toggle('privacy')) +
        setRow('key', '证书指纹变化时提醒', '防止服务器被静默替换，始终开启', toggle('fpAlert', true));
    } else {
      body =
        setRow('info', '版本', '辰夕易达 0.2.0 · AGPL-3.0', go('stub', '检查更新', ' data-title="检查更新"')) +
        setRow('code', '开源与许可', 'Moonlight、Sunshine、miuix、Tailscale 等上游声明', go('licenses', '查看'));
    }
    return `${title('设置')}
      <div class="dk-tabs">${TABS.map(([k, l]) => `<button class="${S.stab === k ? 'on' : ''}" data-act="set-tab" data-key="${k}">${l}</button>`).join('')}</div>
      <div class="dk-list">${body}</div>`;
  };

  /* —— 弹窗：更多工具 / 快速启动应用 / 添加收藏 / 如何添加设备 —— */
  MF.modals.tools = () => {
    const d = MF.DEVICES.find((x) => x.id === S.detail);
    const list = [
      ['files', 'folder', '文件传输'],
      ['term', 'terminal', '终端'],
      ['restart', 'restart', '重启'],
      ['port', 'port', '端口映射'],
      ['view', 'play', '观看模式'],
      ['wake', 'power', '远程开机'],
      ['shutdown', 'power', '关机'],
    ];
    return `<div class="dlg-title">更多工具</div><div class="dlg-desc">${esc(d.name)}</div>
      <div class="dialog-body">${list
        .map(([k, i, t]) => {
          const dis = k === 'wake' ? d.online : !d.online;
          return `<button class="row plain${dis ? ' dis' : ''}" data-act="${dis ? 'noop' : 'dk-tool'}" data-tool="${k}" style="padding-left:24px">
            <span class="row-ic">${ic(i, 22, 1.7)}</span><span class="row-main"><span class="row-title">${t}</span></span><span class="row-end"><span class="chev">${ic('chev-r', 18)}</span></span></button>`;
        })
        .join('')}</div>
      <div class="btn-row"><button class="btn btn-secondary" data-act="close">关闭</button></div>`;
  };

  MF.modals.apps = (m) => {
    const have = S.apps[S.detail] || [];
    const all = ['VS Code', 'Steam', '浏览器', '文件管理器', '终端', '记事本', '画图'];
    return `<div class="dlg-title">选择要添加的快速启动应用</div><div class="dlg-desc">共 ${all.length} 个应用可添加</div>
      <div class="dialog-body">${all
        .map((a) => {
          const on = have.includes(a) || m.sel.includes(a);
          return `<button class="row plain${have.includes(a) ? ' dis' : ''}" data-act="${have.includes(a) ? 'noop' : 'app-check'}" data-name="${a}" style="padding-left:24px">
            ${appIcon(a)}<span class="row-main"><span class="row-title">${a}</span></span><span class="dk-check${on ? ' on' : ''}">${on ? ic('check', 14, 3) : ''}</span></button>`;
        })
        .join('')}</div>
      <div class="btn-row"><button class="btn btn-secondary" data-act="close">取消</button><button class="btn btn-primary" data-act="apps-add"${m.sel.length ? '' : ' disabled'}>添加</button></div>`;
  };

  MF.modals['fav-new'] = (m) => {
    const f = (label, key, ph) => `<div class="field"><label>${label}</label><input class="input" data-mbind="${key}" value="${esc(m[key] || '')}" placeholder="${ph}" autocomplete="off"></div>`;
    return `<div class="dlg-title">添加收藏设备</div><div style="height:12px"></div>
      ${f('伙伴的设备 ID', 'id', '请输入设备 ID')}${f('设备验证码（可选）', 'code', '请输入设备验证码')}${f('备注名称（可选）', 'name', '请输入名称')}
      ${m.err ? `<div class="field-err" style="padding:0 24px 6px">${esc(m.err)}</div>` : ''}
      <div class="btn-row"><button class="btn btn-secondary" data-act="close">取消</button><button class="btn btn-primary" data-act="fav-save">添加</button></div>`;
  };

  MF.modals['how-add'] = () => `<div class="dlg-title">如何添加设备</div><div style="height:8px"></div>
    <div class="stages">${[
      '在另一台电脑或手机上安装辰夕易达',
      '登录同一个账号：官方账号、你自己的服务器或 Tailscale 都可以',
      '打开“允许远控本机”，它就会出现在“我的设备”里',
    ]
      .map((t, i) => `<div class="stage done"><span class="dot">${i + 1}</span>${t}</div>`)
      .join('')}</div>
    <div class="notice">一台设备可以同时登录多个账号，连接时挑一条快的线路就行。</div>
    <div class="btn-row"><button class="btn btn-primary" data-act="close">知道了</button></div>`;

  /* —— 动作 —— */
  A['dk-tool'] = (el) => {
    const t = el.dataset.tool;
    if (['files', 'view', 'term'].includes(t)) {
      MF.closeAll();
      return A['dd-connect']({ dataset: { mode: t } });
    }
    MF.toast(`「${{ restart: '重启', port: '端口映射', wake: '远程开机', shutdown: '关机' }[t]}」在原型里没有展开`);
  };
  A['dk-more'] = () => MF.open({ type: 'tools' });
  A['dk-info'] = (el) => MF.open({ type: 'device-info', id: el.dataset.id });
  A['dk-apps'] = () => MF.open({ type: 'apps', sel: [] });
  A['app-check'] = (el) => {
    const m = MF.top();
    const n = el.dataset.name;
    MF.update({ sel: m.sel.includes(n) ? m.sel.filter((x) => x !== n) : [...m.sel, n] });
  };
  A['apps-add'] = () => {
    const m = MF.top();
    S.apps[S.detail] = [...(S.apps[S.detail] || []), ...m.sel];
    MF.close();
    MF.renderPage();
  };
  A['banner-close'] = () => {
    S.banner = false;
    MF.renderPage();
  };
  A['how-add'] = () => MF.open({ type: 'how-add' });
  A['share-id'] = () => MF.toast('设备 ID 和验证码已复制，可以直接发给对方');
  A['recent-clear'] = () => {
    S.recent = S.recent.filter((r) => !r.id);
    MF.renderPage();
  };
  A['chip-use'] = (el) => {
    S.partnerId = el.dataset.id;
    MF.renderPage();
  };
  A['chip-del'] = (el) => {
    S.recent = S.recent.filter((r) => r.id !== el.dataset.id);
    MF.renderPage();
  };
  A['chip-fav'] = (el) => {
    const id = el.dataset.id;
    const i = S.favorites.findIndex((f) => f.id.replace(/\s/g, '') === id.replace(/\s/g, ''));
    if (i >= 0) S.favorites.splice(i, 1);
    else S.favorites.push({ name: (S.recent.find((r) => r.id === id) || {}).name || '伙伴 ' + id, id });
    MF.renderPage();
    MF.toast(i >= 0 ? '已取消收藏' : '已收藏');
  };
  A['fav-new'] = () => MF.open({ type: 'fav-new' });
  A['fav-save'] = () => {
    const m = MF.top();
    const id = MF.fmtId(m.id);
    if (id.replace(/\s/g, '').length < 6) return MF.update({ err: '请填写伙伴的设备 ID' });
    S.favorites.push({ name: (m.name || '').trim() || '伙伴 ' + id, id });
    MF.close();
    MF.renderPage();
    MF.toast('已收藏');
  };
  A['fav-connect'] = (el) => {
    S.partnerId = S.favorites[+el.dataset.i].id;
    A['assist-start']();
  };
  A['fav-remove-page'] = (el) => {
    S.favorites.splice(+el.dataset.i, 1);
    MF.renderPage();
  };
  A['set-tab'] = (el) => {
    S.stab = el.dataset.key;
    MF.renderPage();
  };
  A.pref = (el) => {
    S.prefs[el.dataset.key] = !S.prefs[el.dataset.key];
    MF.renderPage();
  };
  A['pref-locked'] = () => MF.toast('这一项始终开启');
})(window.MF);
