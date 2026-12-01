# 321：Android 当前远控会话系统 PiP

## 修改前方案与基线

- 任务：`control2/tasks/321-android-system-pip.md`，完整读取；遵守 `control2/CLOUD-ONLY.md`。288 审计与只读原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)/js/phone-session.js` 已读取；原型的 ps-min/ss-restore 是应用内小窗，本任务按明确要求实现用户主动进入 Android 系统 PiP。
- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。源码工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-321-android-pip`。
- 基线：从 Oreach 当前 `dev` 创建，HEAD `217b8daf7d232846d79c32308e38b334636e429b`，分支 `codex/oreach-android-system-pip`。新工作树初始 `git status --short`、`git diff --check` 均无输出。
- 修改前换行：目标 Kotlin/XML 的 index/worktree 均为 LF，属性 `text=auto eol=lf`；无 CRLF 差异。
- 独占 owner：当前会话独立实施；不派生或联系代理。父仓只写本报告，不改主 checkout、不推送、不 dispatch。

### 已确认的源码生命周期

1. MainActivity.onPause 仅 detachWindow；onDestroy/Compose DisposableEffect 经 UiRuntime.dispose → MediaStore.detach → AndroidMediaPort.onUiDetached 回收应用级会话。
2. AndroidMediaContent 在 auth.sessionId/generation 下创建 AndroidMediaView；ClientSurfaceLifecycle.destroyed 同步 detach Surface、interruptForSurfaceLoss、注销，并异步 stop/join。MediaCoordinator.interruptForSurfaceLoss 会停止匹配 surface，因此不能重建或迁移到第二个 Surface。
3. MediaCoordinator 持有真实 native lease、Surface registry ID；ClientSurfaceOwner 固定授权。可信 offer 提供真实 remoteWidth/remoteHeight；MediaBindings.clientPlaybackAuthorized 校验 Rust 活授权、真实快照与 offer。
4. UiFormalRemoteMount 已用 movableContentOf 保持媒体内容，RemoteSessionActions.enterPip 尚未接线；PhoneRemoteScreen 包含控制栏、输入层及固定 16:9 内容区域。
5. AndroidMediaView 的失焦回调释放 mapper 和 pointer capture。PiP 必须在请求时也同步关闭本地输入，并通过平台输入闸门释放远端按键；恢复必须核对当前批准和用户原来的输入选择。

### 实施方案

1. 新增 Android media/PiP owner，固定 Activity 实例、授权与 mediaId/generation，核验 API 26+/系统 feature/当前可操作窗口/真实 canPresent；调用前重验，系统拒绝不发布 PiP 成功。
2. MainActivity 声明 supportsPictureInPicture 与尺寸/方向配置处理，转发真实 PiP、窗口焦点及生命周期回调；正常 onPause 保留媒体。onStop/销毁回收捕获的 PiP owner；恢复只清理呈现占用。
3. 在允许的 AndroidMediaPort/AndroidRemotePlatform/AndroidMediaContent 中接线，保留同一 AndroidMediaView/SurfaceView/Surface/native owner；关闭旧窗口的迟到回调必须经过身份核对。
4. 共享层增加 PiP 状态/能力投影与正式按钮挂载；PhoneRemoteScreen 在原媒体调用位置隐藏 chrome 和输入层，以实际窗口尺寸展示原画面，不切换整个媒体分支。
5. 添加 commonTest、Android owner 回归和真实云端 instrumentation，覆盖进入回调、同 Surface、恢复、关闭释放、失效目标及不支持环境。真实媒体双端测试如需 CI 接线，报告明确类、API 和参数；不伪造授权或帧。

### 精确写集约束

- androidApp/src/main/AndroidManifest.xml
- androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt
- androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/{AndroidMediaPort,AndroidRemotePlatform,AndroidMediaContent}.kt
- 必要新增 android/media/PiP owner 模块
- app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/{UiRemotePlatform,UiFormalRemoteMount}.kt
- app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/{RemoteSessionContract,RemoteSessionScreen}.kt
- 对应新增 commonTest/androidTest

MediaCoordinator、ClientSurfaceLifecycle/ClientSurfaceOwner、decoder、音量 Java/JNI、ABI/vendor/锁、workflow、preview 均只读。所有 Kotlin/Android/ADB/媒体和编译在云端运行；本机仅做源码检查与临时 Python 文件/可复现逻辑校验。

## 实施与验证结果

实现已完成，并已限定路径提交。云端编译与运行验收尚未执行；以下源码检查不能替代 Android 实测。

### 最终行为和所有者边界

- `AndroidPipOwner` 固定 Activity 包装实例与完整 `MediaAuthorization + MediaTarget`；只对当前客户端、真实 `canPresent`、非 stopBusy、有效远端尺寸、已通过 Rust 活授权检查的目标发布能力。`AndroidPipSurface` 额外核对 AndroidMediaView 已挂载、Surface 有效且 rootView 属于当前 Activity。API <26、无 FEATURE_PICTURE_IN_PICTURE、Activity 不在前台/失焦、host、未出首帧和旧目标均无可调用能力。
- `AndroidMediaPort` 复用 `MediaBindings.clientPlaybackAuthorized` 校验真实 Rust owner、snapshot 和 offer。冻结的 MediaCoordinator 已有 `authorizationForVerification()` 只读 accessor；本次借它读取当前 native owner ID，未新增 setter、反射、授权构造或第二条媒体启动链。
- 正式小窗按钮先关闭并排空 `UiRemoteInputBridge`，其 finally 发送 ReleaseAll，再交给 Android owner 同步释放 mapper/pointer capture、关闭平台输入闸门，等待 `coordinator.enableInput(false)` 完成后进入系统 PiP。原生 ReleaseAll 在 `engine/media-client/native/input.c:31` 不要求对端输入 capability，因此纯观看仍能安全释放；已只读追到 Rust `media_manager/requests.rs:123` 的当前目标/活授权检查。
- `enterPictureInPictureMode` 返回 true 只保留 entering；真正 active 只由 MainActivity 的 `onPictureInPictureModeChanged` 回填。返回 false/抛错回填“系统未允许进入画中画”等消息并恢复闸门，不停止正常播放。
- 宽高比来自本会话认证 offer 中的 remoteWidth/remoteHeight，普通 PiP 范围夹到 `[100/239, 239/100]`，正常比例保留原始整数比。API31+ 显式 `setAutoEnterEnabled(false)`。
- Manifest 处理 `orientation|screenSize|smallestScreenSize|screenLayout`，PiP 正常尺寸/方向变化保留 Activity；未覆盖 `onConfigurationChanged`，Android/Compose 原有配置与资源分发继续执行。MainActivity 正常 PiP 的 onPause 保留 window/fullscreen 状态；onStop 在小窗不可见后回收已捕获租约。退出 false 回调与 onResume 的两种顺序均覆盖：恢复保留会话，关闭回收原 owner。
- 共享层追加 `pictureInPicture/inputSuspended`，只隐藏 chrome/键位/鼠标/引导/面板/提示及输入，PiP 时内容填满窗口。`RemoteMediaSlot` 仍在原调用位置，`AndroidView` 的 auth key、factory、ClientSurfaceLifecycle 与 SurfaceView 身份不变；PiP 模块不创建 Surface、不调用解码/媒体 start。
- `requestedInputEnabled` 保存用户原输入选择；PiP/失焦阻断与用户选择分开，恢复需同一当前授权、真实活 lease、窗口恢复及焦点。观看偏好不会被恢复流程改成控制。音量实现未改，已有全屏系统栏、pointer mapper/capture 均继续复用。
- 关闭/销毁通过完整 auth/mediaId/generation 选中 port owner。`closePipSession` 与 Compose 离屏回收在同一 releaseGate 内先撤销、disconnect、join，再释放 owner；旧清理任务在锁内重新检查捕获 owner/revision，避免 disconnect 穿过新会话。旧 Activity 包装实例的回调直接忽略；已被新目标替代的旧呈现租约不能关闭新 Activity。

### 精确提交写集（18 个文件）

以下路径均相对于源码工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-321-android-pip`：

| 路径 | 内容 |
|---|---|
| `androidApp/src/main/AndroidManifest.xml` | 系统 PiP 与配置变化声明 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt` | 窗口/PiP/焦点/停止与销毁回调，PiP inset/通知隐藏 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipOwner.kt` | 新增目标与窗口绑定状态机 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipWindow.kt` | 新增 Android 系统 API、feature 与比例适配 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipSurface.kt` | 新增当前视图/窗口归属检查及同步输入释放 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt` | 活授权投影、输入选择保留、精确 owner 回收接线 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidRemotePlatform.kt` | PiP 状态与回调投影 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaContent.kt` | 借用原 view、PiP 输入禁用 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiRemotePlatform.kt` | PiP 呈现合同 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiFormalRemoteMount.kt` | 正式按钮、虚拟输入排空、回调状态挂载 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionContract.kt` | PiP 运行状态与输入选项投影 |
| `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionScreen.kt` | 同媒体调用点隐藏 chrome/输入，PiP 布局 |
| `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemotePipPresentationTest.kt` | 新增 2 项共享投影回归 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipOwnerTest.kt` | 新增 11 项状态机/所有者回归 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipAvailabilityTest.kt` | 新增真实 Activity/系统支持与无会话能力检查 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SystemPipEvidence.kt` | 新增云端证据、同轮校验及真实 SystemUI 操作助手 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SystemPipHostTest.kt` | 新增真实批准/录屏/音源/输入接收端 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SystemPipUserPathTest.kt` | 新增正式 MainActivity 真实 PiP 进入/恢复/关闭场景 |

### 本机已执行验证

1. 完整任务、CLOUD-ONLY、288 报告、指定原型与现有生命周期/授权/输入链源码审阅；改代码前本报告已落盘。
2. 临时 Python 校验通过：精确 18 路径白名单；全部 UTF-8/LF；17 个 Kotlin 文件通过 tree-sitter 0.27.0 + tree-sitter-kotlin 1.1.0 语法树解析；Manifest XML 解析、PiP/configChanges/无悬浮窗权限检查。
3. AST 检查 `RemoteMediaSlot(options, Modifier.fillMaxSize(), mediaContent)` 仍恰好一个，祖先中没有 if_expression；AndroidMediaContent 的 AndroidView、AndroidMediaView 和 ClientSurfaceLifecycle 构造调用数与基线一致；新增 PiP 模块没有 SurfaceView/Surface 构造、registerSurface、NativeBridge 或 startMedia 调用。
4. 12 个关键冻结文件与基线 Git blob 逐字节比较通过：MediaCoordinator、ClientSurfaceOwner、ClientSurfaceLifecycle、AndroidMediaView、MediaBindings、ClientPlaybackVolume、SessionAudioOutput.java、native input.c、两条相关 workflow、cloud_instrumentation.sh、cloud_pair.py。其余路径由精确 diff 写集约束。
5. `git diff --check` 通过；语义 diff 与输入/关闭恢复时序人工复查完成。新增 16 个测试方法只完成源码/语法核对，未运行 Kotlin/JUnit/Android。

临时校验脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-7f570e93/scratch/verify_321.py`；结果及每文件 SHA-256：同目录 `verification-321.json`。静态解析器二进制 wheel 仅解包在该 scratch 中；没有启动编译器、Gradle、Kotlin、Android、ADB 或媒体程序。未推送或 dispatch。

### 待主代理接入的云端类、API 与验证名单

| 类/方法 | 环境 | 必须验证 |
|---|---|---|
| `io.github.chenming0v0.oreach.ui.remotemount.RemotePipPresentationTest` | 现有 shared-ui-control2 的 `:app:desktopTest` | 2 项：PiP/进入输入门禁、观看/全屏/音量偏好保留、恢复选项、默认无能力 |
| `io.github.chenming0v0.oreach.android.media.AndroidPipOwnerTest` | Android API24+；建议 API26、API35 各跑 | 11 项：等待实际回调、系统 false、异步等待后过期、旧 Activity/host/未出帧/尺寸缺失/无 Surface/不支持、活授权撤销、关闭一次、两种恢复顺序、停止收起、旧回调不伤新目标、非 PiP 销毁、宽高比 |
| `io.github.chenming0v0.oreach.android.media.AndroidPipAvailabilityTest` | API24/25、API26+，另加无 PiP feature 设备 | 真实 MainActivity 配置与支持结果；无当前会话始终无能力；低 API 不调用新系统方法 |
| `io.github.chenming0v0.oreach.android.media.app.SystemPipHostTest#realHostForSystemPip` | 真正云端 Android API34+ host | 真实登录/审批/MediaProjection/音源/无障碍输入及最终 capture 回收 |
| `io.github.chenming0v0.oreach.android.media.app.SystemPipUserPathTest#realMainActivityPipRestoreAndDismiss` | 真正云端 API26+ client；主矩阵 API35 AOSP，另跑 API26/31 | 正式 MainActivity/PhoneApp 按钮进入、真实系统进入回调、view/SurfaceView/Surface/registry/native owner/sessionSerial 不变、连续返回帧、输入/捕获释放、系统恢复、用户观看选择和音量43保留、旋转、全屏下再次进入、真实 SystemUI 关闭后的撤权/Surface 回收/旧闭包拒绝 |

建议同时保留现有 `RemoteMountInputTest`、`RemoteMediaSlotTest`、`RemoteSessionStateTest`、`AndroidMediaViewPointerCaptureTest` 和 `SessionVolumeUserPathTest` 的既有云端门禁。生产 Android 编译、lint、androidTest 编译及上述运行结果均待同提交 SHA 云端执行。

### 真实双端 PiP 接线方案

当前 `tests/media/android-client/cloud_instrumentation.sh:57` 使用明确类名单，`tests/media/app/android/cloud_pair.py` 使用明确 case 分支；本任务按冻结边界没有修改它们。主代理需将两个 Android owner/availability 类加入独立 instrumentation 名单，并为真实 PiP 增加配对分支，不能只跑所有者模型后标为系统 PiP 通过。

1. 用同 SHA 构建 app/test APK，保留现有原生库、真实媒体夹具和 tone.wav 生成步骤。每轮独立 UUID `attempt`，分别执行 `pipCase=control` 与 `pipCase=watch`；watch 通过正式“仅观看”按钮关闭本地控制偏好，host 仍提供真实输入能力，才能检查恢复不会把用户观看选择打开。
2. 两端参数：`controlUrl/controlPin/controlUser/controlPassword`（真实临时 HTTPS 服务），`mediaPeerKey`（另一端真实 identity），`attempt/pipCase/sourceSha/runId/runAttempt/appApkSha256/testApkSha256`。host 另需现有 CloudMediaUi 的 `bindAddress/advertiseIp`；client 在收到 `request-ready.json` 后附 `mediaTarget=device_id`。
3. host 执行 `SystemPipHostTest#realHostForSystemPip`，通过正式请求/确认批准与系统录屏授权产生会话；创建真实动态画面/音源，然后写 `pip-host-ready.json` 与 `fixture.json`。client 执行 `SystemPipUserPathTest#realMainActivityPipRestoreAndDismiss`，使用 `prepareProfile()` 的真实登录响应启动正式 MainActivity，再通过 PhoneApp 发起连接。
4. 网络必须允许正式 MainActivity 自动选择的客户端绑定地址/端口到达 host。client 不读取 CloudMediaRouteActivity 的 bindAddress/advertiseAddress intent，现有固定双 AVD UDP redir 不能直接当作该正式入口已接线；需使用可互通的云端设备/桥接接口，或在云端编排中实际验证并路由该自动选择的地址。不能给 MainActivity 注入假授权、修改冻结网络代码或换成无 PiP 回调的旧 debug Activity 冒充正式入口。
5. 同 attempt 交换 host→client：`fixture.json`、`pip-host-ready.json`、`formal-probe-response.json`；client→host：`formal-probe-request.json`、`pip-client-released.json`。host 的 input probe 读真实 AccessibilityInputBridge 按下状态。客户端验证真实返回图片中的 nonce 与递增 frame，既检查元数据也检查实际像素。
6. SystemUI 菜单使用 AOSP `expand_button/expand` 和 `dismiss/dismiss_button` 控件；缺控件会保存 `pip-system-menu.xml/png` 并使测试失败，不能以手调 modeChanged 或 ActivityScenario 状态代替系统回调。每端 JUnit 必须成功；缺项/skip/超时不能记通过。
7. 收集两端 `files/media-evidence/app/system-pip-{host,client}-{attempt}.json`、PiP 各阶段 PNG、失败层级、logcat、两端录屏和原始 instrumentation 输出，核验提交/APK hash/attempt/session/owner 标识、Surface 回收以及 host capture 释放。`pip-client-released.json` 只在所有断言通过后写出；host 必须收到同轮成功证据才通过。

### 交付状态

- 当前源码实现与静态检查已完成；同 SHA 云端编译、真实系统 PiP/同 Surface/关闭回收验收待主代理接线执行。
- 未修改 MediaCoordinator、decoder、音量 Java/JNI、ABI/vendor/锁、workflow 或任一根仓 preview；没有派生/联系代理，没有推送/dispatch，没有修改主源码 checkout。
- 父仓本报告单独留存，不纳入 Oreach 限定源码提交。
- 提交 SHA：`97bed0b7a7b7d25d0bd274d71492167559d8d85e`；标题：`feat: 接通 Android 当前会话系统画中画`。
- 提交方式：明确 18 路径 `git commit --only --file ... -- <paths>`；提交父节点等于上述基线；提交后核对 commit 路径集合与白名单完全一致。
- 提交后工作树 `git status --porcelain` 为空；统计 18 files changed，1190 insertions，178 deletions（RemoteSessionScreen 的缩进计入 diff）。本报告位于父仓，未混入该 commit。
