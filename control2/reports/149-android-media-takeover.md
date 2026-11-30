# 149：Android 正式媒体与失败证据接手报告

## 结果

Android 既有正式媒体链路和任务91/94/104/112/114实现已复核。本轮修复 API34+ 初始投影尺寸未经系统确认便可开放输入的门控，并让录音拒绝 fixture 等待权限撤回完成且核对系统状态。静态 Kotlin/Java/C++/Rust 解析、runner Bash 语法、限定路径 diff 和行尾检查通过。**编译、AVD、双设备、MediaProjection、录音权限、真实媒体和 OS 回收仍待包含本地改动的新 SHA 在 GitHub-hosted 验收。**

## 基线与旧 hosted 失败

- 仓库 `Chenova-Oreach`，分支 `dev2`；当前 HEAD `7e098535ca24a7b35610494f42b936c0c611a193`。本轮未提交，HEAD 仍是旧 SHA；Actions 不能验证尚未集成的工作树改动。
- 仓库中没有 `control2/reports/91-android-audio-modern-input.md`；本轮读取了现存的任务91与报告94、104、112、114、116，报告91缺失不影响按现有源码和报告完成复核。
- 旧 run [46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680) 的 Android ABI 与 APK 构建成功，AVD 的 `AndroidMediaSinkTest.realSurfaceOpusRecoveryAndSecondConnection` 在 `真实首帧未呈现` 失败，instrumentation 输出 `INSTRUMENTATION_CODE: -1`。随后旧 runner 对不存在的设备 `media-evidence` 目录执行 pull 并以1退出。该 run 使用旧 SHA，不能代表本轮结果。
- 任务104已在 `AndroidMediaSinkTest` 中预先建立外部证据目录，等待 surface 创建、尺寸配置、附着、可见和有效；首帧/持续帧/AudioTrack 门槛失败时写含 codec、sink、Surface 状态的 JSON，同时保留真实呈现门槛。
- 任务112/114已在 `cloud_instrumentation.sh` 中保留 instrumentation 原始退出码，失败后继续收集 logcat 和设备证据，并在 logcat、pull、空证据或 manifest 不完整时阻止成功退出。当前脚本通过 Bash 语法检查。上述修复目前只有旧 SHA 失败作根因背景，尚无新 SHA hosted 结果。

## 本轮发现与修改

任务94已有的正式路径经静态检查包含 API34+ 默认显示请求、`onCapturedContentResize`、显示旋转/尺寸跟踪、尺寸不匹配时关闭输入、Projection 前台通知与 `onStop` 撤销、同 Engine 授权租约、busy owner 回收、系统播放采集/Opus 与真实 `AudioTrack` 播放头。Android host 只以 API29+ `AudioPlaybackCaptureConfiguration` 捕获 `USAGE_MEDIA`、`USAGE_GAME`、`USAGE_UNKNOWN` 的48kHz双声道 PCM16；不回退麦克风。用户拒绝录音时产品保持静音观看语义。client sink 以真实 MediaCodec 呈现回调、AudioTrack 播放头和 PixelCopy 动态像素作为门槛。

确认两处需要补强：

1. `HostCaptureBridge` 在 API34+ 系统 resize 回调前把默认显示尺寸复制成捕获尺寸；`prepare()` 随后据此启用几何映射和输入。系统捕获区域尚未确认时，这会提前把推测尺寸报告为可映射。
2. 录音拒绝 fixture 之前调用 `UiAutomation.executeShellCommand(...).close()` 后立即发起权限请求，没有读取命令完成输出或检查 `RECORD_AUDIO` 实际状态，无法证明拒绝弹窗前系统撤权已经完成。

只在以下任务149允许的 Android 路径追加修改，保留文件中已有的91/94等工作：

- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt`：API34+ 初始 `captureWidth/Height` 为0，只有收到正尺寸系统回调后才确认；API24–33既有尺寸逻辑不变。几何门控因此在尺寸未确认时关闭输入，视频会话仍可继续。
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometryTest.kt`：加入 API34+ 零尺寸拒绝、尺寸确认后可映射的断言。
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/ProductionHostDeviceHarness.kt`：API34+ host consent 夹具必须观察到正尺寸 `onCapturedContentResize` 回调后才返回成功观测。
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt`：读取系统撤权命令直到结束，要求命令成功标记，等待 `checkSelfPermission` 变为 denied，并保存撤权输出。该门槛验证真实权限拒绝 fixture，不把它等同产品录音捕获验收。

没有更改 `engine/ffi/src/android_assembly/**`、`engine/host/android/**`、`engine/client/android/**`、媒体依赖、共享合同、workflow 或其他仓库。当前 Oreach Android 独占区域原有16个变更路径（包含 `engine/host/android/stage_upstream.py`）；本轮没有覆盖其余差异。未修改 Git 索引、提交或推送。

## Workflow 实际覆盖范围

当前 `.github/workflows/media-control2.yml` 的 `android-client` job 在 Ubuntu hosted runner 构建正式应用和 androidTest APK，启动 API34 / x86_64 / google_apis AVD，实际执行 `tests/media/android-client/cloud_instrumentation.sh`。该脚本只选择 `AndroidMediaSinkTest` 与 `ClientInputMapperTest`，覆盖 client MediaCodec/Surface/AudioTrack 与 client 输入映射。

`HostSystemTests`、`ProductionHostDeviceHarness` 和 `tests/media/app/android/cloud_pair.py` 没有被该 job 调用。双设备 host 的 Projection 授权/停止、API34 resize/旋转输入回传、拒绝录音静音、host 音频采集和同 Engine owner 回收需在提供两台 Android 设备及临时控制面凭据的真正 hosted 环境单独执行。报告94列出的 API24/33/37、旋转点击、框架 stop 和权限撤回验收仍未发生。本轮没有扩大 workflow 范围。

## 静态验证

在 `Chenova-Oreach` 执行：

```bash
python -B tests/media/app/android/check_static.py \
  --dependency-path C:/Users/HEI/.fastctx/world/conversations/codex-86d77c9e/scratch/static-deps \
  --output C:/Users/HEI/.fastctx/world/conversations/codex-5375c1c2/scratch/android-static-149.json

bash -n tests/media/android-client/cloud_instrumentation.sh

git diff --check -- \
  androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt \
  androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/ProductionHostDeviceHarness.kt \
  androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometryTest.kt \
  androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt
```

结果：静态检查覆盖91个 Android 源码/合同文件、解析74棵 Kotlin/Java/C++/Rust 语法树，`errors=[]`、`compiled=false`、`device_run=false`；Bash 语法与限定路径 `git diff --check` 通过。4个本轮触及的源码文件均为 UTF-8、无 BOM、无 CRLF/孤立 CR、末尾 LF 完整。新文件也由静态扫描检查空白与行尾。未运行 Gradle、Cargo、ADB、模拟器、APK、应用、媒体、驱动、Sunshine 或 Moonlight。

## 新 SHA hosted 验收

将本地改动集成到 `dev2` 新 SHA 后，手动运行当前 Android client workflow（`androidApp/**` 不在该 workflow 的 push path 中）：

```bash
gh workflow run media-control2.yml \
  --repo chenming0v0/Chenova-Oreach \
  --ref dev2

gh run list --repo chenming0v0/Chenova-Oreach \
  --workflow media-control2.yml --branch dev2 --limit 5
gh run view <RUN_ID> --repo chenming0v0/Chenova-Oreach \
  --json headSha,status,conclusion,jobs
gh run download <RUN_ID> --repo chenming0v0/Chenova-Oreach \
  --name media-android-client-<RUN_ID>-<RUN_ATTEMPT> \
  --dir .local/control2-ci/android-client-<RUN_ID>
```

先确认 `headSha` 是包含本轮改动的新 SHA。client job 成功标准为 instrumentation 全部通过、`collection-status.json` 的最终码为0、logcat 与非空设备媒体证据均收集成功、manifest 与 `SHA256SUMS` 可复核，sink 成功 JSON 和 PixelCopy 图片存在。若仍失败，核对 `failure-pass-*.json` 的 decoded/presented/audio/codec/Surface 指标和设备 logcat。

双设备 host 验收需在真正 GitHub-hosted Android 环境准备 API24、33、34+（当前报告矩阵使用 API37）、两个互通设备、临时控制面账号及凭据后运行 `tests/media/app/android/cloud_pair.py`。至少分别执行 `realThirtySecondCaptureAndInputThenRestart`、`consentStopAndRotation`、`frameworkProjectionStopRevokesAndReleasesOwner`；API29+另执行 `--audio` 正向采集，并运行默认录音拒绝静音观看。API34+ 检查 resize 回调和捕获/显示尺寸一致后输入才开放；系统不支持映射时应保留观看并明确关闭输入。收集双端 instrumentation、logcat、host/client 屏幕录像、PixelCopy、`display-resize.json`、`framework-stop.json` 与权限撤回证据。

当前没有包含这些本地改动的新 SHA，也没有新 SHA hosted run；以上均为待执行门槛，旧 run `46294303680` 不计本轮通过。
