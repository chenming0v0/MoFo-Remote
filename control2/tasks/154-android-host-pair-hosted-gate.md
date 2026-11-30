# 任务154：Android host 双端系统媒体 hosted gate 接入

## 背景

任务149发现当前 `media-control2.yml` 的 `android-client` 仅启动一台 API34 x86_64 AVD，运行 `AndroidMediaSinkTest` 与 `ClientInputMapperTest`；正式 Android host 的 `HostSystemTests`、`ProductionHostDeviceHarness` 与 `tests/media/app/android/cloud_pair.py` 从未在任何 job 调用。因此 API34+ MediaProjection 授权/尺寸回调/系统stop、旋转输入、录音权限拒绝静音、host AudioPlaybackCapture 和同 Engine owner 回收目前没有 hosted 结果，尽管源码存在回归。

## 工作根、必读与独占范围

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，Oreach `dev2`。阅读 task/report 91、94、104、112、114、116、149，`media-control2.yml`、Android client job、`cloud_instrumentation.sh`、`cloud_pair.py`、`HostSystemTests.kt`、`ProductionHostDeviceHarness.kt` 与当前失败 artifact。先检查当前差异/CRLF，在本任务写实际实施方案。

只允许修改：
- `Chenova-Oreach/.github/workflows/media-control2.yml` 中新增 Android host-pair job及最终 gate needs
- `Chenova-Oreach/tests/media/app/android/cloud_pair.py`（必要时加入双端 serial、case、证据校验参数）
- `Chenova-Oreach/tests/media/android-host/README.md`、`tests/media/app/android/README.md`（确需同步）
- 本任务与 `control2/reports/154-android-host-pair-hosted-gate.md`

不得修改 Android production、Kotlin测试、commonMain、Windows、Cargo/Gradle manifest/lock、其他workflow/媒体源码、其他仓或其它代理任务范围；不提交推送，不派生或联系代理。

## 设计与实施要求

1. 先逐项核对 `cloud_pair.py`、测试 harness 当前所需的 Android 两台设备、backend/profile/密钥、端口、目标 JUnit cases、API level、host/client角色与证据输出。验证 GitHub Actions 已有组织变量/secret 名称的引用方式；不在日志/报告中打印秘密。
2. 优先在 GitHub-hosted Linux runner 用受控两台 emulator，或在 repo 现有可信 runner 上满足双设备合同；明确处理端口、ADB serial、启动就绪、失败取消和清理。不能用 mock 替代 MediaProjection/权限系统/旋转/codec/media，也不能让 job 在缺设备/缺secret时跳过后仍绿。
3. 新 job 要针对一个当前受支持且能运行系统 host 测试的 Android API 与 ABI，真实执行 `cloud_pair.py` 的 `consentStopAndRotation`、`frameworkProjectionStopRevokesAndReleasesOwner`、`deniedConsentNeverBecomesReady`、`cancelPermissionWaitRejectsOldSession` 等系统流程；host/client 首帧/真实控制链依赖合法临时双端凭据时应从现有 GitHub secrets 安全提供，输出用脱敏临时凭据。API34+ 必须检查实际正尺寸系统 resize 之后才允许输入。
4. 在可运行的API上执行拒绝录音权限仍继续静音观看，并在API29+按 `--audio` 做真实系统播放捕获/AudioTrack或现有端到端回录检查；平台/AVD不支持真实录音时结果明确 `unsupported/not-run` 且 release gate不能误称音频通过。
5. 输出与 task104/112/114 一致：host/client instrumentation、完整 logcat、run/SHA/build info、permission/resize/framework-stop/owner/captureID/PixelCopy和hash。即使测试失败也尽量上传；保留原测试退出码并 fail closed。最终 `windows-media-gate` 或统一 `media-gate` 必须依赖该 job成功，缺job/artifact/系统场景失败不能放行。
6. 如 GitHub-hosted runner 在当前配额上不能稳定启动两台 AVD，应通过真实最小 smoke 和资源估算说明阻塞，给出最小可信 hosted runner contract；不得降低验收或虚构成功，也不得要求辰林操作电脑。优先完成能在现有 runner执行的 gate，再将硬件约束作为准确状态交付。
7. 静态验证只限 Python/Bash/YAML/JSON/Gradle配置文本解析、`git diff --check`、测试命令合同复现；禁止本机 Gradle/Cargo、ADB、模拟器、AVD、应用、媒体、驱动、Sunshine/Moonlight。任何真实系统行为只能由 GitHub-hosted runner执行。

## 务实原则

只补当前根本未被运行的 host 系统路径，不重复已有 client job，不将 emulator 启动成功当作真实媒体通过，不把权限/录屏 mock 作为系统验收。任何测试失败均保持 fail-closed。

## 最终报告

报告记录当前 workflow 覆盖审计、现有 secrets引用（仅名称，不含值）、runner/设备安排、job与最终gate依赖、系统场景与证据、静态验证结果及新SHA hosted等待。任务无法在 GitHub-hosted runner上真实运行的测试必须标明，不得声称全功能媒体已完成。

## 执行状态（2026-11-30）

已在 `Chenova-Oreach` `dev2` 工作树接入 API34 x86_64 双AVD `android-host-pair` job，复用同 run Android APK，配置为逐项运行七个真实 host/client 系统场景并保留失败日志与证据；`windows-media-gate` 必须依赖该 job。Workflow push filter 已覆盖 `androidApp/**`。实施与基线、配置、静态验证、硬约束详见 [报告154](../reports/154-android-host-pair-hosted-gate.md)。

当前没有真实 hosted run：仓库缺少新 job 所需的 `OREACH_MEDIA_TEST_PASSWORD`、`CONTROL_PIN`、`CONTROL_USER` secrets 和 `OREACH_MEDIA_CONTROL_URL` variable，且外部 Onexus HTTPS 服务必须已运行。缺项时 job 会留存失败状态并阻断 gate。静态 YAML/Python/Bash 与缺密钥 fail-closed 合同验证已通过；未运行本机 Android/Gradle/ADB/AVD，也未提交或推送。真实权限、Projection、旋转、音频和双设备媒体结果待配置齐全并进入新 SHA 后由 GitHub-hosted runner 验证。
