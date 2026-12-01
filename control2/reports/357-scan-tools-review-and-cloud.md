# 357：独立复审扫码实现并接入真实云端验收

日期：2026-12-02。独占 owner：当前会话 codex-f8e0c067。依据任务 357 与用户直接编辑、提交指定工作树的授权；全部工作由本会话完成。

## 实施前方案、来源与基线

- 已完整读取任务 357、CLOUD-ONLY、任务 348、348 的 120 行最终报告，以及提交 ddaa169e98781aabb404bbfa10e26d2fe6fd02e0 的全部 14 个文件、PhoneScanPage、ScanPayload、MainActivity/PiP 接线。
- Oreach 主仓：C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach。348 提交父为 71a4df200c0598da40a419c9f1cc0418111d10b6，348 工作树干净。
- 指定独立工作树：C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review；分支 codex/scan-tools-cloud-review，从 ddaa169e98781aabb404bbfa10e26d2fe6fd02e0 建立。父仓与主仓其他工作保留。
- 348 全部 14 个文件索引/工作区均 LF，core.autocrlf=false，git diff --check 通过；本轮新增文件使用 UTF-8/LF。
- 已下载并核对 JourneyApps 固定 v4.3.0 的 CameraPreview、BarcodeView、CameraInstance、CameraManager、CameraThread、CameraSettings、DecoderThread 原始源码。来源为 github.com/journeyapps/zxing-android-embedded，证据保存在当前 fastctx scratch/journeyapps-4.3.0。
- 已核对现有 android-client 构建/产物、media-control2 工作流、设备就绪 helper 和 ScanPayloadTest/Shared UI 工作流。现有构建已产出 app 与 instrumentation APK，可以由独立 scan job 复用。

## 独占写集

- 348 的 14 文件及 android scan 包内必要的小模块与回归；MainActivity 仅允许扫码能力接线范围。
- tests/media/android-client/ 内新增扫码云端执行、结果验收与必要静态/mock 回归脚本。
- .github/workflows/media-control2.yml 仅独立扫码 job 及其 APK 产物来源/hash 的直接接线。
- 父仓仅本报告；临时 Python 复现、库原文、静态结果保存在 C:/Users/HEI/.fastctx/world/conversations/codex-f8e0c067/scratch。
- 保持 phone/desktop/theme/preview、engine-control2/ticketed-punch、后端 pin/锁/vendor、现有媒体测试与门槛、13 轮双端、PiP/音量/解码/ABI 原样。

## 具体实施方案

1. 修复 JourneyApps 同一 BarcodeView 在重开/内部旋转时重用状态/解码 Handler 导致的旧消息串代：每次开启创建独立相机 View，暂停后该 View 不再重新开启；回调校验当次 View 身份与前台资格。保持 session 与 Picker/解码隔离、权限撤销和预览确认停止行为。
2. 核对真实 setTorch → 同队列 getParameters 回读；保留失败/无 flash/超时关闭，超时由相机 owner 统一结束该次运行。补具有实际时序意义的 Android 回归。
3. 逐项审查既有 10+7+3+1 用例，保留正式 MainActivity、MediaStore 单图、真实系统 Picker、预览和明确确认链；Picker 取消前等待系统界面就绪，必要回归精确计数从源码提取。
4. 在 android-client 构建后记录同 SHA/同 run/同 attempt 的 APK manifest；独立 API34 x86_64 Google APIs AOSP Picker 设备 job 复用这两个 APK，显式启用模拟后摄像头，复用现有设备就绪 helper。独立设备运行扫码全部必需类，不改媒体清单。
5. 验收脚本严格检查源码类/方法集合、准确计数、开始/结束状态、非零退出、失败/skip、来源与 APK hash；生成 JUnit XML 和日志/状态/hash。准备失败状态并 always 归档，不能用摘要 OK 或 skip 充当通过。真实 flash 单列 scanRequireTorch=true 硬件待验。
6. 使用临时 Python 文件/内存/mock 重现修复前后差异及云端验收拒绝路径，做源码/语法/写集/LF/diff 检查；不运行本机编译、应用、ADB、模拟器或生产网络。
7. 精确路径 git add 与 git commit --only，提交后核对干净工作树和文件 hash，更新本报告并交 SHA、路径、库 API 依据、验证与云端入口；不推送、dispatch、取消运行或等待云端。

## 当前状态

方案先于源码修改落盘。具体修复、CI 接线、独立静态与 mock 复审已完成；提交状态见文末。Android 类型检查及实际 camera/Picker/flash 运行结果待真正云端执行。


## 具体发现与修复

1. **同一个 BarcodeView 的旧消息能污染重开的相机。** JourneyApps v4.3.0 的 `BarcodeView.resultCallback` 从消息取出结果，再调用当时的 `callback`；`DecoderThread.stop()` 不清除该主线程结果队列，正在解码的任务也可能随后发出结果。相机状态错误同样共用 View 的 Handler，按当前 `isActive()` 判断后先 `pause()`。在前后台快速切换或库内部旋转的同步 pause/resume 中，348 重用同一个 View，旧结果能进入当前回调，旧错误能关闭新相机。页面 session 仍是同一实例，原 session 检查无法隔离该相机代次。
2. **每次开启使用独立 View。** 新增 `ScanBarcodeView`，暂停即退休、停止解码并禁止再次 resume；`AndroidScanCamera` 在稳定 FrameLayout 内挂载本次 View，所有结果与错误均检查 View 身份。库内部旋转由 owner 下一主线程轮次重建 View；当次相机错误会取消排队的重开。旧 View 的错误/结果留在旧 Handler，不影响替代相机。
3. **手电筒保持真实驱动回读，超时统一停机。** `setTorch` 后仍通过同一 CameraInstance 队列读取 supportedFlashModes/flashMode；驱动拒绝、无 flash、3 秒无回读均不会报开灯成功。超时交给 owner 标记失败、关闭当次相机并撤销旋转重开；回调继续校验请求代次、CameraInstance、前台和权限。真实相机测试对支持条件同时检查 torch/off，与生产代码一致。
4. **Picker 测试存在取消过早及检查旧相机的问题。** 348 点击相册后立即按返回，没有等系统 Picker 进入前台；第二次选图后的断言也仍指向第一次停用的 View。本轮等待系统 Photo Picker 指定包的唯一缩略图，确认前台包后再取消/选图；每次取消与重扫后等待正式页面新相机预览，并检查当次相机在选图/确认预览时关闭。完整链仍为正式 MainActivity → 自建 MediaStore 单图 → 系统 Picker → 预览 → 用户明确“添加服务器” → 地址/指纹编辑。
5. **新增两项 Android 回调代次回归。** `AndroidScanCameraEpochTest` 在 Android 主线程向生产 owner 注入库可能迟到的解码/错误及旋转时序；实际相机类保留三项，并扩展真实关闭、重开和库内部旋转路径。既有 21 项方法名全部保留。

## 生产路径审查结论

- `AndroidScanTools` 的选择请求始终绑定原 ScanSession；旧 Picker 结果不读取到新页，非可取消的迟到解码不投递替代 session，后台结果等同一页恢复后交付。选图失败/取消恢复当前前台相机，有效码等待原预览确认。
- `PhoneScanPage`、`ScanPayload`、`ScanScreen`、MainActivity 与 provider 接线逐字节保持 348 基线。解析仍是 HTTPS 地址与证书指纹，确认后才进入 AddServer；未引入自动登录或自动添加。
- 权限检测仍在相机 resume、toggle、结果/手电筒回调资格检查及 Activity ON_RESUME 中；发现撤权关闭旧相机，无相机权限时仍可选图。真实系统撤权导致进程终止/重建另列云端待验。
- MainActivity 的 onResume/onPause/onStop/onDestroy、PiP owner 和媒体内容挂载没有修改。API34 仍以 Activity RESUMED 资格控制扫描，正式用户路径新增 CREATED → RESUMED 验证。

## 21 项既有用例逐项复审

下表是源码与实际 API 的复审结论，所有 Android 运行结果均待同 SHA 云端执行；不把静态结果写成设备通过。

| 类 / 方法 | 核查结论 |
|---|---|
| AndroidScanToolsTest.photoPausesCameraAndValidResultWaitsForConfirmation | 生产 owner 停相机/灭灯，有效图片等待确认并拒绝迟到相机结果 |
| AndroidScanToolsTest.cancellationWaitsForForegroundBeforeResuming | 后台取消不提前发通知或恢复相机，恢复后给出明确取消结果 |
| AndroidScanToolsTest.oldPickerResultCannotReadIntoNewPage | 旧选择请求身份保留，旧 URI 不读取；消费后允许新选择 |
| AndroidScanToolsTest.lateNonCancellableDecodeCannotReachReplacement | 非可取消解码完成也受当前 session 身份约束 |
| AndroidScanToolsTest.backgroundDecodeDeliversOnlyOnSamePageResume | 后台解码先暂存，原 session 恢复后才回用正式回调 |
| AndroidScanToolsTest.invalidQrUsesOriginalCallbackAndCameraContinues | 无效服务器码仍交原解析链，并恢复扫描 |
| AndroidScanToolsTest.missingCameraDoesNotPreventPhotoSelectionAndLaunchIsSingle | 无相机仍能选图，重复点击不重复发起系统请求 |
| AndroidScanToolsTest.oldTorchAndErrorCallbacksCannotChangeNewOwner | 跨 session 的旧灯/错误回调丢弃；相机内部代次由本轮新增测试补足 |
| AndroidScanToolsTest.pickerLaunchFailureRestoresCurrentCamera | ActivityNotFoundException 明确通知并恢复原相机 |
| AndroidScanToolsTest.decodeFailureReturnsNoticeAndRestoresCamera | 解码失败不产生结果，显示错误并恢复 |
| ScanImageDecoderTest.normalAndInvertedQrUseTheExistingServerParser | 原生 Bitmap/ZXing 两种亮暗路径，结果再经正式 parseScanServerCode |
| ScanImageDecoderTest.transparentQrUsesWhiteBackground | 测试实际透明 Bitmap 合成白底后识别 |
| ScanImageDecoderTest.largeImageIsSampledBeforeQrDecoding | 验证采样边界与 4096 像素图片真实解码 |
| ScanImageDecoderTest.allExifOrientationsKeepTheQrReadable | 在 Android 写入 8 个真实 EXIF 方向后解码 |
| ScanImageDecoderTest.exifTransformsPlaceAsymmetricPixelsCorrectly | 非对称像素验证镜像/转置/旋转方向及尺寸 |
| ScanImageDecoderTest.blankCorruptAndUnavailableImagesReturnFailures | 空白图、坏字节、无法读取的 ContentResolver URI 均失败 |
| ScanImageDecoderTest.encodedSizeLimitStopsReadingAndCancellationPropagates | 24 MiB 读取界限与协程取消传递；不执行无界真实文件读取 |
| AndroidScanCameraTest.actualDriverReadbackAndPauseReleaseAgreeWithToolState | 实际 CameraInstance 参数回读；torch/off、关闭完成、恢复不重亮及新增内部旋转；无 flash 走明确不支持分支 |
| AndroidScanCameraTest.deniedPermissionNeverOpensCameraAndRevocationClosesIt | 拒权不开相机；模拟发现撤权后关闭生产相机。系统 kill/recreate 尚未由该组件测试覆盖 |
| AndroidScanCameraTest.unavailableCameraReportsFailureAndNeverEnablesTorch | 不存在的 camera id 走真实库打开失败，释放 View 并保持灯关闭 |
| ScanToolsUserPathTest.realPickerCancelRescanAndExplicitServerConfirmation | 正式 MainActivity/真实系统 Picker/测试 MediaStore 图；补前后台及每次新相机检查；未改为直接调用 onResult |

新增 `AndroidScanCameraEpochTest.oldResultsAndErrorsCannotReachReplacementCamera` 和 `rotationRestartsOnceButCameraErrorCancelsQueuedRestart`，共计 23 项。原 `ScanPayloadTest` 4 项与 `shared-ui-control2.yml` 的 `:app:desktopTest` 保持原样。

## 实际库 API 与模拟设备依据

固定依赖仍为 JourneyApps 4.3.0，AndroidX Activity 1.13.0；没有新增依赖或变更锁文件。

- [BarcodeView.java L44-L55、L152-L164](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/BarcodeView.java#L44)：消息处理时使用当前 callback；停止解码清空 callback，但未清除主线程 resultHandler 的旧消息。
- [DecoderThread.java L91-L98、L139-L171](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/DecoderThread.java#L91)：stop 清自己的工作队列；已在执行的解码会向 resultHandler 发送结果。
- [CameraPreview.java L196-L214、L294-L299](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/CameraPreview.java#L196)：状态错误按当前 isActive 判断并先 pause；内部旋转同步 pause/resume。pause/resume 均可重写，源码 L642-L668 的 pause 关闭 CameraInstance 后通知 previewStopped。
- [CameraPreview.java L402-L424](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/CameraPreview.java#L402)：setTorch 仅保存请求并转发，不返回硬件完成。
- [CameraInstance.java L137-L168](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/camera/CameraInstance.java#L137)、[CameraThread.java L41-L45](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/camera/CameraThread.java#L41)：设置、参数读取与关闭均进入同一 Handler 队列。
- [CameraManager.java L453-L510](https://github.com/journeyapps/zxing-android-embedded/blob/v4.3.0/zxing-android-embedded/src/com/journeyapps/barcodescanner/camera/CameraManager.java#L453)：setTorch 捕获驱动 RuntimeException；changeCameraParameters 在回调前读取真实 camera.getParameters，回调返回后重新设置原参数。本实现不把请求成功发送等同驱动切换完成。
- [android-emulator-runner v2 action.yml](https://github.com/ReactiveCircus/android-emulator-runner/blob/v2/action.yml#L45) 明确支持 `-camera-back emulated`；[emulator-manager.ts](https://github.com/ReactiveCircus/android-emulator-runner/blob/v2/src/emulator-manager.ts#L66) 将配置传入 emulator。现有 API34 x86_64 Google APIs runner 可配置模拟后摄像头并运行无 flash 的实际 Camera 生命周期；本轮尚无该提交实际运行结果。独立 scan AVD 使用 pixel_2、禁用快照并强制新建，保留正常 ANR 诊断。

7 个固定库源码的 SHA-256 及校验项均记入临时验证 JSON；当前 v2 runner 原文另保留在 scratch/emulator-runner-v2，便于复核动态 tag 的读取依据。

## 云端接线与证据门禁

- 新 job：`.github/workflows/media-control2.yml` → `android-scan`。依赖 `android-client`，`always() && !cancelled()`；即使媒体设备测试失败，也可对已经成功构建并上传的 APK 独立验收。没有重复 Rust/原生/Gradle 构建。
- 原 `android-client` 只在既有构建后增加 `cloud_scan.py bind-apks`。`build/media-app-logs/scan-apks.json` 自动进入原有媒体产物，绑定 repository、source SHA、run ID、attempt、实际源码清单、两份 APK 的大小与 SHA-256。
- 新 job 下载同 run/attempt 的 `media-android-client-<run>-<attempt>`，复算 APK hash，核对来源、checkout 与源码完整清单，调用既有 device-readiness helper；安装、清空专用设备的应用数据，再以完整类名执行 23 项。设备就绪后、安装之前清日志，安装阶段的新故障也保留到最终诊断。
- 准确清单来自当前 Kotlin 源码，类数量固定为 10+7+3+1+2；逐一验证 start/finish、类/方法、numtests、runner 完成码和 OK 计数。非零退出、崩溃、失败、ignored/assumption skip、重复/未知/缺失用例、错误来源均拒绝。
- 实际运行之后采集 logcat、camera service 和 boot ID；系统/产品 ANR、崩溃、设备重启、采集失败同样失败。复用既有 helper 的精确 launcher 恢复策略，没有关闭全局 ANR 或吞掉系统故障。
- `always()` 执行 seal 与上传 `media-android-scan-<run>-<attempt>`，包含来源 manifest、source-contract、设备就绪日志/XML、命令 stdout/stderr 与退出码、instrumentation、系统故障、JUnit XML、结果 JSON 和 SHA256SUMS。APK 实体仍在原媒体产物，scan 证据携带同一 APK hash。
- 最终封存会从原始日志、命令记录及来源再次验收，孤立的 passed 字段、少日志或不完整来源不会通过。安装/设备失败时 camera/Picker 保持 not_run，不提前宣告实际设备通过。初始 pending 文件位于 runner.temp，checkout 失败也会被 always 上传保留。
- 原媒体 workflow 既有各 job 经 YAML 结构比较保持一致，唯一例外是上述 APK 绑定步骤；原有媒体类清单、13 轮双端、PiP/音量/解码/ABI、后端 pin、engine-control2 均未改。

## 本机验证与交付状态

- 临时复现脚本：[validate_357.py](<C:/Users/HEI/.fastctx/world/conversations/codex-f8e0c067/scratch/validate_357.py>)。
- 校验 JSON：[scan-review-validation.json](<C:/Users/HEI/.fastctx/world/conversations/codex-f8e0c067/scratch/scan-review-validation.json>)。
- 逐项 mock 输出：[scan-evidence-mock-tests.txt](<C:/Users/HEI/.fastctx/world/conversations/codex-f8e0c067/scratch/scan-evidence-mock-tests.txt>)。
- 114 项静态/模型检查通过；独立内存模型复现修复前旧解码/旧错误串代，修复后隔离，并验证真实设置/回读顺序下驱动拒绝、超时、旧实例回读不报成功。
- 19 个相关 Kotlin 文件的 Tree-sitter 语法解析无错误；3 个 Python 脚本 AST 及工作流 YAML 解析通过。使用已有临时预构建 Python 解析器，不运行 Kotlin/Java/Gradle。
- 14 项 Python 文件/注入 mock 测试通过，覆盖源码数量、缺失/失败/skip、非零退出/崩溃、错来源/APK hash、XML、设备未就绪/安装失败/系统故障/采集失败、归档缺日志与本机执行边界。mock 中断言未调用真实 subprocess。
- 11 个变更文件均 UTF-8/LF、无 BOM，git diff --check 通过，全部落在任务精确写集。
- 本轮没有 Android 类型检查与实际设备运行结果；编译与 23 项 Android 运行由主代理整合推送后在真正 GitHub 云端完成。本机仅编辑、Git、Python 文件/静态/内存/mock、GitHub 源码读取。

## 修改路径

以下均相对于指定独立 Oreach 工作树；父仓仅本报告。

- [.github/workflows/media-control2.yml](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/.github/workflows/media-control2.yml>)
- [androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanCameraEpochTest.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanCameraEpochTest.kt>)
- [androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanCameraTest.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanCameraTest.kt>)
- [androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/ScanToolsUserPathTest.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/scan/ScanToolsUserPathTest.kt>)
- [androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidQrCamera.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidQrCamera.kt>)
- [androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanCamera.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanCamera.kt>)
- [androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanTorch.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/AndroidScanTorch.kt>)
- [androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/ScanBarcodeView.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/ScanBarcodeView.kt>)
- [tests/media/android-client/cloud_scan.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/tests/media/android-client/cloud_scan.py>)
- [tests/media/android-client/scan_contract.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/tests/media/android-client/scan_contract.py>)
- [tests/media/android-client/test_scan_evidence.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-357-scan-review/tests/media/android-client/test_scan_evidence.py>)

## 尚需真实云端验收

1. 整合 348 与本轮提交到允许的分支后执行 Media Native Control2：确认原 `android-client` 的 Kotlin/Android 编译成功，独立 `android-scan` 的 23 项零失败、零 skip 且证据来源/hash 完整，同时保留原媒体与双端门槛。
2. 同 SHA 的 Shared UI 工作流继续执行 `:app:desktopTest`，核对原 `ScanPayloadTest` 四项结果。
3. **真实闪光灯硬件仍待验。** 当前没有配置可用的云端 flash 设备 job。必须在独立真正云端 Android 硬件上使用匹配 ABI、同 SHA 的 APK，运行 `io.github.chenming0v0.oreach.android.scan.AndroidScanCameraTest` 并传 `-e scanRequireTorch true`。驱动不支持 torch/off 会断言失败，不会 skip。API34 模拟器 job 明确传 false，证据的 torch_hardware 始终保留 pending_hardware_scanRequireTorch_true；x86_64 模拟器 APK 不用于代替 arm64 硬件产物。
4. 实际系统撤销 CAMERA 引发的进程终止/恢复，以及 API33 以下系统选择合同回退，仍需对应云端系统环境补验。

本轮不推送、不 dispatch、不取消任何运行，也不等待云端。交主代理复审整合后推送并跟完实际云端验收；没有派生或联系其他代理。

## 提交

- 分支：`codex/scan-tools-cloud-review`。
- 提交：`a22f40c25a651577b04a9acd1e326a6a370816d9`，标题 `fix: 修复扫码相机代次并接入云端验收`。
- 父提交：`ddaa169e98781aabb404bbfa10e26d2fe6fd02e0`；未将其他分支改动带入工作树。
- 使用 11 个明确文件路径执行 `git add` 与 `git commit --only`；最终 `git status --porcelain` 为空，提交 diff 检查通过。
- 提交内 11 个文件的 SHA-256 与静态验证 JSON、工作区文件逐项一致。提交后核验见 [scan-review-commit-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-f8e0c067/scratch/scan-review-commit-verification.json>)。
- 父仓仅本报告属于本任务，未在父仓提交；Oreach 主 checkout 未改写。没有推送、dispatch 或执行任何本机编译/应用。
