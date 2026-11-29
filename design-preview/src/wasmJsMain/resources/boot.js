// SPDX-License-Identifier: AGPL-3.0-only
if (window.parent !== window && new URLSearchParams(location.search).get('framed') === '1') {
  document.getElementById('demo-banner').hidden = true;
  document.body.dataset.framed = 'true';
}
window.addEventListener('error', () => {
  const boot = document.getElementById('boot');
  boot.hidden = false;
  boot.textContent = '预览加载失败。请使用支持 Wasm GC 的新版浏览器，并检查预览包是否完整。';
});
