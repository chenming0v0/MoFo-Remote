# 302：Android 当前媒体会话音量

## 修改前确认

- 任务文件：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/302-android-session-volume.md`，已完整读取；同时完整读取 `control2/CLOUD-ONLY.md` 和 288 原型审计。
- 主仓只读基线：`fa81d43f7cd04f41b3033ad18b057d0a1b0e6f4e`。读取源码时 Oreach `dev` 为 `818e45859b2b0facbc4347fed48783710411ad14`，创建工作树时推进至 `c31a8d09a84dc93b548a564fcff73b9ec73b2a4b`，因此实际基线为后者；两者间仅新增 Windows B 帧回归文件，本任务源码无差异。创建工作树前 Oreach 工作区及暂存区干净。
- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-302-session-volume`；分支：`codex/oreach-session-volume`。报告也保存在该工作树的 `control2/reports/302-android-session-volume.md`，遵守不修改主 checkout 的要求。
- 换行检查：目标 Java/Kotlin 已跟踪文件均为 `i/lf w/lf attr/text=auto eol=lf`；修改前 `git diff --check` 与 `git diff --cached --check` 无错误。
- 原型：只读 `C:/Users/HEI/Desktop/MoFo-Remote(3)/js/phone-session.js:175-188,489-495`，声音开关与仅观看开关独立；正式端按任务要求接通 0..100 的真实本地增益。

## 源码与所有者链路

`MediaCoordinator.registerSurfaceFor` 通过 `PlatformObjects` 登记当前批准的 Surface；Rust 保持该引用，经 `client_android.cpp:57-84` 调用 `NativeBridge(long, Surface)`。同一 Bridge 持有 `AudioOutput`，JNI 已有 audioSetup/start/stop/cleanup 回调。Java 构造器收到的是注册对象的同一个 JNI 全局引用，可用对象身份绑定当前播放所有者，无需增加 C/JNI/UniFFI ABI。

`AudioOutput` 原先只管理真实 AudioTrack 与 PCM 队列。`AndroidMediaPort.setVolume` 原先总是 unsupported，公共 `MediaPlatformState` 已有 volumeAvailable/volume；`MediaStore.setVolume` 已走 canPresent，不依赖远端输入授权。

复查 Rust 实现后确认 `MediaBindings.authorized` 对应的 `android_assembly/lifecycle.rs:121-123` 仅允许 Host，客户端不能使用。客户端改为同一 Engine 内读取 Android 授权记录（READY、Client、sessionId、generation、peerDeviceId），核对指定 mediaId/generation 的实时快照，再调用 `mediaOffer()`。`engine/core/src/media_manager/state.rs:218-235` 的 `received_offer()` 每次执行 `auth.lease.validate()`；结合可信 offer 的 sessionId/generation 与本地批准、启动回执、Surface 所有者匹配完成校验。该路径对控制与观看均适用，无需修改冻结 ABI。

## 实施方案与写集

1. 在 `AudioOutput.java` 增加受锁保护的音量设置和可用状态。仅 setup 并 start 的 AudioTrack 可调，0..100 映射为 percent / 100f；检查实际返回码再保存百分比。stop/cleanup 撤销可用状态；保留原有解码与队列行为。
2. 新增必要非 vendor Java 所有者类，以 Surface 对象身份单次认领 AudioOutput；由 NativeBridge 构造器接入。通知只唤醒最新状态投影，清理断开引用，迟到通知不直接写 UI 状态。
3. 新增 Android 本地播放所有者接线类，绑定 MediaAuthorization、Surface 注册 ID 和实际 MediaTarget；MediaCoordinator 在登记、启动回执、停止和回收处接线。MediaBindings 增加客户端本地辅助方法，组合已有授权记录、快照和可信 offer 接口；每次调用验证当前批准、mediaId/generation、客户端角色、streaming 和 Rust 活 lease。最终回收持 Surface 锁再次清理，覆盖 stop 与 Surface 登记交错。
4. AndroidMediaPort 投影真实音频可用性与成功百分比，控制和观看均可调；新会话默认 100。停止、host、无音频与旧代次不可调用。
5. 新增云端 instrumentation，实际调用 AudioTrack 和生产 Java/Android 所有者路径，覆盖百分比边界、成功回填、平台错误、当前/过期 owner、停止/重连、host/不可用与观看状态。补充现有 native sink 夹具的真实 JNI 认领验证。

独占写集：`engine/client/android/java/.../AudioOutput.java`、`NativeBridge.java`、新增音频所有者 Java；`androidApp/src/main/.../android/media/AndroidMediaPort.kt`、`MediaCoordinator.kt`、`MediaBindings.kt`、新增本地播放所有者 Kotlin；针对性 `androidTest` 新文件；本报告。commonMain、MediaState.kt、workflow、生产视频解码器、ABI、vendor、源码锁及其他工作树只读。

## 验证约束

本机只执行源码/文档/Git/Python 内存夹具和静态解析，不运行 Gradle、Java、Android、ADB、媒体或编译。静态检查用于验证写集、冻结 ABI、授权与生命周期接线、换行和测试发现；不复制一份生产逻辑冒充运行验证。实际 AudioTrack、JNI 与 instrumentation 断言留云端，同 SHA 证据由主代理整合后取得。不派生或联系代理，不推送或 dispatch；提交使用精确路径 `git commit --only`。

## 执行结果

源码与测试已提交，等待主代理审阅整合及同 SHA 云端验收。

- 实现提交：`51e13515cd10af07d5cc8a8699ca0bb1a54ec375`，标题 `feat: 接通 Android 会话播放音量`。
- 实际基线：`c31a8d09a84dc93b548a564fcff73b9ec73b2a4b`。
- 提交命令使用精确的 11 个源码/测试路径与 `git commit --only --file ... -- <paths>`；报告单独提交，便于主代理只整合产品改动。
- 本任务写集是工作树内 7 个生产文件、4 个测试新文件和本报告。没有扩大到 commonMain、MediaState、生产视频解码器、native/ABI、vendor、锁文件或 workflow。

### 交付路径

所有下列路径均相对于本报告开头指定的隔离工作树：

| 路径 | 改动 |
|---|---|
| `engine/client/android/java/io/github/chenming0v0/oreach/media/client/AudioOutput.java` | 对当前活动 AudioTrack 设置局部增益，检查真实返回码后保存百分比；初始化明确设置 100；stop/错误撤销能力，cleanup 清掉监听和 track 引用。 |
| `engine/client/android/java/io/github/chenming0v0/oreach/media/client/SessionAudioOutput.java` | 新增 Surface 身份单次认领与音频引用管理，close 取消尚未认领的登记并断开已认领对象。 |
| `engine/client/android/java/io/github/chenming0v0/oreach/media/client/NativeBridge.java` | 构造器增加一行所有者认领，所有原有 JNI 方法与描述符保留。 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/ClientPlaybackVolume.kt` | 新增批准、Surface 注册 ID 和媒体目标的所有者；校验 host、phase、failure、authorization、mediaId/generation 与活授权；迟到通知仅唤醒当前状态读取。 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaBindings.kt` | 通过现有 Android 授权记录、实时 snapshot 和执行活 lease 验证的 mediaOffer，校验客户端播放资格。 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt` | Surface 登记、启动回执、停止、注销与最终回收的音频所有者接线。 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt` | 监听当前真实音频能力，成功后回填 volume；start/interrupt/release 重置并撤销旧能力。 |

### 云端 instrumentation 类与现有 CI 接入点

新增 4 类，共 11 个 `@Test`，全部需要真正云端 Android 环境；本机没有执行这些用例。

| 完整类名 | 源文件（工作树相对路径） | 用例数与覆盖 |
|---|---|---|
| `io.github.chenming0v0.oreach.media.client.AudioOutputVolumeTest` | `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/media/client/AudioOutputVolumeTest.kt` | 4：0/1/37/99/100、非法范围、同一 AudioTrack、系统音量不变、平台实际失败不回填、setup 前/stop 后不可用、cleanup 断引用。 |
| `io.github.chenming0v0.oreach.android.media.ClientPlaybackVolumeTest` | `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/ClientPlaybackVolumeTest.kt` | 5：setup/start 与 streaming 门槛、host 隐藏、控制/观看、mediaId/generation/auth 不匹配和撤权、停止/重连默认 100、旧 owner 与迟到创建/cleanup 不影响新 owner。 |
| `io.github.chenming0v0.oreach.android.media.client.SessionVolumeNativeSinkTest` | `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/SessionVolumeNativeSinkTest.kt` | 1：通过现有生产 C ABI 夹具实际认领 JNI Surface，2 次连接各设置 0/37/100，并确认真实 Opus 播放头持续增长、错误数为 0、重连恢复 100。 |
| `io.github.chenming0v0.oreach.android.media.app.SessionVolumeUserPathTest` | `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SessionVolumeUserPathTest.kt` | 1：真实双端注册/批准后调用 AndroidMediaPort，验证 Rust 客户端校验、能力发布、成功回填、播放持续、旧目标拒绝和 release 撤销；按参数覆盖有音频/无音频与仅观看。 |

主代理应将前三类追加到 `tests/media/android-client/cloud_instrumentation.sh:57` 的现有 `-e class` 逗号名单，保留所有既有测试类。该脚本由 `.github/workflows/media-control2.yml:875` 调用。前三类新增 10 个用例；复用既有 debug APK/test APK、生产 JNI 夹具和 `android-media/audio.opus` 资产。`SessionVolumeNativeSinkTest` 的证据保存到外部 `media-evidence/session-volume.json`，现有脚本的设备证据收集会一并拉取。

第四类属于真实双端测试，不能放进无对端的 sink 类名单。入口为 `io.github.chenming0v0.oreach.android.media.app.SessionVolumeUserPathTest#realClientSessionVolume`。可在 `tests/media/app/android/cloud_pair.py:322-324` 的客户端 case 选择处新增专用音量场景。它复用 `CloudMediaUi(formal = true)`，需要既有注册/绑定参数，以及 `attempt`、`mediaTarget`、`mediaPeerKey`、明确的 `audio=true|false`；观看场景另传 `viewOnly=true` 并让真实 host offer 关闭输入能力。host 需保持批准后的画面和连续测试音频，直到客户端 release；本测试主动停止，runner 应按新场景等待测试终态，不沿用旧 `client-observation.json` 像素夹具握手。证据在应用私有 `files/media-evidence/app/session-volume-user-path-<attempt>.json`，按现有双端制品流程收集。

所有者测试中的授权函数仅提供允许/撤销结果，用于确定性测试生产 Kotlin owner；实际 Rust 活 lease 与 AndroidMediaPort 回填由第四类双端测试验证，二者分别报告。

### 已执行验证

1. `git diff --check`、提交前 `git diff --cached --check` 通过；所有改动文件保持 LF、无 BOM、无尾随空格。
2. 临时 Python 静态审查脚本 `C:/Users/HEI/.fastctx/world/conversations/codex-a0a2d566/scratch/verify_session_volume.py` 通过。实际解析 67 个 Java/Kotlin 文件，无语法错误；核对 12 个预期改动路径、7 个生产文件、4 个测试文件以及 11 个测试方法。
3. 同一脚本使用生产 Java AST 比较基线与改后源码：`androidMask`、`create`、`capabilities`、`submit`、`playbackProgress` 完全一致，`writeLoop` 错误处理之前的主体完全一致；NativeBridge 的 28 个既有方法完全一致。确认增益表达式是 `percent / 100f`，范围检查先于平台调用，成功码检查先于百分比回填，清理断开引用，观看不经过输入许可条件。
4. `python -B tests/media/android-client/check_sources.py --dependency-path <scratch>/parsers` 通过：55 个文件、17 个 JNI 描述符、3 个固定 ABI 签名。
5. `python -B tests/media/android-client/check_moonlight.py --dependency-path <scratch>/parsers` 通过：8 个 vendor 文件与既有 manifest 逐字节匹配、8 个上游私有字段检查、9 个既有 AnnexB 生产源码夹具及解码接线检查。没有下载或核验上游归档，本次 `archive_verified=false`。
6. 检查 Git hooks 只有 sample 文件。提交过程没有运行编译或媒体；全部 shell 均经 fastctx `on hei1491`。

临时静态结果 JSON：`C:/Users/HEI/.fastctx/world/conversations/codex-a0a2d566/scratch/session-volume-static.json`。这些结果证明源码语法、写集、静态接线与冻结边界，实际 Android 平台断言仍待云端。

### 剩余验收及交接

1. 主代理审阅并整合实现提交，再接入上述 3 个独立测试类及 1 个双端场景；本任务没有更改 CI 类名单、workflow 或锁文件。
2. 使用整合后的同一 SHA，在现有真正云端执行 Android 编译/lint、API 24 和 API 37 instrumentation。保留原有解码、音频、输入、Surface 丢失与重连门槛，同时要求新增用例无失败/跳过。
3. 双端音量场景分别跑有音频控制、有音频观看、无音频；确认真实授权撤销/停止后能力消失，新的批准默认 100，并收集日志、instrumentation 结果、音频播放头与 SHA 绑定证据。若需要验证实际听感或设备音频混音，使用云端有音频输出的设备完成。
4. 本任务未运行 Gradle/Java/Android/ADB/媒体/编译，未推送、dispatch、修改主 checkout、派生或联系代理。源码交付完成，云端平台验收未完成；停在此处供主代理审阅整合。
