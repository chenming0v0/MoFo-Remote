# 71：共享正式媒体申请、审批与状态界面

## 实施前方案与基线

2026-11-29。工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`。完整读取任务71、CLOUD-ONLY、UI-REQUIREMENTS、report61/65、report58及冻结media-v1合同；核对共享连接、选线、审批、身份存储、导航页面、原测试，以及65媒体授权、58管理器请求/事件和66/67现有平台入口源码。

原逻辑：routes/connect默认diagnostic_echo；共享审批拒绝media_session；connected只表示诊断；TS transport_ready没有媒体授权。65已提供显式media_session及media_authorized，58只有真实FramePresented才能推进Streaming。66/67当前独立媒体入口仍需适配共享port，不能拿手动邀请授权编号替代控制面route_id。

基线52个共享文件、76个测试方法，UTF-8/LF，无BOM、CRLF或孤立CR；限定范围git diff --check通过。哈希与原测试方法清单：`C:/Users/HEI/.fastctx/world/conversations/codex-2e1d5f46/scratch/baseline71.json`。

1. 通过带默认值的grant参数扩展旧选线/连接入口，正式界面显式查询media_session、选线、点击确认后connect(user_confirmed=true)。校验grant、route/profile/peer/session/role，保留诊断调用默认行为及76个旧用例。
2. 审批确认展示实际peer、公钥、用途和来源；accept发送expected_grant，媒体接入能力通过可选store/port注入，未装配时给出不可用原因；诊断审批继续独立。
3. 新增类型明确的共享媒体port、授权/操作/状态模型、事件和快照解析及生命周期store。原生Surface/Canvas、系统权限、可信transport交接和host/client启动由平台实现；common不持原生地址。媒体状态来自真实manager，授权、配对、等待首帧、Streaming、HostActive、Stopping和Closed分开。
4. 取消先并发interrupt/撤销再等启动回收；stop busy/失败保留授权、目标和平台资源，只有Closed且平台release成功才允许重试新会话。账号退出/授权终结触发撤销。音量、输入、全屏按平台实际能力启用。
5. 四导航保持顺序与账号优先级，媒体状态/挂载在导航外保持稳定；设备点击进入正式远控，手动邀请诊断收进高级入口。保留miuix深色、渐变卡片及线路延迟语义。
6. 增加状态级测试，覆盖明确批准、错误grant/peer、取消并发、首帧、退出撤销、busy保留及事件上下文。仅本机静态解析/格式/hash，编译与runner仅云端；不Git写入、不修改平台/core/ffi/Gradle/原型、不联系或派遣代理。

## 实施结果

限定范围实现及本机静态复核完成。共19个共享源码/测试文件发生变化（12个既有文件、7个新文件），另更新本报告。原76个测试方法及16个原测试文件保持原样，新增18个状态测试，合计94个。59个共享Kotlin文件tree-sitter解析无ERROR/缺失节点，UTF-8/LF、无BOM/CR/尾随空白、末尾换行检查及限定范围git diff --check通过。主题、四导航定义、EnginePort、账号/身份优先级、设备库等8个共享基线文件哈希未变。

本轮未执行Kotlin类型检查、Compose编译或测试runner。现有GitHub `shared-ui-control2.yml`只checkout远端ref，没有上传工作区补丁入口；本轮禁止Git写入/推送，因此没有用旧ref的运行结果充当本轮验证。下述云端验证由主集成方收到本报告后统一执行。

### 实际行为

- 设备卡点击直接进入正式远控，设备详情/收藏/撤销有独立按钮。目标选定后查询`requested_grant=media_session`，线路卡仍使用真实不透明ID、到期及server/device延迟。确认框固定设备与route ID，刷新或换线后不能将旧确认用于新线路。
- 用户明确点击发送后，connect同时发送media_session与user_confirmed=true。媒体仅接受official/self_hosted的已批准Ornova路径；TS transport_socket不能提升为媒体，真实unsupported显示不可用。原默认diagnostic_echo、TS诊断与手动邀请入口保留在高级诊断区。
- 收到媒体请求显示服务器、实际设备、公钥、用途与版本；accept显式expected_grant=media_session，绑定revision/peer/profile/session。批准返回及随后握手再核对grant、双方peer、session、profile与role。缺少平台host流程不能批准媒体；诊断默认调用继续工作。
- media_authorized只进入媒体授权状态，不等于Streaming。平台start返回OperationAccepted，common读取同Engine的media.snapshot/events。ConnectionStarted、解码统计或单独streaming阶段名不能造成首帧成功；只有FirstFramePresented，或真实snapshot的frames_presented>0及呈现时钟，允许播放状态。HostActive独立显示本机共享。
- 四导航共用请求/审批提示及媒体状态卡。客户端挂载点位于导航分支外，切换导航仍保留同一资源槽。PIN来自平台当前session/attempt的四位数字，默认隐藏，仅配对时可查看；提交不等于配对验证完成。权限说明、音量、输入、全屏依真实平台能力显示或禁用。
- 取消待审批先disconnect，再cancel/join迟到结果并最终清理。媒体停止并发调用平台interrupt与core disconnect，再等start返回、media.stop、快照Closed、平台release。busy、超时或注销失败保留authorization/target/平台所有者，并允许重试停止；资源未释放不允许新连接或角色切换。
- 账号失效、对应profile撤销及会话关闭触发停止；其他账号选中不影响当前会话。UI退出回调交Application级平台所有者继续停止，避免Compose scope取消后无人回收。原生线程/Surface/输入回调安全仍由平台执行。

## 精确共享接口及兼容性

所有下面的Kotlin类型在`io.github.chenming0v0.oreach.domain`，挂载类型在`io.github.chenming0v0.oreach.ui`。

```kotlin
@Composable
fun OreachApp(
    engine: EnginePort,
    secrets: SecretStore,
    officialServer: ServerProfile? = null,
    localDevice: LocalDevice? = null,
    mediaPlatform: MediaPlatformPort? = null,
    mediaContent: MediaContent? = null,
)
typealias MediaContent = @Composable (MediaUiState, Modifier) -> Unit

// 枚举wire：Diagnostic="diagnostic_echo"；RemoteControl="media_session"。
enum class SessionPurpose { Diagnostic, RemoteControl }
enum class MediaRole { Client, Host }
data class MediaAuthorization(
    val routeId: String, val profileId: String, val sessionId: String,
    val peerDeviceId: String, val peerPublicKey: String,
    val role: MediaRole, val generation: ULong, val expiresAt: Long,
)
data class MediaTarget(val mediaId: ULong, val generation: ULong)

interface MediaPlatformPort {
    val state: StateFlow<MediaPlatformState>
    suspend fun start(authorization: MediaAuthorization): String
    suspend fun interrupt(authorization: MediaAuthorization)
    suspend fun release(authorization: MediaAuthorization)
    fun onUiDetached(authorization: MediaAuthorization?)
    suspend fun setVolume(target: MediaTarget, percent: Int)
    suspend fun setInputEnabled(target: MediaTarget, enabled: Boolean)
    suspend fun setFullscreen(target: MediaTarget, enabled: Boolean)
}
```

`OreachApp`末尾两个参数默认为null，原Android/Desktop/Demo调用源兼容。未注入port时不提供媒体假成功。ConnectionStore构造末尾新增`media: MediaStore? = null`，原位置参数顺序保留。原`discoverRoutes(target, port="", network="udp", invite="")`末尾新增`purpose: SessionPurpose = Diagnostic`；原`connectTarget(target)`末尾新增`purpose: SessionPurpose = Diagnostic, userConfirmed: Boolean = false, expectedRouteId: String? = null`。媒体入口调用：

```kotlin
connections.discoverRoutes(deviceId, purpose = SessionPurpose.RemoteControl)
connections.selectRoute(engineRouteId)
connections.connectTarget(deviceId, SessionPurpose.RemoteControl,
    userConfirmed = true, expectedRouteId = confirmedRouteId)
```

只有可见用户确认后调用第三行。审批由现有`ControlSessionStore.requestApproval(session)`→确认弹层→`confirmApproval()`完成。新增`LinkPhase.MediaAuthorized`，平台或Demo如有穷举when须补此分支；它不表示首帧。

### 平台port状态与方法要求

`MediaPlatformState`完整字段及默认值：

| 字段 | 类型/默认 | 平台来源与语义 |
|---|---|---|
| clientAvailable / hostAvailable | Boolean=false | 已安装相应真实角色流程，并能发起必要系统授权；不是媒体成功标志。没有桥接能力必须false |
| clientReason / hostReason | String，默认平台未接入说明 | 可用性原因，提供脱敏中文说明 |
| permissionHint | String?=null | 实际系统权限等待/拒绝/撤销说明 |
| pairingPin | String?=null | 当前可信本地配对attempt的四位PIN，不能从设备名或ID生成，不写日志/持久化 |
| pairingSessionId / pairingAttemptId | String?=null | PIN绑定的当前认证session和attempt，结束/取消立即清空 |
| volumeAvailable / inputAvailable / fullscreenAvailable | Boolean=false | 仅已实现对应真实控制时为true；无操作能力不要开启按钮 |
| volume | Int=100 | 实际本地播放音量0..100 |
| inputEnabled / fullscreen | Boolean=false | 已成功应用的真实开关状态 |

- `start(auth)`：在后台核对同Engine当前`AuthenticatedSessionRef`的route/session/peer/grant，角色与generation必须一致。独占领取65的RouteTransport并完成真实平台适配，返回58原样OperationAccepted JSON（schema_version、operation_id、media_id、generation）。只调用一次；不得把DTO本身当授权，不得重新建另一个独立邀请会话。
- host：65 `Engine.take_media_transport(routeId)`；`incoming.take(timeout, cancellation)`；57 `GameStreamProxy::new_quic_readers(session, lease, requirements, acceptor, datagrams)`；安装真实host/HostHooks/route/close_transport后请求`media.host.prepare`。Android先真实Projection/必要系统权限，capture_id只由本机登记获得。
- client：等待同manager `received_offer()` / FFI `media_offer()`；然后领取唯一incoming并装配真实client/route/sinks、登记真实Surface；请求`media.client.start`，offer逐字段使用可信读取结果，surface_id仅本机取得。start不能等待首帧再返回，返回OperationAccepted后common开始轮询。
- `interrupt(auth)`：与start并发、快速幂等，唤醒系统授权、offer、配对与启动等待；不得排在start使用的锁后。关闭输入必须ReleaseAll。common同时发送disconnect撤销授权；平台还应撤销自己的等待与资源使用。
- `release(auth)`：成功意味着已停止/join并完成Surface/capture/窗口登记注销，才允许销毁壳窗口/放弃所有者。若start已经分配media_id但返回失败，平台仍须持有该编号，在release中补做stop/Closed/join。busy抛出可识别错误并保留所有者，common保留同一auth/target再次调用。
- `onUiDetached(auth?)`：同步只向Application级任务投递，立即返回；即使auth=null也须取消可能仍在等待批准的connect。任务按interrupt/disconnect/等待启动/media.stop/Closed/release执行，busy保留对象，UI重新进入前不能宣告available或覆盖未回收实例。
- 三个控制方法由common串行派发并核对当前target，平台仍须与停止并发安全。输入关闭、失焦、停止发送ReleaseAll；输入只走当前媒体上下文的media.input，确认accepted_count等于整批数量。音量在真实播放链路实现；没有合同支持时volumeAvailable=false。全屏由平台调整自有窗口/Surface，不在common处理原生句柄。
- `MediaContent(state, modifier)`在拿到`state.authorization`后即可创建真实窗口/Surface，不要等待`state.target`再挂载，否则client.start等待Surface会互锁。平台owner跨重组保持稳定；只在release成功后销毁，挂载callback不能依据Stopping提前释放。

### 66/67当前实际接缝

只读核对的`engine/ffi/src/assembly/api.rs`提供`media_authorization_start(role, expected_peer_key, user_confirmed, invitation, advertise_ip)`和`media_start_authorized(authorization_id, options, surface_id)`，其中authorization_id来自独立邀请流程。65的`take_media_transport(route_id)`、`authenticated_session()`目前为可信Rust接口；控制面已经authorize过，不能再调用install_approved_media/authorize_media重复授权。**平台需要新增或接入可信控制面route接管桥，并用上表实现MediaPlatformPort**。本任务未修改这些平台/FFI文件；默认null模式准确保持不可用。

PIN方面，冻结`MediaEvent`只有pairing_armed(attempt_id)/pairing_completed，不包含PIN。平台如要显示PIN，需从本地可信配对所有者提供当前attempt视图；取不到时保持null，common不生成占位数字。音量亦没有冻结media.volume操作，须接真实平台音频控制或保持禁用。

## common实际请求合同

| operation | 发送/读取要点 |
|---|---|
| routes | 原sources、target_device_id、include_tailscale + requested_grant=media_session；读取不透明route_id、source/profile、grant、expires_at、真实latency |
| connect | route_id、target_device_id、bind_addr、可选expected_peer_public_key、requested_grant=media_session、user_confirmed=true |
| control_plane accept | profile_id、session_id、expected_revision、expected_peer_public_key、expected_grant（媒体为media_session，诊断为diagnostic_echo）、user_confirmed=true、idempotency_key、bind_addr |
| status/connect返回 | media_authorized、grant=media_session、media_ready=false、role、generation、route/profile/control_session/session/peer、公钥、protocol=ornova/0.2、transport=quic-v1、expires_at |
| media.snapshot | {schema_version:1, media_id, generation}；严格核对context media/wire/session/generation与role，解析phase/statistics/error |
| media.events | {schema_version:1, after_seq, max:128}；next_after_seq分页，gap刷新当前活动snapshot，上下文不符的旧ID事件不进入新会话 |
| media.stop | MediaTarget；返回OperationAccepted并继续等snapshot Closed，失败保留状态 |
| disconnect | 快速取消待审批、授权和传输；与platform interrupt并发，不能全局串行排在connect/start之后 |

media_id/generation/operation_id/event seq均用ULong及JSON整数，不经过Double。expires_at沿65使用Unix秒，routes期限及延迟时间沿61使用Unix毫秒。没有新增原生地址字段或FFmpeg调用。

## Demo精确适配要求

70/原型维持外框“演示”，并按`OreachApp(..., mediaPlatform = demoPort, mediaContent = demoContent)`注入独立Demo实现。原调用不注入也继续编译，显示媒体未装配。

1. DemoEnginePort的routes读取requested_grant，媒体返回media_session而非diagnostic_echo；connect必须检查user_confirmed及所选route/target，返回上述完整media_authorized字段，media_ready=false。
2. accept检查expected_grant、revision、peer并返回相同grant的真实结构会话fixture。host随后status给role=host，client给role=client；不可将accepted直接映射Streaming。
3. demoPort.start返回完整OperationAccepted，再由DemoEnginePort提供media.snapshot/events。演示首帧必须作为明确标识的演示步骤投递first_frame_presented，或统计呈现计数+时钟；初始WaitingForFrame、取消、错误、stop busy、Closed都须可复现。
4. demoPort实现并发interrupt、release重试和onUiDetached；state的控制开关只有演示实现实际处理后更新。Demo画布在mediaContent中明确显示“演示画面”，不能作为真机媒体验收证据。

## 云端预期测试与待验状态

在真正GitHub托管runner整合本工作区后，于Chenova-Oreach执行：

```bash
bash ./gradlew --no-daemon --stacktrace :app:desktopTest
# 集成入口亦可使用现有 control2SharedCheck。
```

保留JUnit XML与执行数量，预期94个（原76+新增18）。新增测试覆盖：媒体显式请求与同意、审批grant/peer/revision绑定、错误grant/peer/role、审批回包篡改、未确认授权状态、待审批取消、确认route变更、TS不可升级；首帧与普通连接/统计区分、旧context/停止迟到事件、权限等待取消、stop busy及平台release busy保留、所属账号退出撤销、UI销毁交接、ULong极值、事件分页/gap、HostActive独立语义。

| 项目 | 当前状态 | 云端验收 |
|---|---|---|
| Kotlin/Compose类型及编译、94个状态测试 | 待验 | shared-ui-control2及实际JUnit结果；静态解析不替代编译 |
| Android/Desktop MediaPlatformPort + 控制面可信接管 | 待平台整合 | 实现上述桥，确认start不重复authorize/不抢第二个QUIC读者 |
| 平台取消并发与页面退出 | 待验 | connect/start/权限等待时立即取消；compose销毁仍完成join；busy重试后才销毁HWND/Surface |
| 四导航及视觉 | 待验 | 390×844、1440×900共享UI截图；深色/主题恢复、滚动/弹层、全局审批提示与媒体挂载切页稳定 |
| 真实双端媒体 | 待验 | Windows↔Windows/Android四方向明确请求、审批、系统权限、真实首帧、音频、输入反馈、全屏、停止与重复连接 |
| TS媒体 | 合同当前unsupported | 需后续双方业务批准/可撤销lease/角色generation与可信offer通路；不使用transport_socket替代 |
| 媒体期限/续期 | 沿65实际合同 | 当前接入仍按授权期限撤销；69后端续期需后续core/平台共同接入后另验 |

## 本轮精确文件清单

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ControlPlaneClient.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ControlSessionStore.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaPlatformPort.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaState.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/PeerTrustStore.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/RouteDiscovery.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/ConnectionScreens.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/ControlSessionsPanel.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/DevicesScreen.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/MediaControls.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/RouteCard.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MediaAuthorizationTest.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MediaFixtures.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MediaLifecycleTest.kt`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/71-shared-media-controls.md`

静态验收脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-2e1d5f46/scratch/validate71.py`。完整哈希、文件及测试计数结果：`C:/Users/HEI/.fastctx/world/conversations/codex-2e1d5f46/scratch/validation71.json`。

签名：小辰 / 任务71共享媒体界面，2026-11-29。实现与静态复核完成；平台兼容接线、云端编译和运行状态按上表交接。全程shell仅fastctx on hei1491，无Git写入、代理派遣或联系。
