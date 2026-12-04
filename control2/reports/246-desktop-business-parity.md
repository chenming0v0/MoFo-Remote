# 246：桌面业务、弹窗与菜单交付报告

日期：2026-12-01。任务：`control2/tasks/246-desktop-business-parity.md`。

桌面业务改动已提交到 `codex/prototype-parity-20261201`，提交 **`81957d033a46e8278f92b440cb657e69f14270f2`**（`feat: 补齐桌面原型业务与真实状态交互`），父提交 `1499e05957c5fc805190dcc978a0d5a907f30863`。本提交共21个文件，1602行新增、1223行删除。没有推送或调度CI。

本机完成Python源码静态验证；11项Kotlin回归已入库，编译、运行及视觉对照待云端统一验收。不能据此判定原型已100%一致。

## 1. 实施结果

### 账号、档案与敏感字段

- 官方登录从真实Official档案取profile ID，提交实际账号和密码；等待与错误呈现在弹窗，失败保留输入。
- Tailscale浏览器登录观察真实`loginUrl`与`loggedIn`，打开返回的HTTPS地址；Auth Key提交实际输入。删除定时假登录、示例Key和固定登录地址。浏览器打开失败支持复制真实授权地址，取消等待发送登出动作。
- 自建保持三步结构：填写/粘贴公开凭证、明确核对指纹、保存档案后登录。服务器备注与用户名分离；复用`parseScanServerCode`、`normalizeOrigin`、`normalizeFingerprint`。保存完成从运行时新selected档案取得真实ID，登录失败保留表单及已保存ID，不生成随机服务器ID。
- 自建详情展示真实档案与HTTPS测量；登录、登出、测速、二次确认删除均走UiAction。显示身份使用PinIdentity，全局退出使用LogoutAll。
- D019密码在账号弹窗中由`rememberUiPasswordState`独占，主动显示/隐藏；关闭、覆盖弹窗、身份/密码版本变化与组件卸载时清除。密码没有加入UiSnapshot、持久UI模型快照或日志。

### 设备、连接与审批

- 卡片和收藏使用SavedDevice.trustKey作UI键，显示真实did，保留profileId。未知系统显示通用设备图标；更多设备入口调用MoreDevices。
- 设备详情/协助/收藏进入真实Discover，再展示同设备、同账号候选；选择后原样传递route.id。过期或不同账号候选不能拨号，重复点击不会重复创建Connect请求。
- Control/View由UiSessionMode传递，观看模式不会由本组启用输入。
- 媒体授权后即挂载sessionContent，连接进度覆盖层保留至同账号、同目标、同route的Streaming与firstFrame成立；不再按计时或仅凭授权显示完成。
- 取消选线或连接会取消本弹窗操作并发Stop。失败后的切换线路使用PrepareReconnect，释放旧资源并重新查询，再次明确确认才连接；保留实际目标，失效的手选ID不悄悄替换。
- 官方/自建本机ID、监听来自ControlProfile；Tailscale监听使用ListenTailnet。复制仅写入实际设备ID。通知展示真实待审批数量与运行时错误。
- 新增审批弹窗，接收件RequestApproval→ConfirmApproval、Reject、CloseApproval/Stop，以及Tailnet对应动作；呈现请求方身份、公钥/地址、等待、失败和停止入口。
- 收件会话按目标为本机、有效期与角色过滤。本机主动发出的会话标为“远控中/观看中”，不再冒充他人控制本机的明细。
- 收藏添加、移除用ToggleFavorite(SavedDevice)持久动作，移除投影列表副本写入；最近连接取运行时记录。

### 原型布局与交互

- 普通菜单由触发按钮`boundsInRoot`锚定，换算至外壳坐标，根据实际菜单尺寸避让上下/左右边界；菜单超长可滚动。按钮滚动/布局变化更新坐标，按钮移出视口/卸载、切页、缩窗关闭；支持外点和Escape。
- 保留标题拖动区与实际Window按钮动作。ControlCenter仍交由D组正式远控根；普通菜单定位没有改动D组文件。
- 弹窗统一使用PrototypeModal，关闭立即隐藏敏感字段、保留退出动画，onHidden按对象清理；迟到登录结果不会误关新弹窗。
- 保留并补充guide目标，沿用F组prototypeEnter动效、PrototypeRouteBackground和资源。设备空态裁切为.36，详情继续沿用DArt的.58默认；移除假延迟曲线。
- 外观Light/Dark/System使用SetTheme并持久化；关于页显示实际引擎版本并明确标为“引擎”，删除固定应用版本和“已是最新”提示。
- 原989行DesktopModals拆分为认证、服务器、账号、线路、设备、收藏和审批业务文件；公共标题/输入/按钮与显示身份等留在DesktopModals。

## 2. 模型/API变化及兼容性

- `DesktopModel.perform(action, announce: Boolean = true, onResult = {}): Job?`支持静默表单结果及可取消连接操作；原尾随lambda调用方式保留。
- 新增`submit(modal, action, completed)`，区分Unavailable、Completed、Accepted；接受请求不等于完成。`DesktopModal`增加可观察visible/busy/error与onHide/operation生命周期。
- 新增`dismiss(modal, stop)`、`finishModal(modal)`、`completeLogin(modal)`，closeModal/closeAllModals保留现有调用接口但改为请求离场；直接`modals.clear/remove`会绕过停止/密码清理，后续调用方应使用生命周期方法。
- `ConnectRouteModal`可选携带实际SavedDevice，增加requested与selectionInitialized；新增discover/reconnect，startConnect继续接受原参数但使用真实候选验证。
- 新增`DesktopAnchorKey`、anchors/surfaceOrigin、desktopAnchor修饰器、desktopMenuPosition；DesktopPopover构造接口保持。
- `controllers(device)`现在返回真实`List<ControlSession>`，本组现有调用者只读取数量；`isMineControlled`表示当前本机发出的实际首帧会话。
- UiAction、UiSnapshot、UiMounts、DesktopRoot、领域层、平台/native/ABI没有由本组更改。DesktopApp.kt未修改，纳入静态兼容检查。
- 依赖本分支已存在的A组运行时、F组资源/动画，以及`47c2a6c`的共享ScanPayload解析器。单独移植本提交时需保留这些前置改动。

## 3. 提交文件完整清单

源码工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui`。以下路径均相对此根，可直接与git diff-tree清单比对。

```text
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopAssistModal.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopAssistPage.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopConnectModals.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopDevicePage.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopDevicesPage.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModals.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModel.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopPopovers.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopServersPage.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSettingsPage.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopShell.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopAccountDialogs.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopApprovalDialogs.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopAuthDialogs.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopBusinessRules.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopDeviceDialogs.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopLibraryDialogs.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopMenuAnchor.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopRouteDialogs.kt
app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopServerDialogs.kt
app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/desktopbusiness/DesktopBusinessTest.kt
```

## 4. 验证证据

临时证据根：`C:/Users/HEI/.fastctx/world/conversations/codex-8d353e02/scratch`。

| 证据 | 结果 |
| --- | --- |
| `246-baseline.json` | 修改前本组文件与主仓43个UI WIP哈希账本 |
| `246-static.py`、`246-static-result.json` | 22份Kotlin文件tree-sitter语法树无错误；LF、SPDX、源码动作/状态条件、演示残留扫描、4组菜单坐标规格与WIP哈希共148项检查通过 |
| `246-commit-scope.json` | 提交前后21文件集合与哈希一致；提交时记录的23份并行文件内容哈希均保持一致 |
| `git diff --check`及提交前cached检查 | 通过，没有CRLF差异或空白错误 |
| `git diff-tree` | 提交恰好21个授权文件，没有混入手机/平台/根挂载修改 |

Python检查覆盖源码调用流与状态条件；菜单夹具运行的是独立坐标规格，不是执行Kotlin。语法树检查不能替代Kotlin类型检查、Compose布局或实际媒体测试。

`DesktopBusinessTest.kt`准备11项Kotlin回归，供云端执行：可观察表单与失败保留；迟到登录不关闭新弹窗；原route/profile/View只传递一次；跨账号及过期候选拒绝；授权挂载与匹配首帧；取消发现Stop及离场保留；重连重新确认；选择过期不自动替换；主动会话不冒充收件；真实凭证解析及拒绝HTTP；菜单贴近按钮并避让边界。这11项尚未运行。

## 5. 主代理集成与云端验收矩阵

1. 本提交已经在共享UI分支，不需重复cherry-pick。主代理审阅后统一与B/D/E及平台挂载改动集成、推送并运行云端构建。当前工作树其他组继续编辑/暂存属预期，不可clean/reset。
2. D组远控根通过UiMounts.desktopSession注入；保留授权即挂载、首帧前连接覆盖层。统一验证最小化/恢复时媒体资源与输入门生命周期，勿把“sessionOpen为false”直接解释成停止媒体。
3. DesktopGuide.kt仍由主代理负责。其场景目前直接修改modals列表；建议改用openModal/dismiss/finishModal衔接，避免引导关闭选线时跳过Stop。当前保留原目标注册；完整场景等待、已读持久化与ControlCenter正式挂载需要E/主代理统一验收。
4. 应用自身版本尚无共享构建值接口，本提交显示真实引擎version，清楚标注来源；若需同时展示应用版本，由主代理从真实构建信息注入，不写死版本号。

| 云端场景 | 通过条件 |
| --- | --- |
| Windows/Android编译、commonTest | DesktopBusinessTest的11项和既有UiContract、AccountPassword、PasswordVisibility、RealRoutes、MediaLifecycle、Tailnet审批测试通过；核对Composable与平台API兼容 |
| 官方、自建登录 | 空输入、错误密码、超时保留表单；真实成功关闭正确弹窗；自建信任勾选、备注/用户名分离、保存后登录失败重试不重复创建档案 |
| Tailscale | 浏览器真实授权URL、无法打开时复制、Auth Key成功/失败、取消等待；真实快照更新登录结果 |
| 身份与密码 | 自动/置顶/登出回退；主动显示隐藏，切身份、关窗、覆盖弹窗、退出登录后不残留密码；日志/共享快照无密码 |
| 设备与路线 | 同ID不同profile隔离；真实原始route.id传入；过期/离线/无候选显示原因；HTTPS与设备RTT、待测/过期标签正确；收藏重启后保持 |
| Control/View连接 | 请求批准、拒绝、取消、授权等待、匹配首帧、停止失败及重试；View禁输入；新票据必须重新确认 |
| 本机审批 | 官方/自建与Tailnet真实监听；仅收件计数；批准公钥/身份核对、拒绝、结束与错误可达；出站会话不冒充收件 |
| 菜单/弹窗 | 1440×900及最小窗口，100%/125%/150%DPI；按钮附近定位、边缘翻转/限制、滚动和缩窗、外点/Escape、长弹窗滚动、入场/离场；表单操作期间关闭及迟到响应 |
| 原型视觉/引导 | 与只读`C:/Users/HEI/Desktop/MoFo-Remote(3)`逐页截图对照；空态.36/详情.58、服务器背景、主题三态重启恢复、窗口拖动和按钮；引导打开真实页面/菜单/弹窗目标 |

## 6. 当前能力缺口

- 设备验证码、电脑码授权、注册账号、跨服官方转交没有本组可调用的完整UiAction契约；显示明确尚未接入，不生成假凭据或假批准。
- 文件传输、终端、端口映射、重启/关机/WOL、手机副屏、快速启动应用、消息/已接收文件、帮助反馈、更新检查仍缺对应动作；保留原型入口并反馈Unavailable或明确说明。
- 设备重命名、删除与清除最近记录当前无UiAction。领域层存在revokeDevice不等于现有“删除设备”入口的完整语义，本组不越界增加领域合同；需主代理另行明确并接线。
- 自启动、禁止休眠、自动测速/中继、退出锁屏、隐私等设置缺平台合同，点击返回Unavailable；主题已有真实动作。
- 实际帧率、120fps硬件能力、媒体解码和平台输入由媒体/平台云端任务验收；本提交没有凭UI状态宣称性能已达标。

本组只编辑授权桌面路径、任务方案与本报告；主Chenova-Oreach的43个UI WIP哈希复核一致，原型只读，未改phone、domain/integration、Gradle、native/ABI。无本机编译、应用或媒体运行，无子代理调用。
