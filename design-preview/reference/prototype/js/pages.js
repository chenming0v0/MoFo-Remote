// 我的设备、远程协助、我的
window.MF = window.MF || {};
MF.pages = MF.pages || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;

  MF.FILTERS = [
    { key: 'all', label: '全部设备' },
    { key: 'official', label: '官方账号' },
    { key: 'server', label: '自有服务器' },
    { key: 'ts', label: 'Tailscale' },
  ];

  const shortTag = (key) =>
    key === 'official' ? '<span class="tag c-official">官方</span>' : key === 'ts' ? '<span class="tag c-ts">TS</span>' : '<span class="tag c-server">自有</span>';

  function matchFilter(d) {
    if (S.filter === 'all') return true;
    return d.via.some((k) => MF.srcOk(k) && (k === S.filter || (S.filter === 'server' && k.startsWith('server:'))));
  }

  function thumb(d) {
    // 截到桌面用截图（这里用 CSS 画的示意桌面）；截不到就用构成主义默认图：电脑横图，手机竖图
    if (d.shot) return '<div class="shot"><i class="w w1"></i><i class="w w2"></i><div class="tb"><i></i><i></i><i></i><i></i></div></div>';
    return `<img src="${d.os === 'win' ? MF.IMG.landscape : MF.IMG.portrait}" alt="" draggable="false">`;
  }
  MF.thumbHtml = thumb;

  MF.avatarHtml = (id, size = '') =>
    id
      ? `<span class="avatar ${size} k-${id.kind}"><img src="${MF.IMG.avatar}" alt="" draggable="false"></span>`
      : `<span class="avatar ${size} k-none">${ic('me', size === 'sm' ? 20 : 34, 1.6)}</span>`;

  function devCard(d) {
    const tags = [...new Set(d.via.filter(MF.srcOk).map((k) => (k.startsWith('server:') ? 'server' : k)))].map(shortTag).join('');
    const ctl = MF.controllers(d).length > 0;
    return `<div class="dev-card sink${d.online ? '' : ' offline'}" role="button" tabindex="0" data-act="open-device" data-id="${d.id}">
      <div class="dev-thumb">${thumb(d)}${d.online ? `<span class="online-badge${ctl ? ' ctl' : ''}"><i></i>${ctl ? '被控中' : '在线'}</span>` : ''}</div>
      <div class="dev-info">
        <span class="dev-name">${esc(d.name)}</span>
        <span class="dev-meta"><span class="os-badge ${d.os}${d.online ? ' on' : ''}">${ic(d.os, 14)}</span>${tags}</span>
      </div>
      <span class="dev-chev">${ic('chev-r', 20)}</span>
    </div>`;
  }

  function section(key, title, items) {
    if (!items.length) return '';
    const col = !!S.collapsed[key];
    return `<button class="dev-sec${col ? ' collapsed' : ''}" data-act="toggle-sec" data-key="${key}">${title} ${items.length}<span class="arr">${ic('chev-u', 16, 2)}</span></button>
      ${col ? '' : `<div class="dev-list">${items.map(devCard).join('')}</div>`}`;
  }

  MF.pages.devices = function () {
    const all = MF.visibleDevices();
    const f = MF.FILTERS.find((x) => x.key === S.filter) || MF.FILTERS[0];
    const head = `<div class="large-title"><h2>可控设备</h2>
      ${all.length ? `<button class="pill-btn sink" data-act="device-filter">${ic('devices', 20, 1.7)}${f.label}</button>` : ''}</div>`;

    if (!all.length) {
      return `${head}
        <div class="empty-hero">
          <img src="${S.device === 'desktop' ? MF.IMG.landscape : MF.IMG.portrait}" alt="" draggable="false">
          <div class="empty-glass">
            <b>还没有可控设备</b>
            <p>登录后，你名下的设备会出现在这里。</p>
            <button class="btn" data-act="login-pick">去登录</button>
          </div>
        </div>`;
    }

    const list = all.filter(matchFilter);
    if (!list.length) return `${head}<div class="footnote" style="text-align:center;padding-top:40px">“${f.label}”下暂时没有设备</div>`;
    return head + section('online', '在线设备', list.filter((d) => d.online)) + section('offline', '离线设备', list.filter((d) => !d.online));
  };

  MF.pages.me = function () {
    const id = MF.shownIdentity();
    // 头部只放名字和“登录在哪种服务器”的标记，不显示密码；点一下进我的账号，没登录时去登录
    const text = id
      ? `<span class="me-name">${esc(id.name)}</span><span class="me-sub"><span class="tag ${MF.SOURCES[id.kind].cls}">${id.label}</span></span>`
      : `<span class="me-name">未登录</span><span class="me-link">点击登录 ${ic('chev-r', 14, 2)}</span>`;
    const head = `<div class="me-head" role="button" tabindex="0" data-act="${id ? 'account' : 'login-pick'}">
        ${MF.avatarHtml(id)}
        <span class="me-text">${text}</span>
        ${S.device === 'phone' ? `<button class="icon-btn me-scan" data-act="scan" aria-label="扫一扫">${ic('scan', 26, 1.7)}</button>` : ''}
      </div>`;
    const menu = [
      ['file', '已接收文件', 'stub'],
      ['mail', '消息中心', 'stub'],
      ['help', '帮助与反馈', 'stub'],
      ['hand', '新手引导', 'guide-replay'],
      ['code', '开源与许可', 'licenses'],
      ['gear', '设置', 'settings'],
    ];
    return `${head}
      <div class="card">${menu
        .map(
          ([i, t, a]) => `<button class="row" data-act="${a}" data-title="${t}">
            <span class="row-ic">${ic(i, 24, 1.7)}</span>
            <span class="row-main"><span class="row-title">${t}</span></span>
            <span class="row-end"><span class="chev">${ic('chev-r', 18)}</span></span></button>`,
        )
        .join('')}</div>
      <div class="footnote" style="text-align:center">辰夕易达 · 永久免费，永久开源（AGPL-3.0）</div>`;
  };
})(window.MF);
