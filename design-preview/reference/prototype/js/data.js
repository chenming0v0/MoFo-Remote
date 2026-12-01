// 示例数据与评审预设。所有账号、地址、指纹都是虚构的。
window.MF = window.MF || {};

(function (MF) {
  // 用户提供的图：构成主义竖图/横图（截不到桌面时的默认画面、空状态、线路卡背景），猫猫头像（已抠背景）
  MF.IMG = {
    portrait: 'task-mx1ein9d4g31c-04.png',
    landscape: '1795940967_f90e9d9a63530dd32ee08c7b.png',
    avatar: 'task-mx1kxrmmjf0eq.png',
  };

  // 三类来源共用同一个双层服务器图标（用户提供的 fwq.svg），只靠底色区分
  MF.SOURCES = {
    official: { label: '官方服务器', short: '官方', cls: 'c-official', icon: 'srv' },
    server: { label: '自有服务器', short: '自有', cls: 'c-server', icon: 'srv' },
    ts: { label: 'Tailscale', short: 'TS', cls: 'c-ts', icon: 'srv' },
  };

  // 官方公益后端（日本）：只做打洞判定，不提供中继
  MF.officialLines = [
    { id: 'off-tyo1', name: '东京 01', sub: '日本 · 打洞判定', base: 31 },
    { id: 'off-tyo2', name: '东京 02', sub: '日本 · 打洞判定', base: 44 },
    { id: 'off-osa1', name: '大阪 01', sub: '日本 · 打洞判定', base: 58 },
  ];

  // 进程内 Tailnet：优先点对点直连，打不通时走 DERP 中转
  MF.tsLines = [
    { id: 'ts-direct', name: '直连优先', sub: 'WireGuard 点对点，打不通时走最近 DERP', base: 41 },
    { id: 'ts-tok', name: 'DERP 东京', sub: 'Tailscale 中转', base: 62 },
    { id: 'ts-hkg', name: 'DERP 香港', sub: 'Tailscale 中转', base: 79 },
    { id: 'ts-sin', name: 'DERP 新加坡', sub: 'Tailscale 中转', base: 136 },
  ];

  const SERVERS = [
    {
      id: 'nas', name: 'chen-nas', url: 'https://203.0.113.24:8443',
      fp: 'A1F39C2E7B40D81566EA03CF92B74E1D5C08F2A9B61E7734C9D02F8B4A16E35C',
      loggedIn: true, online: true, relay: true, fed: true, base: 36,
    },
    {
      id: 'gz', name: 'gz-vps', url: 'https://gz.chenming.dev',
      fp: '5E21B0C7D9A4136F8E02CC4791BD5A3E60F7182D9C4B0EA35F6D21C8B7E9A044',
      loggedIn: true, online: true, relay: true, fed: false, base: 47,
    },
    {
      id: 'la', name: 'la-relay', url: 'https://198.51.100.7:8443',
      fp: '0C9D4E7A21B58F36D1E0A9C47B2F6E8135D0C2A97F4B6E1D38A5C0F92E7B4D16',
      loggedIn: true, online: false, relay: true, fed: false, base: null,
    },
  ];

  // 远程协助的三种伙伴：在官方 / 在自建服务器且接受官方转交 / 在自建服务器且没开转交
  MF.PARTNERS = [
    { id: '482 913 557', label: '对方在官方', home: 'official', name: '老爸的电脑' },
    {
      id: '715 203 846', label: '对方自建·开转交', home: 'fed', name: '小李的台式机', nat: 'hard',
      server: 'li-home', fp: '3D7A0C91E4B2586F1A9C03DE7B8245F6C0E19A3B7D5F2C8E4A6B1D09F3C7E258',
    },
    { id: '306 559 120', label: '对方自建·没开', home: 'private', name: '工作室主机', server: 'zhang-vps' },
  ];

  MF.SEED_RECENT = [
    { name: 'CHENGMING', device: 'd1', path: '东京 01', when: '今天 09:12' },
    { name: '小李的台式机', id: '715 203 846', path: '官方转交 · li-home 中转', when: '昨天 21:40' },
    { name: '老爸的电脑', id: '482 913 557', path: '东京 02', when: '11 月 26 日' },
  ];

  MF.SEED_FAVORITES = [
    { name: '老爸的电脑', id: '482 913 557' },
    { name: '工作室主机', id: '306 559 120' },
  ];

  // 粘贴/扫码添加服务器时填入的示例凭证（TUI 输出的“两项凭证”）
  MF.SAMPLE_CRED = {
    url: 'https://home.chenming.dev:8443',
    fp: '9B3C0E71A4D25F8862CE19B0D7A3F5146E8D0B29C7A1F35E4D6B8022C1E9F7A3',
    name: 'home-relay',
  };

  MF.seed = function (preset = 'all') {
    const p = MF.PRESETS.find((x) => x.key === preset) || MF.PRESETS[0];
    return {
      official: { loggedIn: p.official, account: 'chenming0v0' },
      ts: { loggedIn: p.ts, name: 'chenming@github', tailnet: 'tail3f8c2.ts.net', machine: 'chengming-pc' },
      servers: p.servers ? SERVERS.map((s) => ({ ...s })) : [],
    };
  };

  MF.PRESETS = [
    { key: 'all', label: '全部', official: true, ts: true, servers: true },
    { key: 'official', label: '仅官方', official: true, ts: false, servers: false },
    { key: 'server', label: '仅自有', official: false, ts: false, servers: true },
    { key: 'ts', label: '仅 TS', official: false, ts: true, servers: false },
    { key: 'none', label: '未登录', official: false, ts: false, servers: false },
  ];

  // via：这台设备绑定了哪些账号（可以一个，也可以多个）；nat: hard 表示打洞会失败，需要中继
  MF.DEVICES = [
    { id: 'd1', name: 'CHENGMING', os: 'win', online: true, shot: true, via: ['official', 'ts', 'server:nas'], did: '214 556 803' },
    { id: 'd2', name: 'Redmi K60', os: 'android', online: true, via: ['ts', 'official'], did: '100.88.14.6' },
    { id: 'd3', name: '办公室电脑', os: 'win', online: true, nat: 'hard', via: ['official', 'server:nas'], did: '388 102 947' },
    { id: 'd4', name: 'DESKTOP-BD20AD8', os: 'win', online: false, via: ['official'], did: '507 331 218', seen: '3 天前在线' },
    { id: 'd5', name: '辰林手表', os: 'android', online: false, noShare: true, via: ['ts'], did: '100.71.3.22', seen: '昨天在线' },
    { id: 'd6', name: '联想小新 Pad Pro 12.7', os: 'android', online: false, via: ['official', 'ts'], did: '615 240 093', seen: '5 天前在线' },
  ];
})(window.MF);
