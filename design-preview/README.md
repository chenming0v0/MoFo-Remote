# 辰夕易达双平台共源预览

此工程把 `../Chenova-Oreach/app/src/commonMain/kotlin` **直接加入 commonMain 源目录**，浏览器入口调用原始 `OreachApp(engine, secrets)`。Windows 与 Android 视口运行同一份 Compose/Wasm 程序；页面、主题、组件、布局和状态管理均来自实际应用。预览新增代码只负责演示接口、浏览器入口和外层视口。

## 体验入口

下载 `Control2 shared UI prototype` 的 `oreach-prototype-control2-<SHA>` artifact，再解压其中 `oreach-prototype-0.1.0-control2.1.zip`。在解压目录运行：

```bash
python -m http.server 4173 --bind 127.0.0.1
```

打开 `http://127.0.0.1:4173/`。必须通过 HTTP 提供 `.wasm`，不能双击 `index.html`。也可使用仓库中的 `scripts/serve.py --directory <解压目录> --port 4173`，它只启动静态服务器。

首页提供双平台、Windows、Android 切换。两 iframe 的应用视口固定为 1440×900、390×844；外框缩放不改变应用的响应式布局宽度。Android 状态栏、底部手势安全区在 iframe 外侧，不遮挡应用内容。点击“打开完整视口”后，可调整浏览器窗口观察正式 UI 在 600/1000/1200 dp 的导航和布局切换。浏览器字体回退使用打包的 Noto 字体，原生系统字体和系统栏渲染需在安装包中另行验收。

所有数据明确标为演示数据，内存 SecretStore 在刷新后销毁，不访问真实服务器。可使用任意非空演示用户名及密码。演示邀请为 `ornova://demo-only/not-a-real-invitation`。正常连接需要 2.4 秒，慢速连接需要 12 秒；支持取消、超时、邀请过期、身份不一致、已连接诊断、账号空状态、账号验证失败。状态错误通过共享 `InputFailure` 返回。远程画面、声音与输入入口遵循当前应用的未开放说明。

外观可从外层设置初始值，也可以在实际应用“设置”页切换。外层更改场景或初始外观会重置两视口；仅切换展示平台会保留各自状态。可分享带 `?view=both&scenario=timeout&theme=Dark` 的链接。

## 云端构建和持续同步

主仓 `.github/workflows/prototype-control2.yml` 在 `dev2/main2` push、指向 `main2` 的同仓 `dev2` PR 和手动触发时构建。checkout 使用主仓 gitlink，禁止 `submodule update --remote`。Oreach 改动经审查提交后，主仓更新 gitlink 并推送即生成新版预览；只修改子模块远端分支不会改变已有主仓提交的预览。

工程复用 Oreach `gradle/libs.versions.toml`，当前 Kotlin 2.4.21、Compose 1.12.2、miuix 0.9.4、coroutines 1.11.0、serialization 1.13.0。只启用 wasmJs，不配置 Android/Desktop/Rust。Gradle Wrapper 9.7.0 JAR 与下载分发分别核验 SHA-256。

以下命令供 **GitHub Actions** 执行，本任务不在本机运行构建：

```bash
python3 -B scripts/preflight.py --require-clean-source
python3 -B scripts/prepare.py
bash ./gradlew --no-daemon --stacktrace wasmJsBrowserDistribution collectPreviewDependencies
python3 -B scripts/package_preview.py stage
cd qa
npm ci --no-audit --no-fund
npx --no-install playwright install --with-deps chromium
npm test
cd ..
python3 -B scripts/package_preview.py finish
```

运行入口为 `build/dist/wasmJs/productionExecutable/index.html`（外框）与 `app.html`（共享 UI）。`sources.zip` 保留原目录结构，解压后可从 `design-preview` 重建；它包含本预览所需共享源和版本目录，无需 Android/Desktop 模块。

## 验收与交付

Playwright Chromium 在 Windows/Android 两尺寸执行真实页面控件操作，包括创建邀请、输入并连接、连接过程截图、探测、断开、浅深色设置、登录/验证/退出、超时、取消后迟到结果、空状态和外框平台切换。文本输入使用 Compose 原生 backing field，避免仅更改无障碍 DOM。画布截图需通过非空白检查；失败保存 trace、截图、ARIA 快照和报告。

`dist/` 包含预览 ZIP、`sources.zip`、`BUILD-INFO.json`、`visual-qa.zip` 和 `SHA256SUMS`。BUILD-INFO 记录主仓 SHA、Oreach gitlink、全部共享源 SHA-256、依赖版本和实际 QA 统计。只有构建及验收通过才上传交付 artifact，缺文件直接失败；失败会另上传诊断包。没有 Pages 部署或 Git 推送步骤。

截图用于人工检查中文排版、圆角、颜色、滚动可达性、手机安全区及两种主题；同源实现保证共用组件与布局，浏览器与原生平台的像素输出是否一致仍须与实际 APK/EXE 截图对照。任务报告 `control2/reports/18-prototype.md` 记录本次实际完成与云端待验收状态。
