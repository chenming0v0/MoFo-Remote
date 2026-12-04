# 423：正式 Compose Web Disabled 映射修复

状态：限定写集内实现及两仓独立提交已完成；两执行树干净。82 项静态/模型检查和既有预检通过，真实云端编译、6 项新增回归、原验收与像素矩阵待父集成同 SHA 执行。已完整读取任务、416 报告（159 行）、375 报告（325 行）、CLOUD-ONLY；提交前再次全文核对任务，独立执行，未派生或联系其他代理。

## 实施前方案、Git 基线与换行检查

- 根执行树 WR：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-423-web-disabled`；分支 `codex/compose-web-disabled`；基线 `2bf4b6ebe302f317b23628bf372eb635288da898`。
- Oreach 执行树 WO：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-423-web-disabled`；分支 `codex/compose-disabled-source`；基线 `13105f6fe89e733fb8cf165cb1cd6ce7a99abc37`，包含 416 三个组件/布局修复提交。
- 两树初始 index/worktree 干净，`git diff --check` 和暂存检查通过。目标构建文件 UTF-8、LF、无 BOM，无 CRLF 差异。现有 gradlew.bat 的 CRLF 属性属于已有规则，不修改。
- 正式 Compose 固定为 1.12.2，根 preview 直接从 Oreach 版本目录和 commonMain/commonTest 挂载；Main 使用 `ComposeViewport("app", configure = { isA11YEnabled = true })`。
- 父仓只写本报告，不提交；只读原型 P 不改。临时证据、源码下载、Python 脚本统一保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-69ba2ff0/scratch`。

实施顺序：

1. 按上游固定 SHA 读取 Compose Web listener、视口装配和语义/事件 API；检查可用的兼容依赖源码，只有确认实际映射正确才选择升级。
2. 没有合适版本时，在 WO 新增最小正式 Web 平台适配或来源校验的补丁构建模块，在 WR 的允许构建路径接线；直接读取 `SemanticsProperties.Disabled`，支持移除禁用、恢复禁用和最新 OnClick，保留其他语义映射及实际 Canvas 输入。
3. 新增独立 Kotlin/Wasm 或适配模块回归，覆盖禁用→启用→禁用、动态回调、键盘和焦点；保持原 7 项禁用断言、QA 定位器、像素阈值和原测试不变。
4. 本机用 Python 做源码绑定复现、前后语义模型、哈希/写集/LF/静态检查；所有编译、Gradle、Kotlin、Java、Node/npm、浏览器与应用测试交真实云端，不能将模型结果计为云端通过。
5. 两仓分别精确 git add 与 commit --only，英文前缀、专业中文标题与详细正文。报告精确 SHA、文件哈希、来源、根构建接线及 required 类增量，并给出统一集成 SHA 的云端验证入口。

限定写集：WO 的版本目录、必要正式 Compose 依赖/平台来源补丁/构建脚本与专用回归；WR 的 design-preview/build.gradle.kts、settings.gradle.kts 及必要独立平台可访问性装配/专用测试。禁止写 Demo*、共享业务/controller/input/session/phone/desktop、QA/workflow/manifest/原型/媒体及 gitlink。

基线收据：`C:/Users/HEI/.fastctx/world/conversations/codex-69ba2ff0/scratch/423-baseline.json`。

## 方案收敛：正式 Web 依赖升级

已核验 Compose v1.13.0 固定提交 `81dc27113bb08670ce8db88a70bdb2bff2328c06`：listener 445/487–490 行从 Disabled 映射/移除 aria-disabled；192–215 行点击和按键从当前 SemanticsNode.config 读取动作并先判断 Disabled；385 行更新节点映射；389–414 行仅对必要节点做移动以保留焦点。sources JAR 内 listener 与该 Git 文件逐字节相同，SHA-256 `898e32bb3b83f7a2695330aa3a647b40e2340db4b72692ea16bfd52924ec34f8`。发布 Wasm KLIB SHA-256 `da715d94e84e6bb8236871e6bdd89a22d54044dedbdfc9748b4b94226ce9bff1`，已下载核对 metadata 并通过 ZIP CRC；manifest compiler_version=2.4.20、abi_version=2.4.0，现有 Kotlin=2.4.21 符合 Web 的最低要求。

v1.13.0 发布说明还要求 Android compileSdk 37.1，当前正式应用为 37.0。此次新增独立 `composeWeb` 版本与插件别名，由正式 Web 构建直接使用；Android/Desktop 继续使用现有 compose 别名。这样无需触及 Android SDK、工作流或共享业务。WO 保存版本与可核验来源锁；WR 使用此 Web 插件/测试版本并在编译前校验实际 Wasm UI 依赖和来源。专用云端回归直接启动 ComposeViewport 与正式 listener，不使用 QA DOM 修补。

## 已实现接线与专用回归

- WO 新增 `composeWeb = "1.13.0"` 及 `org.jetbrains.compose` 的 Web 插件别名；独立版本别名 `composeWeb` 保留 Android 的 `libs.versions.compose.get()` 访问器；原 compose=1.12.2、Kotlin=2.4.21 和所有其他版本保持原值。来源锁保存在 `gradle/compose-web-source.properties`。
- WR build 改用 `libs.plugins.compose.web`；`ui-test` 同步使用 `libs.versions.composeWeb`。commonMain/commonTest 及素材仍直接挂载正式 Oreach，Main 的 ComposeViewport/isA11YEnabled 入口不变。settings.gradle.kts 原有共享版本目录挂载已经满足接线，无需修改。
- 新增 `verifyComposeWebSemantics`：从 Kotlin wasmJs 的 main/test 编译对象读取真实 compileDependencyConfigurationName，只解析外部 UI 组件，避免把测试对主编译输出的依赖带入校验任务造成环。核验实际两份 classpath 中的 UI KLIB、sources JAR 和 listener SHA-256。compileKotlinWasmJs 与 compileTestKotlinWasmJs 均依赖该任务，版本或制品漂移会直接失败。
- 专用测试直接创建公开 ComposeViewport，等待真实 DOM 语义同步并销毁视口。事件仅在测试中派发到真实 Canvas/语义节点；测试不写 aria-disabled，不根据文字补 DOM，不改正式入口和原 QA。

新增 required 类增量（由父集成维护原合同，本任务不改清单）：

```json
["ComposeWebDisabledRegressionTest", "ComposeWebInputRegressionTest"]
```

- `ComposeWebDisabledRegressionTest`：`disabledEnabledDisabledUpdatesTheSameDomNode`、`currentActionReplacesCachedActionAndCanBeRemoved`、`textLabelRoleGeometryAndDisposalRemainFunctional`。
- `ComposeWebInputRegressionTest`：`canvasPointerRespectsDisabledAndCurrentAction`、`canvasKeyboardAndFocusFollowEnabledState`、`sliderKeyboardTabStopAndDomFocusSurviveUpdates`。

共 6 项真实 Kotlin/Wasm 浏览器回归，当前仅完成源码/语法检查，等待云端实际执行。覆盖初始禁用、启用、再次禁用；创建后新增/替换/移除/恢复动作；Canvas 指针；Enter/Space 与 Compose 焦点；滑块按键、Tab 顺序及 DOM 焦点保持；文本、label、role、几何和销毁。

## 本机已执行验证

- `python -B <scratch>/validate_423.py`：82 项静态/模型检查通过。包含两个固定上游实现、来源 JAR 与 Git 文件逐字节一致、发布 metadata/KLIB 哈希和 CRC、Kotlin 最低版本与 KLIB ABI、7 路径精确写集、UTF-8/LF/无 BOM、5 份 Kotlin/Gradle 文件的 Tree-sitter 语法、旧验收保护及两代语义模型。
- 原 375 两轮 7+7 项禁用失败的 ARIA 路径/摘要重新核实；这是修复前证据。模型重现旧版缺少 aria-disabled、执行禁用动作、缓存旧回调和已移除动作。新版模型支持 false→true→false、最新回调、动作移除及创建后新增动作。
- `python -B WR/design-preview/scripts/preflight.py --source-root WO`：通过。Wrapper 9.7.0 摘要、36 份原型快照、172 份共享文件、168 份共享 Kotlin 源码及格式检查通过。
- `python -B WR/design-preview/scripts/static_qa.py --source-root WO`：通过。14 处入口、58 个可发现测试类、168 项现有云端计划。共享摘要仍为 `60a61bd4ea377ccfed7a15b6168b8e59886186c979eb94fa07e3f628906eabb8`。
- 所有原 QA、禁用断言、像素阈值、工作流、Demo*、共享业务与旧测试均保持基线字节，gitlink 未更新。原定位器已兼容 button/link/tab/radio；新版保留明确 radio 角色不要求修改定位器。
- 上述检查未执行 Gradle/Kotlin 类型系统、Wasm 链接、JavaScript 或浏览器；不能据此将真实云端用例记为通过。

静态收据：`<scratch>/423-static-verification.json`；既有检查原始输出：`<scratch>/423-existing-checks.json` 和 `preflight.py.stdout.log`、`static_qa.py.stdout.log`。scratch 完整根路径见实施前方案。

## 精确写集与 SHA-256

| 工作树 | 路径 | 行数 | SHA-256 |
|---|---|---:|---|
| WR | `design-preview/build.gradle.kts` | 86 | `56865abe0da4451743c79b9766219835b6057c614f62a49bfb1c6a49a2d3bdec` |
| WR | `design-preview/compose-web-verification.gradle.kts` | 70 | `271265598303a9f82f277a3c9f6766a9510c8ee66297c54ddd24915ada4237c1` |
| WR | `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/accessibility/ComposeWebSemanticsFixture.kt` | 122 | `4ca62751128d156a3a7fbfd1e982cdb2d48cea372f815ac2254de9c2c78d03bb` |
| WR | `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/accessibility/ComposeWebDisabledRegressionTest.kt` | 125 | `a7fef35135e457114421bd6428972c85f1c6aea39b91a0abdb430bdf475bfe99` |
| WR | `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/accessibility/ComposeWebInputRegressionTest.kt` | 183 | `071950fc5225d395063fb2fb8b04a410656eb3e99bbe3a16ddbce8e8fa0a0e51` |
| WO | `gradle/libs.versions.toml` | 34 | `2924596300ceb41ba785f94ec646627fd37cb4b60b00e4f6b8efbfc10a893807` |
| WO | `gradle/compose-web-source.properties` | 13 | `343f65317be9afbae8ed554232723e37189f2bee06f4054ba35e264ac5a588ad` |

## 固定来源

- 旧 listener：[Git 5f017375](https://github.com/JetBrains/compose-multiplatform-core/blob/5f017375d926c73f1937408601b6cb28c12a8812/compose/ui/ui/src/webMain/kotlin/androidx/compose/ui/platform/accessibility/ComposeWebSemanticsListener.kt)，SHA-256 `bf7820322b74a66889f9ccac31e4188df59b0b8f59e2a85554f4e889d73b2916`。
- 新 listener：[Git 81dc2711](https://github.com/JetBrains/compose-multiplatform-core/blob/81dc27113bb08670ce8db88a70bdb2bff2328c06/compose/ui/ui/src/webMain/kotlin/androidx/compose/ui/platform/accessibility/ComposeWebSemanticsListener.kt)，SHA-256 `898e32bb3b83f7a2695330aa3a647b40e2340db4b72692ea16bfd52924ec34f8`。
- [发布 sources JAR](https://repo.maven.apache.org/maven2/org/jetbrains/compose/ui/ui-wasm-js/1.13.0/ui-wasm-js-1.13.0-sources.jar)，SHA-256 `1b52f772c7ccc64577dbd4bc87e75ca6fac522abfc31ce7db27de4a71d439f1f`。
- [发布 Wasm KLIB](https://repo.maven.apache.org/maven2/org/jetbrains/compose/ui/ui-wasm-js/1.13.0/ui-wasm-js-1.13.0.klib)，SHA-256 `da715d94e84e6bb8236871e6bdd89a22d54044dedbdfc9748b4b94226ce9bff1`。
- [发布 module metadata](https://repo.maven.apache.org/maven2/org/jetbrains/compose/ui/ui-wasm-js/1.13.0/ui-wasm-js-1.13.0.module)，SHA-256 `cfbda8e774f129627216aeda24e0707f5de093d905f7a9b75cfdcc8fc7eef07a`。
- [1.13.0 发布说明](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0) 说明 Disabled 支持、Web Kotlin>=2.4.20 和 Android compileSdk 37.1。版本选择依据是已下载的固定源码和实际发布制品，发布说明用于补充平台兼容要求。

## 同一集成 SHA 的云端待验入口

父集成先拣选下方两仓提交并按其整合计划更新 gitlink，合并 420/421 后再在真正云端统一执行。构建入口在集成仓的 design-preview：

```bash
./gradlew --no-daemon verifyComposeWebSemantics wasmJsBrowserTest wasmJsBrowserDistribution collectPreviewDependencies
```

1. 核验主程序/测试依赖门禁实际执行成功，runtime-modules.tsv 的正式 Compose Web 为 1.13.0；归档 sources、KLIB 来源日志、测试 XML 及同一 root/Oreach SHA。
2. 新增 2 类共 6 项全部通过、无跳过；原 shared-ui-contract 全部 required 类和所有旧测试继续执行。父集成将上述两个类加入 required_test_classes；本任务不自行改合同/工作流。
3. 现有完整 QA 入口与168项计划原样执行。原每轮7项禁用断言不减项；保留真实 Canvas 鼠标、键盘、滚轮及请求/身份/明确确认检查，覆盖可用与过期/不可用线路、禁用动作零请求和重新启用后的正确动作。
4. 复验 420 当前流与 421 明确伙伴批准、保存期间禁用、密码/文本框、弹窗层序、滚动可达性；WO 指定基线没有 420 当前流新增代码，完整业务验收须在父集成 SHA 完成。
5. 依赖升级同时带入上游文字/几何/滚动及可访问性修复，按原四尺寸、双主题和状态矩阵重新生成原三联并审图，保留现有像素阈值。真实类型编译、浏览器结果和像素结果均待云端，尚未取得新 run。

无需额外生产写集。父集成待做的最小接线增量为：拣选两提交、更新 gitlink、required_test_classes 增加上述两类、同 SHA 统一云端验证。

## 最终提交收据

- **oreach：`3bc681bc266692c308dba063fc1f2ed475a5bde7`**；分支 `codex/compose-disabled-source`；工作树 `C:\Users\HEI\Desktop\MoFo-Remote(2)\.temp\agent-worktrees\oreach-423-web-disabled`；父提交 `13105f6fe89e733fb8cf165cb1cd6ce7a99abc37`；精确 2 个路径。
- **root：`907f706aaa42c17b65748f08f622ed860a204402`**；分支 `codex/compose-web-disabled`；工作树 `C:\Users\HEI\Desktop\MoFo-Remote(2)\.temp\agent-worktrees\root-423-web-disabled`；父提交 `2bf4b6ebe302f317b23628bf372eb635288da898`；精确 5 个路径。

两仓均先精确 `git add -- <paths>`，再 `git commit --only --file <scratch>/423-*-commit.txt -- <paths>`；提交后的 Git blob、工作区字节和上表 SHA-256 全部一致。工作区/index 干净，基线到 HEAD 的 `git diff --check` 通过。根 gitlink 仍等于固定根基线，不包含本次 Oreach 更新；由父集成统一更新。

提交收据：`C:/Users/HEI/.fastctx/world/conversations/codex-69ba2ff0/scratch/423-commit-receipt.json`。
全部已下载源码/归档摘要：`C:/Users/HEI/.fastctx/world/conversations/codex-69ba2ff0/scratch/423-source-evidence.json`。额外核对 Kotlin Gradle 2.4.21 的公开编译依赖配置 API；其 API sources JAR SHA-256 为 `6747c93c7a3a0d01bab040221f0b6228e5a04edcd7c71e9024117c153f67d898`，plugin sources JAR 为 `b87cafddffef7eb80e8c43dc4a8bd6168c2554f4124431a82c11c1c3be4d338f`；仅解包取证，没有执行。

父仓只写本报告且不提交。未 push、dispatch、cancel；未本机编译、执行 Gradle/Kotlin/Java/Node/npm、启动浏览器/应用/媒体或伪造 CI。最终交付状态是可集成补丁与真实云端入口齐备，云端验收尚未运行。
