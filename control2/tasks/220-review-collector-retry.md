# task220：task217 Release collector 中断重试独立复审

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；分支：`dev2`。

## 目标与权限

依据 task214 的 P2 失败基线，独立只读复审 task217 对 `scripts/collect_release.py`、`scripts/test_delivery.py` 的增量修复及 task217 方案和报告。仅新增本计划与 `control2/reports/220-review-collector-retry.md`；不改实现、测试、checklist、TODO、STATE、子仓或真实 artifacts，不提交、推送、调用子代理或请求真实 GitHub download/Release。不运行 C/C++、Rust、Gradle、Node。

## 复审方案

1. 记录 HEAD、已有 staged/unstaged 状态和目标文件 LF/CRLF。阅读实际 diff、task214 与 task217 记录；尽可能取 task214 时的源码快照比较，明确 task217 增量，不将根仓其他未提交脚本变更归入本任务。
2. 核对 downloader、checksum 和 Actions ZIP 失败后的 staging；检查 marker 的 owner/token/source identity、清理权限边界及两个 checker 与最终组件发布的顺序。
3. 核对组件安装中断后的同源恢复、已完成 evidence 的比较、异源覆盖保护，以及 Windows 路径、目录重命名、文件锁和临时目录清理行为。
4. 在本会话 scratch 下编写独立纯 Python 复现脚本，使用合成 API 和资产，实际执行中断、同计划同路径成功重试、异源拒绝；再验证两个 checker、最终目录快照和临时残留。补充组件安装中断、checker 失败和 Windows 文件锁场景，按实际需要确定覆盖。
5. 运行 `scripts/test_delivery.py` 与 `scripts/test_verify_artifacts.py`；所有临时夹具和输出仅写 scratch，不写真实 artifacts。
6. 仅报告现实中会造成交付错误或持续阻断的 P1/P2，给出路径、行号、复现与最小修复方向。完成后记录真实 Release 待发布状态，核对新增文档 LF 与 `git diff --check`，确认本任务只新增指定两份文档。

## 初始状态

工作分支已确认是 `dev2`。根仓及子仓存在大量其他任务的既有未提交变更；本次复审精确保留这些状态。实现修复与独立复审分开，发现问题只写报告。
