# 385：连接前配置进入正式共享 UI 后的精确云端验收

状态：核验完成。固定候选的两次 Shared UI 云端运行均通过完整来源与方法核对；各为 48 类 294 项，failures/errors/skipped 均为 0。主证据为 push。

## 固定来源与写入范围

- Oreach 仓库：`chenming0v0/Chenova-Oreach`；候选：`71dbb8f0887b1a86fa5605f520028d7176070e28`。
- 主证据：push run `46749693379`；交叉证据：PR run `46749708512`。不以可变分支或当前 PR head 代替当次运行来源。
- 只写本报告、同名 JSON；其余材料全部保存于 `C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/`。
- 已全文阅读任务、CLOUD-ONLY、369/370/380 报告及 359 报告，读取 Shared UI workflow、Gradle 源集、素材验收脚本及父仓共享合同/结果验收源码。指定报告起始不存在，精确路径 diff 空白检查通过；新增材料使用 UTF-8/LF。

## 取证方案

1. 保存 GitHub 原始 API JSON：精确 run、attempt、head、event、job、step、artifact ID/size/digest。确认两个运行都属于指定仓库与 Shared UI workflow，核对 PR 当次 checkout merge SHA、父提交与源 head；不读取当前 PR head 充当历史来源。
2. 下载精确 artifact 和日志，保留原始 ZIP，核 SHA-256、API digest、长度及每个成员 CRC；记录全部归档成员摘要。若归档不含来源快照或脚本，则明确记录其缺失，另外从该次 checkout 对应的不可变 Git tree/blob 构建来源清单。
3. 从候选和 PR merge 的精确 Git blob 保存实际构建/验收脚本、相关生产源码和全部实际测试源集文件，记录 blob ID、SHA-256、路径与聚合摘要。依据源码发现测试类和每个 `@Test` 方法，严格与 JUnit 一一对应；不预填 48 类 294 项。
4. 核对 370 新增 `PreconnectStreamConfigurationTest` 7 项、`PreconnectStreamCapabilityTest` 5 项、`PreconnectStreamRuntimeTest` 2 项；保留 359 的 `StreamConfigurationTest` 12 项、`RemoteStreamConfigurationTest` 7 项及 369 的全部既有业务测试。保存每个方法、类/来源映射和 failures/errors/skipped；拒绝重复、错名、缺项、跳过以及统计不一致。
5. 从真实云端日志核对 checkout、Kotlin 主源码编译、测试编译、`:app:desktopTest` 执行和最终构建成功，不以静态素材检查替代 Kotlin 执行。比较 push/PR 的完整类、方法和源 blob 清单，以 push 为主证据。
6. 编写仅在 scratch 运行的 Python 文件/hash/归档/内存复验脚本，保留原证据；分别注入缺三类、错方法、重复、跳过、旧来源、摘要篡改、CRC 损坏等现实反例，确认验收拒绝。
7. 完成报告及同名 JSON，列出精确 run/attempt/job/artifact、ZIP 摘要、真实计数、新增方法、日志阶段、全量清单/摘要路径和反例结果。Shared UI 单测结果只证明对应编译与逻辑回归；实际媒体和真实 UI/148 项交互由对应云端验收材料确认，375/381 不在本任务重复。

本机仅执行只读 Git/GitHub 与 Python 文件、静态、mock 校验；不运行编译、应用、浏览器、媒体、Node、Java、Gradle、cargo、rustfmt、FFmpeg，不伪造 cloud 环境。无代理派生或联系，无 push/dispatch/cancel，无源码修改或父仓提交。

## 精确运行、来源与归档

候选提交：`71dbb8f0887b1a86fa5605f520028d7176070e28`。工作流：`.github/workflows/shared-ui-control2.yml`，workflow ID `434344121`。两次均在 GitHub hosted Ubuntu 24.04 / Azure 上执行，attempt 均为 `1`，run、branch-policy、shared-ui 以及全部已报告步骤均为 `completed/success`。

| 证据 | Run | branch-policy job | shared-ui job | Artifact | ZIP bytes | 结果 |
|---|---:|---:|---:|---:|---:|---|
| push | [46749693379](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46749693379) | 143009036965 | 143009130215 | 15542860017 | 125048 | 48 类 / 294 项 / 0 failure / 0 error / 0 skip |
| pull_request | [46749708512](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46749708512) | 143009092497 | 143009170520 | 15541838210 | 125157 | 48 类 / 294 项 / 0 failure / 0 error / 0 skip |

两份 artifact 都是 `shared-ui-test-results`，各含 103 个文件（48 XML、49 HTML、2 CSS、1 JS、3 BIN）。两份日志 ZIP 各含 22 个文件。所有归档均通过 CRC，全部成员保存字节数、CRC32 和 SHA256；下载 artifact SHA256 与 API digest、当次上传日志三方一致。

| 归档 | SHA256 |
|---|---|
| [46749693379/artifact.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749693379/artifact.zip>) | `999a9614250cf68ba97b968eb64a63cdb91bcf12c2d39a8555ea43d05b56d007` |
| [46749693379/logs.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749693379/logs.zip>) | `ab7256af8b0e932c1e23f6c26469d501d2ebd2dbe8a6ee601d7bd3d8d9286811` |
| [46749708512/artifact.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749708512/artifact.zip>) | `6c51c7aa69492484da0fec637260b6390b6b52aba9605bad032a62c6032d5d5b` |
| [46749708512/logs.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749708512/logs.zip>) | `4091fdc5d220403c7889a5610ba3c3f051dd5b554ca6e5a3d8198ac1635355c8` |

PR 当次检出 `959d48d507f452f3864bbdf654b56dfadeea9c00`，历史 ref 为 `refs/pull/8/merge`；两个父提交依次为 `79cebcf1763058a877c4a862f7e2fc867ead072e`、候选 `71dbb8f0887b1a86fa5605f520028d7176070e28`。PR merge 与 push 候选整棵仓库 tree 均为 `b64b082f955b321174d7df19bbc5b73000a6ec0e`，全部路径、模式和 blob 清单一致。
API run 的固定 `head_sha` 均为候选；本次读取时内嵌 `pull_requests[0].head.sha` 已是 `5b7cf5f7ad9cdc421943d5c1251876de5fb75955`。该可变字段未用于历史来源判断。来源绑定采用精确 attempt API、branch-policy 事件日志、checkout 完整 SHA、merge commit API 与 tree API。

原始 artifact 只上传 reports/test-results，没有 BUILD-INFO、event payload 或构建前后源码快照。另存的源码快照来自不可变 Git blob，并与 GitHub tree API 校验；它证明对应提交的文件内容，未冒充 runner 产出的构建前后快照。

## 源码、脚本和方法的精确对应

已保存 236 份文件：commonMain 165 份、commonTest 54 份、素材脚本/来源 7 份、workflow/Gradle 配置与 wrapper 10 份；app 的 desktopMain、desktopTest 无文件。commonTest 的 54 份源码含 48 个测试类和 6 份辅助夹具。每份文件保存 Git blob SHA1、SHA256、大小；blob SHA1 由原始字节重新计算并核对 API tree。
完整快照：[source-manifest.json](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source-manifest.json>)；聚合 SHA256 `9b0ec7771176372b025e47de81eba326c89f66142f7e48284afc968b6ab2ffd5`。聚合算法为全仓相对路径到文件 SHA256 的排序紧凑 JSON，再取 SHA256。
commonMain 聚合 SHA256 `88dc30343d6916fcb14610a40ddbc5550c10620d46d0990d5eeb876f09d666ff`；commonTest 聚合 SHA256 `1d3bf4258daa3e1f9e82321ec92111a3e2d7d1a518713d0f5fb879ae98e30d8c`。
370 原交付 `d36ef91081e3d9287435a6bf4194645047824bd1` 的三类测试和夹具，与本候选逐字节一致；359 的两类测试也与 369 精确来源 `835d2dca3b2854508043f9711eb36f6aee3704eb` 逐字节一致。比对记录：[source-crosscheck.json](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source-crosscheck.json>)。

| 验收/构建文件 | 候选 blob SHA1 | SHA256 |
|---|---|---|
| `.github/workflows/shared-ui-control2.yml` | `d0c24536e3d8dbe1c249e7f489451b9ee6544020` | `3a1ba439c9c5190985a8d7849cb4e8a6963f2a0837a177402b49c612919fa3e0` |
| `app/build.gradle.kts` | `0f6e6c05e1e6eb8ccb9d0c166317521fef9a51f0` | `28201d1766762590c2772a7d0260e8ddbbc6b8088a7ab7642ebaf174216caf38` |
| `build.gradle.kts` | `024ddf7ed57f37915b0f0700323638fc601cefb7` | `9501021c9b96bf484b31bd746dbde9580c11556907ac8d82b0cd12f8b64b8880` |
| `settings.gradle.kts` | `8f621a840894486727953914283c8ed69bc1fbbd` | `6f133da015e3c2fd69b805c45e9e6c768ef5f401fe346375c3056f28fd1015ed` |
| `scripts/ui/prototype_glyphs.py` | `67a1e8f648e83ef2e00e2ac8553bff161132e522` | `13d2e6c5adb4faaf7cc31ab06d726e52f34e4a698cc9366658e0cfbaf665f9f0` |
| `scripts/ui/test_prototype_assets.py` | `eddeb31fcf3ae305ed0579664088fec0976940bb` | `4dfc3c9d1b48ba587b6595d946f20a2619cd70a58be9098cb325de9f2c089de6` |
| `gradle/wrapper/gradle-wrapper.properties` | `b1c2468dd8de3dc5f933b930bc14b67e3cd52415` | `fe7efbcfecf51c6f046eeb53d5543e103215db4c160babfc98d6bafef0662e02` |

从固定源码的 `@Test` 声明独立发现 48 类 294 方法，排除注释和字符串中的伪声明；逐一匹配 XML 的 classname、方法名和 `[desktop]` 后缀，同时核对套件计数、失败/错误/跳过节点、重复方法和 XML 文件归属。两次运行的完整类/方法清单相同，源码 tree 相同；XML 时间、耗时和 runner 不同，原始摘要分别保存。
369 的 45 类 280 个方法全部保留；新增正好三类 14 项。359 的 `StreamConfigurationTest` 12 项与 `RemoteStreamConfigurationTest` 7 项均包含在 294 项中。既有 `PhoneBusinessContractTest`、`DesktopBusinessTest` 各 12 项完整执行。
父仓 preview 合同的 49 类包含 `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/ComposeRootStateRegressionTest.kt`；该类属于 Wasm 预览源集。这两次 Oreach `:app:desktopTest` 的源码清单是 48 类，不能把预览专用类计入本次执行数量。

## 370 新增的 14 个实际执行方法

下列每个方法在 push 和 PR 中都仅出现一次，均为 0 failure / 0 error / 0 skip；XML 原名统一为方法名加 `[desktop]`。

**PreconnectStreamConfigurationTest：7 项**；source `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt`；blob `9b5983516c698976bd6c72b610aa261c4c022c4f`。

- [bothPlatformsSaveBeforeFirstFrameWithSameActionAndBudgetConversion](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt:13>)
- [rejectionRecoveryOnlySavesDefaultsAndNextExplicitStartFreezesThem](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt:35>)
- [pendingSaveDoesNotInventSelectionAndRepeatedClickDoesNotSubmitTwice](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt:68>)
- [revisionConflictShowsRealErrorAndRequiresAnotherExplicitChoice](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt:84>)
- [failureAndAcceptedResponseDoNotCreateSavedValues](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt:104>)
- [originalQualityAndInvalidBudgetCannotDispatchOrSilentlyClamp](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt:119>)
- [savingDuringAnActiveAttemptKeepsSubmittedParametersAndConfirmation](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt:132>)

**PreconnectStreamCapabilityTest：5 项**；source `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamCapabilityTest.kt`；blob `9d38cf886216c9714c38c13938ef4676bcde0735`。

- [onlyCurrentAttemptRestrictsExactTuplesAndBudgetOnBothPlatforms](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamCapabilityTest.kt:17>)
- [changingDeviceOrProfileNeverReusesPreviousHostEvidence](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamCapabilityTest.kt:33>)
- [staleSessionGenerationRoleAndClosedAttemptCannotSupplyCapability](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamCapabilityTest.kt:50>)
- [differentRoleTuplesAndExplicitRejectionCannotEnableHighRate](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamCapabilityTest.kt:65>)
- [tailnetCapabilityUsesTailnetIdentityAndEmptyOfferRemainsPreference](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamCapabilityTest.kt:83>)

**PreconnectStreamRuntimeTest：2 项**；source `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt`；blob `8c3b9446dfe23889e0ad55d9cb09011fa2b7c0cd`。

- [realRuntimeSavesThroughS0BeforeAuthorizationWithoutConnectingOrStopping](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt:14>)
- [realRevisionConflictAndAbsentPlatformReturnUnavailableWithoutMediaFailure](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt:41>)

## 全部 48 类与源码清单

源码路径以下均相对于固定候选的 Oreach 仓库；完整命名空间、每个方法/源码行号、两次 XML 摘要及逐项结果保存在同名 JSON 和两份 `junit-inventory.json`。

| 类 | 项数 | 源码 |
|---|---:|---|
| `io.github.chenming0v0.oreach.domain.AccountDeviceLibraryTest` | 4 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountDeviceLibraryTest.kt` |
| `io.github.chenming0v0.oreach.domain.AccountLogoutTest` | 4 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountLogoutTest.kt` |
| `io.github.chenming0v0.oreach.domain.AccountPasswordTest` | 9 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountPasswordTest.kt` |
| `io.github.chenming0v0.oreach.domain.AccountRemovalNoticeTest` | 3 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountRemovalNoticeTest.kt` |
| `io.github.chenming0v0.oreach.domain.AccountStoreTest` | 6 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountStoreTest.kt` |
| `io.github.chenming0v0.oreach.domain.ConnectionStoreTest` | 5 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ConnectionStoreTest.kt` |
| `io.github.chenming0v0.oreach.domain.ControlAccountTest` | 6 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ControlAccountTest.kt` |
| `io.github.chenming0v0.oreach.domain.ControlApprovalTest` | 6 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ControlApprovalTest.kt` |
| `io.github.chenming0v0.oreach.domain.IdentitySelectionTest` | 5 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/IdentitySelectionTest.kt` |
| `io.github.chenming0v0.oreach.domain.LatencyTest` | 3 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/LatencyTest.kt` |
| `io.github.chenming0v0.oreach.domain.MediaAuthorizationTest` | 8 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MediaAuthorizationTest.kt` |
| `io.github.chenming0v0.oreach.domain.MediaLifecycleTest` | 10 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MediaLifecycleTest.kt` |
| `io.github.chenming0v0.oreach.domain.MultiAccountTest` | 4 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MultiAccountTest.kt` |
| `io.github.chenming0v0.oreach.domain.PeerTrustFailureTest` | 10 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/PeerTrustFailureTest.kt` |
| `io.github.chenming0v0.oreach.domain.PeerTrustTest` | 7 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/PeerTrustTest.kt` |
| `io.github.chenming0v0.oreach.domain.PreferencesAndLibraryTest` | 3 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/PreferencesAndLibraryTest.kt` |
| `io.github.chenming0v0.oreach.domain.RealRoutesTest` | 6 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/RealRoutesTest.kt` |
| `io.github.chenming0v0.oreach.domain.RouteSelectionTest` | 7 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/RouteSelectionTest.kt` |
| `io.github.chenming0v0.oreach.domain.StreamConfigurationTest` | 12 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/StreamConfigurationTest.kt` |
| `io.github.chenming0v0.oreach.domain.TailnetApprovalTest` | 8 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetApprovalTest.kt` |
| `io.github.chenming0v0.oreach.domain.TailnetMediaConnectionTest` | 14 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaConnectionTest.kt` |
| `io.github.chenming0v0.oreach.domain.TailnetMediaDtoTest` | 7 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaDtoTest.kt` |
| `io.github.chenming0v0.oreach.domain.TailscaleControlTest` | 7 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailscaleControlTest.kt` |
| `io.github.chenming0v0.oreach.ui.PasswordVisibilityStateTest` | 2 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/PasswordVisibilityStateTest.kt` |
| `io.github.chenming0v0.oreach.ui.assets.PrototypeAssetsTest` | 6 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/assets/PrototypeAssetsTest.kt` |
| `io.github.chenming0v0.oreach.ui.desktop.DesktopSystemSettingsTest` | 7 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSystemSettingsTest.kt` |
| `io.github.chenming0v0.oreach.ui.desktopbusiness.DesktopBusinessTest` | 12 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/desktopbusiness/DesktopBusinessTest.kt` |
| `io.github.chenming0v0.oreach.ui.guide.GuideLifecycleTest` | 5 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/guide/GuideLifecycleTest.kt` |
| `io.github.chenming0v0.oreach.ui.inputbinding.UiInputSenderTest` | 6 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/inputbinding/UiInputSenderTest.kt` |
| `io.github.chenming0v0.oreach.ui.integration.RegistrationDraftTest` | 2 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/RegistrationDraftTest.kt` |
| `io.github.chenming0v0.oreach.ui.integration.UiContractTest` | 7 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/UiContractTest.kt` |
| `io.github.chenming0v0.oreach.ui.phonebusiness.PhoneBusinessContractTest` | 12 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/phonebusiness/PhoneBusinessContractTest.kt` |
| `io.github.chenming0v0.oreach.ui.remotemount.RemoteKeymapStorageTest` | 4 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemoteKeymapStorageTest.kt` |
| `io.github.chenming0v0.oreach.ui.remotemount.RemoteMountInputTest` | 7 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemoteMountInputTest.kt` |
| `io.github.chenming0v0.oreach.ui.remotemount.RemoteMountProjectionTest` | 5 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemoteMountProjectionTest.kt` |
| `io.github.chenming0v0.oreach.ui.remotemount.RemotePipPresentationTest` | 2 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemotePipPresentationTest.kt` |
| `io.github.chenming0v0.oreach.ui.remotemount.RemotePresentedFrameRateTest` | 11 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemotePresentedFrameRateTest.kt` |
| `io.github.chenming0v0.oreach.ui.revocation.DeviceRevocationModelsTest` | 6 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/revocation/DeviceRevocationModelsTest.kt` |
| `io.github.chenming0v0.oreach.ui.revocation.DeviceRevocationTest` | 3 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/revocation/DeviceRevocationTest.kt` |
| `io.github.chenming0v0.oreach.ui.scan.ScanPayloadTest` | 4 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/scan/ScanPayloadTest.kt` |
| `io.github.chenming0v0.oreach.ui.session.KeymapPersistenceTest` | 4 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/KeymapPersistenceTest.kt` |
| `io.github.chenming0v0.oreach.ui.session.PreconnectStreamCapabilityTest` | 5 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamCapabilityTest.kt` |
| `io.github.chenming0v0.oreach.ui.session.PreconnectStreamConfigurationTest` | 7 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt` |
| `io.github.chenming0v0.oreach.ui.session.PreconnectStreamRuntimeTest` | 2 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt` |
| `io.github.chenming0v0.oreach.ui.session.RemoteInputContractTest` | 6 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInputContractTest.kt` |
| `io.github.chenming0v0.oreach.ui.session.RemoteMediaSlotTest` | 1 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteMediaSlotTest.kt` |
| `io.github.chenming0v0.oreach.ui.session.RemoteSessionStateTest` | 7 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionStateTest.kt` |
| `io.github.chenming0v0.oreach.ui.session.RemoteStreamConfigurationTest` | 7 | `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteStreamConfigurationTest.kt` |

## 云端实际 Kotlin 构建与执行

两次编译步骤均从 `bash ./gradlew --no-daemon --stacktrace :app:desktopTest` 开始；主源码编译、测试编译和 desktopTest 的日志行没有 UP-TO-DATE/FROM-CACHE/SKIPPED 后缀。各有 `BUILD SUCCESSFUL in 2m 32s` 和 `17 actionable tasks: 17 executed`；48 份 JUnit 的 timestamp 均落在各自编译执行步骤内。

| 阶段（UTC，2026-12-01） | push | PR |
|---|---|---|
| `:app:compileKotlinDesktop` | [2026-12-01T21:33:40.1492751Z](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749693379/logs/shared-ui/9_Compile shared UI and run state tests.txt:104>) | [2026-12-01T21:33:34.2112490Z](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749708512/logs/shared-ui/9_Compile shared UI and run state tests.txt:104>) |
| `:app:compileTestKotlinDesktop` | [2026-12-01T21:34:11.3474072Z](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749693379/logs/shared-ui/9_Compile shared UI and run state tests.txt:126>) | [2026-12-01T21:34:13.1111968Z](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749708512/logs/shared-ui/9_Compile shared UI and run state tests.txt:126>) |
| `:app:desktopTest` | [2026-12-01T21:34:14.2503949Z](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749693379/logs/shared-ui/9_Compile shared UI and run state tests.txt:129>) | [2026-12-01T21:34:16.3118629Z](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749708512/logs/shared-ui/9_Compile shared UI and run state tests.txt:129>) |
| BUILD SUCCESSFUL | [2026-12-01T21:34:14.3363740Z BUILD SUCCESSFUL in 2m 32s](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749693379/logs/shared-ui/9_Compile shared UI and run state tests.txt:140>) | [2026-12-01T21:34:16.3132823Z BUILD SUCCESSFUL in 2m 32s](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749708512/logs/shared-ui/9_Compile shared UI and run state tests.txt:140>) |
| actionable tasks | [2026-12-01T21:34:14.3364624Z 17 actionable tasks: 17 executed](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749693379/logs/shared-ui/9_Compile shared UI and run state tests.txt:141>) | [2026-12-01T21:34:16.3133620Z 17 actionable tasks: 17 executed](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/46749708512/logs/shared-ui/9_Compile shared UI and run state tests.txt:141>) |

日志中另有云端素材静态检查：73 icons / 134 paths，14 项 Python 检查通过；这 14 项不计入 Kotlin 的 294 项。Gradle 的资源无源任务和配置检查出现 NO-SOURCE/SKIPPED，与 JUnit 的 0 skipped 分开计数。

## 临时反例与复验

脚本：[evidence_core.py](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/evidence_core.py>)、[verify_evidence.py](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/verify_evidence.py>)、[test_evidence.py](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/test_evidence.py>)。全部为 Python 文件/hash/归档/内存检查。
结果：[negative-validation.json](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/negative-validation.json>)，41 个反例全部拒绝，0 个错误接受；push/PR 两个正例均接受。复验前后 511 个原始证据及派生清单文件摘要相同。

- 类/方法：分别缺三类、同时缺三类、错方法、同计数重复、调低计数掩盖缺方法、调高计数混入未知方法、套件计数不符、错误 class/runner、重复 XML。
- 执行结果：failure/error/skipped 子节点与各套件非零计数都独立拒绝。
- 来源/完整性：真实 835 旧连接弹层 blob、旧提交、文件与聚合摘要篡改、脚本和自报摘要同步篡改、ZIP 长度/摘要/CRC/重复成员。
- 运行身份：错误 run head、把可变 PR head 当历史源、错误 attempt/event/job/artifact、API digest、PR merge 父提交、缺实际 Kotlin 阶段、上传摘要不符及旧 JUnit 时间。

离线复验命令（在本机只执行 Python 文件校验）：

```bash
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/verify_evidence.py"
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/test_evidence.py"
```

## 交付与结论

本候选 Shared UI 编译与全部 48 类 294 项逻辑回归验收通过；连接前配置新增 14 项、359 的 12+7 项及旧业务测试清单都得到真实云端执行证据。采用 push run `46749693379` 为主证据，PR run `46749708512` 为同 tree 的独立交叉证据。
真实媒体、编码器/解码器能力、120FPS 硬件链路，以及真实 UI 截图、148 项交互和 370 新控件用户路径仍需对应云端材料验收；375/381 负责的视觉与交互结论不由本次 Shared UI 单测代替。
原始 API、两份 artifact ZIP、两份日志 ZIP、全部解压成员、精确 blob 快照、完整类/方法清单、核验脚本和 41 个反例结果均保存在本任务 scratch。完整文件摘要见 [evidence-file-hashes.json](<C:/Users/HEI/.fastctx/world/conversations/codex-34b88843/scratch/385/evidence-file-hashes.json>)；每个归档成员摘要也已内嵌到同名交付 JSON。
本任务仅新增指定 `.md`、`.json` 两份父仓报告，其余写入自己的 scratch；未改源码、合同、workflow、其他代理文件，未提交父仓。全过程遵守 CLOUD-ONLY；未派生或联系代理，未 push/dispatch/cancel。
