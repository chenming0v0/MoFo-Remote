// SPDX-License-Identifier: AGPL-3.0-only
const query = new URLSearchParams(location.search);
const devices = document.querySelector('#devices');
const scenario = document.querySelector('#scenario');
const theme = document.querySelector('#theme');
const hints = {
  success: '官方与自建两账号已登录。查看在线 / 离线设备，在「我的」切换展示身份，在「远程协助」查看线路。可查询限时线路、模拟诊断连接，并开启协助窗口审批演示请求。',
  'signed-out': '已配置官方与自建服务，均未登录。可用任意非空演示用户名和密码登录。',
  'self-only': '仅自建账号已登录，「我的」自动展示家庭演示账号。',
  'stale-identity': '置顶的官方身份验证失效，自动回退到仍有效的自建账号。',
  'devices-empty': '两个身份有效，但设备列表为空；查看空列表与身份卡。',
  slow: '粘贴演示邀请后连接，握手过程持续 12 秒，可以体验取消并关闭连接。',
  timeout: '粘贴演示邀请并连接，稍后显示超时原因；断开后可重新尝试。',
  expired: '粘贴演示邀请并连接，显示邀请已过期的提示。',
  identity: '粘贴演示邀请并连接，显示对端身份与邀请不一致的提示。',
  connected: '已预置连接状态，可直接发送加密往返探测，查看模拟时延并断开。',
  empty: '官方演示服务已注入，自建配置为空。到服务器页添加配置或体验官方模拟登录。',
  'tailscale-only': '两账号未登录。到服务器页初始化内置 Tailscale，输入任意非空演示 Auth Key 登录，再选择 peer、填写演示端口 47998 查询线路。',
  'tailscale-stale': '使用演示 Auth Key 登录 Tailscale 后，peer 显示已过期的演示测量，可点击重新测速。',
  'tailscale-unreachable': '使用演示 Auth Key 登录后点击 peer 测速，返回不可达；登录身份仍保留。',
  'account-error': '到「服务器」页输入任意非空演示用户名和密码，登录后显示账号验证失败。',
};
if (Object.hasOwn(hints, query.get('scenario'))) scenario.value = query.get('scenario');
if (['Light', 'Dark', 'System'].includes(query.get('theme'))) theme.value = query.get('theme');

function appUrl(platform, framed) {
  const params = new URLSearchParams({ platform, scenario: scenario.value, theme: theme.value });
  if (framed) params.set('framed', '1');
  return `app.html?${params}`;
}
function resizeFrames() {
  for (const device of document.querySelectorAll('.device')) {
    const stage = device.querySelector('.frame-stage');
    const shell = device.querySelector('.frame-shell');
    if (!stage.clientWidth) continue;
    const scale = Math.min(1, stage.clientWidth / shell.offsetWidth);
    shell.style.transform = `scale(${scale})`;
    stage.style.height = `${shell.offsetHeight * scale}px`;
  }
}
function saveUrl() {
  const params = new URLSearchParams({ view: devices.dataset.view, scenario: scenario.value, theme: theme.value });
  history.replaceState(null, '', `?${params}`);
}
function reload() {
  document.documentElement.dataset.theme = theme.value;
  document.querySelector('#scenario-help').textContent = hints[scenario.value];
  for (const platform of ['windows', 'android']) {
    document.querySelector(`#${platform}-preview`).src = appUrl(platform, true);
    document.querySelector(`a[data-platform="${platform}"]`).href = appUrl(platform, false);
  }
  saveUrl();
}
function setView(view) {
  devices.dataset.view = view;
  for (const button of document.querySelectorAll('button[data-view]')) {
    button.setAttribute('aria-pressed', String(button.dataset.view === view));
  }
  saveUrl();
  resizeFrames();
}
for (const button of document.querySelectorAll('button[data-view]')) {
  button.addEventListener('click', () => setView(button.dataset.view));
}
scenario.addEventListener('change', reload);
theme.addEventListener('change', reload);
document.querySelector('#reset').addEventListener('click', reload);
document.querySelector('#copy').addEventListener('click', async () => {
  const text = 'ornova://demo-only/not-a-real-invitation';
  const feedback = document.querySelector('#feedback');
  try { await navigator.clipboard.writeText(text); feedback.textContent = '已复制演示邀请'; }
  catch {
    const fallback = document.querySelector('#invite-fallback');
    fallback.hidden = false; fallback.focus(); fallback.select(); feedback.textContent = '请复制下方邀请文本';
  }
});
const observer = new ResizeObserver(resizeFrames);
for (const stage of document.querySelectorAll('.frame-stage')) observer.observe(stage);
setView(['both', 'windows', 'android'].includes(query.get('view')) ? query.get('view') : 'both');
reload();
resizeFrames();
