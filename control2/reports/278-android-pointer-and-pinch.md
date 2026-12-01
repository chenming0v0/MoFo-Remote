# 278：Android pinch 与指针捕获

## 编码前审查与实施方案

### 基线、工作树与路径所有权

- 唯一源码工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-278-20261202`
- 分支：`codex/oreach-android-pointer-pinch`
- 编码前 HEAD：`c41a72c58caa03883eae1d3b2c394399f4d0b8c2`；工作树干净，`git diff --check HEAD` 通过，无未提交 diff。
- 276 已在父仓 STATE 标记审阅完成。277 报告已交付但 STATE 未记录独立审阅；本轮在修改前独立逐项复核其基线提交 `c41a72c` 的完整 6 文件 diff。观看态呈现权限、Activity 窗口附着/暂停/销毁的全屏恢复及认证代次检查与报告一致，静态复核未发现阻止本任务的现行问题。277 尚无平台云端运行证据。
- 本轮路径 owner 为 Android 客户端画面与输入实现，以及共享 UI 的能力/选项投影。277 已合入此基线；其与本轮相交的 `UiFormalRemoteMount.kt` 由本轮在既有实现上只增加 pinch 能力投影。276 的设备库/账号路径不相交。父仓已有其他任务的未提交变更，本轮不触碰。

### 当前行为与真实能力

- 冻结输入合同 `engine/media-api/src/input.rs` 已定义 `Touch`（action、pointer_id、归一化 x/y、压力、接触尺寸及旋转）与 `ReleaseAll`；`engine/media-client/native/input.c` 已验证这些字段并将触点送给上游，故本地显示缩放和逆坐标点击无须新网络消息或 ABI 修改。
- Android host 的 `engine/host/android/src/host.rs` 与 `AccessibilityInputBridge.capabilities()` 均声明 `touch=false`；`engine/host/android/native/input_android.cpp` 只接受 `pointerId=0`，并以 `get_capabilities() == 0` 关闭上游 pen/touch feature flags。Windows host 的 `engine/host/windows/src/lib.rs::input_capabilities()` 同样固定 `touch=false`。这些是执行端实际能力，不是共享错误回退值；本任务保持 tablet 多点触控 disabled，并报告可复核的 no-go，不改冻结 ABI/host 注入。
- `AndroidMediaView` 当前只按视频宽高居中布局 `SurfaceView`；`ClientInputMapper.geometry()` 以 letterbox 内容矩形归一化点击。`RemoteSurfaceOptions.pinchZoom` 已从 UI 传到 Android 内容槽，但没有被消费；UI 的 `pinchZoomAvailable` 也没有从平台能力投影，因此设置不可用。
- 用户的 `pinchZoom` 已由 `SecretKeymapStorage` 按 profile 写入版本化记录；`KeymapPersistenceTest.saveAwaitsPersistenceAndCanBeLoadedByNextSession` 已覆盖保存后新状态重建读回。保留既有存储格式；本地 zoom/pan 只随当前画面 View 存活，画面 View 重建时回到适配比例。
- Android `UiRemotePlatform` 当前 `pointerCaptured=null`；`AndroidMediaView` 没有调用 `requestPointerCapture` 或接系统回调。现有 mapper 可在失焦、ACTION_CANCEL、Surface 销毁时发送 `release_all`，本轮需把系统捕获状态与相同清理路径连起来。

### 独占实现路径

预计只改以下 Oreach 路径：

- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiRemotePlatform.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiFormalRemoteMount.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionContract.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteMediaSlot.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionScreen.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionStateTest.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaContent.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidRemotePlatform.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaView.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/ClientInputMapper.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/ClientSurfaceLifecycle.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/VideoViewportTransform.kt`（新增）
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/ClientInputMapperTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaViewPointerCaptureTest.kt`（新增）

上述 10 条现存候选源/测试文件编码前均为 LF（CRLF=0、lone CR=0）；新增文件使用 LF。编码前 `git status --short --branch` 只有分支行，无改动；`git diff --name-only` 为空。父仓交付报告单独写入指定路径，不纳入 Oreach 提交。

### 实施步骤

1. 新增纯几何 viewport 变换：按窗口与视频宽高 letterbox；双指使用稳定的两指 ID、焦点锚点实现 1x–4x 缩放和平移；边界限制避免可见视频区域越过画面边界；触点逆变换到原视频矩形后继续使用既有绝对点击字段。第三指采用明确拒绝合同：忽略第三指，若原双指任一抬起则本手势剩余触点全部忽略到 ACTION_UP/CANCEL，不合成为远端点击。
2. pinch 启用时由 Android View 所有双指手势；第二指到达即释放此前可能按下的远端输入，pinch 期间不发送触点/鼠标事件。ACTION_CANCEL、焦点丢失、窗口离开、Surface 销毁及媒体权限关闭都清空所有 pressed 状态。
3. 只在已授权控制、画面焦点有效且用户启用 3D 键位模式时请求 Android View Pointer Capture。以 API 可用性、`requestPointerCapture`/`releasePointerCapture`、`hasPointerCapture` 和 `onPointerCaptureChange` 回填真实状态；捕获鼠标通过相对轴发送相对移动，不与 Compose 触控键位双发。捕获拒绝或调用异常保持 false/不可用并走释放路径；失焦/退出释放系统捕获和远端输入。
4. 把 pinch 可用性从 Android 平台尺寸状态投影给现有设置；tabletModeAvailable 显式保持 false。保留已有 profile 持久化格式与同一 media session/Surface，不因 pinch 变化重新登记 Surface。
5. 定向 Android instrumentation 覆盖双指缩放/平移后点击、第三指拒绝、系统捕获成功/拒绝/异常、焦点退出与系统取消释放、同一 Surface 生命周期与重建。另写临时 Python 内存复现覆盖旋转方向/横竖分辨率、letterbox、非均匀尺寸比例、锚点平移缩放、边缘/边界映射与按下释放状态。
6. 逐项审阅最终 diff、路径、LF 和 `git diff --check`，仅以精确 Oreach 路径清单 `git commit --only` 提交；不推送。遵守 `CLOUD-ONLY.md`，本机不运行 Gradle、Java、Android、adb、模拟器或媒体；真实 Android instrumentation 由主代理统一触发云端执行。

## 实施结果

### 已交付

- 新增 `VideoViewportTransform`，将视频按窗口尺寸等比适配并居中，双指缩放支持 1x–4x 和焦点锚定平移；平移量限制在视频覆盖视口的边界内。缩放只改变既有 `SurfaceView` 的显示矩阵，不重新创建或登记媒体 Surface。
- `ClientInputMapper` 的绝对点击使用变换后的显示矩形逆映射到视频归一化坐标；pinch 开始先释放可能按下的远端输入，pinch 手势期间不发远端触点。只跟踪最初两指，第三指忽略；双指任一抬起后忽略剩余触点直至手势结束。
- Android Pointer Capture 仅在控制焦点、3D 键位请求和相对鼠标能力同时满足时请求；通过平台真实捕获状态回调更新 UI。捕获鼠标使用相对轴；系统拒绝、请求异常、ACTION_CANCEL、失焦、Surface 销毁和 View 移除均清理按下状态并释放捕获。
- 将 Android 的 pinch 能力接入共享设置；tabletMode 明确保持关闭。键盘/鼠标输入会随窗口焦点、媒体控制权、阻断状态和捕获请求状态关闭或放行。
- 保留 `ClientSurfaceLifecycle` 与 `AndroidMediaView` 的既有公开可见性和原公开构造入口；View 的内部实现通过 Surface 生命周期回调连接现有登记逻辑。

### 验证

- 临时 Python 内存复现通过，覆盖横屏到竖屏尺寸切换、letterbox、非同宽高比适配、焦点锚定缩放和平移、最大缩放、平移边界、逆坐标点击、显示边缘坐标，以及二指接管/取消/失焦/捕获丢失时的按下释放。
- `git diff --check` 通过；13 条 Oreach 改动路径均为 LF，暂存区提交前为空，未触及冻结 C ABI、Android/Windows host 注入代码或其他 worktree。
- 已新增 common 状态门控测试及 Android instrumentation：pinch 后点击映射、第三指忽略、同一 Surface 生命周期、捕获成功/拒绝/请求异常、系统取消和失焦释放；相对鼠标轴测试对 API 26+ 做版本门控。
- 按 `CLOUD-ONLY.md`，本机未运行 Gradle、Java、Android、adb、模拟器或媒体测试。commonTest 与 Android instrumentation 尚待主代理触发云端执行。

### 能力边界与待云端验证

冻结输入合同虽定义 Touch 和 ReleaseAll 字段，但 Android host `engine/host/android/src/host.rs`、`AccessibilityInputBridge.capabilities()` 报告 `touch=false`，`engine/host/android/native/input_android.cpp` 的触点注入只接受 `pointerId=0` 且 host feature flags 关闭 pen/touch；Windows host `engine/host/windows/src/lib.rs::input_capabilities()` 也固定 `touch=false`。因此本次没有改 ABI 或伪装多点触控可用性；tablet 多点触控仍 disabled，pinch 仅在客户端本地变换画面。

待云端确认 commonTest 与 Android instrumentation 在支持 API 26+ 的设备上通过，并在最低 API 24 上验证无捕获能力时保持普通输入路径；还需在真实画面旋转/分辨率变化与系统拒绝捕获场景验收 Pointer Capture 回调及输入释放。

### 提交路径与版本

提交 `240fc36eb9bf92ec022015bb503b4773c25dbbf1` 仅包含以下 13 个路径（均相对于唯一 Oreach worktree）：

- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiFormalRemoteMount.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiRemotePlatform.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteMediaSlot.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionContract.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionScreen.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionStateTest.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaContent.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidRemotePlatform.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaView.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/ClientInputMapper.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/VideoViewportTransform.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/ClientInputMapperTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaViewPointerCaptureTest.kt`
