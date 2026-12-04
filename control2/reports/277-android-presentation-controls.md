# 277：Android正式远控本地呈现控制

## 实施方案（编码前核对）

### 当前基线与路径边界

- Oreach 仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，分支 `dev`，HEAD `18f0e1521a2d24c08ad4c5c51170805be4c8ece8`，相对 `origin/dev` 无领先/落后；工作树干净。
- 276 已完成且提交。其与本任务交叠的 `app/src/commonMain/.../ui/integration/UiActions.kt` 仅新增注册/重命名/最近记录 action 分支；277 如需调整本地呈现动作的观看权限，将仅修改对应既有 SetVolume/SetFullscreen 分支，不改 276 新增分支。`UiFormalRemoteMount.kt` 未被 276 修改。
- 272 Android 测试改动只涉及 `androidTest`、debug UI 测试适配及测试脚本，不触及本方案业务实现路径。
- 原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。冻结 D025 媒体 sink ABI、`engine/media-client` 和 vendor 不变。
- 已确认下列既有文件均为 LF（零 CRLF）：`UiActions.kt`、`UiFormalRemoteMount.kt`、`MainActivity.kt`、`AndroidRemotePlatform.kt`、`AndroidMediaPort.kt`、`AndroidMediaView.kt`、`AndroidManifest.xml`。

### 源码行为与取舍

- Android 目前把 `setVolume`、`setFullscreen` 固定报 unsupported；平台状态也未发布这两项能力。共享正式远控挂载仅在 Control + canControl 时暴露声音/全屏，`UiActions` 和 `MediaStore.control` 亦拒绝 View 模式。
- Surface 由按认证代次 key 的 `AndroidMediaContent` 持有，`UiFormalRemoteMount` 使用 movable content 保持同一 Surface；全屏实现应只改当前 Activity 窗口 Insets，不触发媒体重建。
- Moonlight `AudioOutput` 是播放对象实际所有者，但当前应用层只有 `MediaCoordinator`/`NativeEnginePort`，没有可认证到当前会话的运行时 AudioOutput 控制句柄。用 AudioManager 修改系统媒体流会影响其他应用，不符合本地会话音量语义；在 D025 冻结范围下不能擅自扩展 native/sink 控制桥。实现应继续把音量显示为不可用，报告清楚此限制。
- 系统 PIP 虽可保留 Activity/Surface，但当前没有 PIP capability/返回前台状态合同、缩小/恢复应用内容器，也没有媒体端输入释放的 Activity lifecycle 专用验收。为避免报告虚假能力，本轮只评估并保持不可用，待独立 PIP 生命周期方案和云端门禁。

### 计划实施路径

1. `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt`：连接 Activity 生命周期与窗口呈现控制，记住/恢复系统栏状态；重复进入/退出幂等，Activity 销毁恢复系统栏。
2. `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidRemotePlatform.kt`：向当前已认证 client session 发布真实全屏状态与可用性，并在会话/Activity 无效时不报告支持。
3. `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt`：目标会话/代次核对后委派本地全屏，按实际窗口状态回填；音量继续不可用。
4. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt`、`.../UiFormalRemoteMount.kt`、`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt`：仅拆分本地呈现权限与远端输入权限，让同会话观看状态可全屏；不扩大键鼠输入权限，不改276业务 action。
5. 编写一次性 Python 静态/内存夹具，检查改动路径、LF、认证目标门、Control/View 本地动作和远端输入隔离、Activity全屏进出恢复状态转移及媒体 Surface 生命周期没有被调用/销毁。
6. 精确审阅 diff，`git diff --check`，仅用最终 Oreach 路径清单 `git commit --only` 提交；不推送、不运行本机 Android/Java/Gradle/adb/模拟器/媒体。

### 独占路径清单

预计仅触及：

- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidRemotePlatform.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiFormalRemoteMount.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt`

实现前已经核验这些路径没有未提交改动；不修改272测试、276新增 action 分支、冻结 ABI/vendor 和原型目录。

## 实施结果

- 提交：Oreach `dev` 本地提交 `c41a72c`（`feat: 接通安卓远控全屏呈现控制`）；未推送。
- 修改路径共6个：`androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt`、`androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt`、`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaState.kt`、`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt`、`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt`、`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiFormalRemoteMount.kt`。
- Activity恢复时注册窗口呈现能力，进入全屏隐藏系统栏；暂停/销毁及媒体释放时显示系统栏并清除全屏状态。操作要求当前已认证的媒体目标仍处于streaming且同一代次。
- 新增 `MediaUiState.canPresent` 区分本地呈现与远端操控。观看态仍可执行本地全屏；键鼠/输入开关仍要求 `canControl`，没有扩大远端输入权限。Android音量继续明确不可用。
- 评估系统PIP和应用内小窗后暂不启用：现有Android入口没有PIP能力/进入退出状态合同，也没有保留同一媒体Surface并在进入/返回时验收的闭环。Manifest未声明PIP支持，UI不发布该能力；不以静态占位伪报。音量要实现为本次会话独立控制还需有会话级AudioOutput句柄，当前桥接无此句柄；全局调节系统媒体流会影响其他应用，且本任务保持冻结媒体sink ABI/engine-media-client，所以仍显示不可用。

### 验证与待办

- `git diff --check` 通过。
- 临时Python源码/内存夹具通过：精确6条变更路径、11项源码合同、观看态呈现与远端输入隔离、有效媒体目标校验、Activity恢复/暂停与stop系统栏恢复；确认AndroidMediaContent、ClientSurfaceLifecycle、ClientInputMapper、AudioOutput、Manifest均未修改，6个变更文件均为LF。
- 未运行本机Gradle、Java、Android、adb、模拟器或媒体测试，遵循CLOUD-ONLY。上述夹具是静态合同与内存状态验证，不等同平台运行验收。
- 待将 `c41a72c` 推送后，在GitHub-hosted Android测试中验证观看/控制模式全屏进出、旋转/暂停恢复、真实系统栏状态、同一Surface及解码/呈现连续、输入释放和停止回收。音量、PIP和应用内小窗仍未实现，须另定遵守冻结边界的接口/生命周期方案后再进入云端验收。
