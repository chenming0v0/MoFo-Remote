# 任务157：根仓 Release 收集与双重校验独立复审

复审日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`，分支 `dev2`。

## 结论

在当前 dirty 工作树上，未发现会让本次审查覆盖的计划外文件、空目录、额外 Release API 资产或 Windows junction 逃逸误通过的问题。独立复现的计划内样例通过真实 collector、`verify_delivery` 和 `verify_artifacts` 三段；对根外原始证据和组件归档分别加入未计划内容后，checker 按各自职责拒绝。

这些结果来自本地合成 API mock 与格式 fixture，不代表 GitHub Release、真实构建字节或云端来源已验收。本轮没有查询或创建真实 Release。根 `artifacts/` 只有四个固定组件空目录；无参数 `verify_artifacts.py` 返回 1，报告四仓没有版本目录，这是当前预期状态。

## 审查基线与计划来源

仓库 HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`，执行时工作树已有交付脚本、测试、workflow、清单和子仓指针等未提交修改；复审执行的是这些工作树文件。关键执行文件 SHA256 保存在 `.local/control2-ci/review157/execution-fingerprints.json`。

静态核对确认固定集合为四组件、20个资产角色、13个必需 workflow：Oreach app 2项、Oreach exe 7项、Onexus 7项、Ornova 4项。策略按组件仓计划角色、云端 checksum 文件名与显式白名单精确比较 Release API 资产名；当前白名单为空，并拒绝重复或大小写冲突。计划校验绑定版本、仓库与 source SHA、workflow/run/attempt、资产角色、checksum 及 Actions ZIP 摘要。

独立链路使用的正例计划由 `scripts/test_delivery.py:model()` 生成，经 `scripts/test_delivery.py` 中的 FakeGitHub API mock 驱动当前 `collect_release.py`；保存计划 SHA256 为 `f2d0d4bf2837c534b3bba99761cbd7245492437e63964f143c3c3a1c0784da37`。这是供本地 fixture 接受的合成计划，含合成 SHA、run 和 artifact 身份，不是经过独立审核的真实发布计划，也不是 `release-plan.example.json` 的真实数据。计划文件、每种场景的 collector/checker 输出和摘要均在 `.local/control2-ci/review157/fixtures-83e1ab7c24/`。

## 独立复现

执行 `python -B .local/control2-ci/review157/reproduce_chain.py`，脚本调用真实 collector 入口并以子进程运行两个 checker。正例中 collector、带计划 SHA 的 `verify_delivery`、本地 `verify_artifacts` 均返回 0。负例结果如下：

| 场景 | Collector | `verify_delivery` | `verify_artifacts` |
|---|---:|---:|---:|
| 计划内完整样例 | 0 | 0 | 0 |
| 根外原始证据增加未计划文件 | 0 | 1 | 0 |
| 根外原始证据增加空目录 | 0 | 1 | 0 |
| 组件版本目录增加未计划文件 | 0 | 1 | 1 |
| 组件版本目录增加空目录 | 0 | 1 | 1 |
| 根外原始证据增加 Windows junction | 0 | 1 | 0 |
| 组件版本目录增加 Windows junction | 0 | 1 | 1 |
| Release API 增加计划外资产 | 1 | — | — |

根外原始证据的文件、目录集合由正式 `verify_delivery` 对照计划精确核验；本地 `verify_artifacts` 不读取根外证据，因此在这些场景仍返回 0，符合其“本地结构与自洽 SHA256”职责。组件归档的额外文件、空目录及 junction 同时被两个 checker 拒绝。额外 Release API 资产由 collector 在收集时拒绝。

尝试创建普通目录符号链接时，Windows 返回 `WinError 1314`（当前账户缺少所需特权），所以这两项没有进入 checker。目录 junction 在当前 Windows 环境成功创建，并由两级 checker 按预期拒绝。

## 完整回归与静态检查

- `python -B scripts/test_delivery.py --scratch .local/control2-ci/review157/test-delivery`：**71项通过，0失败，0错误**。包含角色/计划 schema、Release API 名称与大小写冲突、checksum 覆盖、run/source SHA/attempt、Actions artifact 绑定、组件记录副本、资产结构、额外证据文件/目录及 junction 等场景。
- `python -B scripts/test_verify_artifacts.py`：**25项通过，0失败，0错误**，覆盖四仓集合、本地清单哈希、额外文件/目录、记录树和 junction。
- `python -B scripts/verify_artifacts.py`：在真实仓库 `artifacts/` 上按预期返回 **1**，0个版本通过；四仓均无版本目录，共5条状态错误。
- 独立 mock 共执行8个场景，结果均符合预期；其中7个收集后的场景继续运行两个 checker，另一个计划外 Release API 资产场景由 collector 拒绝。各场景返回码与输出见 `.local/control2-ci/review157/fixtures-83e1ab7c24/cases/*/evidence.json`。
- 目标 Python 文件、workflow、清单和任务文件均为 UTF-8/LF，未发现 CRLF；限定目标 `git diff --check` 通过。

`verify_delivery.py` 使用外部计划 SHA 验证原始 run/API/Release/tag/checksum/Actions ZIP 与组件记录副本；`verify_artifacts.py` 明确不验证云端来源或冻结计划的角色完整性。不能把后者单独的本地自洽结果表述成真实 Release 来源验收。

## 真实交付状态与范围

仓库级 `.local/control2-delivery/` 不存在，真实 `artifacts/` 下没有资产文件或版本目录。合成样例只写入 `.local/control2-ci/review157/fixtures-83e1ab7c24/`。因此本报告只确认当前校验逻辑在本地模拟链路和已执行回归中的行为；真实 Release、真实 SHA256SUMS、PE/APK/ZIP 字节、GitHub digest 以及目标提交的 hosted workflow 状态仍需真实资产和独立审核计划才能验收。

本轮只新增本报告和 `.local/control2-ci/review157/` 下的临时脚本、fixture 与日志；没有修改源码、测试、workflow、发布计划或 Issue，没有提交、推送，也没有联系或派生代理。
