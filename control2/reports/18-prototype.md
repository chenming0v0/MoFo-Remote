# 18：miuix 双平台共源持续预览实现报告

日期：2026-11-29。根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。目标版本：`0.1.0-control2.1`。

## 实际结果

已完成独立 Compose/Wasm 预览工程、Windows 1440×900 与 Android 390×844 双视口外框、演示 EnginePort/内存 SecretStore、8 种场景、中文字体打包、主仓构建 workflow、9 个 Playwright 云端验收用例，以及带来源与校验值的分发脚本。直接编入 Oreach 的整个 commonMain Kotlin 目录并调用同一个 `OreachApp`，没有复制页面或维护第二套 UI。

本次完成的是源码、CI 和静态核验。**尚未执行 GitHub 构建，尚无本轮可运行 Wasm、真实截图或视觉验收结论。** 主代理需集成已审查的 Oreach 提交和本工程后触发 workflow，再下载产物启动预览。不能用本报告代替云端编译通过。

只写入 `design-preview/**`、`.github/workflows/prototype-control2.yml` 和本报告。未修改 Chenova-Oreach，未本地运行 Gradle/npm/Cargo 构建，未执行 Git 写操作，未调用子代理。Shell 全部通过 fastctx on hei1491。应用了 ui-ux-pro-max 的触控尺寸、响应式视口、安全区、主题、键盘焦点、加载反馈与减少动态效果规则；正式 UI 的设计由共享源决定。

## miuix Web 支持证据

已直接下载并检查 Maven Central 的固定版本发布元数据：

- [miuix-ui 0.9.4 Gradle Module Metadata](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui/0.9.4/miuix-ui-0.9.4.module)：含 `wasmJsApiElements-published`、`wasmJsRuntimeElements-published`，属性 `org.jetbrains.kotlin.platform.type=wasm`、`org.jetbrains.kotlin.wasm.target=js`，转向 `miuix-ui-wasm-js:0.9.4`。元数据 SHA-256：`5d1c3d9c85a5b32990a2a7a1a764c3f32bcf22b22fd956314c06ec44ba87d636`。
- [miuix-ui-wasm-js 0.9.4 元数据](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui-wasm-js/0.9.4/miuix-ui-wasm-js-0.9.4.module)：API/runtime 变体均发布 `.klib`，声明大小 1,482,535 字节、SHA-256 `a415dd5e0ff09a60805ffb8ecc96d8041a50b3673120d2fa291be0af01d85976`。元数据自身 SHA-256：`90c1e4e50f94e63d199c242c892e2c284741f62555225bbaf7e238a5a099f172`。
- 依赖包括官方 `miuix-core`/`miuix-squircle` 0.9.4；预览仍声明 `top.yukonga.miuix.kmp:miuix-ui`，由 Gradle 正常选择 Wasm 变体，不使用第三方 fork。
- [Compose UI Wasm 1.12.2 sources.jar](https://repo.maven.apache.org/maven2/org/jetbrains/compose/ui/ui-wasm-js/1.12.2/ui-wasm-js-1.12.2-sources.jar) 确认 `ComposeViewport(viewportContainerId, configure, content)`、`isA11YEnabled`、Shadow DOM 与语义节点映射。源码包 SHA-256：`edc73421631aef501cb27e492e7010492465655d045e8bcfc909047b1a27cea1`。
- [Kotlin stdlib Wasm 2.4.21 sources.jar](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-stdlib-wasm-js/2.4.21/kotlin-stdlib-wasm-js-2.4.21-sources.jar) 确认 `kotlin.JsFun` 与 `ExperimentalWasmJsInterop`。预览桥接已按该版本声明。

机器可读证据保存于 `design-preview/dependency-evidence.json`。

## 共源同步和交互实现

`design-preview/settings.gradle.kts` 直接引用 Oreach 的 `gradle/libs.versions.toml`；`build.gradle.kts` 将 `../Chenova-Oreach/app/src/commonMain/kotlin` 加入 commonMain，同时接入 commonMain/resources。只声明 wasmJs target，不引入 Android/Desktop 模块或原生引擎。共享文件没有复制、排除、生成改写或替换。

浏览器 `Main.kt` 在中文字体准备后调用 `OreachApp(engine, secrets)`。应用主题、miuix 控件、响应式断点、表单、状态管理与错误提示均来自同一套源文件。外层 HTML/CSS/JS 只提供设备框、视口切换、场景/初始主题选择、演示提示和源码入口。

- Windows iframe：应用区域 1440×900；Android iframe：390×844，手机状态栏和底部手势区在 iframe 外。容器不足时缩放设备框，不压缩应用的逻辑宽度。完整视口链接可自由缩放浏览器，检查共享布局自适应。
- 场景：正常连接、12 秒慢速握手与取消、超时、邀请过期、身份不一致、预置已连接与诊断、账号空状态、账号验证失败。
- 演示 `listen/connect/probe/disconnect/status/info` 按固定 JSON 接口运行；探测时延固定 18.42ms，所有页面外部持续标注演示数据。
- 演示账号实现 login/account/logout，并补充正在集成的 capabilities/devices 读取，预置 `https://preview.example.invalid` 与一台虚拟设备。输入只在本地模拟，不向该域名发请求。
- SecretStore 为每个 iframe 独立内存 map，刷新清空；初始主题通过相同存储键注入，实际设置页切换仍走共享逻辑。
- 演示失败使用共享 `InputFailure` 传播结构化错误。未知操作明确 unsupported。远程画面、声音和输入入口仍按正式 UI 的未开放状态展示，本轮没有另造远控画面。

**持续同步单位是主仓 gitlink。** 每次主仓 dev2/main2 推送都会构建其固定的 Oreach 提交；主代理审查后更新子模块指针即可自动获得新原型。只在子模块远端提交但未更新主仓指针，不会改变主仓已有预览。

## 具体文件

以下路径均相对根目录；本报告之外共 35 个所属文件：

工程和构建：

- `design-preview/.gitignore`
- `design-preview/README.md`
- `design-preview/settings.gradle.kts`
- `design-preview/build.gradle.kts`
- `design-preview/collect-dependencies.gradle.kts`
- `design-preview/gradle.properties`
- `design-preview/gradlew`
- `design-preview/gradlew.bat`
- `design-preview/gradle/wrapper/gradle-wrapper.jar`
- `design-preview/gradle/wrapper/gradle-wrapper.properties`
- `design-preview/dependency-evidence.json`
- `.github/workflows/prototype-control2.yml`

浏览器适配（目录 `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/`）：

- `Main.kt`
- `BrowserBridge.kt`
- `DemoEnginePort.kt`
- `DemoSecretStore.kt`

外层资源（目录 `design-preview/src/wasmJsMain/resources/`）：

- `index.html`
- `app.html`
- `preview.css`
- `preview.mjs`
- `boot.js`

静态检查和分发（目录 `design-preview/scripts/`）：

- `prepare.py`
- `preflight.py`
- `package_preview.py`
- `serve.py`

云端浏览器验收（目录 `design-preview/qa/`）：

- `package.json`
- `package-lock.json`
- `playwright.config.mjs`
- `interactions.mjs`
- `preview.spec.mjs`

许可（目录 `design-preview/legal/`）：

- `AGPL-3.0.txt`
- `Apache-2.0.txt`
- `Noto-OFL.txt`
- `Skia-BSD.txt`
- `THIRD-PARTY-NOTICES.md`

## 构建、产物与运行入口

workflow：`Control2 shared UI prototype`；触发 push `[dev2, main2]`、PR `[main2]`、workflow_dispatch。PR branch-policy 必须同仓 dev2，构建 job 依赖其成功。只读 contents 权限，checkout recursive submodules 固定 gitlink，关闭凭据持久化，不部署 Pages、不推送 Git。

工具链：版本目录当前 Kotlin 2.4.21、Compose 1.12.2、miuix 0.9.4、coroutines 1.11.0、serialization 1.13.0；Gradle 9.7.0、JDK21、Node 22.14.0、Playwright 1.58.2、pngjs 7.0.0。QA 的 npm lockfile 包含 registry 发布的 tarball URL 和 integrity，云端 npm ci。

Wrapper 直接复制已有官方版本并重新验证：JAR SHA-256 `7a9ce74cff467ca1bf60a4fcd9f05185acceda4d0f382434d393e17864262c5d`，分发 SHA-256 `84fbba45c7f4c64abc77460e1c00f541e9f960e3c7ed2538f1ede19eacd873ae`，分别对照 Gradle 官方校验地址。CI 同时启用 wrapper-validation 和预检查。

Noto Sans CJK SC Regular 固定上游 `Sans2.004`，SHA-256 `2c76254f6fc379fddfce0a7e84fb5385bb135d3e399294f6eeb6680d0365b74b`。CI 下载到生成资源目录并校验，浏览器加载同源字体并通过 FontFamily resolver 注册，不覆盖应用 TextStyle。许可随包保存。

云端在 `design-preview/` 执行：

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

运行目录：`design-preview/build/dist/wasmJs/productionExecutable/`。`index.html` 为外框；`app.html` 为共享应用，可用 platform/scenario/theme 查询参数。字体、Wasm、JS、源码和许可同源提供。

验收通过后 artifact：`oreach-prototype-control2-<主仓 SHA>`，内容为：

- `oreach-prototype-0.1.0-control2.1.zip`：完整静态站点。
- `sources.zip`：保持原目录结构的预览工程、workflow、真实共享源与版本目录。
- `BUILD-INFO.json`：主仓 SHA、Oreach gitlink/HEAD、共享文件 SHA-256、Wasm 摘要、依赖版本、CI URL 和实际 QA 统计。
- `visual-qa.zip`：截图、ARIA 快照、Playwright HTML/JSON 报告和失败 trace。
- `SHA256SUMS`：以上文件的 SHA-256。

运行时依赖由 `collectPreviewDependencies` 根据 `wasmJsRuntimeClasspath` 的真实解析结果收集模块列表、POM、Module Metadata、可用 sources.jar；未发布源码的坐标明确写入清单。分发同时保留 webpack 自带许可文件。

构建/验收失败时不生成“已验收”交付包，另外上传 `oreach-prototype-failure-<SHA>`。所有 upload-artifact 都设置 `if-no-files-found: error`。workflow 显式使用 bash 的 pipefail，Gradle 失败不会被 tee 掩盖。

主代理下载交付 ZIP，解压后在该目录执行 `python -m http.server 4173 --bind 127.0.0.1`，打开 `http://127.0.0.1:4173/` 即可；不需要再次编译。也可用 `design-preview/scripts/serve.py --directory <解压目录> --port 4173`。

## 截图与交互验收方式

9 个 Playwright 测试：两平台各 4 个完整流程，以及 1 个外框测试。覆盖邀请创建、握手过程、探测回包、断开、浅深色、账号登录/验证/退出、刷新清空、超时、取消后等待迟到结果、账号空状态、过期邀请、身份不一致和账号错误。

独立应用入口顶部有 32px 演示提示，QA 将页面高度额外增加 32px，校验 `#app` 恰为 1440×900 或 390×844，再只截图 `#app`。外框测试另外断言 iframe 的 innerWidth/innerHeight。小屏外框以 375px 检查无横向溢出。

Compose 语义 DOM 是透明且 pointer-events:none；脚本按其 bounds 定位，再向画布发送真实鼠标事件。文本输入进入 Compose 创建的 `.compose-backing-field`，不直接改辅助节点文字。每张截图检查应用区域颜色数量以拦截空白画布；截图名称包含平台和状态，附带 ARIA 快照用于排查。首次云端运行仍需核验实际可访问性树和滚动行为。

人工应查看双平台图、明暗连接页、邀请、握手、诊断、账号、错误与空状态图，检查中文字体、卡片间距、颜色/圆角、导航、安全区、滚动可达性。共源保证相同组件与布局代码；Web Skia 字体回退、原生系统字体及系统栏差异必须与实际 APK/EXE 截图对照后才能认定像素级效果。

## 本机实际检查

- `preflight.py` 普通模式通过：共源目录引用、无复制同名共享文件、Wrapper 校验、UTF-8/BOM/LF、尾随空格、Python/JSON 语法。BAT 保留官方 CRLF。
- Tree-sitter Kotlin 静态解析 7 个新增 Kotlin/Gradle 文件，无错误节点；解析器从已验证 wheel 解压到会话 scratch，没有运行 Kotlin 编译器。
- Node `--check` 检查 5 个 JS/MJS 文件通过；未安装 npm 依赖或执行本地浏览器构建。
- YAML 解析与 workflow 策略断言通过：触发分支、branch-policy 依赖、只读权限、bash、上传缺文件失败。
- 分发脚本用 scratch 内临时夹具验证过：源码 ZIP 路径正确、构建输出未混入源码包、失败验收被拦截、分发和校验清单生成。夹具不是 Wasm 产物，未放入交付目录。
- 修改前根目录 `git diff --check` 无 CRLF/空白问题；新增文件又按字节独立检查，避免未跟踪文件未被 diff 覆盖。

## 集成状态和未验收项

1. 执行开始时主仓 gitlink 与 Oreach HEAD 均为 `6d79e09f04df2bb52f7b9484e830c1448dc78e07`。执行中其他任务将 Oreach HEAD 前移到 `687bc523527892cad16196fa8c9e861a38d8e3f2`，随后继续写入新的共享页面和领域文件。严格 `--require-clean-source` 因 gitlink 不一致按预期失败；主代理需等待应用审查/集成完成，提交完整共享源并更新主仓 gitlink，再触发 CI。
2. 共享 UI 并行变化包括新导航“我的设备 / 远程协助 / 服务器 / 我的”、身份、设备列表和主题。预览工程自动包含新增文件，演示 backend 已补 capabilities/devices，QA 导航兼容旧/新名称；最终远程协助表单/按钮若随集成继续调整，需在首次 CI 根据真实界面更新 `qa/interactions.mjs` 与 `preview.spec.mjs` 的选择器，不应复制或冻结 UI 来迁就测试。
3. 目前未发现明确阻断 Wasm 的 JVM-only 调用。已核实固定 Kotlin/Wasm 使用 nativeWasm 正则实现，Lexer 支持内联 `(?i)`；不能把共享 `EngineJson.kt` 的该写法按 JavaScript RegExp 判为阻塞项。没有要求主代理为此修改代码。最终类型检查、所有传递依赖的 Wasm 兼容性以云端编译为准。
4. 未运行本轮云端构建、9 个交互用例、截图人工审查、原生 APK/EXE 对照。工程状态为“实现及静态检查完成，云端验收待主代理触发”，尚不能声称高保真视觉已验收。
