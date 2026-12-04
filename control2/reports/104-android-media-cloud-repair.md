# 104：Android hosted 媒体回归接手报告

## 状态

Android hosted AVD 的 Surface 呈现回归已在独占 Android instrumentation 范围内改进：现在会等有效且完成尺寸配置、已附着并可见的 Surface 后再启动 sink；首帧、60 帧或 AudioTrack 门槛失败时会落盘 sink/codec/Surface 统计，收集器可取回诊断文件。全部原有呈现、音频、IDR 恢复和第二连接门槛保持不变。

**静态检查通过。新改动尚未在 GitHub hosted runner 验证。** 用户要求不提交；当前源码仍是本地 `dev2` 工作树改动，Actions 只会读取已提交 SHA，不能把旧 SHA 的失败或通过冒充本轮结果。

## 接手证据与根因边界

工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；仓库：`Chenova-Oreach`；分支 `dev2`；开工 HEAD `7e098535ca24a7b35610494f42b936c0c611a193`。已读任务104、报告94/86/85与 `CLOUD-ONLY.md`，并核对 Android instrumentation、Surface 生命周期、media workflow 及 hosted 日志。只写 Android instrumentation 与本报告，保留其他并行工作树改动。

最近的 `media-control2` run [46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680)，源码 SHA `7e098535ca24a7b35610494f42b936c0c611a193`：Android ABI 成功，正式应用 APK 和 instrumentation APK 构建、ELF/zipalign 检查成功；AVD 上 `AndroidMediaSinkTest.realSurfaceOpusRecoveryAndSecondConnection` 在首帧等待中失败。失败证据已下载至 `.local/control2-ci/android-media-evidence-46294303680/`。Logcat 显示 `c2.android.avc.decoder` 创建成功，按 1280×720 配置，output block pool 成功建立，未发现 sink error 回调；失败快照中没有 decoded/presented/输入恢复计数，因为旧测试没有在失败前写出这些数据。

较早的 run `46274479706`（SHA `0799d991a773a992362400108b54232a2c4ffdf5`）曾保存真实 PixelCopy 动态画面，说明该 hosted AVD 曾实际呈现 H.264；但测试随后未达到 60 个呈现回调。该像素文件在 `.local/control2-ci/android-media-46274479706/build/media-evidence/android-client/media-evidence/pass-0-before.png`。

旧测试只等待 `surfaceCreated` 就创建 decoder；没有等正尺寸 `surfaceChanged`、View 已附着/可见及 Surface 有效。它还在首帧成功后的 PixelCopy 才创建 app 外部证据目录，导致首帧失败时 `adb pull` 无目录可取。当前日志不能证明正式解码器损坏；因此本次保留真实呈现断言，修测试夹具的 Surface readiness 和失败证据。

## 实际改动

仅修改 `Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaSinkTest.kt`：

- `attach()` 保持测试屏幕唤醒，等待 `surfaceCreated`、正宽高的 `surfaceChanged`，并确认 View 已附着、可见、尺寸有效且 Surface 有效后才允许解码。
- 仪器测试一开始创建 `media-evidence/`，所以即使首帧阶段失败，现有云端脚本也能成功拉取目录。
- 呈现或音频门槛超时时写 `failure-pass-<轮次>-<阶段>.json`，记录预期指标、已提交/接受/触发恢复的包数、decoded/presented/audio/IDR/error/PTS、requested codec、native codec 统计以及 Surface/窗口状态。Surface 创建、尺寸或显示状态失败时写 `surface-readiness-failure.json`。
- 首帧仍要求真实呈现；持续画面仍要求至少 60 个呈现回调；AudioTrack 仍要求至少 48,000 帧；之后仍执行不同 PixelCopy、IDR 恢复及第二连接/Surface detach 清理。没有把 PixelCopy 成功当作 60 帧通过。

本任务未修改 app 正式 Surface 生命周期、Android host/Projection/输入实现、Rust/Java native decoder、FFI、Android 依赖、测试 workflow 或公共合同。报告94中的 API24/33/34+ 权限、输入映射与 Projection/owner 回收实现保持原样。

## 静态验证

在 `Chenova-Oreach` 下执行：

```bash
python -B tests/media/app/android/check_static.py \
  --dependency-path C:/Users/HEI/.fastctx/world/conversations/codex-86d77c9e/scratch/static-deps \
  --output 'C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/control2-ci/android-static-104-final.json'

git diff --check -- androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaSinkTest.kt
```

结果：91 个 Android 源码/合同文件、74 棵 Kotlin/Java/C++/Rust 语法树，`errors=[]`；修改文件 UTF-8/LF、无 CRLF、末尾换行完整；限定路径 `git diff --check` 通过。脚本报告 `compiled=false`、`device_run=false`。未运行 Gradle、模拟器、应用或本地媒体。

静态 JSON：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/control2-ci/android-static-104-final.json`。

## Hosted 重跑

当前 `media-control2.yml` 支持 `workflow_dispatch`，而其 push path 没有包含 `androidApp/**`。在这份 Android instrumentation 改动提交到 `dev2` 后，需明确 dispatch 新 SHA：

```bash
gh workflow run media-control2.yml \
  --repo chenming0v0/Chenova-Oreach \
  --ref dev2
```

该 workflow 会在 GitHub hosted AVD 上重建 Android client APK 并执行真实 MediaCodec/Surface/AudioTrack instrumentation。复核 `media-android-client-<run>-1` 证据：首帧/60 帧/音频/IDR/重连通过时必须保留成功 JSON、PixelCopy 图片和 AVD Logcat；若仍失败，新的失败 JSON 会指出 decoded、presented、codec 回调和 Surface readiness 的实际值。

按本任务“只 dev2、不提交”的要求，本轮没有修改 Git 索引、提交或触发一个不含本地改动的旧 SHA workflow。新 hosted 结果仍待该 diff 集成后执行；本报告不把静态检查计作运行通过。
