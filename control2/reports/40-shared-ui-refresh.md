# 40 · 共享四导航、深色卡片与多身份线路界面

## 本轮方案（实施前记录）

基线为 Oreach `687bc52`；已完整读取任务40、UI-REQUIREMENTS、32报告以及现有 App/domain/ui/commonTest，确认32注销取消安全路径。Oreach 改前工作区干净，`git diff --check` 通过，现有16个Kotlin文件均LF。根工作区另有任务产物和design-preview，由各自负责人维护。

1. 按 design-system 的 primitive → semantic → component 组织共享 Kotlin 主题；默认深色并保留持久化偏好；导航改为我的设备、远程协助、服务器、我的，宽屏左栏。
2. 多身份独立保存验证状态，官方 > 自建 > TS、同类最近登录、手动置顶和失效回退；按profile隔离安全令牌，保留32的不可取消注销清理。不保存密码。
3. 通过已有 backend operation 读取真实设备列表与服务能力；配置存在不等于登录成功。线路选择与展示身份分离，只有引擎实际支持的路线可拨号，待接线能力给明确状态与精确契约。
4. 延迟记录对象、时间戳与成功/不可达，目标或会话变化清除旧RTT；页面拆分，加入针对domain真实行为的commonTest。
5. 核对Maven发布的miuix 0.9.4源码，使用官方Card下沉与弹层，背景渐变/磨砂独立于文字，低能力路径安全降级。最终执行静态与LF/diff检查，云端编译、设备和截图验收由主代理执行。

本轮只写 `Chenova-Oreach/app/src/commonMain`、`commonTest` 及本报告；必要时才改 app/build.gradle.kts。禁止Git写、本地编译、子代理、联系原型代理或改平台壳/engine/workflow/design-preview。

## 实施结果

共享界面和domain已落盘，等待主代理云端编译、网络功能与视觉验收。新安装首次组合即深色，浅色/跟随系统仍可保存；外观写入以Mutex串行，避免快速切换后落盘顺序反转。四导航固定为「我的设备 / 远程协助 / 服务器 / 我的」，窄屏底栏、≥600dp侧栏、≥1000dp协助双列、≥1200dp展开侧栏。

- `Theme.kt` 组织primitive/semantic/component token；24dp主卡圆角、16/24dp间距、48dp触摸目标；深色蓝色主按钮使用深前景保证可读性。`FeatureCard.kt` 为身份/线路卡提供蓝紫渐变、独立背景柔化、半透明表面与微边框。可点击卡使用真实miuix `PressFeedbackType.Sink`。
- 我的设备按在线/离线分组，显示名称、系统矢量图、服务器来源；实际 `online && lease_expires_at > now` 才显示在线。点击详情可查看ID、收藏、带入远程协助。分页使用 `next_cursor` 并编码查询值。
- 远程协助包含可选设备ID、默认遮蔽的短期邀请凭据、连接主按钮、最近连接/收藏、真实状态与加密probe、本机身份和创建邀请。ID用于握手后核对；不匹配立即 `disconnect` 并显示错误。最近记录只在真实connected后添加；收藏/历史只保存设备ID、名称、profile与时间，不保存邀请或密码。
- 服务器页包含官方CF占位、自建多档案、证书信任配置、独立账号与TS能力状态。官方发行地址尚未提供，不创建假地址。增加可选 `OreachApp(..., officialServer: ServerProfile? = null)` 注入点，平台旧的双参数调用原样兼容。普通存储档案不能自行升级为官方；官方配置由可信发行入口注入。公益服务强制不显示中继能力。
- 身份列表与服务器编辑选中、线路选择分离；官方>自建>TS，同类按最近成功登录排序；手动展示选择持久化。退出/验证失败/到期清除置顶并显示自动回退原因。切换profile保留其他已验证账号。重启仅有token不表示已登录，先验证真实 `/v0/account`。旧安装无expiry元数据时仍由真实验证决定，不凭旧显示名恢复身份。
- 32注销路径保留 `CoroutineStart.UNDISPATCHED` 与 `finally / NonCancellable`，清理捕获profile的token、expiry、登录时间与可见身份，其他profile保持登录。密码只留单次请求，不持久化；token继续独立SecretStore key。
- 真实backend调用覆盖登录、验证、注销、`GET /v0/capabilities`、`GET /v0/devices`、下一页；单个服务器验证失败不阻止其他服务器恢复。每60秒重新验证账号/刷新列表，每5秒刷新本地到期状态。服务能力读取成功但设备读取失败时，保留已测HTTPS耗时并单独展示列表错误。
- 线路卡可点击打开miuix OverlayDialog单选列表，包含来源/路径、可用原因、延迟、选中勾和登录入口，加入单选/禁用语义。自动模式推荐当前可用路径，显式路径失效时阻止拨号；选中未实现服务路径不产生成功状态。当前唯一已实现拨号是邀请直连，选择经过 `invitationPayload` 校验后进入现有真实 `connect {invite}`，绝不加入现有引擎拒绝的未知字段。活动会话和下一次选择分开，切换选项不调用disconnect或暗中迁移。
- `LatencySample` 区分服务器HTTPS请求耗时/设备加密RTT、目标ID、Unix毫秒时间、不可达与30秒过期。未测显示待测速；失败无伪0ms；设备测量绑定session。切换目标、对端/session变化和断开清除旧值；探测中换目标后丢弃迟到测量。现有probe返回真RTT；HTTPS耗时由Monotonic测量真实EnginePort backend调用，含请求处理成本，标签不声称远控RTT。
- 并行任务35在实施期间加入 `info.transport=quic-v1`。共享层已读取实际transport，并以info校验connect结果；兼容基线未提供transport时的 `ornova-udp`。未修改该任务的engine源码。

## miuix API与磨砂降级

已读取本地 `.temp/miuix` Card，并下载Maven Central固定 **0.9.4** 的miuix-ui/core/shader sources到本会话scratch核对。使用的API：`Card(pressFeedbackType = PressFeedbackType.Sink, onClick, cornerRadius, colors)`、`CardDefaults.defaultColors`、`OverlayDialog(show, backgroundColor, onDismissRequest)`、既有NavigationBar/Rail、MiuixTheme明暗Colors。没有引用main分支新增的miuix-glass API或新增库依赖。

当前磨砂采用安全降级实现：miuix卡/弹层 + 独立背景渐变的Compose `Modifier.blur(28.dp)` + 半透明实色，文字在另一层。**没有跨组件背景采样/实时纹理折射**。弹层采用98%实色半透明表面保证列表可读。已核对Compose UI 1.12.2发布的 `commonMain/androidx/compose/ui/draw/Blur.kt`：低于Android12忽略blur；保留渐变与实色，不影响功能。Windows/Wasm的实际观感与触摸交互仍需云端截图验收。参考截图只在本机读取，未上传、未加入产物。

## 本机检查与测试状态

- 34个commonMain/commonTest Kotlin文件通过tree-sitter语法解析，0个ERROR/缺失节点；全部UTF-8/LF、无BOM、无尾随空白、末尾换行。
- `git diff --check -- app/src/commonMain app/src/commonTest` 通过。共享源码最大文件 `AccountStore.kt` 252行。
- `EnginePort.kt`、`app/build.gradle.kts`、32 `AccountLogoutTest.kt`、Android `SessionController.kt` 与实施前SHA-256相同；平台生命周期所有权未改。
- commonTest现有13例保留，更新旧“切profile丢弃身份”断言；新增21例，共34例：身份自动/手动/失效，官方可信注入，多profile凭据/设备隔离、分页、验证失败/到期回退，线路不可用拒选/实际connect参数/当前会话不迁移/目标不符断开/新transport，RTT时间与session失效、迟到probe丢弃，默认深色/偏好持久化/四导航/收藏与历史。
- **Kotlin类型检查、commonTest运行、Android/Windows/Wasm编译及390×844/1440×900截图未在本机执行，须由云端完成。** 本轮没有Git写操作、编译、代理调用、联系原型代理、启动云端任务或修改design-preview。
- 可重放静态检查：`C:/Users/HEI/.fastctx/world/conversations/codex-81f0bd88/scratch/validate40.py`；结果 `validation40-results.json`。其 `outside_scope_changes` 列出同工作区其他任务在实施期间产生的变化，不是本轮写入；本轮写入清单如下。

## 本轮文件清单

以下相对于 `Chenova-Oreach/app/src/`，共30个新增/修改文件；另外本报告。

已有文件修改：

- `commonMain/kotlin/io/github/chenming0v0/oreach/App.kt`
- `commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt`
- `commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt`
- `commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt`
- `commonMain/kotlin/io/github/chenming0v0/oreach/domain/Preferences.kt`
- `commonMain/kotlin/io/github/chenming0v0/oreach/domain/ServerProfiles.kt`
- `commonMain/kotlin/io/github/chenming0v0/oreach/ui/AccountScreen.kt`
- `commonMain/kotlin/io/github/chenming0v0/oreach/ui/Components.kt`
- `commonMain/kotlin/io/github/chenming0v0/oreach/ui/ConnectionScreens.kt`
- `commonMain/kotlin/io/github/chenming0v0/oreach/ui/Navigation.kt`
- `commonMain/kotlin/io/github/chenming0v0/oreach/ui/SettingsScreen.kt`
- `commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountStoreTest.kt`

新增文件：

- domain：`AccountState.kt`、`BackendClient.kt`、`DeviceLibrary.kt`、`Devices.kt`、`Identities.kt`、`Latency.kt`、`Routes.kt`，均在 `commonMain/kotlin/io/github/chenming0v0/oreach/domain/`。
- ui：`DevicesScreen.kt`、`FeatureCard.kt`、`MineScreen.kt`、`RouteCard.kt`、`SavedDevices.kt`、`Theme.kt`，均在 `commonMain/kotlin/io/github/chenming0v0/oreach/ui/`。
- commonTest：`IdentitySelectionTest.kt`、`LatencyTest.kt`、`MultiAccountTest.kt`、`PreferencesAndLibraryTest.kt`、`RouteSelectionTest.kt`，均在 `commonTest/kotlin/io/github/chenming0v0/oreach/domain/`。

## 新增共享接口与安全存储

- `AccountState.identities / pinnedIdentityId / servers / storedProfileIds / displayIdentity`；旧 `username/accountId/hasStoredToken` 保持只读访问，但由选中profile的实际身份计算。`AccountStore` 增加 `pinIdentity`、`refreshAccounts`、`loadMoreDevices`、`expireIdentities`，构造末尾可选时钟和官方profile。
- `ConnectionState.routes / latency / activeRouteName`；`EngineInfo.transport`；`ConnectionStore.updateRoutes/selectRoute/clearTargetLatency`，`connect(invitation, expectedPeerDeviceId = "")`。`EnginePort`、`SecretStore`签名不变。
- `IdentitySelection` 为纯状态选择模型，支持TS来源，但TS身份必须由后续真实tsnet响应接入，当前实际App不注入演示身份。
- `RouteSelection` 为纯线路选择模型；`ConnectionRoute.targetDeviceId` 支持按设备限制候选。后续引擎接线在 `Routes.kt` 和 `ConnectionStore.connect`，不能仅增加可选标签。
- 原key保持：`theme`、`server-profiles`、`profile-<id>`、`selected-profile`、`profile-sequence`。新增 `display-identity`、`expiry-<id>`（Unix秒）、`login-time-<id>`（Unix毫秒）、`device-library`（设备展示/历史）。profile与identity展示数据不包含token或密码；token只在请求时读取。

## 精确引擎交接需求（待主代理与35/42对齐）

截至本报告读取，core支持 `info/status/listen/connect/probe/disconnect/backend`，`tailscale` 仍返回unsupported；42正在新增native tsnet Snapshot/Peer/Measurement，但没有对共享EnginePort公开。以下是**待实现契约建议**，UI当前不会调用未存在的operation。必须同时实现、真实测试、公布capability后再开放相关选择。

### 1. 兼容既有操作与错误

保持 `backend` 请求 `{url,method,path,token?,fingerprint?,certificate_pem?,body?}`、当前OpenAPI响应；不得跨profile复用token/信任配置。建议HTTP401映射稳定 `unauthorized`、403映射 `permission_denied`、429映射 `rate_limited`，而不是全部 `unavailable`；共享验证失败当前会撤下该身份，但需要稳定错误以准确提示重新登录。设备列表仍为 `{items:[{device_id,display_name,platform,online,accepting_sessions,lease_expires_at,...}],next_cursor?}`。

`info` 继续含 `transport`、`capabilities.direct_udp/backend_api`；对未来正式接通的API增加布尔 `route_selection`、`tailscale_identity`、`device_connect`，旧字段缺失按false。共享层 `readInfo` 必须同步纳入新flag。既有 `connect {invite}` 仍按邀请直连，返回 `{status:"connected",session_id,peer_device_id,transport}`。本轮不会发送Rust `deny_unknown_fields` 不接受的 `route_id`。

### 2. Tailscale身份和线路发现

建议 `engine.request("tailscale", payload)` 使用明确 `action`：

- `{"action":"status"}` → `{logged_in:boolean, identity_id:string?, display_name:string, last_login_at:number?, login_url:string?, backend_state:string, local_addresses:[string], peers:[Peer]}`。
- `{"action":"login","control_url":string?,"hostname":string}` → 同status形状；未完成浏览器授权时 `logged_in:false` 和真实 `login_url`。授权后的轮询才将 `display_name` 写入 `LoginIdentity(source=Tailscale)`。原始auth key不能写入公开配置/日志/身份展示；需要auth key模式时由平台SecretStore临时读取，并增加单独受控字段。
- `{"action":"logout"}` → `{logged_in:false,...}`，停止隧道、清理tsnet状态/会话后才回应。
- `{"action":"probe","peer_id":string,"target_ip":string}` → `Measurement`。

对齐42现有 `Peer={id,name,addresses,online,path,rtt_ms?,measured_at?,measurement_state,derp_region?,target_ip?}`。**`measured_at` 为Unix毫秒**（已读取Go的 `time.Now().UnixMilli()`）；`path` 必须是实际 direct/derp/unknown，不把登录成功或分配地址当作路径已可用。`measurement_state` 明确unmeasured/success/unreachable/stale；`rtt_ms=null` 表示没有有效测量。DERP应携带真实region；到TS peer的探测不能替换应用加密probe RTT而不更改标签。新增稳定 `identity_id` 与成功登录时间用于持久化展示选择；本轮TS模型不接受任意手输显示名假装登录。

接线点：新增共享TS store，通过EnginePort消费status/login/logout，真实登录身份合并进 `AccountState.identities`，对应pin失效后回退。`AccountScreen` TS区接登录状态及真实授权入口；`availableRoutes` 仅从真实在线peer/path生成候选。

### 3. 多来源设备路线与实际拨号

建议新增 `routes` operation：

```json
{"target_device_id":"<目标设备ID>","sources":[{"profile_id":"<本地profile>","url":"https://...","token":"<从安全存储临时读取>","fingerprint":"<可选>","certificate_pem":"<可选>"}],"include_tailscale":true}
```

响应：

```json
{"target_device_id":"<目标设备ID>","generated_at":1795910400000,"routes":[{"route_id":"<引擎签发的短期不透明ID>","profile_id":"<可选>","source":"self_hosted","name":"家里实例","path":"relay","available":true,"reason_code":null,"expires_at":1795910430000,"latency":{"target":"device","target_id":"<目标设备ID>","measurement_state":"success","rtt_ms":12.5,"measured_at":1795910400000}}]}
```

source取official/self_hosted/tailscale/direct，path区分direct/quic/relay/derp，字段 `latency.target` 区分server/device。建议不可用项也返回稳定reason_code。route_id必须绑定目标、来源和授权有效期；引擎复核当前账号与真实能力，官方服务禁止返回relay。profile_id只用于映射共享显示，不是服务端身份授权。

建议扩展现有 `connect`（维持Android SessionController拦截同一operation）为：

```json
{"invite":"<可选完整邀请>","target_device_id":"<目标>","route_id":"<routes返回值>","verification_code":"<可选临时设备验证码>"}
```

要求至少有可验证的邀请或完整设备授权流程；验证码与账号密码/令牌区分。响应在既有字段上追加 `route_id/source/path`。引擎必须使用选中路线；失效返回 `route_unavailable/route_expired`，不悄悄回退其他路线。共享 `ConnectionStore.connect` 将选中的route_id、目标传入真实connect并比对返回route_id；`ConnectionState.activeRouteName` 及实际path以引擎结果为准。

新选择只改变下次connect；现有session继续原route。需要立即切换时由用户显式断开，再connect。对正在握手的选择变更仍使用发起时快照，保持32 Android Application scope与epoch迟到结果清理。

建议扩展 `status/probe` 返回 `route_id/path/peer_device_id/session_id`；probe包含 `measured_at`（Unix毫秒）与 `measurement_state`，可保持现有 `rtt_ms/message`。当前共享层在真实probe响应到达时打时间戳；拿到引擎测量时间后优先使用引擎时间并保留对象/session绑定。

### 4. 官方服务、实例显示名与媒体能力

主代理提供正式官方HTTPS origin和稳定profile id后，通过可选 `officialServer` 注入，登录流程复用现有backend。实例名称当前使用用户填写的profile.name；若TUI要提供默认名称，需在 `/v0/capabilities` 增加有文档的 `instance_name`，UI只在用户未起名时采用。当前OpenAPI没有该字段，未猜测字段或读取服务端私有配置。

本轮连接仍为真实加密通路诊断，媒体采集/解码/输入控制继续由实际capabilities决定；不以UI标签宣称已有画面。

## 云端验收命令与交接顺序

1. Oreach工作目录运行 `bash ./gradlew --no-daemon --stacktrace :app:desktopTest`（现有 `shared-ui-control2.yml`）或 `bash ./gradlew --no-daemon --stacktrace control2SharedCheck`。检查JUnit XML实际执行34例，尤其AccountLogoutTest三例、MultiAccountTest四例、RouteSelectionTest七例；不得仅以编译通过代替测试执行。
2. 根 `design-preview/` 工作目录运行 `bash ./gradlew --no-daemon --stacktrace wasmJsBrowserDistribution collectPreviewDependencies`（现有原型workflow）。共源srcDir直接消费本轮修改，未复制页面、未改原型。若原型模拟Engine仅返回旧backend fixture，需由原型负责人补真实形状的 `/v0/account`、`/v0/capabilities`、`/v0/devices` 和多档案token，演示数据始终留在design-preview。官方演示可用第三个可选参数注入模拟服务；不将演示逻辑写进commonMain。
3. 35/42稳定接口并由主代理接线后，云端生成真实绑定，走已有Android/Windows工作流：`bash ./gradlew --no-daemon --stacktrace :androidApp:assembleDebug :androidApp:lintDebug :androidApp:assembleDebugAndroidTest`；Windows按既有工作流构建/自检。重跑32取消注销/Activity重建、连接握手/停止迟到结果门禁。
4. 原型与实际App分别留证：390×844底部四导航/键盘/滚动/线路弹层及身份弹层，1440×900侧栏/协助双列，默认深色与持久化切换、未登录、在线/离线组、收藏/最近、不可用线路拒选、目标变更清除旧RTT。截图须标明演示；真实双服务器登录隔离、真实设备读取、probe与后续route_id影响拨号需要独立网络证据。
5. 主代理审阅本轮30文件与报告后再提交；同工作区的engine/native/workflow/scripts属于并行任务，请按各任务报告分别审阅。
