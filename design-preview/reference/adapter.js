// 参考原型的独立夹具适配；只作用于此参考页，不向正式 Compose 应用写状态。
(() => {
  const params = new URLSearchParams(location.search);
  const MF = window.MF;
  const signed = params.get('scenario') === 'success';
  const platform = params.get('platform') === 'android' ? 'android' : 'windows';
  for (const key of ['welcome', 'home', 'shell', 'device', 'all', 'servers', 'assist', 'me', 'session', 'favorites', 'settings', 'remote']) MF.guide.done(key);
  MF.state.auth = MF.seed('none');
  MF.state.auth.official = { loggedIn: signed, account: '官方演示账号' };
  MF.state.auth.servers = [{ id: '1', name: '演示家庭服务器', url: 'https://home.preview.example.invalid', fp: '', loggedIn: signed, online: signed, relay: false, fed: false, base: null }];
  MF.officialLines = [];
  MF.tsLines = [];
  // 保留无候选的空线路卡，同时让服务器列表能展示尚未测速的服务器行。
  MF.lines = () => MF.state.auth.servers.map((server) => ({
    id: 'srv-' + server.id, name: server.name, sub: '', base: null, src: 'server',
    srcKey: 'server:' + server.id, ok: false, offline: !server.online, server,
  }));
  MF.state.recent = []; MF.state.favorites = [];
  const localId = platform === 'android' ? '0034e62c3ace9ab46c33111d81535cadb8d9321c0cddc395827a04da5088defb' : '4e89ce7e5a848ed1fbe448ffa92ec7d6fc95aa9b2afdc0da30a046a59ed056d7';
  MF.state.host = { allow: false, id: signed ? localId : '', code: '', show: false };
  MF.DEVICES = signed ? [
    { id: 'official-workstation', name: '演示工作站', os: 'win', online: true, shot: false, via: ['official'], did: '01065ac0f622c3a31da586dbf53494b86ba0164be87db947b0eb35e8710cebdd' },
    { id: 'official-phone', name: '演示手机', os: 'android', online: false, shot: false, noShare: true, via: ['official'], did: '5ac72a73c8d2ce81ffc27bfdc724225d443bb3476c41b6fb1cc24fcce25b91a7' },
    { id: 'home-workstation', name: '演示家庭主机', os: 'win', online: true, shot: false, via: ['server:1'], did: '476c61dc468c3f6b16c8cfec500dc06c2edd42aaa2aca0353e7abab129a478c7' },
    { id: 'expired-workstation', name: '演示租约过期设备', os: 'win', online: false, shot: false, via: ['server:1'], did: '235df67be1a03b6ab2e1a6c199258fa809f2fc0e8cf936f55d0d5982471cdc3c' },
  ] : [];
  if (MF.LOCAL) MF.LOCAL.name = platform === 'android' ? '演示 Android 手机' : '演示 Windows 电脑';
  // 桌面默认会选第一台在线设备；四页面对照必须明确从设备列表开始。
  MF.state.dview = 'all';
  MF.renderShell();
  const scene = params.get('scene') || 'devices';
  MF.setTab({ devices: 'devices', servers: 'servers', assist: 'assist', mine: 'me' }[scene] || 'devices');
  const marker = document.createElement('div');
  marker.id = 'reference-watermark'; marker.textContent = '参考原型 · 演示'; document.body.append(marker);
  // 从实际参考夹具取值，供截图合同检查，不向应用写入任何设备。
  document.body.dataset.referenceState = JSON.stringify({
    scenario: signed ? 'success' : 'signed-out', platform, scene,
    devices: MF.DEVICES.map(d => ({ id: d.did, profile_id: d.via[0] === 'official' ? 'demo-official' : d.via[0].slice(7), online: d.online })),
    available_route_count: MF.lines().filter(line => line.ok).length,
  });
  Object.assign(document.body.dataset, { referenceReady: 'true', previewPlatform: platform,
    previewScenario: signed ? 'success' : 'signed-out', previewEntry: 'reference', previewScene: scene });
})();
