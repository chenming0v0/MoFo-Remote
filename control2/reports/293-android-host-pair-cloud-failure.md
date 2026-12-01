# 293：Android host-pair 云端失败取证与诊断修复

## 结论

已按精确 run/artifact 完成取证，在隔离分支提交三处已被现场证实的 harness 诊断修复：`d7037ac7839681e7e2238c85abd4459cbe73fc4f`（`test: 校正 Android 双端失败诊断`）。没有新增云端通过结果。

**失败共同停在注册完成后的 host UI 准备，尚未进入客户端媒体、系统录屏授权或解码。** 七个常规调用找不到“开启两分钟协助窗口”；正式 PhoneApp 调用在引导“跳过”缺少点击语义时失败。正式引导的产品源码原因已定位；七个常规调用可确认定位算法在找到目标前反向回滑，但缺少中间层级，尚不能确定手势/视窗之外更深的原因。

任务和旧 STATE 中“九个执行实例”的计数有误。本次 job 日志、同 SHA workflow、`scenario-exit-codes.tsv`、`suite-status.json` 四方一致：**实际是 8 次执行，7 个不同 case 名称，其中30秒场景分别运行 audio=false/true**。精确产物没有第九次执行证据。测试场景清单保持原样。

## 审查方案与工作边界

执行前已读取任务293、CLOUD-ONLY、最新 STATE、报告272/283/263及相关 runner、debug、instrumentation源码，并在本报告先记录审查计划：核验精确来源 → 比较共同失败阶段 → 映射同 SHA 源码 → 仅修有直接证据的 harness 问题或报告禁止范围原因 → 定向静态/归档验证 → 限定路径提交。

- Oreach 创建时本地 `dev` HEAD：`5de3ddbfe104904f236e14eec0771c2c59b6a52d`，工作树干净。最初读取的 `2ce189f` 在建立目录前被现有集成工作推进，实际创建与复核的基线均为 `5de3ddb`。
- worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-293-android-host-pair`；分支 `codex/oreach-android-host-pair-failure`。提交的唯一父提交是上述基线，未重置工作树。
- 本任务拥有所列6个 harness/test 文件及父仓本报告路径。修改前 Oreach diff 为空、允许范围的41个已有文本文件均无CRLF。父仓已有已暂存/未暂存改动，实际写入仅本报告；报告此前不存在。
- 目标云端 SHA 为 `d3fcf573ca8416e44eca09e63795bf5c091f6446`，是本地基线祖先。涉及失败的 `CloudMediaUi.kt`、`CloudUiScroll.kt`、`FormalPhoneUi.kt` 和 `GuideOverlay.kt` 在云端SHA与修改前基线之间一致；允许测试目录的另两项差异为已有指针/缩放测试，与本次改动无交集。
- 全程只执行文件/源码/哈希/归档/Python内存夹具与语法解析。没有运行本机 Gradle、Java、adb、模拟器、应用或媒体，没有更改 workflow/production/依赖锁，没有推送或dispatch，没有派生或联系其他代理。

## 来源与归档核验

[GitHub run 46690853822](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46690853822)，attempt **1**，event `push`，branch `dev`，head SHA `d3fcf573ca8416e44eca09e63795bf5c091f6446`，终态 `failure`。目标 job `142825435817` 为 `android-host-pair`，GitHub-hosted Linux/X64。Onexus固定源码/锁校验、构建、临时HTTPS服务与临时账号、两份APK来源校验、API34 x86_64双AVD准备成功，失败步骤为“Run real Android host and client system tests on two AVDs”。

| 项目 | 核验值 |
|---|---|
| 精确artifact | `media-android-host-pair-46690853822-1`，ID `15517147195` |
| API声明/实际ZIP长度 | 均为 `56848073` bytes |
| API digest/实际ZIP SHA-256 | `d277a44a26de1ff6daa66290d1f4c4d0e0e74e2c48ade22357d4baded4270a2c` |
| ZIP完整性 | 225个唯一成员，全部CRC通过 |
| 内部清单 | 顶层216条、8份场景清单199条，共415次哈希核验通过 |
| 来源文件 | `formal-source.json` 的62项源码、`BUILD-INFO.json` 的54项构建脚本全部与精确云端SHA逐字节匹配 |
| runner/API/ABI | 两端 `API=34`、`ABI=x86_64`，host `emulator-5554`、client `emulator-5556` |
| 系统fingerprint | `google/sdk_gphone64_x86_64/emu64xa:14/UE1A.230829.050/12077443:userdebug/dev-keys` |
| app APK记录SHA-256 | `1daacb4ee9050e46c01fd4bb3491fce40422fb5290d0f05fadb66775ab84c6e6` |
| test APK记录SHA-256 | `065f27c24e32ae13d7756f1ac89060799520a1195e36554bf255157768e01348` |

APK哈希在 `apk-SHA256SUMS`、`android-host-pair-run.json`、`host-pair-build-info.json`、`formal-source.json` 一致。job记录它从同run下载 `media-android-client-46690853822-1`（ID `15515036031`），并验证下载digest `ce2ed9643e7ec482ccb001df4f8484fa55775424643a602cbc345183434300ce`。本次只下载host-pair精确artifact；其中没有APK字节，因此该部分验证的是APK来源/哈希记录链，未另取APK重算字节哈希。

云端 `artifact-secret-audit.json` 为 passed，残留秘密文件/禁止私有文件计数均为0；本地独立递归扫描307个成员，未发现Onexus令牌、JWT、私钥或临时账号名特征。报告只使用固定错误、阶段、计数、源码位置与哈希，账号、地址、凭证不进入正文。

证据目录：`C:/Users/HEI/.fastctx/world/conversations/codex-0dfe2a6b/scratch/pair-293`。精确ZIP为 `artifact-15517147195.zip`，目标job日志为 `job-142825435817.log`，只读GitHub来源记录为 `run.json`、`artifact.json`、`job.json`。

## 实际8次执行与最早失败阶段

下表的“注册耗时”来自 `registration.json.elapsed_ms`，包含打开、登录、存储与等待各阶段，并不是纯网络耗时。每行都只有一次真实 `control_register` 成功响应；其前暂时的 `unauthorized` 已随后注册成功，不能把它们归为旧272的注册超时。

| case | audio | 注册耗时ms | host最早失败 | 当前host进程下探/回滑次数 | 场景exit |
|---|---|---:|---|---|---:|
| `realThirtySecondCaptureAndInputThenRestart` | false | 16431 | 等待可点击“开启两分钟协助窗口”超时 | 2 / 1 | 1 |
| `realThirtySecondCaptureAndInputThenRestart` | true | 10744 | 同上 | 2 / 1 | 1 |
| `consentStopAndRotation` | false | 6106 | 同上 | 3 / 2 | 1 |
| `frameworkProjectionStopRevokesAndReleasesOwner` | false | 7867 | 同上 | 3 / 2 | 1 |
| `deniedConsentNeverBecomesReady` | false | 7755 | 同上 | 3 / 2 | 1 |
| `cancelPermissionWaitRejectsOldSession` | false | 7923 | 同上 | 3 / 2 | 1 |
| `consumedApi34ConsentCannotCreateAnotherDisplay` | false | 7676 | 同上 | 3 / 2 | 1 |
| `formalPhoneAppCaptureInputAndRestart` | false | 8227 | `正式 UI 节点不可点击：跳过` | 0 / 0 | 1 |

每个场景的证据入口为 `<case>/audio-<value>/run-status.json`、`host-instrumentation.txt`、`host-logcat.txt`、`host-files.tar!files/media-evidence/app/{registration.json,registration-requests.jsonl,last-window.xml,state.json}`。八个host均报告 `INSTRUMENTATION_STATUS_CODE: -2`、`Tests run: 1, Failures: 1`；对应adb instrumentation进程退出码均为0，不能将其当成JUnit通过。artifact没有标准JUnit结果XML；可读XML为UI层级，测试失败依据是原始instrumentation文本。

两端身份探测16次均 `OK (1 test)`。客户端**媒体**instrumentation启动次数全部为0，所有host媒体状态为 `idle`、`capture_id=0`，请求观测没有 `control_listen`；缺少录像后续统计/旋转/Projection文件均是前置UI失败后的结果。`collection_errors` 与完整脱敏逐场景摘要见 `validation.json` 的 `cases`。

## 根因链与证据强度

### 七个常规调用：监听按钮定位阶段失败

调用链为 `ProductionHostDeviceHarness.kt:24` 的 `approvedPermissionWait()` → `CloudMediaUi.open()`（注册成功、打开远程协助）→ `CloudMediaUi.connect()`（云端行111，当前行114）→ `tapText("开启两分钟协助窗口")` → `CloudUiScroll.find()`。

`CloudUiScroll.kt:39` 将10秒总预算分成两个方向：前半段下探，后半段回滑。现场日志的手势坐标固定为 `(54,1429) → (54,652)`，随后反向；同一进程的目标节点查找一直未命中，最终 `last-window.xml` 仍停在远控申请卡片上部。以audio=false首轮为例，17:10:44.205与17:10:47.751下探，17:10:50.975回滑，17:10:54.122只剩0ms查找，之后抛出UI超时。其他场景分别出现同样的2/1或3/2序列。

生产 `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt:145` 确实在协助页后部挂 `ControlSessionsPanel`；`ui/ControlSessionsPanel.kt:24` 遍历已注册profiles并在行30创建监听按钮。这解释了测试依赖的控件位置与状态条件，但**当前artifact只有最终视窗，没有每次滑动后的视窗或已挂载controls计数**，不能确认按钮当时是否已挂载，也不能从注入成功推断内容已正确滚动。本次保留定位算法与时限，不把猜测当作根因修复。

### 正式PhoneApp：引导“跳过”缺少点击语义

当前正式 `last-window.xml` 中“跳过”文本和全部祖先均为 `enabled=true`、`clickable=false`，`FormalPhoneUi.clicked()` 的现有可点击祖先检查因此正确失败。生产 `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/guide/GuideOverlay.kt:517` 使用 `SinkText`；该文件行567–580中的实现仅有 `.pointerInput(Unit) { detectTapGestures { onClick() } }`，没有 `clickable` 或语义 `onClick`。云端SHA与本地基线该源码一致，源码和XML相互印证。

该文件位于禁止修改的common production范围。最小后续产品修复是让 `SinkText` 通过标准Compose点击组件/语义公开同一 `onSkip` 操作，并保留现有样式和回调。harness继续要求真实可用点击节点，不通过坐标点击、直接调用跳过回调或放宽断言绕过。

## 已提交的限定修复

下列路径均相对于隔离worktree，只有6个文件：

| 文件 | 变更 |
|---|---|
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudRegistrationDiagnostics.kt` | `begin()` 返回刚写入的attempt编号。 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt` | debug extra直接使用begin返回编号；抽出共用失败现场保存入口。 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/FormalPhoneUi.kt` | 点击失败保存本轮XML/截图后重抛原异常。 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudRegistrationDiagnosticsTest.kt` | 首轮及第二轮编号与持久化JSON一致性回归。 |
| `tests/media/app/android/cloud_pair.py` | 优先报告已发生的host失败，再检查正式场景恰好两轮客户端；原断言集合保留。 |
| `tests/media/app/android/test_cloud_pair_result.py` | 4项Python内存夹具覆盖失败优先级、双轮数量、原失败标记及非正式分支。 |

三处修复都有直接产物证据：八份 `registration.json` 均为attempt1，请求观测却为attempt2；正式runner错误先报客户端不足两轮，掩盖了已发生的host失败；正式tar的 `ui-action-failure.xml` 与前一 `consumedApi34ConsentCannotCreateAnotherDisplay` 场景该文件逐字节相同，而正式 `last-window.xml` 已是引导页。现在正式点击与普通点击共用现场保存，保存异常作为suppressed保留，不替换原失败。

注册30秒、真实host accessibility、明确用户审批、原场景集合、正式两轮连接、首帧/30秒/输入/资源释放通过条件均未改变。此次提交是诊断修复，不声称解决七轮定位问题或正式产品引导语义。

## 验证与交付状态

- 临时 `verify_293.py`：691项归档、来源、失败阶段和静态/内存检查通过；包含精确8份真实失败输出对新validator的重放、源码编号状态转移、正式跳过节点祖先链、旧XML复用证据和修改边界。
- `python -B -m unittest test_cloud_pair_result -v`：4项通过；缺/多正式客户端继续失败，真实host失败优先呈现，所有原失败标记继续拒绝。
- `check_static.py`：121个文件、96棵语法树，零错误；Python AST、XML、LF和冻结ABI文件校验通过。
- 6个提交文件均LF，`git diff --check`及提交集合检查通过。提交后隔离worktree干净。
- 新增Kotlin instrumentation回归已通过语法检查，尚未由云端编译/执行；同样尚无修复提交的真实双AVD媒体结果。

验证材料：`C:/Users/HEI/.fastctx/world/conversations/codex-0dfe2a6b/scratch/pair-293/{verify_293.py,validation.json,check-static.json,changed-sha256.json}`。Oreach提交为 `d7037ac7839681e7e2238c85abd4459cbe73fc4f`，保存在 `codex/oreach-android-host-pair-failure`，未推送。父仓本报告保留为独立未提交文件供统一整合。

## 可验证的后续步骤

1. 产品owner在独立授权范围修 `GuideOverlay.kt:567` 的 `SinkText` 点击语义。在真实API34云端确认“跳过”具有可点击节点/祖先，正常结束引导，正式路径进入 `assist_opened` 与 `listen_enabled`，随后仍须完成原两轮媒体与输入回环。
2. 针对常规场景，在云端对 `CloudUiScroll.kt:31` 的每次查找/滑动收集固定阶段、耗时、滚动容器边界、前后视窗变化以及注册controls是否已挂载；诊断数据只记录白名单标量或脱敏后的层级。先确定目标是否存在、内容是否移动和何时触发反向，再在原预算内修正实际定位原因。不得用延长注册/查找时限或自动重复注册掩盖现场。
3. 集成上述诊断提交后，由统一云端流程执行新增 `CloudRegistrationDiagnosticsTest` 和现有真实host-pair清单；检查两份注册诊断编号一致、正式操作XML来自本轮、run-status保留最早host失败，且完整媒体/权限/输入/回收证据全部满足原合同。当前run继续记为failure，任何完整通过结论必须来自后续真实云端运行。
