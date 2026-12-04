# 47 · 共享原型配置修复与新 UI 适配

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 实施结果

已完成云端Node仓库配置失败的源码修复、默认Binaryen下载配置、任务40新共享UI的演示接口适配、17个双尺寸云端验收测试及分发追溯补充。**本轮完成实现和静态验证；未执行本机或云端编译、Playwright运行、实际截图及视觉验收。** 主代理提交并在GitHub执行，失败日志由下一轮处理；本任务不等待云端运行。

全部修改属于 `design-preview/**`、`.github/workflows/prototype-control2.yml`、本报告。未修改Oreach共享/平台源码、其他根工作流或版本库；没有Git写、本机编译、联系或派发子代理。全部shell通过fastctx on hei1491。源码下载、静态解析器和临时验证夹具只在本会话scratch。

## 实施前方案与确认

已完整读取任务47、18报告、40报告、UI-REQUIREMENTS，并读取实际commonMain的App、账户/档案/设备/线路/连接状态与相关页面。修改前根目录 `git diff --check` 通过。

1. 保留 `FAIL_ON_PROJECT_REPOS` 和主依赖仓库，依据Kotlin 2.4.21发布源码使用CI安装的Node/npm。
2. 官方演示profile经App参数注入，模拟账号按URL/token隔离，覆盖双身份、未登录、失效回退和设备列表。
3. 页面继续直接编入共享源码；更新四导航、卡片、输入及弹层验收，单张截图永久保留演示标识。
4. 增加run_attempt及完整归档校验，预览包由云端构建与验收后产生。
5. 只做静态检查和临时打包夹具验证，交付CI命令与预期场景。

## 云端配置失败及修复依据

失败run：`46231238431`；日志 `.local/control2-ci/prototype-46231238431.log` 第34–35行：`:kotlinWasmNodeJsSetup` 尝试添加 `Distributions at https://nodejs.org/dist`，被settings的 `FAIL_ON_PROJECT_REPOS` 拦截。

读取了[Kotlin官方JS工程文档](https://kotlinlang.org/docs/js-project-setup.html#use-pre-installed-node-js)，并直接下载核对[Maven发布的Kotlin Gradle Plugin 2.4.21源码](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-gradle-plugin/2.4.21/kotlin-gradle-plugin-2.4.21-sources.jar)，SHA-256：`b87cafddffef7eb80e8c43dc4a8bd6168c2554f4124431a82c11c1c3be4d338f`。证据同时写入 `design-preview/dependency-evidence.json`。

- `WasmNodeJsPlugin.kt:27–40` 注册专用 `WasmNodeJsEnvSpec`；`EnvSpec.kt:17` 的download为 `Property<Boolean>`。工程通过plugin回调设置 `download.set(false)`、`version.set("22.14.0")`，使用setup-node放在PATH中的Node/npm。
- `AbstractSetupTask.kt:93–106` 在download=false时直接返回，避免执行添加Ivy仓库的 `withUrlRepo`。没有用禁用task掩盖配置期依赖解析。
- 已有 `kotlin.js.yarn=false` 保留，新增原因注释。`NodeJsRootPluginApplier.kt:311–313` 仅在该属性为true时加载Yarn插件，Wasm使用同一applier；因此继续采用npm，无需再安装Yarn或配置Yarn仓库。
- 继续核对发现生产Wasm默认启用Binaryen，`BinaryenSetupTask` 也继承同一下载任务。为避免下一阶段同类失败，设置 `BinaryenEnvSpec.downloadBaseUrl.unset()`，并在settings添加限定 `com.github.webassembly:binaryen` 的官方Ivy源，布局与插件一致：`version_[revision]/binaryen-version_[revision]-[classifier].[ext]`。保留默认130版本及优化步骤。
- `google()`、`mavenCentral()`、`FAIL_ON_PROJECT_REPOS` 全部保留；未改为PREFER_PROJECT，未清空主依赖仓库。
- workflow新增Node版本严格检查和npm版本打印，继续JDK21、Node22.14.0、Gradle9.7.0及bash pipefail。

## 共享UI及模拟接口

`Main.kt` 调用 `OreachApp(engine, secrets, officialServer = DemoFixtures.official)`，commonMain仍引用整个 `../Chenova-Oreach/app/src/commonMain/kotlin`；未复制、排除或重写正式UI。

`DemoFixtures.kt`集中虚拟profile/用户名/token/设备ID/邀请；`DemoBackend.kt`独立模拟backend；`DemoEnginePort.kt`保留连接状态机。六个浏览器Kotlin文件最大107行。

- 官方：id `demo-official`，名称「官方演示服务」，URL `https://official.preview.example.invalid`。自建：id `1`，名称「演示家庭服务器」，URL `https://home.preview.example.invalid`。官方只经可信入口注入。
- 每个profile单独虚拟账号/token，严格校验URL、HTTP方法、token；注销仅删除对应账号。支持login/account/logout/capabilities/devices及编码cursor下一页，不向虚拟域名发请求；其他配置的模拟调用明确unavailable。
- 默认双身份已保存虚拟token，仍经共享 `/v0/account` 验证后显示登录。自建登录时间更新，用于检验官方优先级高于最近登录顺序。expiry使用Unix秒，login-time使用Unix毫秒。
- 默认设备2在线/2离线，包含 `online=true` 但租约已过期的设备，保证实际共享逻辑归入离线；分页再返回1台离线平板。
- 自建capabilities宣告relay=true，官方false；共享线路卡仍将服务端路线列为不可用。只有邀请直连进入模拟connect，并拒绝非 `invite` 字段。info与connect均返回 `transport=quic-v1`，通过共享层一致性检查；不宣称真实网络已建立。
- 默认主题不写theme初值，让共享层选择Dark；显式theme参数写入内存。每个iframe存储独立，刷新恢复所选场景。
- `data-demo-backend`仅保留虚拟profile、接口路径、结果；connect追踪只保留路线与字段名。不暴露密码、token或邀请载荷。
- 独立入口保留32px演示横幅；所有视口额外有不接收指针的固定「演示数据 · 模拟连接」水印。iframe可隐藏重复横幅，但水印始终存在；应用截图精确1440×900/390×844并含水印。

12种可选场景：success、signed-out、self-only、stale-identity、devices-empty、empty、slow、timeout、expired、identity、connected、account-error。外框默认深色；各场景说明与使用方式见README。

## Playwright预期验收

共17个测试：Windows1440×900与Android390×844各8组，加1个外框测试。两尺寸各至少29张指定场景截图，保存ARIA快照；失败保留trace/截图/报告。

| 测试组 | 预期结果与证据 |
| --- | --- |
| 四导航与设备 | 顺序固定为我的设备/远程协助/服务器/我的；Windows左栏、Android底栏；默认2在线2离线、过期租约归离线；分页变3离线；详情可收藏并带设备ID到协助页。 |
| 双身份 | 官方自动优先；手动置顶家庭身份不改变线路；注销置顶自建后回退官方并提示；自建设备消失，官方账号仍可验证；模拟接口无跨来源拒绝。 |
| 线路弹层 | 自动、Ornova直连、官方、自建、TS可见；后三项有原因与「当前不可选择」，点击后弹层保留且不产生connect；自建relay能力不伪造实际可拨号。 |
| 未登录 | 我的显示未登录；在官方模拟服务登录/验证成功；刷新恢复未登录场景，登录输入不持久化。 |
| 身份失效/空态/主题 | self-only展示家庭；stale-identity拒绝官方旧token后回退家庭；已登录空设备列表；浅/深切换写入内存且跨导航保留；两主题截图像素有明显差异；empty仍可见官方入口。 |
| 邀请及直连 | 显式选Ornova、创建邀请并查看遮蔽凭据、停止监听；填写目标与邀请，观察connecting/connected；确认connect只有invite字段；probe显示18.42ms模拟RTT；改目标清除旧测量；切下次路线不终止当前会话；断开后最近连接可带入ID。 |
| 超时/取消 | timeout显示诊断代码；slow可取消，等待12.5秒不重连；connected初始场景可probe/断开。 |
| 错误 | expired/identity/account-error分别显示invitation_expired/identity_changed/invalid_credentials并留截图。 |
| 外框 | 两iframe实际应用尺寸正确、默认深色、水印可见；平台切换、浅色参数、源码入口；375px外框无横向溢出。 |

定位核对了固定miuix 0.9.4和Compose UI Wasm1.12.2发布源码：

- Compose `getRoleId` 将有OnClick的节点映射为button，导航同时接受button/tab。
- 卡片合并子节点文本，按button包含的文字定位；线路外层保留radio角色，禁用项用实际点击无效果验证，不能假定Web已导出aria-disabled。
- 输入框的合并Text被EditableText覆盖，缺少可用aria-label。因此以已核对的表单顺序选择语义textbox，先检查当前表单；排除临时原生backing field。真实键盘只操作Compose创建的backing field。
- 自动滚动使用画布滚轮，点击取语义节点实时边界，不向透明辅助DOM填值。错误截图先滚动到诊断文字。

以上是实现的云端验收规则，尚未跑出实际通过结果。人工需查看深色卡片/渐变、身份与线路弹层、中文字体、手机滚动可达性和两主题；颜色数量检查只拦截空白渲染，不能代替视觉审阅。

## 分发追溯

`package_preview.py` 要求 `GITHUB_ACTIONS=true`、run_id/run_attempt/repository与有效Wasm文件头。stage/finish核对同一次attempt；finish拒绝失败、跳过、flaky、少于17例或缺少任一平台的指定截图。

BUILD-INFO新增 `run_id`、数值 `run_attempt`、含 `/attempts/<n>` 的准确URL、Node/npm选择，以及全部源码、站点负载和QA文件SHA-256。三个ZIP均自带逐文件SHA256SUMS，外层SHA256SUMS覆盖交付文件。BUILD-INFO自身由ZIP校验表与外层校验表覆盖，避免自引用。

pathlib递归收集保留隐藏文件：源码 `.gitignore`、`.github`工作流、共享源隐藏文件，站点隐藏输出和依赖证据，QA的 `.last-run.json` 等。源码包仅排除明确的构建/缓存/测试输出目录。两处upload-artifact均显式 `include-hidden-files: true`；失败诊断也记录run_attempt。

## 精确文件清单

以下路径相对根目录，共22个文件（含本报告）：

1. `.github/workflows/prototype-control2.yml`：检查CI Node/npm、上传隐藏文件、失败attempt。
2. `design-preview/build.gradle.kts`：Wasm Node EnvSpec与Binaryen自动仓库配置。
3. `design-preview/settings.gradle.kts`：限定Binaryen官方Ivy源，保留主仓库和严格模式。
4. `design-preview/gradle.properties`：说明npm选用原因。
5. `design-preview/dependency-evidence.json`：固定KGP源码、API、摘要和Binaryen依据。
6. `design-preview/README.md`：新场景、构建规则、17例验收与归档说明。
7. `design-preview/scripts/preflight.py`：新增Node/npm/Binaryen配置静态断言。
8. `design-preview/scripts/package_preview.py`：CI门禁、attempt、隐藏文件与逐文件校验、场景门禁。
9. `design-preview/qa/interactions.mjs`：固定版语义适配、表单定位、滚动、截图尺寸与水印。
10. `design-preview/qa/preview.spec.mjs`：连接/错误/外框测试更新。
11. `design-preview/qa/accounts.spec.mjs`（新增）：设备/账户/身份/线路/主题测试。
12. `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/Main.kt`：官方注入、默认深色。
13. 同目录 `DemoFixtures.kt`（新增）：共享演示常量及场景身份。
14. 同目录 `DemoBackend.kt`（新增）：多来源账户、设备与分页模拟。
15. 同目录 `DemoSecretStore.kt`：profile/token/expiry/login-time/置顶的独立内存场景。
16. 同目录 `DemoEnginePort.kt`：委托backend、严格邀请载荷、quic-v1与统一peer。
17. 同目录 `BrowserBridge.kt`：不含凭据的模拟请求/路线验收轨迹。
18. `design-preview/src/wasmJsMain/resources/index.html`：12场景、默认深色及说明。
19. 同目录 `preview.mjs`：新场景操作说明。
20. 同目录 `app.html`：深色加载底色、演示横幅与固定水印。
21. 同目录 `boot.js`：区分框内水印位置。
22. `control2/reports/47-prototype-refresh.md`：本报告。

## 已执行检查

- `python -B scripts/preflight.py`：Wrapper与分发摘要、共源引用、Python/JSON、配置断言通过；共享Kotlin26文件摘要 `3c2cab70c69f817b54e0d86cd7dd9aca900937a43a57b821326ecb90be30a8d8`。
- tree-sitter解析6个浏览器Kotlin与3个Gradle KTS，9文件0语法错误。解析器wheel仅解压到scratch，没有调用Kotlin编译器。
- `node --check`：4个QA MJS及boot.js/preview.mjs，共6文件通过；没有npm安装或本机浏览器运行。
- workflow YAML解析、branch-policy依赖、bash、只读contents、隐藏文件上传和缺文件报错断言通过。
- `git diff --check`及独立UTF-8/LF/BOM/尾随空格/末尾换行检查通过；官方gradlew.bat保留CRLF。
- scratch临时夹具真实执行打包函数，验证本机门禁、失败QA/缺图拒绝、run_attempt、全部隐藏路径、三个ZIP内所有成员哈希及外层哈希一致。夹具无可运行Wasm，仅使用最小魔数占位；临时目录已由TemporaryDirectory清理，未写入工程build/dist。
- 静态测试声明数核对为2×8+1=17，未将声明数称为实际通过数。

可重放验证脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-42851a39/scratch/validate47.py`；结果：同目录 `validation47-results.json`。

## 主代理集成与CI命令

交接读取时根HEAD为 `31b7d1b5f24e330379421ddd00131e4f73c29666`，根Oreach gitlink为 `49e95586013ffde0bc03d06806c2e59d8c362ff7`，Oreach实际HEAD已到 `d3b5e4aceb7e1f801dd7858acc4499f05f579588`。主代理正在提交共享层，需先完成其集成并更新根gitlink；严格preflight会检查子模块HEAD与主仓gitlink一致且共享源干净。

主代理审阅并提交上述文件及完整共享层后，在GitHub触发新提交上的workflow。不要只重跑旧run46231238431，它仍使用旧代码。以下为**交接命令，本轮未执行**：

```bash
gh workflow run prototype-control2.yml --repo chenming0v0/MoFo-Remote --ref dev2
gh run list --repo chenming0v0/MoFo-Remote --workflow prototype-control2.yml --limit 5
```

workflow在 `design-preview` 中执行：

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

验收目标：Gradle配置与Wasm编译通过；Playwright实际17例全部通过且无跳过/flaky；每平台29张指定截图；检查BUILD-INFO记录当前run attempt与共享提交；人工审阅双平台视觉。成功artifact为 `oreach-prototype-control2-<根SHA>`，失败为 `oreach-prototype-failure-<根SHA>`。本轮没有生成或声称已有可运行预览包。
