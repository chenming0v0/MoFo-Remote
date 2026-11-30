# 任务205：Android云端双端媒体整合前复审

日期2026-11-30，用户已授权继续，不等待额外“动手”。唯一根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，只读审查 Chenova-Oreach dev2 未提交Android媒体路径及CI。

先读PLAN、CLOUD-ONLY、DECISIONS D011、task/report149/154/162/173/180/182/187和media-control2 workflow，核对diff及原有逻辑。路径：androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/**、permissions/SessionPermissions.kt、security/KeystoreSecretStore.kt、androidApp/src/androidTest/**、tests/media/app/android/{cloud_pair.py,onexus_ephemeral.py,onexus_artifact_audit.py}、tests/media/android-client/cloud_instrumentation.sh、.github/workflows/media-control2.yml。Onexus参考源在同根Chenova-Onexus，不能改动。

只可写本任务与 `control2/reports/205-review-android-media-integration.md`；不可改任何产品/测试/工作流、Git index或提交。必须针对实际发现编写临时纯Python静态/文件fixture复现，scratch用fastctx给出的路径。禁止本机Cargo/Gradle/npm/ADB/AVD/应用/媒体/设备运行；仅审源码、静态解析和纯文件验证。检查双AVD准备、实际host生命周期/系统授权/输入坐标与权限、失败证据保存、临时真实后端固定SHA与artifact身份，以及新代码是否损坏既有功能。

输出送上GitHub-hosted前必须修的现实可复现问题，提供文件行号/触发/影响/证据；不报理论性极端输入，不把未执行的媒体测试标成功。不派下级代理，不向运行代理发消息。

## 执行状态（2026-11-30）

只读复审已完成。审查时 Oreach `dev2` HEAD 与 GitHub 远端分支均为 `58441e1939e7f8b60dda4ca2244ac47daeeecdef`；目标 Android 媒体与 workflow 改动仍在工作树，产品文件未由本任务修改。未发现需要在新 SHA hosted 验收前先修复的现实集成缺陷。18 项静态合同检查、7 个临时证据文件场景、4 个 Python AST、Bash `-n`、限定路径 `git diff --check` 和22个审查文件的 UTF-8/LF 检查通过。无本机 Android/媒体/应用/ADB/AVD/Gradle/Cargo 执行。完整依据与 hosted 状态见 `control2/reports/205-review-android-media-integration.md`。
