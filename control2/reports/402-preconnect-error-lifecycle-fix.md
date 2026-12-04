# 402：正式连接重试的错误生命周期修复

状态：独立复现、正式修复、7项新增 Kotlin 回归编写、Python mock 与静态核验已完成并提交。完整SHA `4ef173ab08d561992d20cf196a2f5732188ec937`，独占工作树干净。Kotlin类型编译、用例执行、Compose/浏览器和媒体均待云端。

## Owner、精确基线与独占写集

- Owner：当前任务执行者 `codex-09201263`；独立处理，不派生或联系其他代理。
- 父仓 R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；只维护本报告，不提交父仓。
- 读取时父仓 HEAD：`81983ef79371b30640b1cc26b57f1fdf9eb6212e`；保留既有 WIP。
- 正式源仓 O：`R/Chenova-Oreach`；读取时 HEAD 与指定基线均为 `36ef872da9da655c0e5195670a6e2f0d42a6d76d`，工作区干净。
- 独占工作树 W：`R/.temp/agent-worktrees/oreach-402-preconnect-retry`；分支 `codex/preconnect-error-lifecycle`，严格从指定基线创建。
- 只读原型：`C:/Users/HEI/Desktop/MoFo-Remote(3)`。
- 391 根交付只读来源：`R/.temp/agent-worktrees/root-391-peer-approval`，提交 `9b12fdd5d03bbca104f4164129339a52e0125f7e`；不应用建议补丁，独立实现。
- 正式写集：`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt`、`ui/integration/UiActions.kt`、`ui/phone/business/PhoneRouteModals.kt`。
- 回归写集：优先扩充既有 `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt`、`domain/MediaLifecycleTest.kt`；按需新增连接生命周期测试夹具文件，不新增测试类。
- 暂不需要修改 PhoneModel/DesktopModel；若三处无法解决，将先补实证并在此说明。其他 domain、平台、engine、S1、根 preview/QA/合同不进入写集。
- 初始 `git diff --check` 通过；三处正式文件与既有 runtime 测试均 index/worktree LF。所有新写内容使用 UTF-8/LF，无 BOM。
- 临时模型、静态核验与提交说明只放 `C:/Users/HEI/.fastctx/world/conversations/codex-09201263/scratch`。

## 实施前方案

1. 独立 Python 模型重放实际 `Connect → ConnectionStore → explicit approval → MediaStore.authorized → platform.start / S0.begin → unsupported → interrupt/cancel/join/release → restore → PrepareReconnect → Connect → second approval` 顺序，记录旧媒体 notice 如何经投影锁住双端模型、取消如何覆盖手机失败原因。
2. 同时控制旧媒体 snapshot/events 的挂起与返回，验证旧异步失败是否能越过释放边界污染新会话。复现结果先存 scratch，再修改正式源码。
3. 在显式 Connect 完成资源、目标、线路有效性、来源、远控授权等前置校验后清理已释放媒体的旧 notice；保留 stream configuration 的 submitted/attempt/revision/错误诊断，保存偏好、刷新线路、重新选线不清旧错误。补齐 UiActions 与 ConnectionStore 之间必要的前置校验，避免无效连接先清错误。
4. MediaStore 的异步读取以捕获的 authorization 限定结果与异常所属会话；只忽略已经结束的旧会话回调，本次会话的真实错误继续进入停止/释放路径。取消仍传播，不妨碍 interrupt 后回收迟到 accepted 操作。
5. 手机失败内容优先读取媒体 notice，再回退普通连接 notice；复用既有布局与按钮语义。双端模型的失败锁存保留，通过正确的错误清理时点修复重试。
6. 在既有测试类增加真实 Kotlin 回归，使用正式模型、UiRuntime、stores、S0 owner 与可控 EnginePort/MediaPlatformPort。覆盖首次120拒绝、保存恢复保留冻结值、未批准无 begin、第二次独立 session/generation 等待首帧、第二次真实失败、无效动作、资源占用、取消/关闭与旧回调隔离。
7. Python 文件/静态解析/mock、授权写集与 LF/hash 核验；复审三处正式修改对原路径的影响。最后仅精确文件 `git add` / `git commit --only`，报告完整 SHA、云端测试与合同增量。全程不 push/dispatch/cancel，不运行本机编译、应用或媒体。

## 已确认的源码事实

- `MediaStore.retire` 在平台释放后保留 notice；`UiSnapshot.connectionFailure` 读取该 notice，双端模型用逻辑或锁存失败。
- `PrepareReconnect` 断开并重新发现线路，恢复默认只保存 next；这两步理应保留旧失败及旧冻结值。
- 手机 ConnectModal 目前优先读取 connection.notice，正常 cancel 终态会遮盖媒体 unsupported。
- `refresh` 对成功返回有 authorization 检查，但请求/解析异常直接向外抛给 observe 的无条件 fail/stop；retire 不等待 reads，因此有旧轮询跨释放返回的可复现窗口。
- `UiActions.Connect` 尚未覆盖 ConnectionStore 的 grant/source 检查；清错误前需要按正式远控连接条件核对，不能仅机械插入清理调用。
- 根 `shared-ui-contract.json` 已包含 `MediaLifecycleTest` 与 `PreconnectStreamRuntimeTest`；计划复用这两类，不修改父仓合同。

## 独立复现（先于正式修改）

临时 `replay_402.py baseline` 从精确基线 Git blob 读取相关源码，核对投影/模型锁存、释放保留 notice、S0 生命周期后执行独立调用模型。结果写入 `402-baseline-replay.json`，45 项预期检查通过：

- 首次显式连接尚未批准时 start/begin 为零；批准后 120 被 30 能力拒绝，interrupt/cancel/join/release 完成，submitted120 和 attempt 保留。
- 恢复30只推进 next revision；重新选线后第二次 Connect 发布旧 unsupported，手机和桌面的 fail 均锁定 true。第二批准的媒体虽到 WaitingForFrame，两个模型仍失败。
- 手机同时有 media.unsupported 与 connection.cancelled 时展示 cancelled，覆盖了原能力错误。
- 旧 snapshot/events/gap 请求异常及旧非法 events 页在 release 后跨到新授权返回，会进入 observe 的无条件 fail/stop，污染并停止新会话；旧成功响应已有身份检查。
- 该结果是源码约束的 Python 模型，不是 Kotlin 或媒体执行。正式修改在此模型复现成功后才开始。

## 双端模型的必要补充（实施前证据）

最终复审确认：仅三处修改仍有实际根重组窗口。`PhoneShell.kt:86` / `DesktopApp.kt:30` 每次 Compose `SideEffect` 都重投 `collectAsState` 快照；两端 `startConnect` 先创建弹窗，再以 `scope.launch` 排队派发 Connect。新弹窗触发重组时，动作尚未执行的旧失败快照会先把新弹窗 fail 置 true。随后即使 runtime 正确清旧 notice，两端 `perform → applySnapshot` 仍使用逻辑或，无法解除这次旧锁存。

- 独立源码约束复现：`recompose_402.py` / `402-recompose-three-file.json`。手机、桌面在“新弹窗 → 旧 SideEffect → 正式 Connect → 新快照 → 动作回调”顺序均仍 fail；新 attempt 真失败分支也单独记录。
- 按任务第7行允许的例外，精确扩展写集到 `ui/phone/PhoneModel.kt` 与 `ui/desktop/DesktopModel.kt`，只改各自 `startConnect` 的本次动作结果分支。在本次 Connect 返回后依据最新快照确定初始 fail，并清桌面从旧快照缓存的 failure 文案；显式 Unavailable 继续显示动作错误，本次快照中实际失败仍保留。其他模型分支、锁存规则和样式保持。
- 既有完整重试 Kotlin 用例将显式重投动作排队期间的旧快照；第二次失败用例覆盖媒体错误在动作返回前已出现的情况。该补充不增加测试类。

## 最终实现与写集

以下路径均相对 W：

1. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt`：新增已释放会话的 notice 清理入口；refresh 对成功响应和异常均核对原 authorization，旧 events 页在解析业务字段前丢弃；取消和本次读取失败继续向原处理路径传播。
2. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt`：显式 Connect 完成确认、资源、目标、平台、线路期限、来源和 grant 校验后清理旧 notice，再发起连接。补齐现有 ConnectionStore 已要求的期限/远控来源条件；保存、发现、重新选线、Stop 和 PrepareReconnect 分支逐字保留。
3. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneRouteModals.kt`：失败信息保持显式动作错误优先，随后读取媒体失败、普通连接失败；正常回收 cancel 不再覆盖原媒体错误。仅提取可测试的错误投影，原布局/样式/按钮不变。
4. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneModel.kt`：仅在新 Connect 结果回调中根据最新实际快照确定 fail，解除动作排队时由旧 SideEffect 产生的锁存。
5. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModel.kt`：同一结果分支同时重读 fail 与 failure 文案；显式动作拒绝保留。两个模型其他函数逐字核对一致。
6. `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt`：既有2项完整保留，新增5项。
7. `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectRetryFixture.kt`：新增正式模型/运行时测试夹具，仅替代引擎和平台边界。批准由测试显式发起；S0拒绝、冻结、开始、提交和关闭都调用正式 owner。可延迟动作结果交付以验证本次失败不会被结果回调清掉。
8. `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MediaLifecycleTest.kt`：既有10项完整保留，新增2项。可控挂起 snapshot/events，先完成旧资源释放再开始新授权，随后交还旧错误、旧事件或无效页。

父仓仅本报告，不进入提交。5份正式文件的修改没有改变平台实现、媒体能力策略、S1、引擎协议、原型、preview/QA、批准入口和首帧判定。

## 回归覆盖与核验结果

- 初次120偏好经真实策略被30能力拒绝；interrupt/cancel/release 完整，恢复30/8000只推进 next revision，旧 submitted120、attempt、配置错误与失败页保留。
- 第二次显式 Connect 通过校验才清旧媒体错误；无批准的两次查询仍无 begin。第二批准使用新 session、授权 generation 和 attemptRevision，实际状态为 Submitted/WaitingForFrame，confirmed=null，帧/音频计数均零。
- Kotlin重试用例显式重投动作排队期间的旧快照，再检查两端恢复；新媒体 timeout 与普通 permission_denied 在 Connect 结果交付前出现，交付后仍失败并显示实际原因。
- 未确认、错误线路/目标/账号来源、过期线路、平台不可用、诊断grant、直连来源与资源仍占用均不能清旧错误；释放busy后保留所有权，重试停止后才关闭。
- 两端取消第二次pending不会begin，迟到批准被拒绝；取消第二次WaitingForFrame完整释放。
- 旧 snapshot/events 异常、无效页、旧首帧响应不能污染或停止新授权；本次轮询错误仍停止并保留notice，CancellationException仍传播。

临时证据目录：`C:/Users/HEI/.fastctx/world/conversations/codex-09201263/scratch`。

- `replay_402.py`：基线45项/修后47项源码约束调用模型检查通过。基线双端第二次批准仍fail，修后为false；恢复/批准/冻结/拒绝/资源占用与新错误分支均保留。
- `race_402.py` / `402-async-race.json`：使用真实 asyncio 挂起、Future 和互斥锁进行8次内存执行。旧轮询持有reads锁跨释放，新start已accepted但等待该锁；基线4种旧返回均停止新授权，修后4种均保留新授权并到WaitingForFrame。
- `recompose_402.py`：保存三文件版本与补齐模型后的两组证据，确认根SideEffect先于动作执行的窗口；修后清旧锁存，同时保留动作回调之前已到达的新失败。
- `validate_402.py` / `402-static-validation.json`：241项检查通过，含8文件UTF-8/LF/无BOM、Tree-sitter Kotlin零语法错误、精确写集、清理位置、所有既有回归函数保留、其他模型分支不变、新旧测试类集合相同以及逐文件SHA-256。
- 现有根 `static_qa.py --source-root W` 通过：36份原型资源hash、165份正式共享文件、14处入口、54个可发现测试类、168项既有云端计划。最终共享源码摘要 `013b2cd725fa3fe1f762052eba3ff9afe42f84bf964c6b56ae23704997793ddd`。
- `git diff --check`通过。上述证据均为Python与静态结果，Kotlin/Compose运行结果由云端补充。

## 根合同与同SHA云端待验

`shared-ui-contract.json.required_test_classes` 的精确追加片段为空：`[]`。没有新增测试类；现有合同已经包含 `PreconnectStreamRuntimeTest` 与 `MediaLifecycleTest`。前者2→7项，后者10→12项，新增合计7项，不修改父仓合同计数。

父集成拣选本提交并更新正式gitlink后，在同一根SHA执行原云端链路，至少核对：

- `PreconnectStreamRuntimeTest` 7项、`MediaLifecycleTest` 12项以及原 StreamConfiguration、PreconnectStreamConfiguration/Capability、TailnetMediaConnection、MediaAuthorization 和两端业务回归。
- 391 的 `DemoPreconnectApprovalTest` 3项，保留“第二次等待首帧不能仍fail”的断言；实际Canvas双端首次批准拒绝120、恢复30、第二次批准等待首帧、取消释放。
- 原完整168项Playwright、157张业务图、64组三联与来源/脱敏门禁不减项；实际截图视觉检查、Kotlin类型编译和浏览器执行仍待云端。

本任务按CLOUD-ONLY完成本机允许的编辑、Git、Python静态/内存mock；未运行本机Kotlin/Gradle/Java/Node/浏览器/应用/媒体/Cargo/ADB，未派生或联系代理，未push/dispatch/cancel，未clean/reset--hard/rm-rf。

## 提交收据

- 完整SHA：`4ef173ab08d561992d20cf196a2f5732188ec937`。
- 父提交：`36ef872da9da655c0e5195670a6e2f0d42a6d76d`；分支 `codex/preconnect-error-lifecycle`。
- 标题：`fix: 修复正式连接重试的错误生命周期`。
- 使用8条精确路径 `git add -- <paths>` 与 `git commit --only --file <scratch>/402-commit-message.txt -- <paths>`；8文件，506行新增、25行删除。
- 提交后 index/worktree 干净，8份Git blob、工作区字节与241项静态核验记录中的SHA-256全部一致；`git show --check`通过。
- `verify_clean_tree`对全部165份commonMain逐文件核对当前提交内容通过；最终共享摘要与提交前静态检查一致。
- 收据：`C:/Users/HEI/.fastctx/world/conversations/codex-09201263/scratch/402-committed-source-validation.json`。
- 父仓仅保留本报告供集成，未提交；没有push或触发云端任务。
