// SPDX-License-Identifier: AGPL-3.0-only
// 两个平台各保留 10 秒业务截止时间；外层给出完成断言和清理的时间。
// 无显卡的托管机用软件 WebGL 2 创建正式 Compose 视口。
for (const launcher of Object.values(config.customLaunchers || {})) {
  if (launcher.base === 'ChromeHeadless') {
    launcher.flags = [...(launcher.flags || []).filter(flag => flag !== '--disable-gpu'),
      '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  }
}
config.client = config.client || {};
config.client.mocha = Object.assign({}, config.client.mocha, { timeout: 25000 });
