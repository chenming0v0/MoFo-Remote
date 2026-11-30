# 94：Android 声音与 API34+ 输入接手报告

## 交付状态

2026-11-30。已完成 Android 播放采集/Opus/AudioTrack 权限路径、API34+ 默认完整显示配置、尺寸与旋转几何门控、无障碍输入回收，以及对应云端 instrumentation 回归源码。Oreach 为 `dev2`，接手 HEAD `905133a66cc9fc68b2c54139bc855f1654424cba`。本机静态解析和范围/行尾检查通过；没有本机编译、测试 runner、应用、模拟器或媒体运行，真实 Android 系统行为仍待 GitHub hosted 云端执行。

## 实施方案与基线检查

在编辑前读取 `control2/tasks/93-98-handoff-common.md`、任务91/94、报告67/75/85/86、`control2/CLOUD-ONLY.md`、`PLAN.md` 与 `Chenova-Oreach/contracts/media-v1.md`，先把本轮实施步骤写入本报告。确认 Oreach 根目录、分支及 HEAD；仅在任务94独占范围内工作。

接手时实际存在10份已修改的 Android 源码和两个未跟踪几何文件；本轮保留其内容并补充后，独占范围共有11份已修改文件和2份新增文件。`git diff --check` 无错误。对13份最终范围文件逐字节检查：UTF-8、仅 LF、无 CRLF/孤立 CR、无 BOM、均以 LF 结尾。范围外的 core、Windows、media-transport、relay 等并行工作树差异未纳入本任务。

## 实际实现

### 播放音频与静音退化

- Android host 只通过 API29+ `AudioPlaybackCaptureConfiguration` 采集系统播放声音，限定 `USAGE_MEDIA`、`USAGE_GAME`、`USAGE_UNKNOWN`，格式为48kHz、双声道、PCM16；不回退麦克风。正式控件在系统录屏前请求 `RECORD_AUDIO`。
- 用户拒绝录音权限时，`MediaCoordinator` 将本次host选项设为 `muted`，界面明确显示“录音权限未授予，本次继续共享画面，系统音频静音”，随后照常取得 MediaProjection 并准备视频。能力状态区分 `granted`、`denied`、`unsupported`、`not_requested`。
- 授权后由 Sunshine Android host 以双声道 Opus 编码；静音模式仍走协议的零PCM音频包，不报告系统采集帧。client 使用 Moonlight Opus 解码及有界 PCM 队列交给真实 `AudioTrack`，播放进度来自 AudioTrack playback head。
- Android host 的系统音频源不可捕获时，Android 返回真实静音而不伪造捕获统计；录音权限拒绝的云端用例仍要求30秒真实画面、`audio_source=none` 和采集计数为0。允许采集用例检查host采集帧增长及client播放头增长。

### API34+ 完整显示、几何和无障碍输入

- API34+ 的用户授权 Intent 使用 `MediaProjectionConfig.createConfigForDefaultDisplay()`；旧系统使用标准系统录屏授权。投影token每次只消费一次，服务保留前台录屏通知。
- `MediaProjection.Callback.onCapturedContentResize` 记录实际捕获区尺寸；默认 DisplayListener 更新显示宽高、密度和旋转，并按新密度调整 VirtualDisplay。API34+ 当捕获尺寸与默认显示不一致时将映射尺寸置为无效，关闭输入但保持视频会话；回到相同尺寸后再重新评估输入。
- `DisplayInputGeometry` 将固定1280×720画面中的点按居中等比缩放逆映射到物理显示像素，拒绝黑边、越界、非有限数和无效尺寸。API32+仅在捕获区和默认显示尺寸相同的前提下允许任意比例映射；API24–31还要求比例严格为16:9。API34+只有默认完整显示请求且捕获/显示尺寸一致时才可映射。
- host只有在用户勾选输入、Accessibility服务实际启用且几何可映射时才激活输入。尺寸变化会清空旧世代队列、增加映射版本并结束进行中的手势；服务关闭、授权失效或队列满时停止输入并释放按压状态。无法证明映射时能力保持关闭，观看继续。
- 云端旋转用例现在在真实双端媒体会话内旋转显示。若输入仍可用，client 按夹具按钮坐标经正式 `ClientInputMapper`/GameStream发送点击，并从回传真实视频像素解出递增点击计数；几何不匹配时验证输入关闭。该反馈比仅比较尺寸字段更直接地证明坐标落点。

### 取消、系统停止与owner回收

- Projection授权回调绑定发起会话的 serial；取消后迟到的系统同意不能注册新的 CaptureId。权限拒绝保留真实失败状态；下一次授权必须使用新的一次性token。
- MediaProjection `onStop` 立即使桥接失效、释放/中断输入与编码/音频读取，并投递统一媒体停止；回调不等待join。新增原子停止标志使系统已经停止的 Projection 在后续 `stopAndJoin` 不会重复调用 `stop()`。
- `MediaCoordinator` 对同一 Application Engine 保留授权租约、CaptureId、Surface及Tailnet owner。清理先取消并停止媒体、等待真实 `Closed`，再join native host/输入、停止 Projection 前台服务、注销平台登记，最后释放 Engine 租约。注销busy时保留owner供重试；旧授权与旧输入在停止后被拒绝。
- 新云端回归通过真实 `MediaProjection.stop()` API触发 Android 框架回调，断言owner撤销、CaptureId/旧输入失效、前台服务退出，再在同一应用Engine上申请新授权并确认新CaptureId。此触发使用 Android 平台对象和回调链，没有mock授权或媒体成功。

## 精确修改路径

以下路径相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/`。共11份已修改文件、2份新增文件：

- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidCaptureControls.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/AccessibilityInputBridge.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CapturePreparation.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/ProjectionService.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/permissions/SessionPermissions.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/MediaPeerFaultPathTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/ProductionHostDeviceHarness.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/HostSystemTests.kt`
- 新增 `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometry.kt`
- 新增 `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometryTest.kt`

`engine/ffi/src/android_assembly/**`、`engine/host/android/**`、`engine/client/android/**` 和 `tests/media/android/**` 本轮无文件改动；其中前三者既有真实装配、Sunshine采集/Opus和Moonlight解码/AudioTrack路径已在静态审查时核对。仓库没有 `tests/media/android/` 目录，instrumentation回归位于上列 `androidApp/src/androidTest/**`。

## API接缝与集成建议

- 没有新增或修改 UniFFI导出、C ABI符号、media-v1记录字段、JSON合同、Cargo/Gradle依赖、manifest/lock、workflow、来源锁或平台FFI。现有 Android FFI入口仍为 `configure_platform_android`、`android_media_take_route`、`android_media_status`、`android_media_start`、`android_media_interrupt`、`android_media_release`、`android_media_is_authorized`；继续使用同Engine的批准引用、lease与TailnetMediaOwner。
- 新增的 `HostCaptureBridge.stopProjectionForVerification()` 是 Kotlin `internal` instrumentation接缝，只调用真实 Android `MediaProjection.stop()`，没有进入JNI、FFI或发行版远端合同。Instrumentation的 `HostDeviceHarness` 新增 `frameworkStopAndAwaitOwnerReleased()`，并为停止观察补充CaptureId字段。
- 正式Android音频/输入控件仍消费既有共享批准会话；主集成方可将现有host共享入口的状态文案与本机权限控件保持相连，common层无需新增媒体授权字段或第二条host入口。
- 范围外文档需主集成方同步：`tests/media/android-host/README.md:79` 仍写API34及当前target仅观看；`tests/media/app/android/README.md:14,91,98` 仍按API34禁用输入/仅观看描述能力。建议改为“API34+请求默认完整显示；捕获区与显示尺寸一致且真实映射可用时开放受限无障碍输入，否则只观看”，并把旋转像素点击回归加入矩阵。两个README按任务范围没有修改。

## 云端执行命令

所有命令只在真正 GitHub hosted runner 执行。先由主集成构建两ABI媒体库与同版UniFFI/JNI，再运行：

```bash
OREACH_ANDROID_HOST_LIB_DIR="$NATIVE_STAGING/x86_64" \
  cargo check --locked --manifest-path engine/Cargo.toml -p oreach-ffi --target x86_64-linux-android
OREACH_ANDROID_HOST_LIB_DIR="$NATIVE_STAGING/arm64-v8a" \
  cargo check --locked --manifest-path engine/Cargo.toml -p oreach-ffi --target aarch64-linux-android

ABI=x86_64 NATIVE_STAGING="$RUNNER_TEMP/native-staging" \
BINDGEN="$GITHUB_WORKSPACE/engine/target/release/oreach-bindgen" \
MEDIA_TEST_JNI="$RUNNER_TEMP/media-test-jni" \
  bash tests/media/app/android/cloud_build_check.sh

./gradlew --no-daemon :androidApp:assembleDebug :androidApp:assembleDebugAndroidTest
```

准备两个可互通云端AVD、真实临时控制面账号、`OREACH_MEDIA_TEST_PASSWORD`、`CONTROL_PIN`、`CONTROL_USER` 后，在API24、33、37矩阵分别运行真实30秒输入/画面与拒绝录音静音回归：

```bash
export OREACH_MEDIA_TEST_PASSWORD
python3 tests/media/app/android/cloud_pair.py \
  --host "$HOST_SERIAL" --client "$CLIENT_SERIAL" --advertise-ip "$ADVERTISE_IP" \
  --control-url "$CONTROL_URL" --control-pin "$CONTROL_PIN" --control-user "$CONTROL_USER" \
  --app-apk androidApp/build/outputs/apk/debug/androidApp-debug.apk \
  --test-apk androidApp/build/outputs/apk/androidTest/debug/androidApp-debug-androidTest.apk \
  --case realThirtySecondCaptureAndInputThenRestart
```

API29+另加 `--audio` 运行允许录音权限、48kHz stereo采集/播放头断言；默认命令会在API29+主动撤销并拒绝录音权限，验证静音观看。API34+另运行完整显示且不请求输入的真实观看用例：

```bash
python3 tests/media/app/android/cloud_pair.py \
  --host "$HOST_SERIAL" --client "$CLIENT_SERIAL" --advertise-ip "$ADVERTISE_IP" \
  --control-url "$CONTROL_URL" --control-pin "$CONTROL_PIN" --control-user "$CONTROL_USER" \
  --app-apk androidApp/build/outputs/apk/debug/androidApp-debug.apk \
  --test-apk androidApp/build/outputs/apk/androidTest/debug/androidApp-debug-androidTest.apk \
  --case realThirtySecondViewOnly --view-only
```

同一双端脚本分别以 `--case consentStopAndRotation` 和 `--case frameworkProjectionStopRevokesAndReleasesOwner` 执行真实旋转后像素点击、框架stop回调、CaptureId失效和重新授权。还应执行既有 `deniedConsentNeverBecomesReady`、`cancelPermissionWaitRejectsOldSession`、`consumedApi34ConsentCannotCreateAnotherDisplay`、`accessibilityLossAndDisconnectRelease`、`protectedContentIsReportedFromObservedPixels`。保留JUnit、双端录像/logcat、PixelCopy和owner/stop证据；不得以静态解析替代这些云端结果。

## 已执行的静态检查与未验事项

- `python -B tests/media/app/android/check_static.py --dependency-path C:/Users/HEI/.fastctx/world/conversations/codex-86d77c9e/scratch/static-deps --output C:/Users/HEI/.fastctx/world/conversations/codex-24cdd29f/scratch/static94-final.json`：91个源码/合同文件、74棵Kotlin/Java/C++/Rust语法树，`errors=[]`、`compiled=false`、`device_run=false`。
- 独占范围 `git diff --check` 通过。13份范围内变更均UTF-8/LF、无BOM、无CR字节、末尾LF完整。
- media-v1合同hash仍为 `8e2fd9c68c70576ffe6b7ae3fa99f59a6b525702db1432df73e3a2834dc2a3a7`；固定C ABI头hash仍为 `9c8756f1ac35ad92ec86fe9a4f8ddbd4b61fecc7c774e5ab150ff4ed33e30885`。`engine/host/android/upstream-hashes.json` 未修改，当前hash `50fd2678d102f967a9721dd51081c0620201a2c5c1fde84b8ad38673295e3bd5`。本任务没有来源锁或ABI导出hash变更。
- API24/33/37真实系统权限弹窗、API34+默认显示授权选择、旋转/resize回调时序、屏幕内容缩放像素、无障碍手势实际落点、系统stop回调与busy回收重试、stereo音频源可捕获性和AudioTrack播放头，均由上述云端instrumentation执行后判定。本地结果不认领类型编译或系统运行通过。

未修改Git索引/提交、Issue、PR、workflow、联系方式或其他仓库；未使用Pebrel或派生审查代理。只读审查按本轮要求由当前任务完成。
