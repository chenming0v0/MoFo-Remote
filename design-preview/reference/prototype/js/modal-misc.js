// 连接过程、远程协助验证码、设置、开源许可，以及页面上的零散动作
window.MF = window.MF || {};
MF.modals = MF.modals || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;
  const chev = `<span class="chev">${ic('chev-r', 18)}</span>`;

  /* —— 连接过程：寻址 → 打洞/隧道 → 握手 → 进入画面 —— */
  const STAGES = {
    official: ['官方服务器寻址', '打洞判定', '握手与端到端加密', ''],
    server: ['服务器寻址', '打洞（打不通自动走中继）', '握手与端到端加密', ''],
    ts: ['Tailnet 寻址', '建立 WireGuard 隧道', '握手与端到端加密', ''],
  };

  // 线路 → 连接路径；远程协助的跨服务器转交由调用方直接给 path
  MF.pathOf = (line) => ({
    name: line.name,
    label: MF.SOURCES[line.src].label,
    src: line.src,
    stages: STAGES[line.src],
    relayable: line.src === 'server',
    relayText: '打洞失败，已改走中继',
  });

  MF.modals.connect = (m) => {
    const p = m.path;
    const labels = [...p.stages];
    if (m.relay) labels[1] = p.relayText;
    labels[3] = MF.MODES[m.mode].last;
    const items = labels
      .map((t, i) => {
        let cls = '';
        if (m.done || i < m.stage) cls = 'done';
        else if (i === m.stage) cls = m.fail ? 'fail' : 'run';
        const mark = cls === 'done' ? ic('check', 13, 3) : cls === 'fail' ? ic('close', 13, 3) : '';
        return `<div class="stage ${cls}"><span class="dot">${mark}</span>${esc(t)}</div>`;
      })
      .join('');
    let foot = '<div class="btn-row"><button class="btn btn-secondary" data-act="close">取消</button></div>';
    if (m.fail) {
      foot = `<div class="notice warn">官方线路只打洞、不中转，换自有服务器或 Tailscale 再试。</div>
        <div class="btn-row"><button class="btn btn-secondary" data-act="close">关闭</button><button class="btn btn-primary" data-act="fail-switch">切换线路</button></div>`;
    } else if (m.done) {
      foot = `<div class="notice">原型演示到这里，真实应用会在这一步${MF.MODES[m.mode].last}。</div>
        <div class="btn-row"><button class="btn btn-secondary" data-act="close">断开</button></div>`;
    }
    return `<div class="dlg-title">${m.done ? '已连接' : m.fail ? '连接失败' : '正在连接'}</div>
      <div class="dlg-desc">${esc(m.name)} · 经 ${esc(p.name)}（${esc(p.label)}）</div>
      <div class="stages">${items}</div>${foot}`;
  };

  // target: { name, id?, nat?, partnerId? }；连上后记进“最近连接”
  MF.startConnect = function (target, line, mode = 'control', path) {
    const p = path || MF.pathOf(line);
    const m = { type: 'connect', name: target.name, deviceId: target.id, mode, path: p, stage: 0, fail: false, done: false, relay: false };
    MF.open(m);
    const tick = () => {
      if (MF.top() !== m) return;
      if (m.stage === 1 && target.nat === 'hard') {
        if (!p.relayable) {
          m.fail = true;
          return MF.renderOverlay();
        }
        m.relay = true;
      }
      m.stage += 1;
      if (m.stage >= 3) {
        m.done = true;
        MF.addRecent({ name: target.name, device: target.id, id: target.partnerId, path: m.relay ? p.name + ' 中转' : p.name });
        // 连上后进入远控画面：桌面端打开远控窗口；手机横屏进入远控（文件传输、终端在原型里停在这一步）
        if (S.device === 'desktop' || mode === 'control' || mode === 'view') {
          setTimeout(() => {
            if (MF.top() !== m) return;
            MF.closeAll();
            MF.openSession(
              { name: target.name, deviceId: target.id, path: p, lineId: line ? line.id : null, relay: m.relay, lat: 48 },
              { ui: { watch: mode === 'view' } },
            );
          }, 700);
        }
      }
      MF.renderOverlay();
      if (!m.done) setTimeout(tick, 800);
    };
    setTimeout(tick, 800);
  };

  MF.addRecent = function (r) {
    S.recent = [{ ...r, when: '刚刚' }, ...S.recent.filter((x) => (r.device ? x.device !== r.device : x.id !== r.id))].slice(0, 8);
  };

  /* —— 设置 / 开源许可 —— */
  MF.modals.settings = () => {
    const shown = MF.shownIdentity();
    const label = S.display === 'auto' || !MF.identities().some((i) => i.key === S.display) ? '自动' : esc(shown.name);
    const info = (k, v) => `<div class="dlg-row"><span class="v">${k}</span><span style="color:var(--on-surface-2);font-size:14px">${v}</span></div>`;
    return `<div class="dlg-title">设置</div><div style="height:8px"></div>
      <div class="dialog-body">
        <div class="dlg-row"><span class="v">外观</span><div class="seg" style="width:150px">${['light', 'dark']
          .map((t) => `<button class="${S.theme === t ? 'on' : ''}" data-act="set-theme" data-key="${t}">${t === 'dark' ? '深色' : '浅色'}</button>`)
          .join('')}</div></div>
        <button class="row plain" data-act="display-pick" style="min-height:52px;padding:8px 20px 8px 24px">
          <span class="row-main"><span class="row-title" style="font-size:15px;font-weight:400">「我的」页显示</span></span>
          <span class="row-end">${label}${chev}</span></button>
        ${info('线路测速', '每 4 秒自动刷新')}
        <div class="dlg-row"><span class="v">开机自启</span><button class="switch${S.autostart ? ' on' : ''}" data-act="toggle-autostart" aria-label="开机自启"></button></div>
        ${info('版本', '0.2.0 · AGPL-3.0')}
      </div>
      <div class="btn-row"><button class="btn btn-secondary" data-act="close">关闭</button></div>`;
  };

  MF.modals.licenses = () => `<div class="dlg-title">开源与许可</div>
    <div class="dlg-desc">本项目永久免费、永久开源，保留全部上游出处与版权声明</div>
    <div class="dialog-body">${[
      ['MoFo-Remote / 辰夕易达', 'AGPL-3.0'],
      ['Moonlight', 'GPLv3'],
      ['Sunshine', 'GPLv3'],
      ['miuix', 'Apache-2.0'],
      ['Tailscale', 'BSD-3-Clause'],
    ]
      .map(([n, l]) => `<div class="dlg-row"><span class="v">${n}</span><span style="color:var(--on-surface-2);font-size:14px">${l}</span></div>`)
      .join('')}</div>
    <div class="btn-row"><button class="btn btn-secondary" data-act="close">关闭</button></div>`;

  /* —— 动作 —— */
  A['fail-switch'] = () => {
    const m = MF.top();
    MF.closeAll();
    // 从设备页发起的连接：回到这台设备的线路选择；远程协助发起的：改默认线路
    if (m.deviceId) MF.open({ type: 'connect-route', id: m.deviceId, mode: m.mode, pick: null });
    else MF.open({ type: 'route' });
  };
  A['toggle-sec'] = (el) => {
    S.collapsed[el.dataset.key] = !S.collapsed[el.dataset.key];
    MF.renderPage();
  };
  A['go-servers'] = () => {
    MF.closeAll();
    MF.setTab('servers');
  };
  A.stub = (el) => MF.toast(`「${el.dataset.title}」在原型里没有展开`);
  A.settings = () => MF.open({ type: 'settings' });
  A.licenses = () => MF.open({ type: 'licenses' });
  A['set-theme'] = (el) => MF.setTheme(el.dataset.key);
  A['toggle-autostart'] = () => {
    S.autostart = !S.autostart;
    MF.renderOverlay();
  };
})(window.MF);
