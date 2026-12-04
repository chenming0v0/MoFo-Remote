// 首次引导：某个界面第一次打开时，把画面压暗、聚光在一个控件上，旁边用一句话说明它是干什么的；
// 讲到弹窗、菜单里的内容时替用户把它打开，讲完再收起。点聚光处或「下一步」继续。
// 界面上的解释最多一句话；一句话说不清的才放进这里。看过就记在本地不再出现，评审面板和应用里都能重看。
// 手机远控的操控指南（phone-session.js）也用这里的“看过”记录。
window.MF = window.MF || {};

(function (MF) {
  const S = MF.state;
  const esc = MF.esc;
  const ic = MF.ic;
  const A = MF.actions;
  const STORE = 'mofo-proto-3-guide';
  const signed = () => MF.identities().length > 0;

  // 场景：讲到某一步时替用户打开的弹窗 / 菜单，离开这个场景时收起
  const SCENES = {
    login: () => MF.open({ type: 'login-pick' }),
    pick: () => MF.open({ type: 'connect-route', id: S.detail, mode: 'control', pick: null }),
    route: () => MF.open({ type: 'route' }),
    account: () => MF.open({ type: 'account' }),
    cc: () => document.querySelector('.ss-cc').click(),
  };

  // 选线路弹窗里的第一组：账号那一行，加上它名下的几条线路
  const firstGroup = (screen) => {
    const els = [];
    for (let n = screen.querySelector('.dialog .opt-group'); n && !(els.length && n.classList.contains('opt-group')); n = n.nextElementSibling) els.push(n);
    return els;
  };

  // 每段引导的步骤，一步一句话。sel 里手机和桌面的写法并列，谁在场用谁；text 可以按设备形态分开写。
  // scene：这一步讲的是哪个场景里的内容；all：把匹配到的控件一起圈住；need：缺了它这一段先不播；
  // when：满足条件才有这一步；side：气泡优先摆在哪一侧；keep：引导在这一步结束时，打开的弹窗留着
  const TOURS = {
    // 没登录时的首页：从登录讲起
    welcome: [
      { sel: '.empty-glass .btn', need: true, title: '从登录开始', text: '有三种登录方式，用一种就行，也可以都登录。' },
      { scene: 'login', sel: '.dialog .method[data-act="login-official"]', title: '官方账号', text: '永久免费的公益服务，只负责打洞，打不通时不会中转。' },
      { scene: 'login', sel: '.dialog .method[data-act="add-server"]', title: '自己的服务器', text: '自己部署的服务器自带中继，打洞失败会自动改走中转。' },
      { scene: 'login', sel: '.dialog .method[data-act="login-ts"]', keep: true, title: 'Tailscale', text: '在应用里直接接入你的 Tailnet，不用另装 Tailscale 客户端。' },
    ],
    // 手机首页：设备列表和底部导航
    home: [
      { sel: '.dev-card', need: true, title: '你的设备', text: '登录了同一个账号的设备都会出现在这里，点一台进入设备页。' },
      { sel: '.dev-card .dev-meta', title: '账号标签', text: '标签是这台设备绑定的账号，连接时走这些账号的线路。' },
      { sel: '.pill-btn[data-act="device-filter"]', title: '筛选', text: '设备多了，可以只看某一种账号名下的。' },
      { sel: '.nav-item[data-tab="assist"]', title: '远程协助', text: '帮别人或让别人帮你时来这里，用设备 ID 和验证码连接。' },
      { sel: '.nav-item[data-tab="servers"]', title: '服务器', text: '默认线路和三种账号的登录都在这里。' },
      { sel: '.nav-item[data-tab="me"]', title: '我的', text: '账号、扫一扫和设置在这里。' },
    ],
    // 桌面端外壳：侧栏和标题栏
    shell: [
      { sel: '.side-sec[data-key="devices"] + .side-group', side: 'right', title: '我的设备', text: '你名下的设备都在这里，绿点表示在线，点一台看它的画面。' },
      { sel: '.side-item[data-view="assist"]', side: 'right', title: '开始协助', text: '帮别人或让别人帮你时来这里，用设备 ID 和验证码连接。' },
      { sel: '.side-item[data-view="servers"]', side: 'right', title: '线路与登录', text: '默认线路和三种账号的登录都在这里。' },
      { sel: '#tb-acts', title: '右上角', text: '手机作副屏、通知、账号和菜单都在这里。' },
    ],
    // 设备页：怎么连、连接前怎么选线路
    device: [
      {
        sel: '.dd-power:not(.off), .dk-card:not(.offline) .dk-screen[data-act="dd-connect"]:not(:has(.static))',
        need: true,
        title: '开始远控',
        text: { phone: '点这里连接这台设备，连接前先选一条线路。', desktop: '点画面进入这台设备的桌面，连接前先选一条线路。' },
      },
      { scene: 'pick', all: true, sel: firstGroup, title: '按账号分组', text: '这台设备绑定了哪些账号，这里就列出哪些账号的线路。' },
      { scene: 'pick', sel: '.dialog .opt.sel', title: '已经选好一条', text: '默认会帮你选好一条，数字是延迟，越小越流畅。' },
      { scene: 'pick', sel: '.dialog [data-act="cr-go"]', title: '连接', text: '点连接后依次寻址、打洞、握手，成功就进入远控画面。' },
      { sel: '.dd-card:not(.offline) .dd-actions, .dk-card:not(.offline) .dk-tools', title: '直接用工具', text: '文件传输、观看模式这些可以直接点，不用先进桌面。' },
      { sel: '.dd-head [data-act="dd-info"], .dk-head .dk-more', title: '更多', text: { phone: '设备 ID 和它绑定的账号在这里看。', desktop: '刷新、重命名和设备详情在这里。' } },
    ],
    // 桌面端「全部设备」
    all: [{ sel: '.dk-row[data-act="dview"]', title: '设备列表', text: '点一行进入这台设备，行尾的图标可以看设备 ID 和绑定的账号。' }],
    // 服务器页：默认线路、三种线路的区别、登录
    servers: [
      { sel: '.route-card:not([data-src="none"])', title: '默认线路', text: '连接设备时默认走这条线路，大数字是它现在的延迟。' },
      { sel: '.route-card[data-src="none"]', title: '默认线路', text: '登录任意一种账号后，这里会出现可用的线路。' },
      { scene: 'route', when: signed, sel: '.dialog .opt[data-act="pick-auto"]', title: '自动选择', text: '选自动时，一直用延迟最低的那条线路。' },
      { scene: 'route', when: signed, all: true, sel: '.dialog .opt[data-id^="off-"], .dialog .opt[data-act="login-official"]', title: '官方线路', text: '永久免费，但只负责打洞，打不通时不会中转。' },
      { scene: 'route', when: signed, all: true, sel: '.dialog .opt[data-id^="srv-"], .dialog .opt[data-act="add-server"]', title: '自己的服务器', text: '自建服务器自带中继，打洞失败会自动改走中转。' },
      { scene: 'route', when: signed, all: true, sel: '.dialog .opt[data-id^="ts-"], .dialog .opt[data-act="login-ts"]', title: 'Tailscale', text: '优先点对点直连，打不通时走 DERP 中转。' },
      { sel: '.page-inner > .card', title: '登录', text: '三种账号可以同时登录，点一行登录或查看详情。' },
      { sel: '.row[data-act="add-server"]', title: '添加服务器', text: { phone: '把部署时输出的地址和证书指纹粘贴进来，或者用扫一扫。', desktop: '把部署时输出的地址和证书指纹粘贴进来。' } },
    ],
    // 远程协助：连对方、让对方连自己
    assist: [
      { sel: '.assist-card .field, .dk-inline', title: '远控对方', text: '输入对方的设备 ID 就能发起远控，对方在别的服务器上也能连。' },
      { sel: '.assist-links, .dk-chips', title: '最近和收藏', text: { phone: '连过的设备记在最近连接里，常用的可以收藏。', desktop: '连过的设备 ID 会留在这里，点星标收藏。' } },
      { sel: '.host-rows, .dk-host', title: '让对方远控你', text: '把本机的设备 ID 和验证码告诉对方，对方就能连过来。' },
      { sel: '[data-act="refresh-code"]', title: '验证码', text: '验证码可以随时换一个新的。' },
      { sel: '[data-act="toggle-host"]', title: '总开关', text: '关掉后，其他设备无法远控本机。' },
      { sel: '.host-empty', when: signed, title: '本机设备 ID', text: '只登录 Tailscale 时没有设备 ID，同一个 Tailnet 里的设备直接在「我的设备」里连。' },
    ],
    // 手机「我的」
    me: [
      { sel: '.me-head', when: signed, title: '当前身份', text: '这里是你的名字和登录在哪种服务器，点开看全部账号。' },
      { sel: '.me-head', when: () => !signed(), title: '还没登录', text: '点这里登录，三种账号任选。' },
      { scene: 'account', when: signed, all: true, sel: '.dialog .dialog-body .dlg-row', title: '已登录的账号', text: '三种账号可以同时登录，标着“显示中”的是头部现在显示的那个。' },
      { scene: 'account', when: signed, sel: '.dialog [data-act="display-pick"]', title: '换一个显示', text: '想让头部显示别的账号，在这里选。' },
      { sel: '.me-scan', title: '扫一扫', text: '服务器登录码、电脑上的登录码都在这里扫，扫到后会先给你预览。' },
      { sel: '.row[data-act="guide-replay"]', title: '新手引导', text: '想再看一遍这些提示，点这里。' },
    ],
    // 桌面端远控窗口
    session: [
      { sel: '.ss-net', title: '连接状态', text: '信号格和已经连接的时长在这里。' },
      { sel: '.ss-stats', side: 'left', title: '实时数据', text: '走哪条线路、帧率、码率和延迟都列在这里。' },
      { sel: '.ss-cc', title: '控制中心', text: '线路、画质、声音和安全选项都收在这里。' },
      { scene: 'cc', side: 'left', sel: '.popover.cc [data-cc="route"]', title: '线路', text: '远控中也能随时换线路，画面不会中断。' },
      { scene: 'cc', side: 'left', sel: '.popover.cc [data-cc="image"]', title: '画质', text: '预设画质、自定义码率和帧率都在这里调。' },
      { scene: 'cc', side: 'left', sel: '.popover.cc [data-act="ss-min"]', title: '最小化到后台', text: '最小化后远控继续进行，设备页会显示“被控中”。' },
    ],
  };

  // 界面 → 第一次打开时依次播哪几段（播过的不再播）
  const PLAN = {
    phone: { devices: ['welcome', 'home'], device: ['device'], servers: ['servers'], assist: ['assist'], me: ['me'] },
    desktop: {
      device: ['shell', 'device'],
      all: ['shell', 'welcome', 'all'],
      servers: ['shell', 'servers'],
      assist: ['shell', 'assist'],
      favorites: ['shell'],
      settings: ['shell'],
      session: ['session'],
    },
  };

  let seen = {};
  try {
    seen = JSON.parse(localStorage.getItem(STORE) || '{}') || {};
  } catch (e) {
    /* 读不到本地记录就当都没看过 */
  }
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(seen));
    } catch (e) {
      /* 无痕模式等场景存不了，忽略 */
    }
  }

  let cur = null; // 正在播的引导：{ base, keys, steps, i, scene, modal }
  let wait = 0; // 界面停稳一会儿再开始
  let waitKey = null;

  const screenEl = () => document.querySelector('#fit .screen');
  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

  // 这一步要圈的控件；不在场返回 null。sel 可以是选择器，也可以是自己挑控件的函数
  function find(s) {
    const list = typeof s.sel === 'function' ? s.sel(screenEl()) : [...screenEl().querySelectorAll(s.sel)];
    const els = list.filter((el) => el.offsetWidth > 0 && el.offsetParent);
    return els.length ? (s.all ? els : els.slice(0, 1)) : null;
  }

  // 现在是哪个界面（不管上面有没有弹窗）；手机横屏远控有自己的操控指南，不归这里管
  function base() {
    const screen = screenEl();
    if (!screen || screen.querySelector('.psess')) return null;
    if (screen.querySelector('.session')) return 'session';
    const page = document.getElementById('page');
    const v = ((page && page.dataset.view) || '').replace(/^d:/, '');
    return v.startsWith('device:') ? 'device' : v || null;
  }

  // 这个界面现在能播的步骤：没播过的几段接起来。页面上的步骤看控件在不在，弹窗里的要等打开了才知道
  function plan(key) {
    const keys = [];
    const steps = [];
    ((PLAN[S.device] || {})[key] || []).forEach((k) => {
      if (seen[k]) return;
      const list = TOURS[k].filter((s) => (!s.when || s.when()) && (s.scene || find(s)));
      if (!list.length || list[0].scene || TOURS[k].some((s) => s.need && !list.includes(s))) return;
      keys.push(k);
      steps.push(...list);
    });
    return steps.length ? { keys, steps } : null;
  }

  // 控件在外框里的位置：按布局算，不受外框缩放和入场动画位移的影响
  function rectOf(el, screen) {
    let x = 0;
    let y = 0;
    for (let n = el; n && n !== screen; n = n.offsetParent) {
      x += n.offsetLeft + (n === el ? 0 : n.clientLeft);
      y += n.offsetTop + (n === el ? 0 : n.clientTop);
    }
    for (let n = el.parentElement; n && n !== screen; n = n.parentElement) {
      x -= n.scrollLeft;
      y -= n.scrollTop;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  }

  function union(els, screen) {
    const rs = els.map((el) => rectOf(el, screen));
    const x = Math.min(...rs.map((r) => r.x));
    const y = Math.min(...rs.map((r) => r.y));
    return { x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y };
  }

  // 要圈的范围。控件在滚动区里、没露全时先滚到中间；仍露在滚动区外面的部分不圈
  function target(els, screen) {
    let box = els[0].parentElement;
    while (box && box !== screen && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    let T = union(els, screen);
    if (!box || box === screen) return T;
    const b = rectOf(box, screen);
    const bh = box.clientHeight;
    if (T.y < b.y + 8 || T.y + T.h > b.y + bh - 8) {
      box.scrollTop += T.h > bh - 16 ? T.y - b.y - 8 : T.y + T.h / 2 - (b.y + bh / 2);
      T = union(els, screen);
    }
    const top = Math.max(T.y, b.y);
    return { x: T.x, y: top, w: T.w, h: Math.max(Math.min(T.y + T.h, b.y + bh) - top, 0) };
  }

  // 把这一步的说明写进气泡；late：刚替用户打开了弹窗，等它升起来再出气泡
  function fill(box, late) {
    const { steps, i } = cur;
    const s = steps[i];
    const last = i === steps.length - 1;
    const tip = box.lastElementChild;
    tip.innerHTML = `<b>${esc(s.title)}</b><p>${esc(typeof s.text === 'string' ? s.text : s.text[S.device])}</p>
      <div class="coach-foot">
        ${last ? '' : '<button class="coach-skip" data-act="coach-skip">跳过</button>'}
        ${i ? `<button class="coach-back" data-act="coach-go" data-d="-1" aria-label="上一步">${ic('chev-l', 18, 2.2)}</button>` : ''}
        <button class="coach-next" data-act="coach-go" data-d="1">${last ? '知道了' : '下一步'}${steps.length > 1 ? `<small>${i + 1}/${steps.length}</small>` : ''}</button>
      </div>`;
    tip.classList.remove('in', 'late');
    void tip.offsetWidth; // 换一步时重放气泡的入场
    tip.classList.add('in');
    tip.classList.toggle('late', !!late);
  }

  // 聚光圈 + 气泡；外壳重绘把它带走了就补回来
  function ensure(screen) {
    let box = document.getElementById('coach');
    if (box) return box;
    box = document.createElement('div');
    box.id = 'coach';
    box.className = 'coach';
    box.innerHTML = '<div class="coach-spot"><i></i></div><div class="coach-tip" role="dialog" aria-label="引导"></div>';
    box.firstElementChild.addEventListener('click', () => cur && go(1)); // 点聚光处和点「下一步」一样
    screen.appendChild(box);
    fill(box);
    return box;
  }

  // 聚光圈对准控件，气泡摆在放得下的一侧
  function place() {
    const screen = screenEl();
    const s = cur.steps[cur.i];
    const els = find(s);
    if (!els) return stop(false);
    const box = ensure(screen);
    const W = screen.clientWidth;
    const H = screen.clientHeight;
    const pad = 6;
    const r = target(els, screen);
    // 聚光圈比控件大一圈，但不超出它所在的弹窗 / 外框，免得描边被裁掉或伸到外面
    const frame = els[0].closest('.dialog, .popover');
    const f = frame ? rectOf(frame, screen) : { x: 0, y: 0, w: W, h: H };
    const T = { x: Math.max(r.x - pad, f.x + 2), y: Math.max(r.y - pad, f.y + 2) };
    T.w = Math.min(r.x + r.w + pad, f.x + f.w - 2) - T.x;
    T.h = Math.min(r.y + r.h + pad, f.y + f.h - 2) - T.y;
    const radius = getComputedStyle(els[0]).borderTopLeftRadius;
    const own = radius.endsWith('%') ? (Math.min(r.w, r.h) * parseFloat(radius)) / 100 : parseFloat(radius) || 0;
    const spot = box.firstElementChild;
    Object.assign(spot.style, { left: T.x + 'px', top: T.y + 'px', width: T.w + 'px', height: T.h + 'px' });
    spot.style.setProperty('--r', Math.min((els.length > 1 ? 10 : own) + pad, Math.min(T.w, T.h) / 2) + 'px');

    const tip = box.lastElementChild;
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const gap = 12;
    const edge = 12;
    const fits = {
      bottom: T.y + T.h + gap + th <= H - edge,
      top: T.y - gap - th >= edge,
      right: T.x + T.w + gap + tw <= W - edge,
      left: T.x - gap - tw >= edge,
    };
    // 控件占了大半个画面时，气泡直接叠在它里面靠下的位置
    const order = [s.side, 'bottom', 'top', 'right', 'left'].filter(Boolean);
    const side = !s.side && T.h > H * 0.45 ? 'inside' : order.find((k) => fits[k]) || 'inside';
    let x;
    let y;
    if (side === 'left' || side === 'right') {
      x = side === 'right' ? T.x + T.w + gap : T.x - gap - tw;
      y = clamp(T.y + T.h / 2 - th / 2, edge, H - edge - th);
    } else {
      x = clamp(T.x + T.w / 2 - tw / 2, edge, W - edge - tw);
      y = side === 'bottom' ? T.y + T.h + gap : side === 'top' ? T.y - gap - th : T.y + T.h - th - 24;
    }
    tip.dataset.side = side;
    Object.assign(tip.style, { left: x + 'px', top: y + 'px' });
    tip.style.setProperty('--ax', clamp(T.x + T.w / 2 - x, 22, tw - 22) + 'px');
    tip.style.setProperty('--ay', clamp(T.y + T.h / 2 - y, 22, th - 22) + 'px');
  }

  // 换场景：收起上一个场景打开的弹窗，打开这一步要讲的
  function setScene(name = '') {
    if (name === cur.scene) return;
    if (cur.modal && MF.top() === cur.modal) MF.closeAll();
    cur.scene = name;
    if (name) SCENES[name]();
    cur.modal = name ? MF.top() : null;
  }

  // 往前 / 往后走一步；控件不在场的步骤跳过，走过最后一步就结束
  function go(d) {
    const was = cur.scene;
    let i = cur.i + d;
    for (; cur.steps[i]; i += d) {
      setScene(cur.steps[i].scene);
      if (find(cur.steps[i])) break;
    }
    if (i >= cur.steps.length) return stop(true, (cur.steps[cur.i] || {}).keep);
    if (i < 0) return setScene((cur.steps[cur.i] || {}).scene); // 前面没有能讲的了，留在这一步
    cur.i = i;
    fill(ensure(screenEl()), cur.scene && cur.scene !== was);
    place();
  }

  function start(key) {
    const p = plan(key);
    if (!p) return false;
    cur = { base: key, keys: p.keys, steps: p.steps, i: -1, scene: '', modal: null };
    go(1);
    return !!cur;
  }

  // done：看完或跳过，这几段都记成看过；被别的界面打断的不算。keep：引导打开的弹窗留着
  function stop(done, keep) {
    if (!cur) return;
    const { keys, modal } = cur;
    cur = null; // 先清掉，下面收弹窗引起的重绘就不会再绕回来
    if (done) {
      keys.forEach((k) => (seen[k] = 1));
      save();
    }
    if (modal && MF.top() === modal && !keep) MF.closeAll();
    const box = document.getElementById('coach');
    if (!box) return;
    box.removeAttribute('id');
    box.classList.add('leaving');
    setTimeout(() => box.remove(), 240);
  }

  // 页面每次重绘后对一下：该收的收，正在播的重新对位，没看过的界面准备开始
  function sync() {
    const key = base();
    if (cur) {
      // 换了界面，或者弹窗不是引导自己打开的那个：收掉
      if (key !== cur.base || (MF.top() || null) !== cur.modal) return stop(false);
      return place();
    }
    const want = key && !MF.top() && !screenEl().querySelector('.overlay, .coach') && plan(key) ? key : null;
    if (want === waitKey) return;
    clearTimeout(wait);
    waitKey = want;
    if (!want) return;
    wait = setTimeout(() => {
      waitKey = null;
      if (!cur && !MF.top() && base() === want) start(want);
    }, 700);
  }

  // 各处渲染完会改 DOM，这里和 motion.js 一样用 MutationObserver 统一接住，不用改每个渲染函数
  const mo = new MutationObserver(() => {
    sync();
    mo.takeRecords(); // 自己挂上去的节点不再触发一轮
  });
  mo.observe(document.getElementById('fit'), { childList: true, subtree: true });

  MF.guide = {
    seen: (key) => !!seen[key],
    done(key) {
      seen[key] = 1;
      save();
    },
    // 重看：全部当没看过，马上重播当前界面的引导；当前界面没有能播的，就回首页从头看
    reset() {
      seen = {};
      save();
      stop(false);
      clearTimeout(wait);
      waitKey = null;
      if (S.device === 'phone' && S.session && !S.session.min) return A['ps-guide']();
      MF.closeAll();
      if (start(base())) return;
      MF.setTab('devices');
      if (!start(base())) MF.toast('引导已重置，下次打开对应界面时会再出现');
    },
  };

  /* —— 动作 —— */
  A['coach-go'] = (el) => cur && go(+el.dataset.d);
  A['coach-skip'] = () => stop(true);
  // 应用里的「新手引导」入口：手机回到首页从头看，桌面端就地重播
  A['guide-replay'] = () => {
    MF.closeAll();
    if (S.device === 'phone') MF.setTab('devices');
    MF.guide.reset();
  };

  document.addEventListener('keydown', (e) => {
    if (cur && e.key === 'Escape') stop(true);
  });
})(window.MF);
