// 桌面端（Windows）外壳，仿 UU 电脑端：标题栏右侧工具按钮 + 左侧树形导航 + 右侧内容；以及弹出菜单
window.MF = window.MF || {};
MF.desk = MF.desk || {};
MF.pops = MF.pops || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;
  const D = MF.desk;

  S.dview = null; // 'device:<id>' | 'all' | 'assist' | 'favorites' | 'servers' | 'settings'
  S.dcol = {}; // 侧栏分组折叠
  S.banner = true; // 全部设备页顶部的引导条

  // 当前视图；选中的设备不可见了（退出登录等）就回到全部设备
  D.view = function () {
    let v = S.dview;
    if (!v) {
      const d = MF.visibleDevices().find((x) => x.online) || MF.visibleDevices()[0];
      v = d ? 'device:' + d.id : 'all';
    }
    if (v.startsWith('device:') && !MF.visibleDevices().some((d) => 'device:' + d.id === v)) v = 'all';
    S.dview = v;
    S.detail = v.startsWith('device:') ? v.slice(7) : null;
    return v;
  };

  MF.setView = function (v) {
    S.dview = v;
    D.view();
    MF.renderNav();
    MF.renderPage();
  };

  /* —— 标题栏 —— */
  D.titleActs = function () {
    const id = MF.shownIdentity();
    const acc = id ? `<span class="tb-ava"><img src="${MF.IMG.avatar}" alt=""></span>` : ic('me', 20, 1.7);
    return `<button class="tb-btn" data-act="pop" data-pop="screen" title="手机作副屏">${ic('screens', 20, 1.7)}</button>
      <button class="tb-btn" data-act="pop" data-pop="notice" title="通知">${ic('bell', 20, 1.7)}<i class="tb-dot"></i></button>
      <button class="tb-btn" data-act="pop" data-pop="account" title="账号">${acc}</button>
      <button class="tb-btn" data-act="pop" data-pop="menu" title="菜单">${ic('menu', 20, 1.7)}</button>`;
  };

  D.titlebar = () => `<div class="titlebar">
      <span class="tb-logo"></span><span class="tb-name">辰夕易达</span>
      <span class="tb-acts" id="tb-acts">${D.titleActs()}</span>
      <span class="tb-sep"></span>
      <span class="win-ctl"><span>${ic('min', 14)}</span><span>${ic('max', 13)}</span><span>${ic('close', 14)}</span></span>
    </div>`;

  /* —— 侧栏 —— */
  let sideView = null; // 上次渲染时选中的项，换了才播指示条动画
  let bump = false;
  const item = (view, lead, label, end = '') =>
    `<button class="side-item${S.dview === view ? ' on' + (bump ? ' bump' : '') : ''}" data-act="dview" data-view="${view}">${lead}<span class="si-name">${label}</span>${end}</button>`;

  const section = (key, icon, label, body) => {
    const col = !!S.dcol[key];
    return `<button class="side-sec${col ? ' collapsed' : ''}" data-act="dsec" data-key="${key}">${ic(icon, 20, 1.7)}<span>${label}</span><span class="arr">${ic('chev-u', 15, 2)}</span></button>
      ${col ? '' : `<div class="side-group">${body}</div>`}`;
  };

  const lead = (inner, dot = '') => `<i class="si-dot${dot}"></i><span class="si-ic">${inner}</span>`;

  D.sidebar = function () {
    D.view();
    bump = sideView !== S.dview;
    sideView = S.dview;
    const devs = MF.visibleDevices();
    // 正在被远控的设备在名字后面带个角标，数字是远控它的连接数
    const badge = (d) => {
      const n = MF.controllers(d).length;
      return n ? `<span class="si-badge" title="被控中">${ic('cast', 11, 2)}${n}</span>` : '';
    };
    const devItems =
      devs.map((d) => item('device:' + d.id, `<i class="si-dot${d.online ? ' on' : ''}"></i><span class="os-sq ${d.os}${d.online ? ' on' : ''}">${ic(d.os, 12)}</span>`, esc(d.name), badge(d))).join('') +
      item('all', lead(ic('grid', 17, 1.8)), '全部设备');
    const assist = item('assist', lead(ic('assist', 18, 1.7)), '开始协助') + item('favorites', lead(ic('star', 18, 1.7)), '收藏设备');
    const cur = MF.currentLine();
    const servers =
      item('servers', lead(ic('route', 18, 1.7)), '线路与登录', cur ? MF.latHtml(cur) : '<span class="si-muted">未登录</span>') +
      `<button class="side-item" data-act="add-server">${lead(ic('plus', 18, 1.8))}<span class="si-name">添加服务器</span></button>`;
    return `<div class="side-scroll">
        ${section('devices', 'devices', '我的设备', devItems)}
        ${section('assist', 'assist', '远程协助', assist)}
        ${section('servers', 'server', '服务器', servers)}
      </div>
      <div class="side-foot">${item('settings', `<span class="si-ic">${ic('gear', 20, 1.7)}</span>`, '设置')}</div>`;
  };

  D.page = function () {
    const v = D.view();
    if (v.startsWith('device:')) return D.devicePage(MF.DEVICES.find((d) => 'device:' + d.id === v));
    if (v === 'servers') return MF.pages.servers();
    return D.pages[v]();
  };

  /* —— 弹出菜单 —— */
  const pItem = (act, icon, label, extra = '') => `<button class="pop-item" data-act="${act}"${extra}>${ic(icon, 18, 1.7)}<span>${label}</span></button>`;

  MF.pops.screen = {
    align: 'right',
    cls: 'wide',
    html() {
      const phones = MF.visibleDevices().filter((d) => d.os === 'android');
      const row = (d) =>
        `<button class="pop-item${d.online ? '' : ' dis'}" data-act="${d.online ? 'as-screen' : 'noop'}" data-id="${d.id}">${ic('android', 18)}<span>${esc(d.name)}</span><span class="pop-end">${d.online ? '可连接' : '离线'}</span></button>`;
      return `<div class="pop-head"><b>手机作副屏</b><p>把登录同一账号的手机或平板扩展成这台电脑的触控副屏。</p></div>
        ${phones.length ? `<div class="pop-sec">可连接设备</div>${phones.filter((d) => d.online).map(row).join('') || '<div class="pop-empty">暂无</div>'}
        <div class="pop-sec">其他设备</div>${phones.filter((d) => !d.online).map(row).join('') || '<div class="pop-empty">暂无</div>'}` : '<div class="pop-empty">登录后会列出你的手机和平板</div>'}
        <div class="pop-sep"></div>${pItem('stub', 'window', '布局方向', ' data-title="布局方向"')}`;
    },
  };

  MF.pops.notice = {
    align: 'right',
    cls: 'wide',
    html: () =>
      `<div class="pop-head"><b>通知</b></div>
      ${[
        ['shield', 'chen-nas 的证书指纹已核对', '今天 09:10'],
        ['server', 'la-relay 已离线 2 小时', '今天 14:02'],
        ['bolt', '辰夕易达 0.2.1 可以更新', '昨天'],
      ]
        .map(([i, t, s]) => `<div class="pop-note">${ic(i, 18, 1.7)}<div><span>${t}</span><small>${s}</small></div></div>`)
        .join('')}`,
  };

  MF.pops.account = {
    align: 'right',
    cls: 'wide',
    html() {
      const id = MF.shownIdentity();
      if (!id) {
        return `<div class="pop-acc">${MF.avatarHtml(null, 'sm')}<div><b>未登录</b><small>登录后会列出你的设备</small></div></div>
          <div class="pop-pad"><button class="btn btn-primary" data-act="login-pick">登录</button></div>`;
      }
      const auto = S.display === 'auto' || !MF.identities().some((i) => i.key === S.display);
      return `<div class="pop-acc">${MF.avatarHtml(id, 'sm')}
          <div><b>${esc(id.name)}</b><small><span class="tag ${MF.SOURCES[id.kind].cls}">${id.label}</span></small></div></div>
        <div class="pop-sep"></div>
        <button class="pop-item" data-act="account">${ic('me', 18, 1.7)}<span>我的账号</span><span class="pop-end">已登录 ${MF.identities().length}</span></button>
        <button class="pop-item" data-act="display-pick">${ic('swap', 18, 1.7)}<span>显示哪个身份</span><span class="pop-end">${auto ? '自动' : esc(id.name)}</span></button>
        ${pItem('dview', 'route', '线路与登录', ' data-view="servers"')}
        <div class="pop-sep"></div>
        <button class="pop-item danger" data-act="logout-all">${ic('logout', 18, 1.7)}<span>退出全部登录</span></button>`;
    },
  };

  MF.pops.menu = {
    align: 'right',
    html: () =>
      [
        ['file', '已接收文件', 'stub'],
        ['mail', '消息中心', 'stub'],
        ['help', '帮助与反馈', 'stub'],
        ['hand', '新手引导', 'guide-replay'],
        ['devices', '如何添加设备', 'how-add'],
        ['code', '开源与许可', 'licenses'],
        ['refresh', '检查更新', 'stub'],
      ]
        .map(([i, t, a]) => pItem(a, i, t, ` data-title="${t}"`))
        .join(''),
  };

  MF.pops.devmenu = {
    align: 'left',
    html: () =>
      pItem('dev-refresh', 'refresh', '刷新') +
      pItem('dd-info', 'info', '设备详情') +
      pItem('stub', 'window', '重命名', ' data-title="重命名"') +
      `<button class="pop-item danger" data-act="stub" data-title="删除设备">${ic('trash', 18, 1.7)}<span>删除设备</span></button>`,
  };

  // 锚在点击的按钮下方；外框按视口缩放过，坐标要换算回未缩放的尺寸
  A.pop = (el) => {
    const screen = el.closest('.screen');
    const sr = screen.getBoundingClientRect();
    const k = sr.width / screen.offsetWidth;
    const r = el.getBoundingClientRect();
    MF.open({ type: 'pop', name: el.dataset.pop, pos: { top: (r.bottom - sr.top) / k + 6, left: (r.left - sr.left) / k, right: (sr.right - r.right) / k } });
  };

  D.popHtml = function (m) {
    const P = MF.pops[m.name];
    const side = P.align === 'left' ? `left:${m.pos.left}px` : `right:${m.pos.right}px`;
    return `<div class="pop-scrim" data-scrim></div><div class="popover ${P.cls || ''}" style="top:${m.pos.top}px;${side}">${P.html(m)}</div>`;
  };

  A.dview = (el) => {
    MF.closeAll();
    MF.setView(el.dataset.view);
  };
  A.dsec = (el) => {
    S.dcol[el.dataset.key] = !S.dcol[el.dataset.key];
    MF.renderNav();
  };
  A['as-screen'] = (el) => MF.toast(`已把 ${MF.DEVICES.find((d) => d.id === el.dataset.id).name} 作为副屏（原型）`);
  A['dev-refresh'] = () => MF.toast('设备状态已刷新');
})(window.MF);
