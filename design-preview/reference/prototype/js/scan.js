// 扫一扫（手机）：统一的扫码入口——服务器登录码、电脑端登录码……都走这一个界面。
// 先在取景框里识别，再预览扫到的是什么、会发生什么，用户确认后才继续，不会扫完直接登录。
window.MF = window.MF || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;

  S.scanKind = 'server'; // 评审面板里选：这次扫到的是哪种码
  MF.SCAN_KINDS = [
    { key: 'server', label: '服务器登录码' },
    { key: 'desktop', label: '电脑端登录码' },
  ];

  // 取景框里的示意二维码：三个定位角 + 伪随机码点（种子固定，每次画出来一样）
  const QR = (() => {
    const n = 21;
    let seed = 7;
    const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;
    const corners = [[0, 0], [n - 7, 0], [0, n - 7]];
    const inCorner = (x, y) => corners.some(([cx, cy]) => x >= cx - 1 && x <= cx + 7 && y >= cy - 1 && y <= cy + 7);
    let dots = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!inCorner(x, y) && rnd() > 0.52) dots += `M${x} ${y}h1v1h-1z`;
    const eye = ([x, y]) => `<path fill-rule="evenodd" d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    return `<svg viewBox="0 0 ${n} ${n}" aria-hidden="true">${corners.map(eye).join('')}<path d="${dots}"/></svg>`;
  })();

  // 预览：扫到的是什么、确认后会发生什么。码的类型不同，预览和下一步也不同
  function preview(f) {
    const card = (sq, title, sub) =>
      `<div class="method">${sq}<span class="row-main"><span class="row-title">${esc(title)}</span><span class="row-sub">${esc(sub)}</span></span></div>`;
    const btns = (act, label, go, goLabel) =>
      `<div class="btn-row"><button class="btn btn-secondary" data-act="${act}">${label}</button><button class="btn btn-primary" data-act="${go}">${goLabel}</button></div>`;
    if (f.kind === 'server') {
      return `<div class="dlg-title">扫到服务器登录码</div>
        ${card(`<span class="src-sq c-server">${ic(MF.SOURCES.server.icon, 18, 2)}</span>`, f.name, MF.hostOf(f.url))}
        ${btns('scan-again', '重新扫描', 'scan-go', '添加服务器')}`;
    }
    const id = MF.shownIdentity();
    return `<div class="dlg-title">扫到电脑端登录码</div>
      ${card(`<span class="os-sq lg win on">${ic('win', 16)}</span>`, f.name, id ? `将登录为 ${id.name}` : '手机上还没有登录')}
      ${id ? btns('close', '取消', 'scan-go', '确认登录') : btns('close', '取消', 'scan-login', '去登录')}`;
  }

  // 整屏页面，不套弹窗外壳；still：同一次扫码里的重绘，不重放入场
  MF.scanHtml = function (m, still) {
    const f = m.found;
    return `<div class="scan${still ? ' still' : ''}${f ? ' found' : ''}">
      <div class="statusbar"><span class="num">${MF.clock()}</span><span class="sb-icons">${MF.statusIcons()}</span></div>
      <div class="scan-head"><button class="scan-back" data-act="close" aria-label="返回">${ic('chev-l', 26, 2)}</button><b>扫一扫</b></div>
      <div class="scan-view">
        <div class="scan-code">${QR}</div>
        <i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
        <i class="scan-line"></i><span class="scan-ok">${ic('check', 26, 2.6)}</span>
      </div>
      <div class="scan-hint">服务器登录码、电脑上的登录码都能扫</div>
      <div class="scan-tools">
        <button data-act="stub" data-title="手电筒"><i>${ic('bolt', 22, 1.7)}</i>手电筒</button>
        <button data-act="stub" data-title="相册"><i>${ic('image', 22, 1.7)}</i>相册</button>
      </div>
      ${f ? `<div class="scan-sheet" role="dialog" aria-label="扫描结果">${preview(f)}</div>` : ''}
    </div>`;
  };

  // 取景一会儿后“识别”出一个码：原型里没有摄像头，扫到哪种由评审面板决定
  let timer = 0;
  function look(m) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (MF.top() !== m) return;
      MF.update({ found: S.scanKind === 'desktop' ? { kind: 'desktop', name: MF.LOCAL.name } : { kind: 'server', ...MF.SAMPLE_CRED } });
    }, 1600);
  }

  /* —— 动作 —— */
  A.scan = () => {
    const m = { type: 'scan', found: null };
    MF.open(m);
    look(m);
  };
  A['scan-again'] = () => {
    MF.update({ found: null });
    look(MF.top());
  };
  A['scan-go'] = () => {
    const f = MF.top().found;
    MF.close();
    // 服务器登录码：地址和指纹已经扫到，接着核对指纹、输密码登录
    if (f.kind === 'server') return MF.open({ type: 'add-server', step: 2, url: f.url, fp: f.fp, name: f.name, pwd: '' });
    MF.toast(`已在 ${f.name} 上登录`);
  };
  A['scan-login'] = () => {
    MF.closeAll();
    A['login-pick']();
  };
})(window.MF);
