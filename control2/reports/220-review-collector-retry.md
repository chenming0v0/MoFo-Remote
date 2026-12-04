# task220：task217 Release collector 中断重试独立复审

复审日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；分支：`dev2`。

## 结论

对照 task214 的下载失败重试 P2 基线，task217 的 collector staging、校验顺序、组件/evidence 安装、同源续跑和异源覆盖保护均符合预期。**未发现现实可触发的 P1/P2。** 下载或 checker 失败不会发布未校验的正式目录；同源重试可以完成中断的收集或组件安装，异源计划会保留并拒绝覆盖已完成产物。

真实 Release 仍待发布和收集。task214 对三个组件仓库 `v0.1.0-control2.1` 的只读查询均为 404；本次复核确认根 `artifacts/` 仍只有 `Chenova-Oreach-app`、`Chenova-Oreach-exe`、`Chenova-Onexus`、`Chenova-Ornova` 四个空组件目录。最终 Release 验收与产物交付仍未完成。

## 基线、差异归属与审查范围

HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`。开始时工作树存在大量并行任务改动；`scripts/collect_release.py`、`scripts/test_delivery.py` 也包含 task214 之前已有的差异。为避免混算，我查看了两文件相对 HEAD 的真实 diff，并将 collector 与 task214 时保存的 131 行版本对照；task217 新增的六项重试/marker 回归用例位于 `scripts/test_delivery.py:407-536`。本结论只评价 task217 的 staging 与恢复行为，不把根仓其他 dirty script、policy、验证器或子仓改动归因给 task217。

task214 的具体 P2 是：下载失败后固定 evidence 目录和部分交付会留在正式目标路径，第二次同路径运行被 `mkdir()` 或“输出根必须为空”拒绝。task217 将工作文件改为在本次调用的唯一临时 staging 中生成，最终发布延后到两个 checker 完成之后。

## 关键路径复核

- `scripts/collect_release.py:54-74` 用 `mkdtemp` 在输出根的同一父目录创建唯一 staging；marker 写入 owner、随机 token、审核计划 SHA、版本、来源 SHA 和 workflows/run identity。计划先经过独立 SHA 校验，身份字段来自已验证计划。
- `scripts/collect_release.py:148-213` 将原始计划、run JSON/log、Release/tag/checksum、Release assets 和 Actions ZIP 写入 staging。checksum 与资产字节在使用前逐项验证；下载中断只污染该次 staging。
- `scripts/collect_release.py:215-229` 先依次执行带外部计划 SHA 的 `verify_delivery` 与独立 `verify_artifacts`，只有两者均成功才进行最终目标兼容性检查并开始发布。临时复现注入首个 checker 失败，确认第二 checker 和正式发布均未执行，staging 被清理。
- `scripts/collect_release.py:90-123` 以递归目录清单和逐文件 SHA 比较已有目标。组件目标仅接受不存在、空目录或与候选完全相同的完整目录；根外 evidence 已存在时也必须与完整候选相同。不同计划来源无法覆盖旧组件/evidence。
- `scripts/collect_release.py:125-145` 逐个使用同文件系统的目录重命名安装完整组件，全部组件安装后再以目录重命名发布 evidence。若某组件安装中断，之前已安装的组件保持完整，evidence 尚未出现；同源重跑会比较并接受相同组件，再完成剩余安装。
- `scripts/collect_release.py:77-87,233-237` 只有 staging 名称、父目录、owner marker、token 和完整来源身份都吻合，且树中没有 reparse/special file，才会清理本次 staging。清理失败保留诊断目录并打印警告；唯一 staging 名不会阻断同路径新重试。
- `scripts/test_delivery.py:407-536` 覆盖 checksum/Actions ZIP 中断后重试、预创建空组件目录、组件发布中断后恢复、异源拒绝、evidence 异源拒绝和 marker 所有权检查。task217 报告中的场景与实现一致。

## 验证证据

| 检查 | 结果 |
|---|---|
| `python -B scripts/test_delivery.py --scratch <task220 scratch>` | **77/77 通过**；包含 collector 收集、失败清理、同源恢复、发布中断恢复及异源保护。 |
| `python -B scripts/test_verify_artifacts.py` | **25/25 通过**。 |
| 独立临时脚本 `C:/Users/HEI/.fastctx/world/conversations/codex-306730a2/scratch/task220/reproduce_retry.py` | **通过**：首 checker 失败不发布；Actions ZIP 部分下载后失败且无正式目录/staging；同计划同路径重试后 `verify_delivery` 和 `verify_artifacts` 均通过（20 项、4 组件、13 workflows）；不同来源尝试被拒绝且 artifacts/evidence 快照不变；最后无 staging 残留。 |
| Windows 文件锁复现（同一独立脚本） | 对已发布 APK 持有 `CreateFileW` 独占句柄时，collector 安全返回失败并保留最终目录；关闭句柄后相同计划重试通过。没有永久阻断或内容损坏。 |
| task217 组件发布中断回归 | 在第二个组件目录原子安装时注入 `OSError`，evidence 未发布；同源再运行后两个 checker 均通过。 |
| CRLF、Python 语法、空白与差异 | collector、delivery tests、两份 task217 文档均为 UTF-8/LF、无 CRLF/裸 CR；`git diff --check` 通过。真实 `artifacts/` 快照与复核前一致；task220 临时复现目录正常清理。 |

复现数据、日志与 suite scratch 均在本会话 scratch，不触碰 GitHub Release、真实下载或根仓 `artifacts/`。本机只运行了 Python 行为验证；未运行 C/C++、Rust、Gradle 或 Node。

## 交付状态

本复审只新增 `control2/tasks/220-review-collector-retry.md` 与本报告；没有修改 collector、tests、checklist、TODO、STATE、子仓或真实产物，也没有提交或推送。**task217 的修复在 Python/Windows 行为层面通过独立复核；真实 Release 与正式 artifacts 仍待发布、收集及验收。**
