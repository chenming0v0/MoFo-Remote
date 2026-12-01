# 291：成功注册后的设备 projection 状态追踪

日期：2026-12-02。状态：先审后改；当前未修改 Oreach 源码或测试。

## 基线、隔离与文件 owner

- 目标仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，审查基线最初为 `5de3ddbfe104904f236e14eec0771c2c59b6a52d`，`origin/dev=93d54089ed48891df6c08448c60d780b04923979`。最终核验时本地 `dev` 已前进至 `c9a966a562b96baf2f4cf9802bc492d61c7203df`，工作区干净。
- 专属 worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-291-device-projection`，分支 `codex/oreach-success-device-projection`。审查末期 `dev` 新增 `7a7c175`、`2e47e4f`、`c9a966a` 三个提交，改动仅在 `engine/**` 和 `tests/media/windows-client/check_moonlight.py`；确认与本任务无文件交集后，将 worktree fast-forward 到最终 `c9a966a`。最终 `git status --short --branch` 仅显示分支名；`git diff --check` 无输出；projection 目标路径相对原审查基线无差异。
- 当前 Oreach 未发现适用的 `AGENTS.md` 或 `CODEOWNERS`。任务285只负责 `engine/**` 的 PunchGrant 接入；286/287各自只负责视觉组件并明确禁止修改 `AccountStore` / `UiProjection` / 双端模型；这些目录保持只读。任务278已进入当前 HEAD，其变更限于 Android 媒体视口与指针输入。
- 候选正式 owner 路径为 `AccountStore.kt`、`AccountControl.kt`、`AccountState.kt`、`Devices.kt`、`UiProjection.kt`、`UiModelProjection.kt`；`PhoneModel.kt`、`DesktopModel.kt`、页面空态只用于追踪，除非证据要求且确认无并发所有权，不列入当前修改方案。定向测试候选为 `AccountDeviceLibraryTest.kt` 与 `UiContractTest.kt`。
- 上述候选源码在专属 worktree 均为 LF（CRLF=0，裸CR=0）；仓库属性为 `text=auto,eol=lf`。父仓目标报告原先不存在；父仓有多项其它 staged/unstaged 工作，本任务仅新建并写入本报告，不整理其它文件。

## 已核对的目标行为与证据边界

280 报告记录的8组 success 设备截图来自旧 Oreach SHA `f3c2d59134f40d0b750d869f95ec4c6d9b497612`，原型基准只读，app空态与 reference 设备卡片相反。手机深色 DTO `7a9c8a3f-demo-dto.json` 共30条演示调用，`control_plane.register` 返回 `registered=true`，home 与 official 两个 profile 的 `control_plane.list` 都返回设备；文件内每条都标记 `evidence_kind=prototype_demo`、`demo=true`、`real_media_evidence=false`。因此它能说明预览端口曾提供成功 DTO，不能单独证明真实后端生产缺陷。

`design-preview/Main.kt` 用正式 `PhoneApp` / `DesktopRoot`，但注入 `DemoEnginePort` 和内存 `DemoSecretStore`。可见正式链路为：账号登录/启动验证后调用 `AccountStore.refreshServer()`；`AccountControl.ensure()` 获取状态或在首次未注册时调用设备 `control_plane.register`；随后 `control.devices()` 解析 list，再由 `refreshServer()` 写入 `AccountState.servers`；只有 `control.sessions()` 也成功后才发布含 list 的 `ServerSnapshot`。`AccountState.devices` 只纳入仍有效身份对应的服务器设备；`UiProjection.projectDevices()` 再映射为共享 `UiDevice`，`UiModelProjection` 分别投影手机/桌面设备，最终 `visibleDevices()` 交给页面，空态由列表是否为空决定。

预览 QA `boot()` 等待 DTO 中所有预期 profile 的 list 响应，再等待 Compose 语义稳定；`settleSemantics()` 至少等待1秒。截图时另有350ms固定等待，但没有断言 `AccountStore` 已结束 sessions/刷新、`UiSnapshot.projectDevices()` 数量或页面设备数。仅凭“等待 list”还不能认定精确竞态，也尚未在当前 Oreach HEAD 上复现生产错误。

## 预定审查与验证方案

1. 以 `5de3ddbfe104904f236e14eec0771c2c59b6a52d` 为准，继续核对账号创建与登录的区别、ControlPlane 响应解析、有效身份/过期处理、服务器快照错误覆盖、共享投影和两端可见列表；检查已有定向测试覆盖。
2. 用临时 Python/内存 fixture 复现有效身份 + 注册成功 + list 含设备时手机和桌面都能投影该设备；并复现注册失败、无授权/过期身份、list 失败或未加载时保持空/错误状态。
3. 只有生产状态链按真实源码可复现地丢失设备时，才先更新本报告方案、限定 owner 路径并增加最少定向 commonTest；若生产链成立，则不改产品代码，只报告预览 adapter/截图验收的准确接缝及输入输出差异，供288总审计复核。
4. 最终复核精确改动路径、LF、`git diff --check` 与提交路径。不得本机 Gradle/Kotlin/Java/Android/浏览器/Playwright/媒体运行，不推送或 dispatch；正式云端验证待主代理统一处理。

## 复现结果与状态对照

- Python 静态/内存 fixture 读取精确 DTO `7a9c8a3f-demo-dto.json`（15654 bytes，SHA-256 `e810d145d006a44ff3faba81008393bfcb8c172376a894f8665c24709daf2a28`）。文件有30条事件；home (`1`) 与 official (`demo-official`) 的设备注册均返回 `registered=true`，各自 list 返回2台设备，后续 sessions 响应也成功。fixture 核对两组身份都有效时，手机与桌面分别投影4台设备。
- fixture 同时复现注册失败、身份不存在、身份过期、list失败、未加载五种状态；均投影空列表。错误路径对应 `AccountStore.refreshServer()` 的 `ServerSnapshot(notice=...)`，未授权/过期身份还会经过 `invalidate()` 移除对应控制状态。这个 fixture 读取 DTO 并按源码条件做静态回放，不执行 Kotlin。
- 源码差异核对：从截图 Oreach SHA `f3c2d59134f40d0b750d869f95ec4c6d9b497612` 到当前 `5de3ddb`，`AccountState.devices`、`AccountStore.refreshServer`、`UiProjection`、双端 `UiModelProjection` 没有被改写；AccountStore 新增的是账号注册草稿和设备重命名等行为，与此列表投影无关。当前状态链对有效身份和成功 list 的映射是连续的，没有发现可从生产源码复现的设备丢失点。
- 正式账号创建 `AccountStore.registerAccount()` 只创建账号，成功后仍需登录；设备 `control_plane.register` 由已验证登录/启动恢复进入 `refreshServer()` 后的 `AccountControl.ensure()` 执行。两者不能用“账号注册成功”混为一谈。
- 现有测试覆盖两段：`AccountDeviceLibraryTest.deviceRenameUsesTheMatchingProfileTokenAndUpdatesOnlyThatProfile()` 经登录和 list 更新服务器快照；`UiContractTest.sameDeviceIdInTwoProfilesRetainsDistinctIdentityAndRouteIds()` 检验有效身份过滤和共享投影。当前没有单个 Kotlin 测试把真实 `AccountStore` 成功刷新直接接到手机、桌面列表，因此不能把 Python fixture当作 Kotlin 运行测试或真实后端复现。

## 结论、路径归因与处理

280 的证据仍成立为预览截图与 DTO 矛盾：8组 app 图为空态，reference有设备；DTO输入中两 profile 的设备列表都非空。预览 `Main.kt` 使用正式 `PhoneApp` / `DesktopRoot`，但 `DemoEnginePort` 与 `DemoSecretStore` 全部是演示实现；`DemoAudit` 只记录接口调用结果，明确标注 `prototype_demo`。QA `boot()` 等到接口 list 响应及语义稳定，`capture()` 再固定等待350ms，但整个预览证据没有记录 `AccountStore.servers` 或最终 `projectDevices()` 数量。

因此当前归因边界是预览演示接口日志与正式 UI 最终状态之间缺少可核对的中间快照：输入明确为每 profile 两台 list 设备，源码投影预期手机/桌面各4台，已观察截图却是空态。该落差尚不能定位为正式产品状态链缺陷，也不能单凭 DTO 说适配器把 list 响应丢掉；需要288总审计在同一场景核对 `DemoEnginePort` 返回后 `AccountState.servers`、`UiSnapshot.projectDevices()` 与页面 `visibleDevices()`，再决定是否是预览 fixture/等待点问题。任务边界内不改 preview/demo adapter 或 workflow。

生产问题证据未成立：本次没有改 Oreach 源码或 commonTest，没有产品代码提交。仅保留本报告；不推送、不 dispatch。

## 验证与后续云端待办

- 临时 Python 状态 fixture：通过；覆盖有效注册/list、注册失败、未授权、过期身份、list失败及未加载状态。它是静态源码/JSON复现，不是 Kotlin 测试。
- Oreach 专属 worktree 最终 HEAD=`c9a966a562b96baf2f4cf9802bc492d61c7203df`，`git status --short --branch` 仅显示分支名，`git diff --check` 无输出，未改源码或测试；候选源码均为 LF，无 CRLF。
- 最终 HEAD `c9a966a` 尚未推送；主代理统一推送后，待跑 Shared UI 同SHA cloud gate。视觉截图 run `46665203259` 是旧 Oreach `f3c2d59`，不能作为当前 HEAD 的验收；根仓更新 Oreach gitlink 后重跑原保留门槛，并由288总审计补上相同场景的投影状态证据。此处不触发运行。
