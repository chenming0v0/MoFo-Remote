# 240：高保真 UI 真实状态、动作合同与正式根入口

日期：2026-12-01。工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui`。分支：`codex/prototype-parity-20261201`。基线：`53cd29d`。本组提交：`4dd9306a74e225e2f4dfe842a4ec3e2804bcbabf`。实际提交父节点：`7d7b1db52b3d80a5c3aba7a766c7f4d4a598e69b`（包含并行组已完成提交）。

## 1. 完成情况

A组已将正式 Android/Windows 根及旧 OreachApp 装配统一到 UiRuntime；两端模型默认空身份、空设备、空线路，真实 store 投影替换样例。旧页面字段保持源码兼容，登录状态只读真实身份；旧页面向服务器列表写入的是脱离真实状态的副本，不能据此创建有效 profile 或身份。

当前已接通：真实账号/设备/身份/线路/本机注册状态投影；三态主题保存及系统主题解析；身份偏好与线路选择；模型连接入口调用真实 connectTarget；断开交给 ConnectionStore/MediaStore；Android 原有 MediaProjection、权限和 AndroidMediaContent 保留；Windows 使用实际 WindowsMediaContent/独立画面所有者，产品标题栏接真实最小化、最大化/还原、关闭与拖动。DesktopModal 的31个字段均为 mutableStateOf。两端协助开关兼容setter已改为真实Listen动作，桌面无平台实现的prefs setter返回不可用。

动作合同覆盖已有 domain 能力，但 **B/C 页面的登录、添加服务器、协助等旧按钮回调尚待逐项替换**。这些页面仍含旧的“成功”toast、示例扫码/粘贴、局部字段修改和旧选线路拼接；A组不越界改业务页面。本报告第5节逐文件列出接法。不能将本提交宣称为完整业务或远控交互闭环。

会话挂载在实际媒体授权出现后显示真实状态，只有 Streaming + firstFrame 才表示首帧成功。默认挂载点显示实际媒体内容和停止按钮，完整原型工具栏由D组通过 UiMounts 接入；默认桌面不再渲染旧 DArt 模拟远控画面。手机引导由E组注入，桌面暂保留既有 GuideHost，E组可替换同一槽位。

## 2. 生命周期、安全与数据约定

- 一个运行时装配 AccountStore、ConnectionStore、TailscaleStore、ControlSessionStore、TailnetApprovalStore、MediaStore、DeviceLibrary、ThemePreferences。观察者、真实状态轮询与用户动作使用该实例。Compose卸载取消旧观察者及store任务；正式平台由 onUiDetached 的应用级所有者执行取消、stop/join与重试。无媒体平台的旧预览仍发真实 disconnect 再取消scope。
- 账号操作由 accountGate 串行，选择指定profile完成后才登录/登出/删除；沿用现有 BackendClient、ProfileRepository 与平台 SecretStore。D019密码继续在验证成功后按profile加密保存，绝不进入 UiSnapshot。
- `UiPasswordState` 由账号页面独占；主动 reveal() 才读取。hide() 会取消读取并使迟到回调失效；`rememberUiPasswordState(runtime)` 在页面卸载、展示身份/密码版本/有效状态变化时清空。B/C在提交登录、退出、信任变更前也调用 hide()。
- 设备页面的 `id` 改为 `SavedDevice.trustKey`，真实引擎设备ID是 `did`，来源保留在 `profileId`。同一设备ID在不同profile下不合并。所有拨号使用 `snapshot.savedDevice(uiKey)` 返回的 SavedDevice；不得把UI key当成引擎ID。
- `PhoneLine.id` / `DesktopLine.id` 原样保留 ConnectionRoute.id；`srcKey`仅用于分组，不是route_id。不得再拼 `srv-<profile>`、`off-tyo1`、`ts-direct` 等样例ID。首次查询前的说明项不算可拨号线路。
- HTTPS测量复用BackendClient的 `/v0/capabilities`，独立存入 ServerSnapshot.latency，使用单调时钟计时。设备测量复用TS ping或当前加密会话probe。UI保留target/时效文字；过期、不可达、目标不匹配的样本不映射成有效毫秒值。统计只暴露已有真实帧/音频计数等字段，Mbps缺失显示“待实测”。
- 选择线路只影响下一连接。`PrepareReconnect` 明确断开、等待连接及媒体释放、重新查询；调用者必须再次确认新限时route_id，不能自动复用旧票据。
- `PhoneSession.mode`保留Control/View；UiSnapshot.mode传到动作合同。观看快照保留首帧和帧计数，标记MediaUiState.viewOnly，使canControl=false，并关闭platform.inputEnabled，覆盖Android输入映射与Windows独立画面的输入门。观看态拒绝开启输入、自定义键盘；当前Windows操作门共用canControl，观看态音量/全屏动作也明确不可用，需平台能力细分后再开放。
- `Accepted`只表示请求已交给真实store；`Completed`表示同步本地结果或已等待对应store完成；`Unavailable`含明确原因。连接状态、审批状态和媒体状态仍以snapshot为准，不用“已提交”推导成功。自定义键盘发送、码刷新、文件传输、终端、自启等尚无本组可复用接口的动作返回Unavailable。

## 3. 准确修改文件

- [App.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt`
- [AccountStore.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt`
- [MediaState.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaState.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaState.kt`
- [PhoneModel.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneModel.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneModel.kt`
- [PhoneShell.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneShell.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneShell.kt`
- [DesktopModel.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModel.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModel.kt`
- [DesktopApp.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopApp.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopApp.kt`
- [DesktopShell.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopShell.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopShell.kt`
- [MainActivity.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt`
- [DesktopWindow.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopWindow.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopWindow.kt`
- [UiActions.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt`
- [UiBindings.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiBindings.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiBindings.kt`
- [UiContract.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiContract.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiContract.kt`
- [UiModelProjection.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiModelProjection.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiModelProjection.kt`
- [UiPasswordState.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiPasswordState.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiPasswordState.kt`
- [UiProjection.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiProjection.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiProjection.kt`
- [UiRuntime.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiRuntime.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiRuntime.kt`
- [UiContractTest.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/UiContractTest.kt>)：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/UiContractTest.kt`

## 4. 精确动作与挂载接口

包名统一为 `io.github.chenming0v0.oreach.ui.integration`。以下为交付源文件中的实际合同，构造参数及默认值可直接使用：

```kotlin
/** Accepted只表示操作已交给真实store；连接成功必须观察媒体首帧。 */
sealed interface UiResult {
    data class Accepted(val message: String = "请求已提交") : UiResult
    data class Completed(val message: String) : UiResult
    data class Unavailable(val reason: String) : UiResult
}

enum class UiSessionMode { Control, View }
enum class UiWindowAction { Minimize, ToggleMaximize, Close }

sealed interface UiAction {
    data class Login(val profileId: String, val username: String, val password: String) : UiAction
    data class Logout(val profileId: String) : UiAction
    data object LogoutAll : UiAction
    data class SaveProfile(val name: String, val url: String, val fingerprint: String = "", val certificate: String = "",
        val trustConfirmed: Boolean = false, val existingProfileId: String? = null) : UiAction
    data class RemoveProfile(val profileId: String) : UiAction
    data class SelectProfile(val profileId: String) : UiAction
    data class PinIdentity(val identityId: String?) : UiAction
    data object RefreshAccounts : UiAction
    data class MoreDevices(val profileId: String) : UiAction
    data object InitializeTailscale : UiAction
    data object LoginTailscale : UiAction
    data class LoginTailscaleKey(val key: String) : UiAction
    data object LogoutTailscale : UiAction
    data class Discover(val device: SavedDevice, val port: String = "") : UiAction
    data class SelectRoute(val routeId: String?) : UiAction
    data class MeasureServer(val profileId: String) : UiAction
    data class MeasureDevice(val device: SavedDevice) : UiAction
    data class Listen(val profileId: String, val enabled: Boolean) : UiAction
    data class ListenTailnet(val enabled: Boolean, val port: String = TAILNET_MEDIA_PORT.toString()) : UiAction
    data class RequestApproval(val session: ControlSession) : UiAction
    data object ConfirmApproval : UiAction
    data object CancelApproval : UiAction
    data class Reject(val session: ControlSession) : UiAction
    data class CloseApproval(val session: ControlSession) : UiAction
    data class RequestTailnetApproval(val session: TailnetMediaSession) : UiAction
    data object ConfirmTailnetApproval : UiAction
    data object CancelTailnetApproval : UiAction
    data class RejectTailnet(val session: TailnetMediaSession) : UiAction
    data class CloseTailnet(val session: TailnetMediaSession) : UiAction
    /** 传入当前展示的真实route_id；不重新选线或自动刷新后偷偷替换它。 */
    data class Connect(val device: SavedDevice, val routeId: String, val mode: UiSessionMode,
        val userConfirmed: Boolean) : UiAction
    data object Stop : UiAction
    /** 先停止并释放，再重新发现；调用者仍需确认新的限时线路。 */
    data class PrepareReconnect(val device: SavedDevice, val mode: UiSessionMode) : UiAction
    data class SetInputEnabled(val enabled: Boolean) : UiAction
    data class SetVolume(val percent: Int) : UiAction
    data class SetFullscreen(val enabled: Boolean) : UiAction
    /** 自定义键盘未接平台输入批次前明确返回不可用，不把echo当作发送。 */
    data class SendInput(val input: UiInput) : UiAction
    data class SetTheme(val mode: ThemeMode) : UiAction
    data class ToggleFavorite(val device: SavedDevice) : UiAction
    data class Window(val action: UiWindowAction) : UiAction
    data class Unsupported(val feature: String) : UiAction
}

sealed interface UiInput {
    data class Text(val value: String) : UiInput
    data class Key(val code: String, val down: Boolean) : UiInput
    data object ReleaseAll : UiInput
}

interface UiActions {
    val state: StateFlow<UiSnapshot>
    suspend fun dispatch(action: UiAction): UiResult
}

/** 密码不进入共享快照；使用页面拥有的UiPasswordState按需读取。 */
data class UiSnapshot(
    val account: AccountState = AccountState(),
    val connection: ConnectionState = ConnectionState(),
    val tailscale: TailscaleState = TailscaleState(),
    val approval: ApprovalState = ApprovalState(),
    val tailnetApproval: TailnetApprovalState = TailnetApprovalState(),
    val media: MediaUiState = MediaUiState(),
    val library: DeviceLibraryState = DeviceLibraryState(),
    val theme: ThemeMode = ThemeMode.Dark,
    val mode: UiSessionMode = UiSessionMode.Control,
    val nowMillis: Long = 0,
    val preferenceError: String? = null,
    val preview: Boolean = false,
) {
    val liveClient: Boolean get() = media.authorization?.role == MediaRole.Client && media.retainsResources
    val streaming: Boolean get() = liveClient && media.phase == MediaPhase.Streaming && media.firstFrame && media.notice == null
    val inputAllowed: Boolean get() = mode == UiSessionMode.Control && media.canControl && media.platform.inputEnabled

}

fun interface UiWindowActions {
    fun perform(action: UiWindowAction): UiResult
    companion object {
        val Unavailable = UiWindowActions { UiResult.Unavailable("当前平台没有此窗口操作") }
    }
}
```

运行时与页面适配：

```kotlin
class UiRuntime(
    engine: EnginePort, secrets: SecretStore, parentScope: CoroutineScope,
    officialServer: ServerProfile? = null, localDevice: LocalDevice? = null,
    mediaPlatform: MediaPlatformPort? = null,
    window: UiWindowActions = UiWindowActions.Unavailable,
    clock: () -> Long = { Clock.System.now().toEpochMilliseconds() }
) : UiActions
fun UiRuntime.start(): Unit
fun UiRuntime.dispose(): Unit

@Composable fun rememberUiRuntime(
    engine: EnginePort, secrets: SecretStore, officialServer: ServerProfile? = null,
    localDevice: LocalDevice? = null, mediaPlatform: MediaPlatformPort? = null,
    window: UiWindowActions = UiWindowActions.Unavailable
): UiRuntime

class PhoneUiState(scope: CoroutineScope, actions: UiActions? = null, preview: UiSnapshot? = null)
class DesktopModel(scope: CoroutineScope? = null, actions: UiActions? = null, preview: UiSnapshot? = null)
// 两端模型均提供：
fun applySnapshot(value: UiSnapshot): Unit
fun perform(action: UiAction, onResult: (UiResult) -> Unit = {}): Unit
// actions、snapshot公开可读；preview非空时必须preview.preview=true。

class UiPasswordState(accounts: AccountStore) {
    val result: PasswordDisplayResult? // 外部只读
    val revealed: Boolean // 外部只读
    fun hide(): Unit
    fun reveal(): Unit
}
@Composable fun rememberUiPasswordState(runtime: UiRuntime): UiPasswordState

data class UiSessionMount(val snapshot: UiSnapshot, val actions: UiActions,
    val mediaContent: MediaContent?, val onStop: () -> Unit)
data class UiGuideMount(val snapshot: UiSnapshot, val screen: String,
    val replay: Int, val navigate: (String) -> Unit)
class UiMounts(
    phoneSession: @Composable (UiSessionMount) -> Unit = { UiSessionSurface(it) },
    desktopSession: @Composable (UiSessionMount) -> Unit = { UiSessionSurface(it) },
    phoneGuide: (@Composable (UiGuideMount) -> Unit)? = null,
    desktopGuide: (@Composable (UiGuideMount) -> Unit)? = null
)
```

根参数的实际声明见 PhoneShell.kt 的 PhoneApp 与 DesktopApp.kt 的 DesktopRoot。PhoneApp新增必填 `secrets`，并接受 `officialServer/localDevice/mounts`；MainActivity已同步。DesktopRoot新增必填 `engine/secrets`，并接受上述参数、`mediaPlatform/mediaContent/windowActions/titleDragArea/mounts`；DesktopWindow已同步。`titleDragArea: @Composable (@Composable () -> Unit) -> Unit`由Windows注入WindowDraggableArea，按钮在拖动区域外。

连接的调用顺序：

```kotlin
// target来自snapshot.savedDevice(uiDeviceId)，保留profileId。
model.perform(UiAction.Discover(target))
// 等snapshot.connection.routesBusy=false，展示同目标真实候选及原因。
model.perform(UiAction.Connect(target, selectedLine.id, UiSessionMode.View, userConfirmed = true))
// 授权、首帧、停止结果均订阅snapshot；不能用固定延迟推进。
model.perform(UiAction.SelectRoute(newRouteId)) // 当前会话不迁移
model.perform(UiAction.PrepareReconnect(target, UiSessionMode.View))
// 等新查询完成，再由用户选择并确认新的route_id。
```

官方登录先取 `snapshot.account.profiles.firstOrNull { it.source == IdentitySource.Official }?.id`，自建使用实际profile.id；账号名字与服务器名称是两个字段。保存profile成功后从snapshot.account.selectedId读取真实分配ID，再调用Login。TS浏览器登录结果返回loginUrl时，用平台URI处理器打开该HTTPS URL并继续订阅真实登录状态；不得计时后置true。

## 5. B/C/D/E/G逐文件接线清单

以下路径均以UI工作树为准，调用者文件没有纳入A组提交。

| 组 | 调用者绝对路径 | 具体修改 |
| --- | --- | --- |
| B | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneDevicesPage.kt` | 卡片键使用新id；真实设备ID显示did。保留筛选，详情入口继续state.openDevice(id)，它已触发Discover。未知TS平台不得以当前DeviceOs兼容值当作已确认Windows。 |
| B | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneDevicePage.kt` | 设备详情/连接选线消费真实lines及targetDeviceId；不要拼线路ID。发起Control/View继续startConnect，Files/Term显示明确不可用。需要撤销使用既有AccountStore.revokeDevice，重命名无接口。 |
| B | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneAssistPage.kt` | 允许开关改perform(Listen(snapshot.hostProfile().profileId, enabled))，显示真实listeningUntil。ID取hostProfile.deviceId；验证码未实现，移除“告诉对方验证码即可”的成功暗示。最近/收藏用SavedDevice，切账号明确选择来源。 |
| B | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneServersPage.kt` | 服务器profile与可拨号route分开显示；使用line.latencyLabel标出HTTPS/设备/待测/过期。测速发MeasureServer(profileId)或MeasureDevice(saved)。 |
| B | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneMinePage.kt` | 展示snapshot.account.displayIdentity；接rememberUiPasswordState(state.actions as UiRuntime)，主动查看、隐藏、离页清空。扫码/引导继续根回调，未注入时不提示已完成。 |
| B | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneModals.kt` | 官方登录/TS Key/自建保存与登录改perform(Login/LoginTailscaleKey/SaveProfile)并按result及snapshot呈现等待和错误；移除非空即登录、updateServer(loggedIn=true)、sampleCred及固定成功toast。粘贴读实际剪贴板。profile删除走RemoveProfile，identity选择PinIdentity已可通过兼容setter调用。选线路必须用line.id；AddServer需区分服务器名称与username。协助改Discover→真实候选→Connect，不按partners样例判分支；审批展示snapshot.approval和account.controls，明确RequestApproval→ConfirmApproval/Reject/CloseApproval。设置用ThemeMode三态；其他平台动作Unsupported。 |
| C | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopDevicesPage.kt` | 使用真实devices/local；卡片跳转改model.openDevice(id)以查询真实线路。收藏通过ToggleFavorite(SavedDevice)，不要向model.favorites副本写入。 |
| C | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopDevicePage.kt` | 详情显示did与profile来源；连接前使用Discover、真实route ID及mode。被控明细应读account.controls[*].sessions和media.authorization.role，不能用本机发出的DesktopSession冒充对方控制者。 |
| C | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopAssistPage.kt` | host.allow写入改Listen；code刷新、复制固定样例和本地favorites/recent修改去除，剪贴板只复制真实设备ID/支持的邀请。无来源账号时显示去登录。 |
| C | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopAssistModal.kt` | 移除内置伙伴表与delay分支；先选profile构造SavedDevice，再Discover，待用户确认route_id后Connect。真实批准/拒绝/取消使用合同中的审批动作。 |
| C | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopServersPage.kt` | 真实profile、route、latencyLabel渲染。测速通过MeasureServer/MeasureDevice；不可连接原因从route.reason读取，不把配置项标成在线可拨号。 |
| C | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSettingsPage.kt` | 外观改ThemeMode.Dark/Light/System；新增主动密码查看/隐藏或在账号弹窗呈现。autostart/nosleep/autoRelay/lockAfter等旧prefs不是平台结果，用Unsupported或按平台后续能力接线。版本读真实构建值，删除“已是最新版本”固定成功。 |
| C | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModals.kt` | 31个表单字段已可观察；登录/TS/保存/删除照B的动作顺序替换。停止model.servers +=、copy(loggedIn=true)、固定粘贴凭据、固定成功toast；旧列表为投影副本。服务器详情使用真实route.id，不能srv-拼接；默认选线设置通过SelectRoute。密码页面rememberUiPasswordState运行时，关闭时hide。 |
| C | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopConnectModals.kt` | 删除delay(800)和自动循环tick；model.tickConnect现只读取实际快照。阶段/错误/等待批准由snapshot.connection/media显示；连接请求只发一次，只有首帧成功才显示done。取消必须Stop，重连用PrepareReconnect，收到新route后再次确认。 |
| C | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopPopovers.kt` | 账号/来源使用真实snapshot；去除固定通知/版本检查成功，按实际能力显示Unavailable。账号菜单卸载清除密码。普通菜单锚点仍由C组修。 |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionScreen.kt` | 通过UiMounts.phoneSession消费UiSessionMount；实际画面调用mount.mediaContent(mount.snapshot.media, modifier)，保留viewOnly输入门。工具回调dispatch；模式读snapshot.mode，不在本地改成Control。 |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteOperationPanel.kt` | 能力来自snapshot.media.platform；音量/全屏/输入走对应动作，并按Unavailable反馈。查询与选择线路使用真实route_id，明确下一次/重连。 |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteToolbar.kt` | 停止走mount.onStop；控制输入需要snapshot.inputAllowed。隐藏/恢复工具条可以本地状态，不能改变真实连接阶段。 |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteControlCenter.kt` | 控制中心显示真实connection/media/route/latency；质量/FPS/Mbps等当前共享平台没有可调接口时明确不可用。独立DesktopRemoteWindow候选根不再另装store。 |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionModels.kt` | 把样例SessionDevice/Line/Stats映射自UiSnapshot；帧/音频计数有真值，FPS/Mbps/分辨率未知不填常量。保留SessionMode和profile/route/session标识。 |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopRemoteWindow.kt` | 通过UiMounts.desktopSession挂现有RemoteWindow布局，换掉DArt。共享WindowsMediaContent会显示实际独立窗口并更新present；不能因为内嵌区域不直接承载视频就替换为样例。窗口恢复/停止分别用平台和Stop；滑块不直接copy session伪装生效。 |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapLayer.kt` | 编辑动作可保持本地；真实发送使用UiAction.SendInput或后续平台输入适配器。当前SendInput明确Unavailable，不能把onEcho作为发送成功。 |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapPanel.kt` | 区分编辑保存与输入发送；观看态不发送。所需平台输入批次需另与native所有者约定，不新增ABI。 |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapModels.kt` | 保持键位编辑模型；不要保存账号密码、token、授权或route票据。组合键发送需要平台合同，不以页面计时合成已发送反馈。 |
| E | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneScanPage.kt` | openScan已移除1600ms假识别；真实识别结果驱动found/kind。确认自建码走SaveProfile并核对信任；电脑码无已实现授权动作时Unavailable。 |
| E | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/scan/ScanScreen.kt` | 合并两套入口并用根onScan/挂载合同接实际识别；相册/手电筒等待平台能力，不能返回固定二维码。 |
| E | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/guide/GuideOverlay.kt` | 先开场景再等目标注册，修复跳过弹窗步骤；手机注入UiMounts.phoneGuide，桌面可注入desktopGuide覆盖旧GuideHost。 |
| E | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/guide/GuideRegistry.kt` | 持久化已读/重看由E组实现；UiGuideMount.replay变化触发重看。phone screen为PhoneTab.name或device:<uiKey>；desktop为GuideScreen.name。 |
| E | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopGuide.kt` | 绑定真实设备/账号/线路可用性；不要写死d1等样例ID。桌面navigate现接受Servers/Assist/Settings，其他回All；更多场景需在E合同中定义后由A入口调用者集成。 |

G组：

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/Main.kt`：由OreachApp改调PhoneApp或DesktopRoot，传现有DemoEnginePort、DemoSecretStore、DemoMediaPlatform及明确预览数据；外框标“演示”。不要再仅凭旧OreachApp截图验收新根。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoFixtures.kt`及`DemoRoutes.kt`、`DemoDevices.kt`：按现有domain返回实际格式的可控fixture，保留profile/target/route ID、过期时间、测量对象和媒体授权/首帧事件。若直接构造模型，必须传UiSnapshot(preview=true)，并传能响应动作的UiActions；不调用默认构造伪造登录。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/preview.spec.mjs`及`accounts.spec.mjs`、`control-plane.spec.mjs`、`tailscale.spec.mjs`、`tailnet-media.spec.mjs`：更新到正式根入口按钮及真实状态；删除仅点击旧“高级·诊断邀请”即可通过新UI的假设。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/AndroidSmokeTest.kt`：首帧测试之外增加正式根登录/未登录与实际会话路径；本提交不改237/239的并行测试。

## 6. 验证证据与云端验收

本机只做Python源码/字符/token/调用流解析及Git检查，没有运行Kotlin/Gradle、应用、媒体、模拟器或本地服务。临时脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-13975be3/scratch/240-static-check.py`；结果：`C:/Users/HEI/.fastctx/world/conversations/codex-13975be3/scratch/240-static-results.json`。

静态结果：18个本组文件括号/token边界与LF检查通过；31个桌面字段均使用mutableStateOf；旧tick夹具在第三次计时后done=true，新阶段只从实际Connecting/媒体授权/首帧分支取值；调用流跟踪Phone/Desktop startConnect→UiAction.Connect→connectTarget→routePayload，原始route.id不改写。此结果是静态证据，不是Kotlin编译或运行通过。

云端新增 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/UiContractTest.kt` 共7项：默认空态/禁止伪造登录；双profile同设备隔离及路由ID保留；HTTPS标签与过期/错目标样本；观看模式与首帧；Compose snapshot字段通知；tick不能生成会话；复用真实AccountStore登录及profile密码存储。云端继续运行既有AccountPassword、PasswordVisibility、RealRoutes、MediaLifecycle、Tailnet批准/媒体测试，防止装配变更破坏旧能力。

云端场景（主代理统一推送和调度）：

1. Android/Windows编译和定向commonTest，检查根参数及Composable挂载类型；旧Wasm预览也编译验证OreachApp兼容。
2. 全新数据启动：未登录、真实本机注册前无协助ID、空设备/候选；深色默认，浅色/跟随系统重启恢复，Android重建后无重复观察者。
3. 官方与两个自建先后登录；同类最近优先、手动置顶、退出回退；保存profile与登录分两步，网络失败保留错误，凭据按profile隔离。登录界面B/C接完后再验端到端。
4. D019主动显示/隐藏，离页、切身份、注销、信任变更与迟到读取清空；日志/UiSnapshot不含密码。
5. 两个profile上同ID设备分别查询；原始route_id进入connect请求；手选过期票据阻止连接；目标切换清旧RTT，HTTPS/设备测量标签正确。
6. Control/View分别请求真实批准；授权先显示等待，第一帧后才成功；View关闭键鼠触控入口且首帧计数仍保留。Windows特别检查独立surface输入门。
7. 取消等待批准、断开播放、窗口关闭、Android重建：native取消/stop/join完成，旧observer停止，迟到结果不恢复旧会话；失败显示可重试状态。
8. 会话中选新线路仅用于下次；PrepareReconnect先停止释放，再查询新限时route，第二次明确确认才拨号。
9. Windows无系统双标题栏；产品按钮最小化/最大化/还原/关闭，标题空白区拖动，关闭异常可见；125%/150%DPI与缩窗截图。
10. D/E接完后，在390×844/844×390/1440×900分别核对真实媒体工具栏、引导、扫码和画面挂载；本提交默认状态面板不作为完整原型视觉验收结果。

## 7. 提交与并行边界

已显式暂存第3节18个文件，并以 `git commit --only -- <明确路径列表>` 提交为 `4dd9306a74e225e2f4dfe842a4ec3e2804bcbabf`；提交文件集合已逐项核对一致。241公共视觉/组件/资源/Gradle及其他会话组的并行变更保持原状态，不纳入此提交。主Chenova-Oreach原始43个UI文件已与227记录的SHA-256逐字节复核，全部保持不变。原型、解码工作树、引擎/native/ABI未修改。本组不推送、不调度CI。
