# 任务 99：QUIC 六通道云端失败接手

## 目标
接手报告 88、96 的未完成问题，修复 Oreach media-transport 的 QUIC 六通道、非对称 MTU、FIN 边界和错误证据链。必须保留原有 13 项交付门禁以及真实 hosted runner 验收要求。

## 工作区
根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓库：`Chenova-Oreach`；只在 `dev2` 工作。先读取 `control2/reports/88-transport-real-cloud-faults.md`、`96-transport-evidence-takeover.md`，再审查当前 diff、`.local/control2-ci/transport-*` 失败日志和现有测试。

## 独占写入范围
只允许修改：
- `Chenova-Oreach/engine/media-transport/**`
- `Chenova-Oreach/tests/media/transport/**`
- 本任务文件和 `control2/reports/99-quic-transport-cloud-repair.md`

不得修改 core、control_plane、Tailnet、FFI、Android、Windows、发布 workflow、manifest/lock 或其他代理范围；不要联系或派发任何代理。

## 验收要求
真实问题要以现有 hosted 日志为依据修复，不能删除失败用例、放宽断言、伪造媒体或把静态检查写成运行通过。保留/完善 13 个 QUIC case、PMTU/FIN/EOF/端口所有权和双端错误证据；必要时编写临时 Python/Rust 复现脚本，但不在本机编译或运行 Rust、应用、驱动、媒体。只做静态解析、格式和行尾检查；云端命令、run 入口、预期结果写入报告，待主代理提交后执行。

遵守务实原则：只修现实云端会遇到且会影响本次功能的问题。完成后给出精确路径、改动理由、静态证据、云端待验命令、与现有改动的接缝和风险。不要提交 Git，不要询问用户，不要等待“动手”，本轮已有授权。
