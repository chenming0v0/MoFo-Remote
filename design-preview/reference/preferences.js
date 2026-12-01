// 原型外部验收适配：固定外观和引导初态，不改原型原文件。
const referenceParams = new URLSearchParams(location.search);
localStorage.setItem('mofo-proto-3', JSON.stringify({
  device: referenceParams.get('platform') === 'android' ? 'phone' : 'desktop',
  theme: referenceParams.get('theme') === 'Light' ? 'light' : 'dark', motion: false,
}));
