# 421：修复 Demo 显式批准生命周期超时

状态：限定两文件修复、Python static/mock 核验和本地提交已完成，完整SHA `386f6d879374d2d55dd39b292798c7ecc36ade26`；独占工作树干净。Kotlin/Wasm/浏览器实际运行由父集成在云端验收。

## 固定来源与边界

- 执行者：codex-68daa78e；独立执行，不派生或联系其他代理。
- 父仓 R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；只写本报告，不提交报告。
- 独占执行树 W：`R/.temp/agent-worktrees/root-421-preconnect-approval`，分支 `codex/preview-approval-timeouts`。
- 根基线：`2bf4b6ebe302f317b23628bf372eb635288da898`；初始 HEAD 一致、工作区/index 干净。
- Oreach 固定只读 Git blob：`3fe448a0ac2fbef4ee32a7c67818c4ab6b8cf0a7`；W gitlink 一致，不初始化子模块，不写 Oreach。
- 本次候选写集仅限 Demo 批准相关源/测试及必要专用辅助；最终精确路径以提交收据为准。
- 本机只做 Git、Python 源码/归档/hash/静态 mock、GitHub 只读取证；云端运行由父集成执行，不 push/dispatch/cancel。
- 临时证据：`C:/Users/HEI/.fastctx/world/conversations/codex-68daa78e/scratch`。
- 编辑前 `git diff --check` 通过；Demo 源/目标测试 index 与工作区均 LF，没有 CRLF 差异。

## 实施前方案

1. 下载并核对失败 run `46764648699` attempt 1 的真实 XML，结合固定正式源码追踪每一处等待；区分虚拟调度、端口响应和旧错误生命周期，先复现再定修复点。
2. 编写临时 Python 源绑定模型，对修改前/后源码重放状态和调度。完整保留保存120、第一次显式批准、真实能力拒绝、释放、恢复30/8000、第二次显式连接及批准、Submitted/零帧/confirmed=null路径；验证保存不连接、拒绝诊断保留、第二次连接清理旧notice及无自动重连。
3. 只修复实证触发的 Demo 适配或专用测试夹具问题，补充等待阶段诊断；不延长超时、不直接写业务状态、不减弱原断言，不改正式 Oreach、工作流或 QA 清单/阈值。
4. 核对固定生产 402 的清错时点和模型回调，审查修复对其他 Demo 路径的影响；执行必要 Python static/mock 与源码语法、UTF-8/LF、hash/差异检查。
5. 精确 `git add` 和 `git commit --only`，专业中文标题和详细正文、英文前缀；记录完整 SHA、精确文件、复现证据与云端待验。保持原355测试和168交互/157业务图/64三联要求。

## 已取得的云端证据

- 真实 artifact `15550082028`：`oreach-prototype-failure-2bf4b6ebe302f317b23628bf372eb635288da898`，归档保存在 scratch。
- XML 合计355项、2失败；两条完整生命周期均报15,000ms超时，XML 记录用时 Android 0.016s / Windows 0.001s（该字段不能单独定位调度问题）；第三条非法/重复/旧批准回归通过。XML 栈只给出异常构造位置，未直接标出等待阶段，不能据此声称某行已被云端定位。
- 正式固定源码已包含402的 `prepareNextStart`、授权身份限定及双端结果回调修复；继续检查 Demo 和测试调度的实际调用关系。

## 编辑前根因与确定方案

固定 `ConnectionState.kt:55–56` 的 `canStart` 统一要求 `info.capabilities["direct_udp"] == true`。当前 `DemoEnginePort.kt:56` 对所有场景硬编码 false，尽管 Demo 已实现该专用场景的显式 Tailnet 线路/批准能力。

- Android：`PhoneBusinessContract.phoneCanConnect → connection.canStart=false → PhoneModel.startConnect` 提前返回，没有派发 Connect。
- Windows：模型创建连接弹窗后派发 `UiAction.Connect`，正式 `UiActions.kt:108` 以 `!current.canStart` 返回 Unavailable，没有调用 `ConnectionStore.connectTarget`。
- 因此两端 `connect` 请求均为零、`demoPeerRequest` 一直 null；首次不可达等待是旧 `DemoPreconnectApprovalTest.kt:39`，不曾进入第一次批准或402的重连清错路径。`421-baseline-gate.json` 已在实现编辑前记录源绑定 static/mock 复现。
- 对 coroutines 1.11.0 官方 GitHub 源码的只读检查确认：Wasm Default 由浏览器/Node 调度器提供，`delay` 与 `withTimeout` 取当前 ContinuationInterceptor 的 Delay，不能由 XML 的短用时推定虚拟时间是根因。

确定修改：仅 `preconnect-approval` 场景向正式入口声明所需的旧版通用连接能力位；普通场景保持原行为，媒体可用性仍由 DemoMediaPlatform 控制。测试在真实运行时连接前断言 canStart，全部等待添加阶段与当前状态诊断，保留15秒上限及原业务断言，并补充恢复后的诊断保留和第二次显式 Connect 清错断言。同步完整 static/mock 重放不同合法调度顺序，确认生产402仍按新连接时点清理旧 notice。

## 最终实现与验证

相对 W 的精确修改：

1. `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoEnginePort.kt`：保留 scenario 为构造属性；仅 `preconnect-approval` 返回正式 canStart 所需的通用连接能力位。其余场景仍 false；stun、media_host、media_client 未变。真实演示端口仍要求所选线路、明确连接确认与独立伙伴批准。
2. `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/DemoPreconnectApprovalTest.kt`：保留原3项测试与全部原断言/等待条件。新增正式 canStart 前置断言、保存不连接、恢复后保留诊断、第二次明确 Connect 清除旧 notice/旧失败锁存断言；各等待带阶段、连接/媒体状态与调用计数诊断，15,000ms上限和20ms轮询不变。

验证结果均为 **Python static/mock 与文件/Git核验**：

- `source_bindings_421.py` 只从固定 Oreach Git blob 和根基线/最终工作文件读取，记录57条语义绑定与逐文件SHA-256；未向子模块或其他工作树写入正式源码。
- `replay_421.py` / `421-source-bound-replay.json`：修改前8组调度/模型组合均复现首次待批准超时，connect调用为零；修改后8组完整生命周期通过200个模型检查。组合覆盖Android/Windows、interrupt与cancel两种完成顺序、动作执行前是否重投旧失败快照。
- 完整模型经过两次明确连接与批准；首次冻结120并被720p30能力拒绝，interrupt/cancel完成后release；恢复30/8000保留旧attempt/submitted/error/notice，重新选线不自动连接；第二Connect才清notice，至少两次未批准查询仍无新begin，第二批准使用独立session/generation/attemptRevision，最后Submitted、零帧/零音频、confirmed=null并完整停止。
- 10个普通场景的能力位保持原值；本次没有修改任何普通场景分支、媒体平台策略或正式402语义。
- `validate_421.py` / `421-static-validation.json`：108项检查通过，含旧断言保留、原3测试名称/数量、第三项非法/重复/缺批准回归逐字节不变、所有旧等待条件和超时保留、精确两文件写集、UTF-8/LF/无BOM、固定gitlink及未初始化子模块。
- 现有 `legacy_contract.verify_preview_adapter()` 与 `verify_contract.verify_preconnect_approval()` 通过；原QA、验收清单、工作流和矩阵门禁逐字节核对不变。原355测试、168交互、157业务图、64组三联均未删减或弱化。
- `git diff --check` 通过。两处修改逐行人工复审；本机没有执行Kotlin语法/类型编译，真实编译及测试结论仍由云端补充。

## 父集成必须执行的同SHA云端目标

父集成拣选本提交后，使用同一整合根SHA及其Oreach gitlink运行现有 `Control2 shared UI prototype` 工作流。不可把本次静态模型结果记为Wasm/浏览器通过。

1. 原preflight、static_qa和Python门禁；真实 `wasmJsBrowserDistribution wasmJsBrowserTest collectPreviewDependencies`，保留全部355项及必需测试类，重点检查DemoPreconnectApprovalTest三项与正式PreconnectStreamRuntimeTest七项、MediaLifecycleTest十二项。
2. 新两项必须经真实模型/UiRuntime/ConnectionStore/MediaStore/Demo端口：120首次明确批准→能力拒绝→释放→恢复30/8000→重新明确连接→第二次独立批准→Submitted/等待首帧，confirmed=null、frames/audio=0、模型fail=false→取消回收。
3. 全部168项Playwright、157业务图和64组三联，重点检查两端C05明确伙伴批准场景的十张图及DTO/配置侧车；完成同SHA来源绑定、脱敏和实际审图。普通场景的direct_udp=false及既有最终状态门禁继续保留。
4. 保存真实XML、Gradle日志、两端截图与配置/批准/回收轨迹；若失败，新的阶段诊断应指向实际入口、批准、释放或模型状态。本任务不push、dispatch或cancel云端任务。

## 最终提交收据

- 完整提交SHA：`386f6d879374d2d55dd39b292798c7ecc36ade26`。
- 父提交：`2bf4b6ebe302f317b23628bf372eb635288da898`；分支：`codex/preview-approval-timeouts`。
- 提交标题：`fix: 修复演示批准场景的连接能力门槛`。
- 提交方式：精确两路径 `git add -- <paths>`，随后 `git commit --only --file <scratch>/421-commit-message.txt -- <paths>`。
- 变更量：2文件，38行新增、18行删除；未提交父仓报告。
- 精确绝对文件：
  - `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-421-preconnect-approval/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoEnginePort.kt`
  - `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-421-preconnect-approval/design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/DemoPreconnectApprovalTest.kt`
- 提交后工作区/index干净；提交父基线、两份blob/工作文件/提交前验证SHA-256一致，Oreach gitlink固定、子模块未初始化，`git show --check`通过。
- 收据文件：`C:/Users/HEI/.fastctx/world/conversations/codex-68daa78e/scratch/421-commit-receipt.json`。
- 方案与本报告保存在父仓 `control2/reports/421-preview-approval-timeouts.md`，未进入提交。全程没有派生或联系其他代理，没有push/dispatch/cancel，没有本机编译、浏览器、应用或媒体运行。
