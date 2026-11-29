// SPDX-License-Identifier: AGPL-3.0-only
const query = new URLSearchParams(location.search);
const devices = document.querySelector('#devices');
const scenario = document.querySelector('#scenario');
const theme = document.querySelector('#theme');
const hints = {
  success: '在远程协助中创建邀请或粘贴演示邀请。旧版入口为「本机 / 连接」。账号可使用任意非空演示用户名和密码。',
  slow: '粘贴演示邀请后连接，握手过程持续 12 秒，可以体验取消并关闭连接。',
  timeout: '粘贴演示邀请并连接，稍后显示超时原因；断开后可重新尝试。',
  expired: '粘贴演示邀请并连接，显示邀请已过期的提示。',
  identity: '粘贴演示邀请并连接，显示对端身份与邀请不一致的提示。',
  connected: '已预置连接状态，可直接发送加密往返探测，查看模拟时延并断开。',
  empty: '到服务器与账号页面查看未配置服务器的空状态，并体验高级服务器配置。',
  'account-error': '到服务器与账号页面输入任意非空演示用户名和密码，登录后显示账号验证失败。',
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
