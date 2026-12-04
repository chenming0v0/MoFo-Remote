# 334：实际 Compose 根状态传播回归

日期：2026-12-02。任务：`control2/tasks/334-compose-root-state-regression.md`。状态：回归代码与静态审查已完成，限定提交 `7e8e649a2e2124c78960e055fa46f07839487460` 已生成；真实 Compose 执行和旧/新根对照待云端。

## 基线、写集与换行

- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；当前 `dev`/HEAD：`f5ddbedad62811c13b0ac5131f7c9db4cd0368c3`。
- 指定工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-334-compose-regression`；分支：`codex/compose-root-state-regression`；从上述父仓 dev 建立。
- 正式源码只读来源：父仓 `Chenova-Oreach`，HEAD `0d2521723432a8b215d7d31fcf81f1d227b0beda`，工作树干净。`DesktopApp.kt:28`、`PhoneShell.kt:80` 均已改为 `runtime.state.collectAsState().value`。
- 独占写集：新工作树 `design-preview/src/**` 中的真实 Compose 浏览器测试及必要 test-only 辅助；`design-preview/build.gradle.kts` 仅必要测试依赖。若官方 Wasm 测试 API 不适用，再记录 API 根据并使用任务授权的现有 qa case。父仓仅写本报告。
- 初始父仓 `git diff --check` 通过；`design-preview/src` 的 Kotlin 文件与 `build.gradle.kts` 均为 LF、无 CR。既有 `gradlew.bat` 的 CRLF 为仓库明确指定格式，不在本次写集。

## 实施方案

1. 沿 `DemoEnginePort` / `SecretStore` → 正式 `UiRuntime` / `rememberUiRuntime` → `PhoneApp` / `DesktopRoot` → 正式页面模型读取源码，选择可观测接缝。
2. 查证当前 Compose 版本的 Wasm UI 测试 API，优先通过真正的 `setContent` 挂载两处正式根。首次组合完成后异步释放真实 runtime 来源的至少两轮状态，验证账号、设备和初始化信息进入页面或正式模型；不得手工 `applySnapshot`，不得由测试触发根重组。
3. 验证用例对旧委托方式的敏感性，明确记录旧根失败、新根通过所需的云端执行；本机仅用临时 Python 静态脚本核对正式挂载、断言链、双端覆盖与受保护源码。
4. 保持既有 148 项 / 111 张业务图 / 64 组三联 manifest 与门槛、共享合同、快照、生产源码和适配器不变；新增必需测试类名交主代理更新合同。
5. 使用精确路径 `git commit --only` 提交测试，报告提交 SHA、文件和检查结果；不推送、不 dispatch、不派生或联系代理。

本机仅执行文本、Git、Python 静态和文件校验。Kotlin、Gradle、Node、浏览器、应用及媒体执行均留待云端，静态验证不记为真实 Compose 测试通过。

## API 根据与确定的用例方案

- 当前版本目录为 Kotlin 2.4.21、Compose 1.12.2。官方 Maven `org.jetbrains.compose.ui:ui-test:1.12.2` 元数据明确发布 wasmJs API/runtime variant，映射 `ui-test-wasm-js`。
- 已只读下载 1.12.2 的 common/skiko/wasm 源码归档。`androidx.compose.ui.test.v2.runComposeUiTest` 接收挂起测试体并返回 `TestResult`（Web Promise）；`setContent` 挂载真实 Skiko ComposeScene，`awaitIdle` / `mainClock.advanceTimeByFrame` 处理正常帧和待执行任务。测试使用挂起轮询给真实 `Dispatchers.Default` 存储任务让出事件循环，不使用阻塞 `waitUntil`。
- 版本依据：`https://repo.maven.apache.org/maven2/org/jetbrains/compose/ui/ui-test/1.12.2/ui-test-1.12.2.module`；common 源码 SHA256 `0c2153e2f5bc68344a81cfedaa09a474ea20e62660e74abc031f3d548c91c4f1`，Wasm 源码 SHA256 `714424e8bd5cb96cdef65e8900b2e783c875c97d2c12e4146061187ec3624f3a`。API 下载索引保存在会话 scratch 的 `334-api-downloads.json`。
- 官方浏览器测试示例：`https://github.com/JetBrains/compose-multiplatform/blob/75ea3811ad93d664e49a8a4b5fbed7fde896b0fc/gradle-plugins/compose/src/test/test-projects/misc/wasmTestSkiko/src/webTest/kotlin/ComposeUiTest.kt`，使用同一 v2 入口，无额外 Skiko 启动包装。
- 确定新增 `ComposeRootStateRegressionTest` 两项（PhoneApp、DesktopRoot），仅新增 Wasm 测试依赖和 test-only 门闩夹具。每项仅调用一次 `setContent`，正式根自行创建真实 UiRuntime；`DemoEnginePort("success", platform)` / `DemoSecretStore` 提供现有 DTO、持久化和设备夹具。
- 先拦住 info，确认正式空态已组合；随后拦住两类账号响应和 Tailscale initialize。第一轮只释放家庭账号，断言两观测槽中的家庭身份、2 台设备、未初始化状态及实际设备文字；第二轮释放官方账号及初始化，断言同两槽中的官方优先身份、4 台设备、已初始化状态和新增设备文字。
- 观察器复用 `observePreviewSnapshots`，只读并保留槽位身份；不会在测试中构造页面模型、调用 applySnapshot、替换 UiSnapshot、增加根订阅或发送点击。普通测试帧不会使未订阅的旧根重新执行；旧根应在页面槽到达第一轮状态的门禁失败。
- 不改 qa case 或 manifest。新工作树 gitlink 仍是 `0561414d736f252a50c813006ba241bf9d294000`；正式源码只读审查仍使用父仓 Oreach `0d25217`。主代理整合时必须更新到包含 333 修复的 gitlink。

## 完成的实现

| 文件（相对指定工作树） | 变更 |
|---|---|
| `design-preview/build.gradle.kts` | 仅在 wasmJsTest 添加与版本目录一致的 `org.jetbrains.compose.ui:ui-test` 依赖，5 行。 |
| `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/ComposeRootStateRegressionTest.kt` | 新增双端正式根回归，共 2 项；单次 setContent、先真实空态、后两轮异步来源变化，验证同一对快照槽与页面设备文字。 |
| `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/ComposeRootStateFixture.kt` | test-only 的四个 CompletableDeferred 门闩、现有 DemoEnginePort 包装、既有快照观察器包装及阶段谓词。 |
| `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/ComposeRootTestImages.kt` | 组合内 test-only ResourceReader，严格限定正式四种图片名，以合法 1×1 透明 PNG 满足状态测试的图片加载。 |

资源夹具依据：1.12.2 `ResourceReader.kt:41–43` 明确将 `LocalResourceReader` 作为测试覆盖入口；`ImageResources.kt:61–72` 从该组合局部读取器取得图片。Kotlin 2.4.21 的 Karma 配置和 kotlin-web-helpers 3.3.0 只服务 webpack 产物，现有项目没有正式图片相对 URL 的 Karma 服务配置。测试不修改生产资源、Main.kt 或 webpack/Karma 配置；正式状态与页面文字仍来自实际根及正式页面。图片夹具仅用于该回归，不生成视觉验收图。

两项测试：

- `io.github.chenming0v0.oreach.preview.ComposeRootStateRegressionTest.phoneRootPropagatesTwoAsyncUpdatesAfterFirstComposition`
- `io.github.chenming0v0.oreach.preview.ComposeRootStateRegressionTest.desktopRootPropagatesTwoAsyncUpdatesAfterFirstComposition`

每项都由正式根的 `rememberUiRuntime` 创建运行态，经真实 `AccountStore` / `ConnectionStore` / `TailscaleStore` 发布。第一轮家庭身份、2 台设备、busy=true、initialized=false；第二轮官方优先身份与家庭身份、4 台设备、busy=false、initialized=true。两轮均检查 account/projected/phone/desktop 设备数量、账号加载及引擎就绪；同一对槽必须全部符合条件。页面同时验证家庭主机一直存在，工作站由不存在变成存在，初始空态消失。首轮额外等待官方请求已挂起，排除正常异步调度造成的竞态。

## 本机审查与验证

- 临时脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-3a6af85d/scratch/verify_334_compose_root.py`。
- 结果：同目录 `334-static-verification.json`，43 项静态检查通过；`334-protected-before.json` 保存实施前摘要。
- 检查正式挂载与 runtime 启动链、两轮门闩时序、双端同槽更新、账号/设备/初始化字段、真实页面文字，以及没有手工 applySnapshot、仿造根、模型构造或人工失效。
- 814 个既有受保护根仓文件摘要不变；审核基线 Oreach `0d25217` 的 154 份 commonMain 与原 Git 对象一致。当前主仓在并行任务中提交到 `016859b539d1a9b3bbb8fabfe61d21a0cf96ee85`，仅四份远控/画中画 commonMain 与开始时不同，相关状态链的 12 份源码不变，主仓 commonMain 无未提交修改。本任务未写入 Oreach 或其他工作树。
- 回放两份已提交的 310 云端证据中共 4 份 success 双端样本：持续更新槽通过与本次谓词对应的字段子集，停滞页面槽被拒绝，两槽合并条件均失败。这是历史观测谓词回放，不是新测试的运行结果。
- 新增 Kotlin/Gradle 文本词法括号、LF、无裸 CR/尾随空白、1×1 PNG 结构/CRC/透明像素校验通过；`git diff --check` 通过。未执行 Kotlin 编译。
- 148 项 Playwright、111 张业务图、64 组三联 manifest 与全部 qa 文件、共享/历史合同、基线、生产适配器、workflow、gitlink 均保持工作树基线。

## 主代理整合与云端待验

1. 合入本分支限定提交；根仓 gitlink 更新到包含 Oreach `0d2521723432a8b215d7d31fcf81f1d227b0beda` 的候选。
2. `shared-ui-contract.json` 的 `required_test_classes` 需新增 `ComposeRootStateRegressionTest`；本任务按写集限制不修改合同。新增 2 项，整体数量由整合后的全部 XML 统计，不把历史 259 当作当前总数。
3. 在真正云端执行既有 `wasmJsBrowserTest`，确认上述两项编译、运行及清理成功，再走原有完整 148/111/64 验收链。
4. 云端独立临时副本中只将 PhoneApp/DesktopRoot 的快照声明恢复为 `val snapshot by runtime.state.collectAsState()`，运行同一回归；预期 runtime 收集槽已到第一轮但页面模型槽门禁超时，恢复立即读取后两项通过。此项真实变异对照尚未执行，不能以本机静态检查或历史回放代替。

没有在本机运行 Kotlin、Gradle、Node、浏览器、应用或媒体；没有推送、dispatch，也没有派生或联系其他代理。

## 最终提交与交付

- 提交：`7e8e649a2e2124c78960e055fa46f07839487460`，标题 `test: 补充正式双端根状态传播回归`。
- 分支：`codex/compose-root-state-regression`；工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-334-compose-regression`。
- 使用四个精确路径 `git commit --only`；提交为 4 文件、239 行新增。提交后的四份 blob SHA256 与静态检查记录完全一致，工作树干净，`git diff HEAD --check` 通过。
- 父仓仅保存本报告；报告不混入测试提交。临时 Python 脚本 SHA256：`336b1bba30e20ee5366e33545e54e6f57ce7f13141acbe129a9e0be7b5904a50`；检查结果 JSON SHA256：`d5aab33376d63857ce91402aedcd6aeb7f6e60d1fd0a4cbbc51e1ac11b869bcf`。
- 交付状态：代码与静态验证完成；新增两项的真实 Compose 编译/运行、旧委托红灯与立即读取绿灯对照、整合后完整 148/111/64 验收待主代理在云端执行。
