# 任务 114：Android 证据采集失败必须阻止 hosted 误绿

状态：runner 修复与九条绝对路径 stub mock 已完成，静态检查通过；未提交，GitHub-hosted 新 SHA 验收待后续提交后执行。详见 `control2/reports/114-android-evidence-gate-exit-code.md`。

## 目标
独立复核任务112的 runner 后发现：`cloud_instrumentation.sh` 在 instrumentation 返回0、但关键 `logcat` 或 `adb pull media-evidence` 失败时，仍以0退出。`media-control2.yml` 的 Seal 与上传步骤均 `if: always()`，Windows media gate 主要看 `android-client` job 结论，因此这可能让设备端失败证据缺失时 job 误报 success。修正 exit policy：

1. instrumentation/setup 原始失败时优先保留原始非零退出码，无论后续收集是否成功。
2. instrumentation 成功时，logcat 失败、设备 evidence pull 失败/空集（按测试要求设备 evidence 必需）或状态/hash manifest 生成失败，都必须返回非零并明确写收集状态，阻止 hosted job 误绿。
3. 测试成功且所有必需证据完整时返回0；JUnit/runner输出失败标记仍非零。

## 必读
根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，Oreach `dev2`。读取报告110、112，`tests/media/android-client/cloud_instrumentation.sh` 完整内容，`media-control2.yml` android-client Seal/upload 与 `windows-media-gate` 逻辑。

## 独占范围
仅可修改 `Chenova-Oreach/tests/media/android-client/cloud_instrumentation.sh` 和本任务、`control2/reports/114-android-evidence-gate-exit-code.md`。任务112已完成，不要联系或派生其代理；不要碰 workflow/Kotlin/其他仓库、不提交 Git。

## 验证
写 scratch mock adb/bash 复现至少五条路径：测试成功+全部证据成功→0；测试成功+logcat失败→非零；测试成功+pull失败/空证据→非零；测试失败码19+收集成功→19；测试失败码19+pull也失败→19。核验 status/manifest记录分别正确、所有可生成的hash正确、失败日志不丢失。运行 `bash -n`、限定路径 `git diff --check`、UTF-8/LF；只用 mock adb 函数/绝对路径 stub，绝不调用本机adb或任何 emulator/应用。禁止 Gradle、Android、Cargo、Sunshine/Moonlight、驱动、媒体及本地构建。

完成后写报告，说明脚本退出码如何确保 `android-client` job 与 `windows-media-gate` 不会在证据不全时误绿，并列 GitHub-hosted 新 SHA 重跑命令。当前 runner 改动仍未提交，不要宣称已有云端验证。
