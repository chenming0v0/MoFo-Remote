# 任务 149：Android 正式媒体与失败证据接手

## 背景

接手 Android 任务 91/94/104/112：API 34+ MediaProjection 捕获尺寸/旋转与输入能力、Surface/MediaCodec 首帧及重连、AudioPlaybackCapture 权限/静音语义、Tailnet owner 生命周期，以及 instrumentation 失败后的证据收集。现有本地修复还没有进入新 SHA hosted；旧 run 仅作根因参考，不能作为本轮结果。

## 路径、独占范围与规则

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，只操作 Chenova-Oreach `dev2`。读取任务/报告 91、94、104、112、116 和 Android 失败 run 的真实日志/证据；阅读 `CLOUD-ONLY.md`、Android 源码/测试和 workflow 实际调用。允许写入 `androidApp/**`、`engine/ffi/src/android_assembly/**`、`engine/host/android/**`、`engine/client/android/**`、`tests/media/android/**`、`tests/media/android-client/**`，以及任务149和报告149。不得改 commonMain/commonTest、Windows/desktop、共享 FFI/Cargo/Gradle manifest/lock、workflow/来源锁/scripts/media、其它仓、其它任务/报告；不提交推送、不派生代理、不联系其他代理。

## 实施方案（2026-11-30）

1. 基线为 `Chenova-Oreach` 的 `dev2` / `7e098535ca24a7b35610494f42b936c0c611a193`；保留工作树所有既有 Android、Windows、common、workflow 与其他并行差异。当前 Android 专属既有差异共16个路径，其中 `engine/host/android/stage_upstream.py` 是允许范围内的既有修改；本轮只对源码经确认的真实缺陷作最小 Android 改动，并写本任务和报告149。
2. 对照 hosted run `46294303680` 的 Android instrumentation 原始失败、任务104/112/114和报告91/94/104/112/114/116，复核 projection resize/旋转、输入映射、录音授权/静音、surface首帧、MediaCodec/AudioTrack及取消回收的实际调用链和 workflow 命令；分清源码用例、当前会执行的 client AVD 用例和须独立双设备 hosted 驱动的 host 用例。
3. 先扫描独占范围的既有 diff 与新增文件，确认 UTF-8/LF、无 BOM、末尾换行及限定路径 `git diff --check`，不覆盖任何已有或范围外差异。随后仅修正可静态证实的 API34+ 尺寸确认门控和权限撤回等待竞态，并为同一真实系统行为补上 Android instrumentation 断言；不调整共享合同、CI/workflow、依赖或锁。
4. 使用纯静态 Kotlin/Java/C++/Rust 源码解析、Python/Bash 文本/文件 fixture、JSON/行尾/diff 检查复核改动。禁止 Gradle、Cargo、ADB、模拟器、APK、应用、驱动和媒体执行；所有编译及 Android OS/双设备验收列为新 SHA GitHub-hosted 待办。

## 先核对再实现

先确认分支/diff/CRLF，写入实施方案。对照旧 run 46294303680 中 `AndroidMediaSinkTest.realSurfaceOpusRecoveryAndSecondConnection` 的首帧失败，以及 task104 的 Surface readiness/失败证据修复；确认当前 harness 在新 SHA 将真实执行。检查系统权限拒绝、录屏停止、API 34+ resize/旋转、点击坐标映射、capture owner 取消/回收、音频播放捕获和 MediaProjection 前台服务实际行为。

只修真实可复现、会令宿主端在受支持 Android 上不能显示/收音/回传输入/停止回收的缺陷；Android 不支持或系统禁止的能力应通过状态明确反映，不以模拟/假成功掩盖。失败证据必须保存首帧/阶段指标、logcat、instrumentation 输出和原始退出码，不吞失败。

验证限制：只允许静态 Kotlin/Java/C++/Rust 源码复核、Python/Bash 文本和纯文件 fixture、AST/JSON/行尾/diff 检查。禁止本机 Gradle、Cargo、ADB、模拟器、APK、应用、媒体、驱动、Sunshine/Moonlight。不要说设备测试通过。真实编译、instrumentation 与系统行为只能等集成新 SHA 后由 GitHub-hosted workflow 验收。

## 务实原则

审查本次真实输入、音频、Surface 生命周期和失败采集的使用链；不写平台无关的理论重试逻辑，不削弱已存在的真实性门槛。

## 最终报告

写 `control2/reports/149-android-media-takeover.md`，列根因、精确文件/行为、验证命令与结果、必要新增门槛、当前未执行的 hosted 验收和 dispatch 命令。保持其它代理/旧工作区差异。

## 状态

Android 源码接手与静态复核已完成。API34+ 捕获尺寸门控、录音拒绝 fixture 等待确认已修复；编译、instrumentation、真实设备和系统行为验收均待包含本地改动的新 SHA GitHub-hosted 执行。详见报告149。
