# 任务 133：交付证据布局与递归门禁执行报告

执行日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 结果

collector、`verify_delivery.py`、`verify_artifacts.py` 与发布检查表现在使用一致的根外原始证据和组件内构建记录布局。计划 checker 会按20个冻结角色核对 Release API、原始云端 SHA256SUMS、完整证据副本和递归目录；本地 checker 会递归核对本地清单覆盖范围、文件哈希及构建记录结构。额外文件、额外目录、链接逃逸和计划外 Release asset 均 fail closed。

完整格式夹具通过 collector 收集，并连续通过 `verify_delivery.py` 与 `verify_artifacts.py`。原任务132的64项回归全部保留，扩展后的 `test_delivery.py` 为70/70通过；`test_verify_artifacts.py` 为25/25通过。

## 交付布局

- collector 的输出根 `artifacts/` 顶层只包含 `Chenova-Oreach-app`、`Chenova-Oreach-exe`、`Chenova-Onexus` 和 `Chenova-Ornova`。原始 `_delivery/<version>` 已移至输出根外的 `.local/control2-delivery/<version>`，保存审核计划、完整 run/Release/tag API、完整 workflow 日志、云端 checksum 与原始 Actions artifact API/ZIP。
- 每个组件版本的 `杂项/构建记录/<version>/` 含 `provenance.json`、根仓/组件仓/Ornova 依赖仓对应的每个 workflow `run.json` 与完整 `build.log`，以及组件仓 `release.json`、`tag.json` 和原始云端 checksum 文件。构建记录副本与根外原件逐字节比较。
- provenance 保存独立计划 SHA、版本、组件、相关来源 SHA、run ID/attempt、Release 仓库/checksum 名和计划资产角色。
- Release API `assets[].name` 必须精确等于该仓计划角色名、`checksum_asset` 和 `RELEASE_ASSET_ALLOWLIST`。当前显式白名单为空；计划角色或校验资产名出现大小写碰撞、API 含额外/缺失资产时拒绝。下载的原始 Release SHA256SUMS 也必须精确覆盖计划角色名及对应的计划 SHA256。

## 递归门禁

`verify_delivery.py` 对组件版本树比较完整文件和目录集合：组件根只允许计划内资产、`SHA256SUMS` 与规定的 `杂项` 记录；所有 run/release 记录必须存在，不能有额外嵌套文件或空目录。它同时对根外原始证据和组件目录逐级检测符号链接、Windows junction、reparse point 及特殊文件，不跟随逃逸路径。

`verify_artifacts.py` 从本地 SHA256SUMS 递归列出发布资产并核对每个哈希，对本地 provenance 声明的 run/release 记录递归检查完整文件集合、run 身份和非空日志；拒绝未列资产、额外文件/目录和链接逃逸。其 CLI 说明它只证明本地结构与清单自洽，不核对冻结计划的角色和来源，正式 Release 验收仍使用带外部计划 SHA 的 `verify_delivery.py`。

`control2/RELEASE-CHECKLIST.md` 已写明根外原始证据位置、组件内记录副本和两个 checker 的职责。未修改 Release plan schema/example、workflow、其它仓、Issue 或根 TODO。

## 验证

| 检查 | 结果 |
|---|---|
| `python -B scripts/test_delivery.py --scratch .local/control2-ci/task133` | **70 项通过**。含原64项、计划外 Release asset/云端 checksum 成员、大小写冲突、根外证据、必要构建记录、嵌套额外文件/目录、junction 逃逸及完整双 checker 闭环。 |
| `python -B scripts/test_verify_artifacts.py` | **25 项通过**。含列入清单的嵌套资产哈希、嵌套漏列文件/空目录、额外记录文件、真实 junction 逃逸和原有哈希/路径负例。 |
| `git diff --check`（限定任务文件） | 通过。 |
| Python AST 解析 | 6个 Python 源码/回归文件通过。 |
| UTF-8/LF、末尾换行检查 | 所有任务目标文件均为 UTF-8/LF，无 CRLF 混用。 |
| 私人 `artifacts/` 根目录 | 仅有四个固定组件目录，当前均为空；没有测试文件写入真实归档。 |

没有运行应用、媒体、Rust、Kotlin、Gradle 或项目构建。没有提交或推送，因此新 SHA 的 hosted CI 尚未验收。

## 真实 Release 状态

任务129保存的只读 GitHub 查询记录显示，四个候选仓库的 `v0.1.0-control2.1` Release 均为 not found；本机 `artifacts/` 的四个组件目录现在也都为空。本轮执行环境中的 `gh` CLI 未认证，无法刷新远端查询，所以本报告不把任务129的历史结果称为本轮新查结果。当前没有真实 Release 资产可供下载和哈希验收。

## 修改文件

- `scripts/delivery_policy.py`
- `scripts/collect_release.py`
- `scripts/verify_delivery.py`
- `scripts/verify_artifacts.py`
- `scripts/test_delivery.py`
- `scripts/test_verify_artifacts.py`
- `control2/RELEASE-CHECKLIST.md`
- `control2/tasks/133-delivery-layout-and-recursive-gates.md`
- 本报告

本次保留并叠加工作树中任务124对默认 `artifacts/` 根目录及任务132对 Tailnet 测试夹具的既有改动，没有提交、推送、修改 Issue 或联系代理。
