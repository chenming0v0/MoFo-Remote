# 245：手机业务页真实动作交付报告

日期：2026-12-01。任务文件：`control2/tasks/245-phone-business-parity.md`。

## 1. 交付状态与提交

手机业务页已按当前 UiSnapshot/UiAction 合同接线，拆分长弹窗文件，补齐认证、服务器、选线、协助审批、密码清理和实际复制粘贴。保留四导航与既有页面/控件结构，接入引导目标、裁切参数和进出场动画。

- 源码工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui`
- 分支：`codex/prototype-parity-20261201`
- 本组提交：`dc631d998e6fccd840c10f8103f5d0c902c8360a`（`feat: 接通手机业务页真实状态与审批流程`）
- 提交范围：18 个 commonMain 文件、1 个 commonTest 文件，共 19 个；没有纳入并行桌面、远控、引导或扫码文件。
- 验证状态：81 项 Python 静态/调用流检查通过；19 个 Kotlin 文件 AST 无 ERROR/缺失节点、均为 LF；本组 diff 检查通过；原主仓 43 个 UI 文件哈希一致。
- 按 CLOUD-ONLY 与任务约束，未运行本机编译、应用或媒体测试；11 项 Kotlin 合同测试已编写，需云端执行。像素一致性、交互与动画的运行验收也待云端。
- 未 push、未调度 CI、未创建或联系子代理。

## 2. 已实现行为

### 认证、服务器与身份

官方登录使用真实官方 profile，自建配置分为名称/地址/指纹/可选 PEM、信任核对、账号登录三个步骤。SaveProfile 完成后从实际 selected profile 取得 ID，并核对 URL 与 SelfHosted 来源，再使用独立 username/password 登录。登录只有 Completed 且快照包含有效身份时结束；Unavailable 保留表单与错误，Accepted 不触发完成回调或成功提示。弹窗离场/移除后忽略迟到完成回调。

服务器详情可编辑地址与证书信任、登录、退出、删除、测量 HTTPS 延迟及复制实际 URL。列表里的 profile 与目标候选 route 分开显示，不使用 `srv-<id>` 构造路线。账号置顶使用 PinIdentity，失败保留错误；退出全部身份等待真实结果。

TS 浏览器授权读取实际 loginUrl，通过 LocalUriHandler 打开 HTTPS 地址。打开失败显示错误，支持重新打开/请求；登录状态由真实 tailscale 快照驱动。Auth Key 由用户输入并遮蔽，退出页面清空；没有计时登录或样例密钥。

凭证粘贴实际读取剪贴板，复用主组新增的 `parseScanServerCode(raw: String): ScanServerCode`；支持的文本/JSON格式由共享解析器定义，结果仅预填，继续由用户核对信任并保存。手工输入复用 normalizeOrigin/normalizeFingerprint；PEM 可单独粘贴。

### 设备、选线与连接

设备卡片 key 与页面导航使用 SavedDevice.trustKey，实际设备 ID 使用 SavedDevice.id/did。相同设备 ID 在两个 profile 中保持独立。未知平台使用通用列表图标，设备信息不宣称已知系统。新增刷新账号设备、分页加载和错误展示。

进入设备详情触发 Discover；连接选线再次确保目标发现已发起，同目标正在发现时不重复派发。候选检查当前 selectedDevice.trustKey、routeTarget、route.profileId/来源、grant、有效期和 busy 状态；确认后原样传递 `route.id`、SavedDevice、Control/View 与 `userConfirmed = true`。已有手选 ID 失效后保留该选择并禁止连接，不用新快照的其他候选静默替换。

默认线路设置走 SelectRoute。会话存续时明确仅供下次连接；立即换线调用 PrepareReconnect，等待停止释放并发起新发现，再显示新选线弹窗，仍需用户确认，不自动 Connect。

连接阶段来自 connection/media。取消调用 Stop，并等待 Idle、非 busy、媒体资源已释放；失败保留弹窗、错误和重试入口。真实首帧后清理连接弹窗及其下层选线/协助栈，交给既有远控根，不额外 Stop。文件/终端入口保留并显示能力缺失。

### 协助、监听与审批

伙伴输入保留真实 ID，先选择已登录官方/自建来源，再构造 SavedDevice 并 Discover。另一台服务器通过导入凭证、信任与登录接入，不模拟跨域转交。最近与收藏使用 library 中的 SavedDevice，收藏调用 ToggleFavorite。

本机 ID、注册来源与许可期限只取 hostProfile/listeningUntil；复制仅复制实际注册 ID。监听调用 Listen(profileId, enabled)，Tailnet 调用 ListenTailnet。验证码一行明确显示“使用明确批准”，刷新入口说明当前无验证码刷新能力。

“查看协助请求”入口可达，展示官方/自建 ControlSession 与 TailnetMediaSession；按真实来源、设备和权限执行 RequestApproval→确认→ConfirmApproval，支持取消批准、拒绝与关闭。活跃控制面媒体会话关闭走 Stop；Tailnet CloseTailnet 由现有 store 处理其活跃连接停止。busy、notice 与媒体实际状态可见。

### 密码、主题、引导与视觉接线

D019 密码显示使用页面独占 rememberUiPasswordState，仅主动点击后读取。显示身份变化、密码版本变化、页面卸载由共享 helper 清理；本组在身份动作、弹窗导航、页签切换前同步 hide 并使旧读取失效。表单密码/Auth Key 离场与卸载清空，不进入共享 snapshot 或日志。

设置提供 Light/Dark/System 三态，使用 SetTheme；版本取项目 APP_VERSION，不显示固定“已是最新版本”。

接入 31 个要求的引导目标：WELCOME_LOGIN；LOGIN_OFFICIAL/SERVER/TS；HOME_DEVICE_CARD/META/FILTER；DEVICE_CONNECT/TOOLS/MORE；PICK_GROUP/SELECTED/CONNECT；SERVERS_DEFAULT/LOGIN/ADD；ROUTE_AUTO/OFFICIAL/SERVER/TS；ASSIST_FIELD/RECENT/HOST/REFRESH/TOGGLE/TS_ONLY；ME_HEAD/SCAN/GUIDE；ACCOUNT_ROWS/DISPLAY。设备列表只选一个可见代表卡片，候选只在选中行注册选中目标。离场弹窗不继续注册引导目标。

空态和手机详情分别使用 PrototypeCrop.empty（.36）与 phoneDetail（.38）；页面、列表、详情与弹窗条目接 prototypeEnter。弹窗保留具体实例到 PrototypeModal.onHidden，再移除该实例，避免迟到离场误删新弹窗。Scan 根仍直接挂载，由本组保留即时返回兼容处理。

## 3. 逐文件交付

下表路径均相对于唯一源码工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui`。

| 路径 | 交付内容 |
| --- | --- |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneModel.kt` | 真实动作派发、表单状态、实例离场、密码失效、目标发现/选线/连接/取消/重连 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneDevicesPage.kt` | trustKey 卡片、筛选、刷新/分页、未知平台、单一引导代表与空态裁切 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneDevicePage.kt` | Control/View 真实选线入口、工具能力提示、详情裁切/动效/引导 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneAssistPage.kt` | 真实本机ID/监听、实际复制、Tailnet监听及审批入口 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneServersPage.kt` | profile/route 分离、实际延迟、真实登录入口和引导 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneMinePage.kt` | 当前显示身份、页面密码、扫码/引导回调和动效 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneModals.kt` | 51行弹窗宿主与内容路由，按实例管理离场 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneBusinessContract.kt` | 来源/目标/有效期门控、密码动作分类、导入/实际复制/来源标签 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneBusinessDialog.kt` | 弹窗上下文、统一离场、pending/error展示 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneModalParts.kt` | 原弹窗复用控件、线路真实原因和延迟标签 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneAuthModals.kt` | 官方/自建登录与TS浏览器/Auth Key、退出 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneServerModals.kt` | 自建保存/信任/编辑/登录/删除及实际剪贴板 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneAccountModals.kt` | 账号、置顶、退出全部与设备筛选 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhonePasswordRow.kt` | 主动显示/隐藏、同步清理登记、页面卸载清空 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneRouteModals.kt` | 默认线路、连接选线、设备信息、真实连接阶段 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneAssistModals.kt` | 来源选择、跨服务器登录入口、最近与收藏 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneApprovalModal.kt` | 官方/自建/TS明确审批与关闭 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneSettingsModals.kt` | 三态主题、实际版本及未展开功能边界 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/phonebusiness/PhoneBusinessContractTest.kt` | 11项定向合同测试，供云端执行 |

business 目录中的实现继续使用 `io.github.chenming0v0.oreach.ui.phone` 包，复用既有手机控件与主组 guide 扩展；未建立第二套页面。

## 4. 实际验证与证据

临时验证脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-13975be3/scratch/245-static-check.py`；结果：同目录 `245-static-results.json`。结果记录每项检查、19文件SHA-256、AST错误列表与三个复制调用。临时文件随会话清理，下面保留验证方法和结论。

- 使用现有预编译 Python tree-sitter Kotlin 解析19文件，未安装或编译工具；无 ERROR/缺失节点，19文件均LF。
- 从实际 submit AST 提取 UiResult 的三个分支，执行 Accepted/Unavailable/Completed 夹具，只有 Completed 调完成回调；核对离场/移除实例的迟到回调门和派发后先同步快照的顺序。
- 从实际候选、手选保持、停止释放源码提取谓词，以 Python AST 求值覆盖同设备不同profile、不同目标、routesBusy、旧手选ID、停止中/资源保留/失败等情形。
- 检查真实调用链 Discover→用户确认→Connect，Connect 参数保留原route.id、模式与确认标记；PrepareReconnect 不自动连接。
- 从清密分支提取赋值执行表单清理，核对身份动作前同步hide、页面helper及失效代次。
- AST定位所有三个 clipboard.setText，参数分别为实际注册id、saved.id、profile.url；导入使用真实剪贴板及共享解析器，导入本身不登录。
- 核对审批入口与八类官方/自建/TS审批动作、31引导目标、裁切与三态主题/实际版本；同时排除原模拟delay、示例凭证、拼造srv-ID、写入收藏投影和固定更新成功文案。
- 将原主仓 `Chenova-Oreach` 的43个UI文件与227审计基线逐字节SHA-256比较，全部一致。
- 本组显式路径 `git diff --check` 与暂存区检查通过；暂存时发现两个新增文件末尾多余空行，清理后重新验证通过。提交后逐一比较提交文件集合与19份源码SHA-256，全部一致；本组路径无剩余改动。并行组工作文件不纳入本组检查结论与提交。

11项 Kotlin 测试覆盖：Accepted/失败登录保留；迟到完成与退出清密；profile/target/busy/expiry门控；过期手选不替换；View连接原参数与Stop；协助明确profile发现；PrepareReconnect等待与再次确认；首帧清弹窗栈不Stop；停止释放等待、失败与重试；实际凭证导入与host复制；身份动作/导航清密和Scan返回。

以上是静态解析、源码谓词/分支夹具与人工API核对结果。Kotlin编译、Compose组合/类型检查和这11项测试的实际运行结果需云端补齐，不能将81项静态检查记为应用运行通过。

## 5. 共享接口缺口与协同事项

1. **设备撤销**：domain已有 `AccountStore.revokeDevice(profileId: String, deviceId: String): Unit`，但当前 UiAction 未暴露。需要共享合同所有者补充 `data class RevokeDevice(val profileId: String, val deviceId: String) : UiAction`，运行时通过 `accountOperation { accounts.revokeDevice(action.profileId, action.deviceId) }` 等待真实notice/message。本组不能修改integration，因此尚未接该入口；后续应在设备信息中明确确认后调用，并保留撤销处理中/失败结果。重命名仍无现有接口。
2. **guide与扫码依赖已满足**：已直接使用主组提供的 `@Composable fun Modifier.guide(id: String): Modifier`、`LocalPhoneGuideTargets` 和 `parseScanServerCode(raw: String): ScanServerCode`。未修改这些共享文件。
3. **引导文案待主组同步**：`ui/guide/GuideRegistry.kt` 仍有官方“只负责打洞”、自建“自动中转”、协助“验证码即可连接/刷新验证码”和“寻址打洞握手后成功”等旧描述。需至少更新 LOGIN_OFFICIAL、LOGIN_SERVER、ROUTE_OFFICIAL、ROUTE_SERVER、ASSIST_HOST、ASSIST_REFRESH 及导航/连接步骤文字，使其符合 HTTPS 控制面、真实候选、明确批准和首帧判据；目标注册已接入实际控件。
4. **协议能力缺失**：验证码刷新、电脑扫码授权、官方跨服务器转交配置、注册、重命名、文件/终端、自启、更新检查均没有本组可用的完整动作合同。页面明确不可用或保留原型未展开提示。此类能力需要协议/平台所有者先给出数据与动作合同，不能通过新增空UiAction或模拟成功补齐。扫码识别本身由主组已接入。

## 6. 后续云端验收场景

1. 编译共享UI及手机目标，执行 PhoneBusinessContractTest 的11项测试，确认Compose receiver、平台Clipboard/UriHandler和动画运行时兼容。
2. 官方/自建错误密码、网络失败、登录中关闭及立即打开新弹窗；确认旧结果不误关新窗，无Accepted成功提示；保存/信任失败保留字段和错误，实例名与username不混用。
3. TS浏览器实际URL、系统打开失败、重新打开、授权取消、真实登录、Auth Key失败及退出；确认等待状态由store驱动，离场密钥清空。
4. 同一did在两个profile中分别发现与连接；候选busy、过期、重新查询返回新route.id、手选失效、目标切换；抓取动作参数确认原route与profile一致。
5. Control/View两模式；未批准、媒体授权未首帧、首帧呈现、连接失败、停止资源滞留/失败/重试；首帧后下层弹窗不遮挡远控，View无输入升级。
6. 活跃会话SelectRoute只影响下次；“断开并重新选线”等待释放后发现，并要求重新确认，不自动Connect。
7. 官方/自建/TS双端监听、真实收件箱、核对批准、取消批准、拒绝和关闭；监听到期、来源失效及服务错误显示。
8. 页面密码主动查看/隐藏、切身份/退出/离页、读取途中离页后迟到结果；实际剪贴板粘贴合法/非法部署凭证与PEM，复制本机/设备ID/服务器URL核对内容。
9. 按原型手机尺寸与三态主题截图对比四导航、设备卡/详情、服务器页、全部业务弹窗；核对.36/.38裁切、进入/退出动效、长表单滚动、取消点击与返回键。
10. 新手引导31个目标、在线/离线列表首个可见代表、折叠列表、选中候选、账号/弹窗跳转、离场与新弹窗重叠；同时验收主组修正后的文案。

明确剩余项：云端构建/合同测试与截图交互验收；共享设备撤销动作及其入口；共享引导文案同步；第5节列出的协议/平台能力。上述剩余项不以静态通过代替完成状态。
