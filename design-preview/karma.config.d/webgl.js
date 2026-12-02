// SPDX-License-Identifier: AGPL-3.0-only
// 正式 ComposeViewport 需要 WebGL2；云端无 GPU 时由 Chromium SwiftShader 提供。
// ChromeHeadless 基类强制添加 disable-gpu，改用 Chrome 并显式保持无界面和无沙箱参数。
config.customLaunchers.ChromeHeadlessNoSandbox = {
  base: 'Chrome',
  flags: [
    '--headless',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
  ],
};
