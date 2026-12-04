# 243：远控 UI 组件、输入合同与持久化交付

D 组独占组件已完成：手机 `PhoneRemoteScreen` 与桌面 `RemoteWindow` 接收真实媒体内容槽、宿主确认状态和能力回调；键盘、快捷键、鼠标、滚轮、WASD、键位层统一输出类型事件。入口挂载与原生输入桥仍由主代理接入，当前交付状态是“可供接入的完整组件”，尚无真实远控运行验收结果。

本地提交：`1499e05957c5fc805190dcc978a0d5a907f30863`。分支 `codex/prototype-parity-20261201`；唯一源码工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui`。共 24 个文件。任务书中的实施方案已先行落盘。执行仅使用 hei1491 上的 fastctx、源码编辑、Git 与 Python 静态/文件/内存夹具；未构建、运行 Kotlin/应用/媒体、推送或调度 CI，未调用或联系其他代理。主 Chenova-Oreach 与原型均只读。

**已完成行为与准确位置**

| 交付 | 实现与依据 |
| --- | --- |
| 正式根与真实画面槽 | [RemoteSessionScreen.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionScreen.kt:54)、[DesktopRemoteWindow.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopRemoteWindow.kt:34)；`mediaContent` 必传；保留手机 72dp 侧栏、300dp 面板、74% 键盘、16:9 舞台及桌面 42dp 标题栏。 |
| 唯一桌面入口 | 删除未调用的 `session.DesktopRemoteWindow` 与重复标题栏；保留的 [DesktopRemoteWindow.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopRemoteWindow.kt:107) 仅供旧外壳弹窗兼容提示，已弃用，不创建另一套会话。 |
| 示例隔离 | [RemotePreview.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemotePreview.kt:40) 为唯一显式示例入口，画面带“演示”；绘图私有，正式根不引用。 |
| 真实统计 | [RemoteSessionContract.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionContract.kt:61)、[RemoteToolbar.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteToolbar.kt:194)；FPS/码率/RTT/丢包/分辨率均从 `RemoteStatistics` 取，null 显示待采集或待测速。 |
| 输入与释放 | [RemoteInput.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInput.kt:136)：每触点 owner、共享修饰引用计数、逆序抬起；[RemoteInputGestures.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInputGestures.kt:43)：实时观看/停止/编辑/失焦闸门，换 sink/移除组件释放旧 sink。 |
| 画面与覆盖层输入隔离 | [RemoteSessionScreen.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionScreen.kt:330)、[RemoteMediaSlot.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteMediaSlot.kt:8)：编辑、指南、操作面板、键盘、确认弹窗、失焦、最小化、停止阻止原生指针；3D 有真实捕获状态且虚拟输入可用才接管。 |
| 键盘与快捷操作 | [RemoteKeyboardPanel.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteKeyboardPanel.kt:97)：IME Unicode 提交、快捷组合、电脑键盘 down/up；修饰选择为本地选择，每次普通键释放仍抬起远端修饰。任务切换/显示桌面发送 Win+Tab/Win+D，不绘制假任务列表。 |
| 键位运行/编辑 | [KeymapLayer.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapLayer.kt:54)、[KeymapInput.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapInput.kt:7)：独立触点、多指、方向更新、滚轮、功能键；编辑拖动仅改布局。输入接收端或尺寸变化取消旧手势。 |
| 键位完整保存与取消 | [KeymapModels.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapModels.kt:162)、[KeymapStorage.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapStorage.kt:15)：全 Profile 快照；保存等待存储完成，异常保留草稿，取消回滚键位及所有设置；无存储不报保存成功。 |
| 能力与确认状态 | [RemoteSessionContract.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionContract.kt:30)、[RemoteSessionModels.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionModels.kt:161)：能力缺失以 null 表达；UI 不乐观改已确认配置，画质/FPS/码率/音量/窗口操作缺能力时不可用。 |
| 线路与码率 | [RemoteSessionModels.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionModels.kt:198) 只调用 `selectNextLine`；当前线路保持真实状态；每项测速区分到服务器/到设备和等待/失败/过期。[RemoteOperationPanel.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteOperationPanel.kt:642) 保留 2–500Mbps 对数映射。 |
| 生命周期 | [RemoteSessionModels.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionModels.kt:183) 请求宿主停止并留住状态；最小化与停止覆盖层不移除原位置的媒体槽。退出完成由宿主资源释放状态决定，错误可重试停止。 |

**宿主现状与待接清单**

1. A 组已提供 [UiBindings.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiBindings.kt:31) 和 [UiBindings.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiBindings.kt:35)；手机 [PhoneShell.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneShell.kt:91)、桌面 [DesktopApp.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopApp.kt:26) 已接受 mount。当前默认仍为 `UiSessionSurface`，需主代理以本次两个正式根替换 mount 的默认实现。无需修改 D 组组件签名。
2. [UiActions.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt:122) 仍明确返回“自定义键盘尚未接入平台输入接口”。不能把 `RemoteInputEvent` 简单转成该动作便宣称已发送；原生桥完成前保持 `actions.input = null`。
3. [MediaStore.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt:160) 的 `setVolume(percent: Int)`、`setInputEnabled(enabled: Boolean)`、`setFullscreen(enabled: Boolean)`、`stop()` 已存在。A 组 `UiAction.SetVolume/SetInputEnabled/SetFullscreen/Stop` 可作为宿主调用通道；按 [MediaPlatformPort.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaPlatformPort.kt:28) 的对应 availability 暴露可空回调，并观察 confirmed state。
4. Android [AndroidMediaPort.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt:100) 的音量/全屏当前明确 unsupported，应保持两个回调为 null。其他能力（运行时画质/FPS/码率/缩放、窗口、PIP、电源、触觉）也只有平台确实可执行才注入；`power(true)` 表示重启，`false` 表示关机。
5. [AndroidMediaContent.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaContent.kt:18) 现有签名 `@Composable fun AndroidMediaContent(port: AndroidMediaPort, shared: SharedMediaState, modifier: Modifier)`；按 authorization 挂载，不能等待 target。其输入目前由 `shared.platform.inputEnabled` 和真实 streaming 决定。新适配器还须消费完整 `RemoteSurfaceOptions`，不能忽略 options 直接转调旧内容槽，否则键位编辑/确认弹窗期间底层原生输入闸门没有落实。
6. Windows 真实 Surface/窗口可能由平台独立所有者持有；需按现有所有权实现内容槽、最小化/恢复/最大化/全屏。UI 的 overlay 保持组合位置，平台不得因单纯隐藏而销毁 Surface 或停止媒体。
7. [MediaState.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaState.kt:17) 目前只有呈现/音频累计计数与首帧等状态，未提供本次统计合同中的采样 FPS、Mbps、媒体 RTT、丢包率和实际分辨率。未接采样前传 null。不能用配置帧率、路线标签、固定丢包、控制面 HTTPS 耗时充当媒体实测。
8. 宿主提供真实单调时钟会话时长、实际最小化/捕获状态；同一 `sessionId/generation` 内 update，切换会话用新 `sessionKey` 重建 UI state、键位会话状态及输入桥。保持 `actions.input` 接收端身份稳定，更新授权时及时回填；旧桥须保留接收释放事件的能力。
9. `KeymapStorage.load` 由宿主在构造 `rememberKeymapState` 前完成，连同真实 storage/profileId 注入。该 remember 不会因随后修改 initial 而重新加载。错误应展示并允许重试；若宿主尚未接持久化，可以编辑但保存会明确报错。
10. 线路 `selectNextLine(id)` 只用于下次连接配置；`RemoteSessionInfo.lineId/path` 始终代表当前真实连接，不能在请求时改写。还应按真实测量对象填 `RemoteLine.latencyTarget/measurementState`，失效线路将 `ok=false`。手动切线需要断开重连时由宿主先 stop/join，再重新授权。

**事件与平台桥精确约定**

- `RemoteInputEvent.Button(RemoteButton.Keyboard(key), down)` 是物理键按下/抬起；大写枚举不自动加 Shift。平台逐个映射 `RemoteKey`，含独立小键盘键，不能把 label 字符串当底层扫描码。
- `RemoteInputEvent.Button(RemoteButton.Mouse(button), down)` 支持 LEFT/RIGHT/MIDDLE；鼠标组合也按逆序释放。
- `RemoteInputEvent.Text(text)` 是一次提交的 Unicode 文本；IME 草稿不会逐字符冒充已提交文本。
- `RemoteInputEvent.Scroll(horizontal, vertical)` 每格 120，正值向右/向上。
- `RemoteInputEvent.RelativePointer(dx, dy)` 是媒体内容宽/高的比例；平台结合当前真实远端尺寸换算像素。3D 区域、灵敏度和 noTap 在键位层应用。
- 桥以同一真实 session/mediaId/generation 顺序入队；不能为每个 down/up 各启动无序任务。禁输入与停止后禁止新 down/Text/Scroll/RelativePointer，但必须允许旧目标的 up/ReleaseAll 清理。callback 应快速入队，执行失败经宿主状态回报；不以异常中断 UI 的成对释放循环。
- `RemoteSurfaceOptions.nativePointerEnabled=false` 时原生 adapter 释放其已持有输入并停止新指针事件；仍保留同一画面所有者。`touchMode/tabletMode/rightButtonMode/pinchZoom` 的单位/模式按原型含义消费；只有确实接完这些选项才声明 `surfaceOptionsAvailable=true`。
- `watchOnly` 应包含权限只读、用户主动关闭输入和未到可控制媒体阶段。`active` 只能来自真实 streaming+首帧；不会因 UI 按钮点击变成 true。授权只读时不能暴露可恢复控制的动作。

**根挂载示例**

下面是供主代理放进宿主适配层的精确调用形式，`info/actions/runtime/statistics/surfaceAdapter` 均由真实投影/平台实现提供；这些不是已存在的平台 API。`surfaceAdapter` 必须落实上一节选项。

```kotlin
@Composable
fun PhoneSessionMount(
    sessionKey: Any,
    info: RemoteSessionInfo,
    actions: RemoteSessionActions,
    runtime: RemoteRuntimeState,
    statistics: RemoteStatistics,
    loadedProfile: KeymapProfile,
    storage: KeymapStorage?,
    profileId: String,
    surfaceAdapter: @Composable (Modifier, RemoteSurfaceOptions) -> Unit,
    guideSeen: Boolean,
    onGuideDone: () -> Unit,
    onToast: (String) -> Unit,
) {
    key(sessionKey) {
        val remote = rememberRemoteSessionState(sessionKey, info, actions)
        val keymap = rememberKeymapState(loadedProfile, storage, profileId)
        SideEffect { remote.update(info, runtime, statistics, actions) }
        PhoneRemoteScreen(remote, keymap, mediaContent = surfaceAdapter,
            onToast = onToast, guideSeen = guideSeen, onGuideDone = onGuideDone)
    }
}

@Composable
fun DesktopSessionMount(
    sessionKey: Any,
    info: RemoteSessionInfo,
    actions: RemoteSessionActions,
    runtime: RemoteRuntimeState,
    statistics: RemoteStatistics,
    surfaceAdapter: @Composable (Modifier, RemoteSurfaceOptions) -> Unit,
    onToast: (String) -> Unit,
) {
    key(sessionKey) {
        val remote = rememberRemoteSessionState(sessionKey, info, actions)
        SideEffect { remote.update(info, runtime, statistics, actions) }
        io.github.chenming0v0.oreach.ui.desktop.RemoteWindow(
            remote, mediaContent = surfaceAdapter, onToast = onToast)
    }
}
```

A 组注入点为 `UiMounts(phoneSession = { mount -> … }, desktopSession = { mount -> … })`。`mount.onStop` 已由手机 closeSession / 桌面 endSession 接到 `UiAction.Stop`；此动作经 `connections.disconnect()` 触发真实媒体停止。可以将它作为 `RemoteSessionActions.stop`。不得先把 session/root/store 清空：维持挂载直到 `media.retainsResources=false`，停止失败时继续显示错误并支持重试。

运行状态投影的实际来源：`active = mount.snapshot.streaming`，`watchOnly = !mount.snapshot.inputAllowed`，音量值仅在 volumeAvailable 时取 platform.volume，全屏取 platform.fullscreen，stopping 取 media.stopping/stopBusy；ended 根据资源释放结果，error 取真实 notice.message。minimized/pointerCaptured/elapsedSeconds 由真实窗口及会话所有者补充。对 `UiAction` 的 Accepted 只表示请求接受，结果要等状态回填。

**本轮验证证据**

- Python 源码/AST/文件及绑定源码分支的内存夹具：**167 项通过**；解析 25 个 Kotlin 文件（含未改的 Motion.kt 和 4 个测试文件），独占文件 LF、每个不足 1000 行，定向 `git diff --check` 通过。
- 旧实现复现使用本任务 scratch 的原始 LF 快照：键盘/快捷路径只有 `onEcho = { state.showEcho(it) }`，正式舞台调用 `RemoteDesktopThumbnail`，统计取 `info.fps` 且固定 `0.0% loss`。新夹具核验必传真实槽、生产根无绘图、配置与采样隔离及实际快捷键映射。
- 内存夹具覆盖观看关闭后逆序释放、共享 Ctrl 多指保持、取消鼠标组合、编辑不发送、完整键位快照取消、下一次线路不改当前路径、停止保留所有者。1001 个滑块采样检查单调性和 2/32/500Mbps 边界。
- 最终脚本：[verify_243.py](C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/ui-243/verify_243.py)；SHA-256 `3cc00137c9caa54d2ac74bbd96dc240875c8834c95a965ba1f6fdce74cf9ad24`。逐项结果和源码哈希：[static-results.json](C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/ui-243/static-results.json)；SHA-256 `372b41b4c224e9270f072cfc69bd714b02717c921d8280d23cc08e7314463d3e`。scratch 文件随会话清理，关键结果与代码由本报告/提交保留。
- **18 个 Kotlin 公共测试已编写、未在本机执行**：RemoteInputContractTest 6 项，KeymapPersistenceTest 4 项，RemoteSessionStateTest 7 项，RemoteMediaSlotTest 1 项。最后一项用 Compose runtime 的 ControlledComposition 验证内容槽传参与禁输入时的 mount/dispose，不是整页渲染测试。具体测试见下方文件清单。
- 当前没有此提交对应的 CI run、云端运行日志或截图；静态解析不能证明 Kotlin 类型解析、Compose 实际渲染或平台媒体输入已通过。

**真实云端验收方案（主代理接线后执行）**

| 验收 | 云端必须保存的证据 |
| --- | --- |
| 编译与公共测试 | 精确集成 SHA 的 Android/desktop 构建日志；运行上述 4 个类共 18 项，保留 JUnit XML，含 ControlledComposition API 的实际编译结果。 |
| 原型布局 | 手机横屏、工具面板/三级键盘/键位编辑/设置/指南/小窗覆盖及桌面六组控制中心截图，与只读 phone-session.js/session.js/keymap.js 和 CSS 对照；检查窄屏、窗口缩放、主题切换。 |
| 真画面 | 用可变化 nonce/计时画面验证内容槽呈现连续真实帧；截图与呈现计数对应，缺实测项显示待采集，提供采样后数值随真实统计变化。 |
| 真输入 | 中文/emoji IME、Ctrl+C/V、Ctrl+Shift+Esc、Win+D/Tab、鼠标三键、±120滚轮、WASD多指+Ctrl、小键盘；保存 UI 事件序列、平台入队和远端可见结果。 |
| 卡键与权限 | 按住组合后切观看、失焦、取消手势、移出按键、切键盘页、编辑/指南/确认弹窗、最小化、退出、换 session/sink，验证最终所有 down 有对应 up，观看/编辑期间没有新控制事件。原生画面与3D层无重复发送。 |
| 键位存储 | 保存后销毁/重建状态并从真实存储读取；取消恢复全设置；注入真实保存失败/取消路径，保留草稿和错误，禁用保存期间修改。 |
| 能力与生命周期 | Android unsupported 的音量/全屏禁用；已支持平台的动作须有实际状态确认。最小化/恢复保留同一 owner/连续会话，停止成功最终 release/join；故意停止失败时保留 owner 并可重试。 |
| 路线和质量 | 选择下次线路不会改当前路径或声称无缝迁移；质量/FPS/码率仅请求后按真实确认更新，含2–500Mbps对数范围；下一次连接使用所选有效线路。 |

**提交文件（24）**

- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopRemoteWindow.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopRemoteWindow.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapLayer.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapLayer.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapModels.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapModels.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapPanel.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapPanel.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/Controls.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/Controls.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteControlCenter.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteControlCenter.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteOperationPanel.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteOperationPanel.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionModels.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionModels.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionScreen.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionScreen.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteToolbar.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteToolbar.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapInput.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapInput.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapPicker.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapPicker.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapStorage.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapStorage.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInput.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInput.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInputGestures.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInputGestures.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteKeyboardPanel.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteKeyboardPanel.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteMediaSlot.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteMediaSlot.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteOperationGuide.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteOperationGuide.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemotePreview.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemotePreview.kt:1)
- [app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionContract.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionContract.kt:1)
- [app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInputContractTest.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInputContractTest.kt:1)
- [app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/KeymapPersistenceTest.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/KeymapPersistenceTest.kt:1)
- [app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionStateTest.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionStateTest.kt:1)
- [app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteMediaSlotTest.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteMediaSlotTest.kt:1)

**公共接口完整清单**

以下从本轮 20 个生产源码文件的 Kotlin AST 提取全部公开声明（含原有辅助控件，方便调用方核对），共 92 个顶层声明及各公开成员。保留原参数顺序、默认值、泛型/可空/Composable 类型和属性初始化/访问器；函数实现省略，未显式写返回类型的函数保持源码推断形式。`RemoteSessionState` 的 info/actions/runtime/statistics/stopRequested/notice 只对外读，须经 update 或动作方法修改。`RemoteInputController` 为 UI 单线程控制器。

包名：session 文件属于 `io.github.chenming0v0.oreach.ui.session`，keymap 文件属于 `io.github.chenming0v0.oreach.ui.keymap`，DesktopRemoteWindow 属于 `io.github.chenming0v0.oreach.ui.desktop`。internal 的 RemoteMediaSlot、rememberRemoteInput、remotePress 与拆分后的选择器/指南仅供模块内部，不作为宿主入口。

调用迁移：旧无参 rememberRemoteSessionState / sample 信息、旧 onEcho 键位/键盘接口、sample 桌面根及 RemoteDesktopThumbnail 已移除。`ControlCenterPopover(DesktopModel)` 带 Deprecated，仅兼容提示。正式外部调用者应使用本报告的两个根，无需直接装配内部面板。

**[DesktopRemoteWindow.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopRemoteWindow.kt)**

```kotlin
// DesktopRemoteWindow.kt:33
@Composable
fun RemoteWindow(
    state: RemoteSessionState,
    mediaContent: @Composable (Modifier, RemoteSurfaceOptions) -> Unit,
    modifier: Modifier = Modifier,
    onToast: (String) -> Unit = {},
)

// DesktopRemoteWindow.kt:106
@Composable
fun ControlCenterPopover(model: DesktopModel)
```

**[KeymapLayer.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapLayer.kt)**

```kotlin
// KeymapLayer.kt:53
@Composable
fun KeymapLayer(
    state: KeymapState,
    input: RemoteInputController,
    onFunction: (KeymapFunction) -> Unit,
    modifier: Modifier = Modifier,
    pointerCaptured: Boolean? = null,
    onHaptic: (() -> Unit)? = null,
)

// KeymapLayer.kt:273
@Composable
fun MouseGlyph(
    side: String,
    size: Dp,
    tint: Color,
    active: Color = RemotePalette.blue,
    modifier: Modifier = Modifier,
)
```

**[KeymapModels.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapModels.kt)**

```kotlin
// KeymapModels.kt:11
enum class KeymapKeyType { KEY, WHEEL, MOUSE, JOY, FN }

// KeymapModels.kt:13
data class KeymapKey(
    val id: Int,
    val type: KeymapKeyType,
    val label: String,
    val icon: String? = null,
    val x: Float,
    val y: Float,
)

// KeymapModels.kt:22
enum class KeymapPick { SINGLE, COMBO, VIEW_3D }

// KeymapModels.kt:24
enum class KeymapTab(val label: String) {
    MAIN("主键盘"),
    MOUSE("鼠标按键与轮盘"),
    FN("功能键"),
}

// KeymapModels.kt:30
enum class KeymapSide { CTRL, NUM }

// KeymapModels.kt:32
data class Keymap3D(
    val on: Boolean = true,
    val mode: String = "follow",
    val area: String = "full",
    val x: Int = 40,
    val y: Int = 30,
    val autoHide: Boolean = false,
    val noTap: Boolean = false,
)

// KeymapModels.kt:43
fun keymapKeyLabel(key: KeymapKey): String

// KeymapModels.kt:54
fun keymapDefaultScheme(): List<KeymapKey>

// KeymapModels.kt:70
@Stable
class KeymapState(
    initial: KeymapProfile = KeymapProfile(),
    val storage: KeymapStorage? = null,
    val profileId: String = "default",
) {
    var on by mutableStateOf(false)
    var name by mutableStateOf("默认方案")
    var keys by mutableStateOf(keymapDefaultScheme())
    var edit by mutableStateOf(false)
    var selectedId by mutableStateOf<Int?>(null)
    var barUp by mutableStateOf(false)
    var pick by mutableStateOf<KeymapPick?>(null)
    var tab by mutableStateOf(KeymapTab.MAIN)
    var side by mutableStateOf(KeymapSide.CTRL)
    var combo by mutableStateOf<List<String>>(emptyList())
    var alpha by mutableStateOf(85)
    var scale by mutableStateOf(0)
    var sensitivity by mutableStateOf(50)
    var pinchZoom by mutableStateOf(false)
    var vibrate by mutableStateOf(true)
    var v3d by mutableStateOf(Keymap3D())
    var saving by mutableStateOf(false)
            private set
    var saveError by mutableStateOf<String?>(null)
            private set
    fun profile(): KeymapProfile
    fun reset()
    fun toggle()
    fun beginEdit()
    fun cancelEdit()
    suspend fun saveEdit(): Boolean
    fun clearKeys()
    fun select(id: Int?)
    fun toggleSelection(id: Int)
    fun moveKey(id: Int, x: Float, y: Float)
    fun deleteKey(id: Int)
    fun addKey(type: KeymapKeyType, label: String, icon: String? = null): KeymapKey
    fun addCombo(): KeymapKey?
    fun enterPick(pick: KeymapPick?)
    fun switchTab(tab: KeymapTab)
    fun set3d(transform: (Keymap3D) -> Keymap3D)
}

// KeymapModels.kt:253
@Composable
fun rememberKeymapState(initial: KeymapProfile = KeymapProfile(), storage: KeymapStorage? = null, profileId: String = "default"): KeymapState
```

**[KeymapPanel.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapPanel.kt)**

```kotlin
// KeymapPanel.kt:53
@Composable
fun KeymapPanelRows(
    state: KeymapState,
    onEdit: () -> Unit,
    onSettings: () -> Unit,
)

// KeymapPanel.kt:125
@Composable
fun KeymapEditOverlay(
    state: KeymapState,
    onToast: (String) -> Unit,
    modifier: Modifier = Modifier,
)

// KeymapPanel.kt:287
@Composable
fun KeymapSettingsPage(
    state: KeymapState,
    modifier: Modifier = Modifier,
    onDone: () -> Unit = {},
    surfaceOptionsAvailable: Boolean = false,
    hapticsAvailable: Boolean = false,
)

// KeymapPanel.kt:492
@Composable
fun ToggleRow(
    label: String,
    desc: String? = null,
    checked: Boolean,
    onChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    icon: String? = null,
    enabled: Boolean = true,
)

// KeymapPanel.kt:521
fun KeymapState.summary(): String
```

**[Controls.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/Controls.kt)**

```kotlin
// Controls.kt:50
@Composable
fun OreachSwitch(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    trackOn: Color = OreachTheme.colors.primary,
    trackOff: Color = Color.White.copy(alpha = 0.2f),
)

// Controls.kt:102
@Composable
fun OreachSlider(
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    valueRange: ClosedFloatingPointRange<Float> = 0f..100f,
    enabled: Boolean = true,
    activeColor: Color = OreachTheme.colors.primary,
    trackColor: Color = Color.White.copy(alpha = 0.18f),
)

// Controls.kt:165
data class SegmentOption(val label: String, val sub: String? = null)

// Controls.kt:168
@Composable
fun OreachSegmented(
    options: List<SegmentOption>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    mini: Boolean = false,
    tall: Boolean = false,
    onTrack: Color = OreachTheme.colors.primary,
    enabled: Boolean = true,
)

// Controls.kt:241
@Composable
fun OreachChoiceRow(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
)

// Controls.kt:288
@Composable
fun OreachCheckRow(
    label: String,
    checked: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
)

// Controls.kt:331
@Composable
fun SourceSquare(
    color: Color,
    modifier: Modifier = Modifier,
    size: Dp = 30.dp,
    iconSize: Dp = 15.dp,
    icon: String = "srv",
)

// Controls.kt:351
@Composable
fun OreachConfirmDialog(
    title: String,
    description: String,
    okLabel: String,
    onCancel: () -> Unit,
    onConfirm: () -> Unit,
    danger: Boolean = true,
)

// Controls.kt:431
@Composable
fun OreachToast(text: String, modifier: Modifier = Modifier, bottom: Dp = 100.dp)

// Controls.kt:451
@Composable
fun OreachDivider(modifier: Modifier = Modifier, color: Color = Color.White.copy(alpha = 0.06f))

// Controls.kt:456
@Composable
fun OreachIconButton(
    icon: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    size: Dp = 34.dp,
    tint: Color = OreachTheme.colors.onSurface2,
    stroke: Float = 1.8f,
)

// Controls.kt:478
@Composable
fun BasicLabel(
    text: String,
    color: Color = OreachTheme.colors.onSurface,
    size: Int = 14,
    weight: FontWeight = FontWeight.Normal,
    modifier: Modifier = Modifier,
)

// Controls.kt:493
@Composable
fun HSpacer(width: Dp)

// Controls.kt:496
@Composable
fun VSpacer(height: Dp)

// Controls.kt:500
@Composable
fun OutlinePill(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    tint: Color = Color.White,
    background: Color = Color.White.copy(alpha = 0.08f),
)

// Controls.kt:521
@Composable
fun CircleIcon(
    icon: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    background: Color = Color.White.copy(alpha = 0.14f),
    tint: Color = Color.White,
    size: Dp = 46.dp,
    iconSize: Dp = 20.dp,
)

// Controls.kt:545
@Composable
fun PanelCard(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
)

// Controls.kt:558
@Composable
fun RemoteSectionTitle(text: String, modifier: Modifier = Modifier)

// Controls.kt:568
@Composable
fun RemoteValueRow(
    icon: String?,
    label: String,
    value: String? = null,
    onClick: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
)
```

**[RemoteControlCenter.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteControlCenter.kt)**

```kotlin
// RemoteControlCenter.kt:38
@Composable
fun RemoteControlCenter(
    state: RemoteSessionState,
    ui: RemoteControlCenterState,
    onClose: () -> Unit,
    onToast: (String) -> Unit,
    onMinimize: () -> Unit,
    onExit: () -> Unit,
    onFullscreen: () -> Unit,
    modifier: Modifier = Modifier,
    guideTargets: GuideTargets? = null,
)
```

**[RemoteOperationPanel.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteOperationPanel.kt)**

```kotlin
// RemoteOperationPanel.kt:49
@Composable
fun RemoteOperationPanel(
    state: RemoteSessionState,
    keymap: KeymapState,
    onNavigate: (RemotePanelPage) -> Unit,
    onBack: () -> Unit,
    input: RemoteInputController,
    onToast: (String) -> Unit,
    onMinimize: () -> Unit,
    onExit: () -> Unit,
    onConfirmPower: (restart: Boolean) -> Unit,
    onStartOperationGuide: () -> Unit,
    onEditKeymap: () -> Unit,
    modifier: Modifier = Modifier,
)

// RemoteOperationPanel.kt:635
fun sourceColor(source: RemoteSource): Color

// RemoteOperationPanel.kt:642
fun remoteBitrateFromPosition(position: Float): Int

// RemoteOperationPanel.kt:653
fun remoteBitratePosition(bitrate: Float): Float
```

**[RemoteSessionModels.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionModels.kt)**

```kotlin
// RemoteSessionModels.kt:12
enum class RemoteSource(val label: String, val short: String) {
    OFFICIAL("官方服务器", "官方"),
    SERVER("自有服务器", "自有"),
    TAILSCALE("Tailscale", "TS"),
}

// RemoteSessionModels.kt:18
enum class RemoteLatencyTarget(val label: String) { SERVER("到服务器"), DEVICE("到设备") }

// RemoteSessionModels.kt:19
enum class RemoteMeasurementState { WAITING, READY, FAILED, EXPIRED }

// RemoteSessionModels.kt:21
data class RemoteLine(
    val id: String,
    val name: String,
    val sub: String,
    val latencyMs: Int?,
    val source: RemoteSource,
    val ok: Boolean = true,
    val offline: Boolean = false,
    val relayable: Boolean = false,
    val latencyTarget: RemoteLatencyTarget = RemoteLatencyTarget.SERVER,
    val measurementState: RemoteMeasurementState = if (latencyMs == null) RemoteMeasurementState.WAITING else RemoteMeasurementState.READY,
) {
    val measurementText: String get() = when (measurementState) {
            RemoteMeasurementState.WAITING -> "${latencyTarget.label}：待测速"
            RemoteMeasurementState.FAILED -> "${latencyTarget.label}：不可达"
            RemoteMeasurementState.EXPIRED -> "${latencyTarget.label}：已过期"
            RemoteMeasurementState.READY -> latencyMs?.let { "${latencyTarget.label} $it ms" } ?: "${latencyTarget.label}：待测速"
        }
}

// RemoteSessionModels.kt:41
data class RemotePath(
    val name: String,
    val label: String,
    val source: RemoteSource,
    val relayable: Boolean = false,
)

// RemoteSessionModels.kt:48
enum class RemoteQualityMode(val label: String) {
    PRESET("预设画质"),
    CUSTOM("自定义码率"),
}

// RemoteSessionModels.kt:54
data class RemoteSessionInfo(
    val name: String,
    val deviceId: String? = null,
    val path: RemotePath,
    val lines: List<RemoteLine> = emptyList(),
    val lineId: String? = null,
    val relay: Boolean = false,
    val latencyMs: Int? = null,
    val fps: Int? = null,
    val quality: String? = null,
    val qualityMode: RemoteQualityMode = RemoteQualityMode.PRESET,
    val bitrateMbps: Int? = null,
    val viewMode: String = "自适应",
    val resolution: String? = null,
    val hardNat: Boolean = false,
) {
    val currentLatency: Int?
            get() = latencyMs
    val qualityLabel: String
            get() = if (qualityMode == RemoteQualityMode.CUSTOM) bitrateMbps?.let { "$it Mbps" } ?: "未提供配置" else quality ?: "未提供配置"
}

// RemoteSessionModels.kt:77
enum class RemotePanelPage(val title: String) {
    MAIN(""),
    LINE("线路"),
    DISPLAY("显示"),
    PERIPH("外设"),
    MORE("更多"),
    PIP("小窗模式"),
    HIDE_BAR("自动隐藏工具栏"),
    KEYMAP_SETTINGS("其他设置"),
    SYS("系统快捷操作"),
}

// RemoteSessionModels.kt:89
enum class RemoteKeyboardTab(val label: String) {
    IME("输入法"),
    SHORTCUTS("快捷键"),
    PC("电脑键盘"),
}

// RemoteSessionModels.kt:95
enum class TouchMode(val label: String) {
    TOUCH("屏幕触控"),
    POINTER("鼠标指针"),
}

// RemoteSessionModels.kt:100
enum class HideBarMode(val label: String) {
    KEYMAP("按键映射启用时隐藏"),
    ALL("全局隐藏"),
    NEVER("不隐藏"),
}

// RemoteSessionModels.kt:106
enum class RemotePref(val label: String) {
    LOCK_AFTER("远控结束后被控端自动锁屏"),
    MUTE("被控端静音运行"),
    PRIVACY("防窥：关闭被控端显示屏"),
}

// RemoteSessionModels.kt:112
@Stable
class RemoteSessionState(
    info: RemoteSessionInfo,
    actions: RemoteSessionActions,
    runtime: RemoteRuntimeState = RemoteRuntimeState(),
    statistics: RemoteStatistics = RemoteStatistics(),
) {
    var info by mutableStateOf(info)
            private set
    var actions by mutableStateOf(actions)
            private set
    var runtime by mutableStateOf(runtime)
            private set
    var statistics by mutableStateOf(statistics)
            private set
    var stopRequested by mutableStateOf(false)
            private set
    var notice by mutableStateOf<String?>(null)
            private set
    val watchOnly get() = runtime.watchOnly || watchRequested
    val canControl get() = runtime.active && !watchOnly && !runtime.stopping && !runtime.ended && runtime.error == null && !stopRequested
    val fullscreen get() = runtime.fullscreen
    val minimized get() = runtime.minimized
    val elapsedSeconds get() = runtime.elapsedSeconds
    val volume get() = (runtime.volumePercent ?: 0).toFloat()
    val soundOn get() = (runtime.volumePercent ?: 0) > 0
    var panelOpen by mutableStateOf(false)
    var page by mutableStateOf(RemotePanelPage.MAIN)
    var lineReturnPage by mutableStateOf(RemotePanelPage.MAIN)
    var keyboardTab by mutableStateOf<RemoteKeyboardTab?>(null)
    var keyboardPage by mutableStateOf(0)
    var comboMode by mutableStateOf(false)
    var modifiers by mutableStateOf<List<String>>(emptyList())
    var touchMode by mutableStateOf(TouchMode.POINTER)
    var showMouseButtons by mutableStateOf(true)
    var tabletMode by mutableStateOf(false)
    var virtualMouse by mutableStateOf(true)
    var micInQuickBar by mutableStateOf(false)
    var pipInQuickBar by mutableStateOf(true)
    var hideBar by mutableStateOf(HideBarMode.KEYMAP)
    var rightButtonMode by mutableStateOf(false)
    var qualityEditor by mutableStateOf(info.qualityMode)
    val micOn = false
    val autoPip = false
    val notchAdaptive = false
    val prefs = emptyMap<RemotePref, Boolean>()
    fun update(info: RemoteSessionInfo, runtime: RemoteRuntimeState, statistics: RemoteStatistics, actions: RemoteSessionActions = this.actions)
    fun openPanel(target: RemotePanelPage = RemotePanelPage.MAIN)
    fun closePanel()
    fun navigate(target: RemotePanelPage)
    fun backFromPage(): RemotePanelPage
    fun unavailable(label: String)
    fun clearNotice()
    fun requestStop()
    fun requestMinimize()
    fun requestRestore()
    fun requestPip()
    fun toggleSound()
    fun setVolume(percent: Int)
    fun toggleWatch()
    fun toggleMic()
    fun toggleFullscreen()
    fun togglePref(pref: RemotePref)
    fun switchLine(line: RemoteLine): String?
    fun setQuality(value: String)
    fun setQualityMode(mode: RemoteQualityMode)
    fun setFps(value: Int)
    fun setBitrate(value: Int)
    fun setViewMode(value: String)
}

// RemoteSessionModels.kt:211
@Composable
fun rememberRemoteSessionState(sessionKey: Any, info: RemoteSessionInfo, actions: RemoteSessionActions): RemoteSessionState

// RemoteSessionModels.kt:215
enum class ControlSection(val title: String, val icon: String) {
    ROUTE("线路", "route"),
    QUALITY("画质", "image"),
    WINDOW("窗口", "window"),
    SOUND("声音", "volume"),
    SECURITY("安全", "shield"),
    TOOLS("工具", "cube"),
}

// RemoteSessionModels.kt:224
@Stable
class RemoteControlCenterState {
    var expanded by mutableStateOf(false)
    var section by mutableStateOf<ControlSection?>(null)
}

// RemoteSessionModels.kt:230
@Composable
fun rememberRemoteControlCenterState(): RemoteControlCenterState

// RemoteSessionModels.kt:233
object RemotePalette {
    val rail = Color(0xFF0D0D10)
    val panel = Color(0xDB222226)
    val keyboard = Color(0xFF161618)
    val keyboardHead = Color(0xFF1F1F22)
    val page = Color(0xFF121214)
    val pageHead = Color(0xFF0B0B0D)
    val stage = Color(0xFF0B1230)
    val wallA = Color(0xFF152A5E)
    val wallB = Color(0xFF070B1B)
    val blue = Color(0xFF3482FF)
    val green = Color(0xFF2FC46B)
    val orange = Color(0xFFFFA31A)
    val red = Color(0xFFFF5147)
    val purple = Color(0xFF8B6CFF)
    val white = Color.White
    val white86 = Color(0xDBFFFFFF)
    val white80 = Color(0xCCFFFFFF)
    val white75 = Color(0xBFFFFFFF)
    val white70 = Color(0xB3FFFFFF)
    val white62 = Color(0x9EFFFFFF)
    val white55 = Color(0x8CFFFFFF)
    val white40 = Color(0x66FFFFFF)
    val white30 = Color(0x4DFFFFFF)
    val white20 = Color(0x33FFFFFF)
    val white14 = Color(0x24FFFFFF)
    val white10 = Color(0x1AFFFFFF)
    val white08 = Color(0x14FFFFFF)
    val white06 = Color(0x0FFFFFFF)
}
```

**[RemoteSessionScreen.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionScreen.kt)**

```kotlin
// RemoteSessionScreen.kt:53
@Composable
fun PhoneRemoteScreen(
    state: RemoteSessionState,
    keymap: KeymapState,
    mediaContent: @Composable (Modifier, RemoteSurfaceOptions) -> Unit,
    modifier: Modifier = Modifier,
    onToast: (String) -> Unit = {},
    guideSeen: Boolean = true,
    onGuideDone: () -> Unit = {},
)
```

**[RemoteToolbar.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteToolbar.kt)**

```kotlin
// RemoteToolbar.kt:38
fun formatRemoteDuration(totalSeconds: Long): String

// RemoteToolbar.kt:47
@Composable
fun RemoteRail(
    panelOpen: Boolean,
    keyboardOpen: Boolean,
    tasksOpen: Boolean,
    onOps: () -> Unit,
    onKeyboard: () -> Unit,
    onShowDesktop: () -> Unit,
    onTasks: () -> Unit,
    modifier: Modifier = Modifier,
)

// RemoteToolbar.kt:109
@Composable
fun RemoteFab(onClick: () -> Unit, modifier: Modifier = Modifier)

// RemoteToolbar.kt:124
@Composable
fun RemoteFullscreenHandle(onClick: () -> Unit, modifier: Modifier = Modifier)

// RemoteToolbar.kt:138
@Composable
fun RemoteSignalBars(level: Int, modifier: Modifier = Modifier, height: Int = 10)

// RemoteToolbar.kt:172
@Composable
fun RemoteSignalTimer(elapsedSeconds: Long, latencyMs: Int?, modifier: Modifier = Modifier)

// RemoteToolbar.kt:193
@Composable
fun RemotePerformanceStats(
    state: RemoteSessionState,
    modifier: Modifier = Modifier,
    compact: Boolean = false,
    withBackground: Boolean = true,
)

// RemoteToolbar.kt:223
data class ControllerInfo(
    val name: String,
    val path: String,
    val durationSeconds: Long,
    val local: Boolean = false,
)

// RemoteToolbar.kt:231
@Composable
fun ControlledByBanner(
    deviceName: String,
    controllers: List<ControllerInfo>,
    expanded: Boolean,
    onToggle: () -> Unit,
    onDisconnectOne: (ControllerInfo) -> Unit,
    onDisconnectAll: () -> Unit,
    modifier: Modifier = Modifier,
)

// RemoteToolbar.kt:319
@Composable
fun RemotePipCard(
    name: String,
    elapsedSeconds: Long,
    onRestore: () -> Unit,
    modifier: Modifier = Modifier,
)

// RemoteToolbar.kt:360
@Composable
fun RemoteCover(onRestore: () -> Unit, modifier: Modifier = Modifier)
```

**[KeymapInput.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapInput.kt)**

```kotlin
// KeymapInput.kt:7
fun keymapButtons(key: KeymapKey, x: Float = 0f, y: Float = 0f): List<RemoteButton>
```

**[KeymapStorage.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/keymap/KeymapStorage.kt)**

```kotlin
// KeymapStorage.kt:5
data class KeymapProfile(
    val name: String = "默认方案",
    val keys: List<KeymapKey> = keymapDefaultScheme(),
    val alpha: Int = 85,
    val scale: Int = 0,
    val sensitivity: Int = 50,
    val pinchZoom: Boolean = false,
    val vibrate: Boolean = true,
    val view3d: Keymap3D = Keymap3D(),
)

// KeymapStorage.kt:15
interface KeymapStorage {
    suspend fun load(profileId: String): KeymapProfile?
    suspend fun save(profileId: String, profile: KeymapProfile)
}

// KeymapStorage.kt:20
enum class KeymapFunction { KEYBOARD, HIDE_KEYS }
```

**[RemoteInput.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInput.kt)**

```kotlin
// RemoteInput.kt:5
enum class RemoteKey(val label: String) {
    A("A"),
    B("B"),
    C("C"),
    D("D"),
    E("E"),
    F("F"),
    G("G"),
    H("H"),
    I("I"),
    J("J"),
    K("K"),
    L("L"),
    M("M"),
    N("N"),
    O("O"),
    P("P"),
    Q("Q"),
    R("R"),
    S("S"),
    T("T"),
    U("U"),
    V("V"),
    W("W"),
    X("X"),
    Y("Y"),
    Z("Z"),
    DIGIT_0("0"),
    DIGIT_1("1"),
    DIGIT_2("2"),
    DIGIT_3("3"),
    DIGIT_4("4"),
    DIGIT_5("5"),
    DIGIT_6("6"),
    DIGIT_7("7"),
    DIGIT_8("8"),
    DIGIT_9("9"),
    F1("F1"),
    F2("F2"),
    F3("F3"),
    F4("F4"),
    F5("F5"),
    F6("F6"),
    F7("F7"),
    F8("F8"),
    F9("F9"),
    F10("F10"),
    F11("F11"),
    F12("F12"),
    CTRL("Ctrl"),
    SHIFT("Shift"),
    ALT("Alt"),
    META("Win"),
    ESCAPE("Esc"),
    ENTER("Enter"),
    SPACE("Space"),
    TAB("Tab"),
    BACKSPACE("Backspace"),
    CAPS_LOCK("CapsLock"),
    PRINT_SCREEN("PrtSc"),
    SCROLL_LOCK("ScrLk"),
    PAUSE("Pause"),
    INSERT("Ins"),
    DELETE("Del"),
    HOME("Home"),
    END("End"),
    PAGE_UP("PgUp"),
    PAGE_DOWN("PgDn"),
    UP("↑"),
    DOWN("↓"),
    LEFT("←"),
    RIGHT("→"),
    MENU("Menu"),
    MINUS("-"),
    EQUAL("="),
    LEFT_BRACKET("["),
    RIGHT_BRACKET("]"),
    BACKSLASH("\\"),
    SEMICOLON(";"),
    QUOTE("'"),
    COMMA(","),
    PERIOD("."),
    SLASH("/"),
    GRAVE("`"),
    NUM_LOCK("NumLk"),
    NUMPAD_0("Num0"),
    NUMPAD_1("Num1"),
    NUMPAD_2("Num2"),
    NUMPAD_3("Num3"),
    NUMPAD_4("Num4"),
    NUMPAD_5("Num5"),
    NUMPAD_6("Num6"),
    NUMPAD_7("Num7"),
    NUMPAD_8("Num8"),
    NUMPAD_9("Num9"),
    NUMPAD_DIVIDE("Num/"),
    NUMPAD_MULTIPLY("Num*"),
    NUMPAD_DECIMAL("Num."),
    NUMPAD_ENTER("NumEnter");
}

// RemoteInput.kt:105
enum class RemoteMouseButton { LEFT, RIGHT, MIDDLE }

// RemoteInput.kt:106
sealed interface RemoteButton {
    data class Keyboard(val key: RemoteKey) : RemoteButton
    data class Mouse(val button: RemoteMouseButton) : RemoteButton
}

// RemoteInput.kt:110
sealed interface RemoteInputEvent {
    data class Button(val button: RemoteButton, val down: Boolean) : RemoteInputEvent
    data class Text(val text: String) : RemoteInputEvent
    data class Scroll(val horizontal: Int, val vertical: Int) : RemoteInputEvent
    data class RelativePointer(val dx: Float, val dy: Float) : RemoteInputEvent
}

// RemoteInput.kt:119
fun remoteButton(label: String): RemoteButton?

// RemoteInput.kt:129
fun remoteChord(label: String): List<RemoteButton>

// RemoteInput.kt:136
class RemoteInputController(
    private val allowed: () -> Boolean,
    private val emit: (RemoteInputEvent) -> Unit,
) {
    val enabled get() = allowed()
    fun press(owner: Any, buttons: List<RemoteButton>)
    fun release(owner: Any)
    fun releaseAll()
    fun tap(buttons: List<RemoteButton>)
    fun chord(label: String)
    fun text(value: String)
    fun scroll(horizontal: Int = 0, vertical: Int)
    fun move(dx: Float, dy: Float)
}
```

**[RemoteKeyboardPanel.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteKeyboardPanel.kt)**

```kotlin
// RemoteKeyboardPanel.kt:96
@Composable
fun RemoteKeyboardPanel(
    state: RemoteSessionState,
    input: RemoteInputController,
    onClose: () -> Unit,
    modifier: Modifier = Modifier,
)
```

**[RemoteMediaSlot.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteMediaSlot.kt)**

```kotlin
// RemoteMediaSlot.kt:8
fun remoteSurfaceOptions(
    state: RemoteSessionState,
    focused: Boolean,
    blocked: Boolean = false,
    pointerOwnedByKeymap: Boolean = false,
    pinchZoom: Boolean = false,
): RemoteSurfaceOptions
```

**[RemotePreview.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemotePreview.kt)**

```kotlin
// RemotePreview.kt:39
@Composable
fun PreviewRemoteDesktopStage(
    state: RemoteSessionState,
    modifier: Modifier = Modifier,
    showTaskbar: Boolean = true,
)
```

**[RemoteSessionContract.kt](C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/ui/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionContract.kt)**

```kotlin
// RemoteSessionContract.kt:5
data class RemoteStatistics(
    val framesPerSecond: Float? = null,
    val bitrateMbps: Float? = null,
    val roundTripMs: Int? = null,
    val packetLossPercent: Float? = null,
    val resolution: String? = null,
    val transport: String? = null,
    val network: String? = null,
)

// RemoteSessionContract.kt:16
data class RemoteRuntimeState(
    val active: Boolean = false,
    val watchOnly: Boolean = true,
    val volumePercent: Int? = null,
    val fullscreen: Boolean = false,
    val minimized: Boolean = false,
    val stopping: Boolean = false,
    val ended: Boolean = false,
    val elapsedSeconds: Long = 0,
    val pointerCaptured: Boolean? = null,
    val error: String? = null,
)

// RemoteSessionContract.kt:30
data class RemoteSessionActions(
    val stop: () -> Unit,
    val input: ((RemoteInputEvent) -> Unit)? = null,
    val setVolume: ((Int) -> Unit)? = null,
    val setInputEnabled: ((Boolean) -> Unit)? = null,
    val setFullscreen: ((Boolean) -> Unit)? = null,
    val setQuality: ((String) -> Unit)? = null,
    val setFps: ((Int) -> Unit)? = null,
    val setBitrate: ((Int) -> Unit)? = null,
    val setViewMode: ((String) -> Unit)? = null,
    val selectNextLine: ((String) -> Unit)? = null,
    val minimize: (() -> Unit)? = null,
    val restore: (() -> Unit)? = null,
    val enterPip: (() -> Unit)? = null,
    val maximize: (() -> Unit)? = null,
    val power: ((Boolean) -> Unit)? = null,
    val haptic: (() -> Unit)? = null,
    val surfaceOptionsAvailable: Boolean = false,
)

// RemoteSessionContract.kt:53
data class RemoteSurfaceOptions(
    val nativePointerEnabled: Boolean,
    val touchMode: TouchMode,
    val tabletMode: Boolean,
    val rightButtonMode: Boolean,
    val pinchZoom: Boolean,
)

// RemoteSessionContract.kt:61
fun remoteStatisticsLines(info: RemoteSessionInfo, runtime: RemoteRuntimeState, stats: RemoteStatistics): List<String>
```
