// SPDX-License-Identifier: AGPL-3.0-only
const query = new URLSearchParams(location.search);
const devices = document.querySelector('#devices');
const scenario = document.querySelector('#scenario');
const theme = document.querySelector('#theme');
const hints = {
  'signed-out': '默认未登录；填写演示账号与密码，通过真实 store 执行登录和本机注册。',
  success: '官方与自建两账号；设备与身份从内存接口响应进入正式 store。',
  'multi-identity': '官方与两个独立自建账号，可再登录 Tailscale，检查来源隔离。',
  'password-visibility': '两个账号各有合成凭据；到账号页面主动显示、隐藏和切换身份。',
  'self-only': '只有家庭演示账号有效。',
  'stale-identity': '置顶官方身份验证失败，回退到有效自建身份。',
  'devices-empty': '账号有效，设备列表为空。',
  empty: '只配置官方服务；添加自建配置使用正式表单。',
  'account-error': '官方登录始终返回验证失败。',
  'account-recovery': '首次登录失败，修正输入后重试可获得演示身份。',
  'tailscale-only': '到服务器页通过合成 Auth Key 登录；浏览器授权 URL 只保持等待状态。',
  'tailnet-media': '登录 Tailscale 后申请远控；保持等待伙伴批准，可取消。',
  'tailnet-media-expired': 'Tailnet 申请 12 秒后过期；没有媒体首帧。',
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
const observer = new ResizeObserver(resizeFrames);
for (const stage of document.querySelectorAll('.frame-stage')) observer.observe(stage);
setView(['both', 'windows', 'android'].includes(query.get('view')) ? query.get('view') : 'both');
reload();
resizeFrames();
