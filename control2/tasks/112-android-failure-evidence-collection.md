# 任务 112：Android instrumentation 失败后仍收集证据

状态：shell runner 修复与四条 scratch mock 场景已完成；GitHub hosted 新 SHA 验收待改动提交到 dev2 后执行。详见 `control2/reports/112-android-failure-evidence-collection.md`。

## 目标
接手独立审查110发现的真实 CI 证据丢失：`tests/media/android-client/cloud_instrumentation.sh` 开启 `set -e` 后，非零 `adb shell am instrument`/pipe 会立即退出，可能跳过 `adb logcat`、`adb pull media-evidence` 及汇总；这会隐藏104新加的失败 JSON。保证仪器测试无论成功或失败都会尽可能保存完整 runner log、logcat、应用外部 `media-evidence` 和各自 hash，再以原始测试退出码失败，避免变绿或吞掉错误。

## 必读
根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，Oreach `dev2`。读取 `control2/reports/104-android-media-cloud-repair.md`、`110-review-wave-99-106.md`（若已写好）、`Chenova-Oreach/tests/media/android-client/cloud_instrumentation.sh` 完整文件、`media-control2.yml` 调用及失败 run `46294303680` artifacts。

## 独占写入范围
只允许修改：
- `Chenova-Oreach/tests/media/android-client/cloud_instrumentation.sh`
- 该同目录下只针对 shell 失败收集流程的静态/纯文件测试（确需时）
- `control2/reports/112-android-failure-evidence-collection.md` 与任务本身状态

不得修改 Kotlin tests、Android production、workflow、FFI、其他代理范围；不得联系/派生代理、不提交 Git。

## 验收要求
保存 adb instrument 的原始退出码；无论退出码为何，都尝试保存 runner output、logcat、instrumentation 导出目录、evidence manifest/SHA；证据目录不存在或 adb pull 失败需写入清楚的 collection-status 记录，但不能覆盖或吞掉原始测试失败。最后以原始 instrumentation 非零退出码结束，成功测试的既有行为保持成功。用 scratch 下 stub adb/bash 流程复现成功、测试失败但 logcat/pull 成功、pull 失败和测试失败+pull失败四条路径，确认始终上传可读诊断且退出码不误报0；mock 只在本机临时目录，不运行 Android 工具/应用。只做 Bash/Python 文本/脚本级检查，不运行 Gradle、模拟器、Android app、Rust、媒体或驱动。报告提供 GitHub-hosted 重跑命令和未有新 SHA 证据的状态。
