# 61：共享界面接入真实控制面、选线与内置 Tailscale

## 实施前方案（2026-11-29）

根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。根仓和 Chenova-Oreach 均为 dev2。已完整读取任务61、CLOUD-ONLY、UI-REQUIREMENTS、49/50/42报告，并核对 core/lib.rs、devices.rs、routes.rs、tunnel.rs、control_plane 的注册、租约、会话审批及传输实现，现有共享账号/连接/TOFU/UI和测试。

写范围仅 `Chenova-Oreach/app/src/commonMain/**`、`Chenova-Oreach/app/src/commonTest/**`，必要时同 app/build.gradle.kts（不更换版本），根目录只写本报告。保留现有深色 miuix、四导航、手机底栏/宽屏侧栏、身份优先级和置顶、主题偏好、近期/收藏、未登录空态与公钥换钥确认。

基线39个共享文件与构建文件为 UTF-8/LF，无 CRLF/孤立 CR；限定范围 git diff --check 通过。基线哈希：`C:/Users/HEI/.fastctx/world/conversations/codex-81e76775/scratch/baseline61.json`。

1. 新增共享控制面合同解析和请求适配。AccountStore 保留后端登录取得 a1_ 账号令牌并按 profile 安全存储，随后 control_plane.register 注册本机；刷新用 status/list/sessions，控制面快照与登录身份分别保存。注册名称和平台由受信平台可选注入，未注入时提供明确用户选择并持久化，禁止猜测平台。退出、改证书与移除配置调用 profile logout。
2. routes 由引擎签发不透明 route_id，严格绑定目标、来源/profile、expires_at；真实服务器 HTTPS 延迟标明 server，设备 probe/ping 标明 device。显式选择失效不回退。保留手动邀请诊断入口；不拼造控制面 route_id。
3. 增加监听授权窗口、待审批会话和关闭/撤销入口。批准绑定 profile_id/session_id/expected_revision/expected_peer_public_key/user_confirmed/idempotency_key，只接受当前 core 支持的 diagnostic_echo；保留本地 TOFU 并阻断未确认换钥。
4. Tailscale 独立共享 store：initialize/snapshot/login_interactive/login_auth_key/logout/ping；显示真实 display_name/logged_in、peer 与测量对象。授权 URL 显示为可复制文本；未配置可信原生入口显示具体错误。TS 端口必须由用户提供，不假设媒体 manager58 可用。
5. 区分 awaiting_approval、connected（诊断通路）、transport_ready（TS 通路）；没有 Streaming 或媒体成功伪状态。平台与媒体待接线精确记入最终报告。
6. 共享测试使用真实 JSON 结构的 EnginePort fixtures 验证账号隔离/退出、注册、路线过期/来源错误、审批绑定、TS登录与媒体未ready；不把 fixtures 当端到端证据。所有 Kotlin/应用编译及运行测试只在真正云端执行；本机仅做静态源码解析、文件校验与 diff 检查。

不执行 Git 写入/推送、不联系或派遣代理，不修改 design-preview、平台入口、Manifest、engine/native 或其他任务文件。

## 实施与验证结果

共享源码实现与本机静态验收完成，等待主集成方云端编译、运行测试与平台装配。新增25个共享测试方法，原51个全部保留，合计76个；尚未执行 Kotlin 测试或应用编译，不能将本报告理解为端到端连通或媒体运行通过。

共修改/新增32个共享 Kotlin 文件和本报告。没有修改 app/build.gradle.kts；没有更换任何依赖版本。两仓仍为 dev2，无 Git 写入、推送、代理联系或派遣；所有 shell 经 fastctx on hei1491。

### 最终文件全路径

| 完整路径 | 实现 |
|---|---|
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt` | 共享 store 装配、控制快照刷新、TS身份及历史接线，保留四导航与深色偏好 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountControl.kt` | 注册复用、设备分页、控制会话快照 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountState.kt` | 本机信息、profile控制状态和撤销后暂停注册 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt` | 登录注册、按profile退出/撤销/监听、恢复与TS展示身份 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt` | awaiting_approval与transport_ready；活动线路字段 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt` | 真实选线连接、来源核对、审批与TOFU、取消及probe绑定 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ControlPlaneClient.kt` | 按实际core字段封装control_plane及approval payload |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ControlPlaneModels.kt` | 注册/租约/会话解析与profile、版本、授权绑定 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ControlSessionStore.kt` | 审批弹层状态、明确确认、拒绝与关闭 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt` | 稳定错误码与面向用户的说明 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/Latency.kt` | 测量目标、route/session绑定及原生stale状态 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/PeerTrustStore.kt` | 审批公钥与预期profile/session内存绑定，安全存储格式不变 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/RouteDiscovery.kt` | routes真实JSON合同、来源与目标校验 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/Routes.kt` | 不透明ID、30秒到期、显式选择不回退 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ServerProfiles.kt` | 本机注册撤销后的持久暂停标记 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/TailscaleState.kt` | 原生登录、身份、peer与Measurement解析 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/TailscaleStore.kt` | initialize/snapshot/login/logout/ping与具体装配错误 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/AccountScreen.kt` | 实际本机名称/系统、注册状态与账号操作 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/ConnectionScreens.kt` | 设备ID查线、TS端口、诊断状态与待媒体说明 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/ControlSessionsPanel.kt` | 限时监听、收到/发出的会话、审批确认和关闭原因 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/DevicesScreen.kt` | 设备详情中的显式撤销确认 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/RouteCard.kt` | 当前连接与下次选择分离、到期/来源/测量目标 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/TailscalePanel.kt` | 真实身份、可复制授权URL、Auth Key输入、peer测速与选择 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountLogoutTest.kt` | 保留原3个取消退出用例并适配control_plane.logout |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountStoreTest.kt` | 保留原账号/证书测试并适配control_plane请求 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ControlAccountTest.kt` | 新增6例：注册字段、复用、隔离退出、取消、撤销暂停和缺配置 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ControlApprovalTest.kt` | 新增6例：明确确认、版本/身份失效、权限、拒绝/关闭、TOFU、握手绑定 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ControlFixtures.kt` | 真实JSON结构的共享EnginePort夹具 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MultiAccountTest.kt` | 将设备与会话夹具迁移到真实control_plane分支，保留原断言 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/RealRoutesTest.kt` | 新增6例：选线、过期、来源、迟到响应、连接核对与profile pin |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/RouteSelectionTest.kt` | 原不可用来源断言适配注册说明，保留全部方法 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailscaleControlTest.kt` | 新增7例：登录状态、配置失败、Auth Key/ping/logout、transport_ready、测量与身份恢复 |

### 用户流程与状态

- 登录仍通过 `backend POST /v0/auth/login` 获取账号令牌，密码提交后清空，不写入持久化；`ProfileRepository` 使用平台 `SecretStore` 的 `profile-<id>` 键保存令牌。随后先读 core 已有注册；若尚未登记，携带账号令牌调用 register，校验返回本机 device_id 和 account_id。设备令牌继续只在 core 中管理。
- 首次注册前输入真实设备名称并选择实际 Windows/Android；可由平台通过新增可选参数 `OreachApp(..., localDevice = LocalDevice(name, platform))` 注入。没有用屏宽猜测操作系统。名称和系统存入 `control-local-device`。
- 页面重建、每分钟账号校验优先复用 core 已有注册，避免重注册撤销活跃会话。每4秒读取 core 的 status/sessions 内存快照；邮箱网络轮询、租约续期仍归 core。手动刷新设备或分钟刷新调用 list，cursor 原值通过 JSON 传入，由 core 编码。
- 退出按 profile 调用 control_plane.logout；`remote_revocation=pending` 明确显示服务器撤销处理中，避免重复调用旧 token 的账号logout干扰core撤销顺序。core没有登记时，用已有backend账号logout补撤销。协程取消时以NonCancellable补做core本地清理并清除本地令牌，保留其他profile登录。修改证书/移除配置也先关闭对应core注册。
- 本机revoke后记录 `registration-paused-<id>`，定时刷新和页面恢复不会偷偷重新登记；用户明确点击“验证账号并注册 / 刷新设备”才恢复注册。撤销其他设备等待core的真实返回。证书TOFU与换钥确认、公钥存储命名空间、近期/收藏仍保留。
- 设备选择后查询真实routes；输入ID时可点击查询。显示来源、path、reason_code、目标和测量状态。可连接ID只从引擎返回读取；查询前的“direct”等值是手动邀请入口标签，不写入connect.route_id。刷新得到新ID后，原显式选择保持失效直到用户重新选择。
- connect仅发送选中的route_id、同一target_device_id与bind_addr；需要pin时按实际线路profile读取。返回值再次核对route_id/source/profile_id，错误关闭原生连接。当前会话线路与“下次连接”选择分开展示。
- 监听窗口为显式120秒。审批弹层展示服务器、session_id、发起者device_id/public_key、权限；确定后绑定revision、公钥和user_confirmed。确认期间profile退出或会话变化就失效。已保存公钥变化先阻断，沿现有重新配对确认流程放行；认证后仍需用户点击记住。随后status的session_id和profile_id也必须符合批准对象。
- 拒绝/关闭使用会话自身profile，不使用当前展示身份或当前服务器标签。面板解释pending/accepted/rejected/closed/expired、监听期限、租约及device_revoked/account_suspended等关闭原因。accepted仅标记已批准，实际连接状态独立。
- TS仅调用内置接口；initialize没有库路径等远程可控参数。页面重建后重复initialize遇到invalid_state会读取snapshot。真实logged_in、Running、display_name共同决定登录身份；授权URL仅以可复制文本显示，不作为登录成功。Auth Key提交后清空，不进入状态/安全存储。单peer ping失败标记该peer不可达，保留已验证登录。
- 展示身份仍为官方 > 自建 > TS，同类按最近登录，可置顶；TS置顶在启动时等待真实快照，不提前清除。账号展示身份与线路选择独立。
- `connected`表示Ornova诊断通路；`transport_ready`表示TS socket就绪，要求`media_ready=false`。UI没有生成Streaming状态，也没有调用媒体manager58。TS使用伙伴提供的真实端口与UDP/TCP选择，未填端口时core返回不可用原因，不填写假端口。

### 已接接口和精确字段

JSON仍经现有 `EnginePort.request(operation, payload)` 透传。

| operation / op | UI发送字段 | 消费/核对的返回字段 |
|---|---|---|
| backend / login | url、fingerprint?、certificate_pem?、method=POST、path=/v0/auth/login、body.username/password | access_token、token_type=Bearer、expires_at、account.username/account_id |
| control_plane / register | source={profile_id,url,fingerprint?,certificate_pem?}、token、display_name、platform=windows/android | profile_id、source、origin、server_instance_id、account.account_id、device.device_id、registered、expires_at、lease、listening_until、polling_until、sessions、error.code |
| control_plane / status、sessions、list | profile_id；list另可带cursor | status公开注册快照；sessions.items；list.items及next_cursor，设备online/accepting_sessions/lease_expires_at |
| control_plane / listen、stop_listening | profile_id；listen_window_seconds=120仅listen | listening_until、lease/lease_expires_at、update_pending；随后刷新status |
| control_plane / accept | profile_id、session_id、expected_revision、expected_peer_public_key、user_confirmed=true、idempotency_key、bind_addr | session_id、state=accepted、revision、initiator/target、requested_grant、wire_version、expires_at |
| control_plane / reject、close | reject: profile_id/session_id/expected_revision/idempotency_key；close: profile_id/session_id/reason=user_cancelled | 后续status/sessions提供真实新状态 |
| control_plane / logout、revoke | profile_id；revoke另带device_id | logged_out/revoked、remote_revocation=pending |
| routes | target_device_id、sources（同注册信任配置，无token）、include_tailscale、tailscale_port?/tailscale_network?、invite? | target_device_id、generated_at、routes[].route_id/expires_at/available/source/profile_id/name/path/grant/reason_code/latency |
| connect（选线） | route_id、target_device_id、bind_addr、expected_peer_public_key? | status、route_id/source/profile_id、Ornova认证字段；TS另有peer_id/transport/media_ready=false |
| connect / listen（邀请诊断） | 保留invite或bind_addr/advertise_addr与TOFU pin | 保留ornova/0.2、quic-v1、peer_public_key、session_id/device_id核验 |
| probe | message | message、rtt_ms；选线连接要求route_id/session_id/peer_device_id/target=device/measured_at匹配 |
| tailscale / initialize、snapshot、login_interactive、logout | op | logged_in、display_name、login_url、backend_state、local_addresses、peers |
| tailscale / login_auth_key | op、auth_key | 同Snapshot |
| tailscale / ping | op、peer_id、timeout_ms=10000 | path、rtt_ms、measured_at、measurement_state、target_ip |

routes.generated_at/expires_at/latency.measured_at为Unix毫秒；控制面租约、会话expires_at、listening_until为Unix秒。测量区分server（HTTPS）与device（probe/TS disco），保留unmeasured/ok/success/unreachable/stale语义；旧目标RTT不继承。

### 静态验证证据与云端入口

本机实际完成：

1. tree-sitter Kotlin解析全部52个共享源码/测试文件，ERROR与缺失节点为0。此项是语法解析，不是Kotlin类型检查或Compose编译。
2. UTF-8/LF、无BOM/孤立CR/尾随空白、末尾换行；限定范围git diff --check通过。
3. 保留原51个测试方法，新增25个，共76个；按core真实结构核对注册/线路/审批/TS字段。夹具不代表真实后端、网络、平台或媒体运行。
4. 主题、四导航、主题偏好、设备库、EnginePort与app/build.gradle.kts的SHA-256与任务开始基线一致。最大共享文件ConnectionStore为447行，新增模型/解析/store/UI分模块。
5. 人工复核取消退出、页面恢复注册复用、源/目标/到期绑定、审批TOFU、已撤销注册不自动恢复、TS身份与测量、transport_ready无Streaming。

静态脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-81e76775/scratch/validate61.py`。
结果与完整哈希：`C:/Users/HEI/.fastctx/world/conversations/codex-81e76775/scratch/validation61-results.json`。
静态输出：`C:/Users/HEI/.fastctx/world/conversations/codex-81e76775/scratch/static61-output.json`。

主集成方在真正云端完成原生绑定生成后，于Oreach工作目录执行已有入口：

```bash
bash ./gradlew --no-daemon --stacktrace control2SharedCheck
# 或同一共享测试目标：
bash ./gradlew --no-daemon --stacktrace :app:desktopTest
```

保留JUnit XML及实际执行数量（源码76例），再执行Windows/Android应用编译、真实双端注册/监听/审批/选线/取消/退出、TS登录与peer探测。云端截取390×844和1440×900真实共享UI及交互证据，核对新面板滚动、弹层、深色默认和主题恢复。按49报告使用真实HTTPS双引擎与42 testcontrol环境验控制面/TS；本任务没有推送或触发云端运行，运行结果待集成阶段提供。

### 待接线与精确合同差异

1. **平台请求并发是当前现实集成阻塞。** `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopEnginePort.kt` 的request持有synchronized(monitor)直到native.request返回；`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/NativeEnginePort.kt` 也在整个request期间持Mutex。core控制面connect最长等待85秒，期间status、disconnect、logout会排队。共享层已发送独立status/取消请求并在迟到结果后再次清理，但快速取消、等待审批状态与其他profile刷新需要平台缩小锁作用域，保持原生句柄生命周期保护并允许core支持的并发请求。需云端验证取消延迟与页面销毁竞态；本轮未改平台文件。
2. **官方与TS可信配置由平台启动装配。** 最新 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/lib.rs` 已有configure_platform_official(origin)和configure_platform_tailscale(library_path,state_dir,hostname,control_url)，由trusted.rs转入core。平台需调用匹配版本生成的绑定，官方UI注入profile与core受信origin一致，TS使用安装路径/私有身份目录；Android initialize前还需真实network_state并在变化时更新。当前共享initialize只发送op，缺配置显示permission_denied等具体说明。
3. **媒体入口后续装配。** core/49仍只在控制面创建并批准diagnostic_echo，TS只提供transport_socket。本轮UI拒绝批准media_session，不调用media.*。需主集成方按58最终合同完成media授权、offer/answer、平台渲染及输入生命周期后再增加媒体入口与真实Streaming状态。不能把现有connected/transport_ready复用成媒体完成。
4. **若后续开放媒体审批，core字段需要同步。** 当前 `engine/core/src/devices.rs` 的Accept JSON没有expected_grant；`control_plane/signaling.rs`决定请求只发送expected_revision，`control_plane/material.rs`限定diagnostic_echo。后端最新openapi的accept有expected_grant并要求media_session显式同意。当前诊断路径不需新增字段；媒体接线时必须补上述精确差异，不能在当前JSON中提前发送未知字段。
5. **不可用官方路线的来源标签差异。** 当前 `engine/core/src/routes.rs` 在HTTPS来源失败分支统一返回source=self_hosted，即使profile原来是official；共享层对可连接线路严格核对source，对不可用项展示真实返回及reason_code。后续core可让失败项保留真实可信source，避免官方失败项显示自建标签；不可用项不会产生可拨ID。
6. **撤销完成追踪字段尚缺。** logout/revoke只给remote_revocation=pending，core没有后续查询撤销任务结果的JSON入口。本轮明确显示处理中，不伪造服务器已完成。如需终态回执，应由core新增撤销任务状态及查询合同。
7. **可选平台本机信息注入。** `OreachApp`末尾新增默认null的LocalDevice参数，现有平台调用源兼容；平台可注入真实名称/windows或android以省去用户首次选择。当前用户明确配置后即可走注册流程，未注入时不虚构名称/平台。

本报告供主集成方收到并close后整合；本轮不联系其他代理。
