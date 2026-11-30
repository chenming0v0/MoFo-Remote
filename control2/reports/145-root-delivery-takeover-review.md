# 任务145：根仓 Release 交付闭环接手复核

工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。复核分支：`dev2`。

## 结论

修复并验证了一个会让交付误绿的缺口：`verify_delivery.py` 递归检查根外原始证据树中的链接和特殊文件，却丢弃扫描清单，没有拒绝计划外普通文件和空目录。修复后，校验器按冻结计划精确比较原始证据文件与目录集合；完整 collector 临时样例仍通过 `verify_delivery.py` 和 `verify_artifacts.py`，额外文件与空目录均被拒绝。

修复前的临时复现将 `unplanned-evidence.json` 加入 `.local/control2-delivery/<版本>/oreach/artifacts/`，`verify_delivery` 仍以退出码 0 报告20个资产、0个失败组件。这是会让审核证据包混入未计划内容的实际误收路径。

## 修改前审查范围

已在修改代码前将审查路径写入本报告：

- `control2/RELEASE-CHECKLIST.md`
- 任务与报告：117、124、129、132、133、139
- `scripts/collect_release.py`、`scripts/delivery_policy.py`、`scripts/transport_delivery.py`、`scripts/verify_delivery.py`、`scripts/verify_artifacts.py`
- `scripts/test_delivery.py`、`scripts/test_verify_artifacts.py`
- `.github/workflows/control2.yml`、`control2/release-plan.example.json`、`control2/release-plan.schema.json`
- 根 `artifacts/` 四个固定组件目录及其当前内容

仓库根和工作根的直接父目录未发现 `AGENTS.md`；同时遵守用户在本任务中提供的项目规则。当前分支为 `dev2`。交付脚本和测试已有未提交差异，根仓还存在 workflow、任务文档、设计预览及子仓指针等其他 dirty 内容；本轮保留这些既有差异。修改前核对的7个交付 Python 文件均为 UTF-8/LF，无 CRLF 混用。

## 闭环核对

- `delivery_policy.py` 固定20个角色，分布为 Oreach app 2项、Oreach exe 7项、Onexus 7项、Ornova 4项。计划校验绑定四仓、13个必需 workflow、资产角色、版本路径、目标、来源和 SHA；Release API 资产名精确匹配计划角色、checksum 与显式白名单，并拒绝重复名和大小写冲突。原始 Release SHA256SUMS 必须精确覆盖计划角色及其哈希。
- collector 将原始 run/Release/tag/checksum/API/Actions ZIP 证据存放在 `artifacts/` 根外，在组件 `杂项/构建记录/<版本>/` 逐字节复制合同要求的 run JSON、完整日志、Release/tag JSON 和原始 checksum，并生成带计划 SHA 的 provenance。collector 收集后连续调用计划 checker 与本地归档 checker。
- `verify_delivery.py` 校验外部计划 SHA、run 身份与成功状态、main2/source SHA、Release/tag、API digest（API 提供时）、云端 checksum、Actions artifact API/ZIP 哈希和成员绑定、组件记录副本及组件递归目录；符号链接、junction、reparse point 和特殊文件会失败。本次补齐了根外原始证据树的精确递归文件/目录集合检查。
- `verify_artifacts.py` 校验四个固定归档目录、本地版本目录、递归资产清单和哈希、构建记录结构；其输出只代表本地结构与清单自洽，不证明云端来源或计划角色完整。
- `artifacts/` 目前恰有四个固定组件空目录。没有真实 Release 资产可做字节、checksum、PE/APK/ZIP 与来源验收。

## 修改路径

- `scripts/verify_delivery.py`：从计划推导根外证据所需文件/目录，并与实际递归清单精确比较。
- `scripts/test_delivery.py`：新增计划外原始证据文件和空目录拒绝回归。
- `control2/reports/145-root-delivery-takeover-review.md`：本报告。

前两份 Python 文件在接手时已有未提交差异；本轮仅在其上叠加上述修改。未修改根 workflow、其他交付脚本、`artifacts/`、任务文件、子仓或其他报告。

## 验证结果

- `python -B scripts/test_delivery.py --scratch "C:/Users/HEI/.fastctx/world/conversations/codex-14a84497/scratch/task145-final"`：**71项通过，0失败，0错误**。包含完整 collector→两个 checker 正例、计划外 Release asset、错 SHA/run/tag/checksum、PE/APK/ZIP 结构门禁、嵌套额外文件/目录、reparse point，以及本次新增的根外证据额外文件/空目录拒绝场景。
- `python -B scripts/test_verify_artifacts.py`：**25项通过，0失败，0错误**。
- 定向运行 collector 完整正例和新增负例：**2项通过**。
- Python AST、UTF-8/LF、末尾换行与行尾空白检查：7个 Python 文件及任务/报告共9个文件全部通过。
- `git diff --check -- scripts/verify_delivery.py scripts/test_delivery.py`：通过。
- `python -B scripts/verify_artifacts.py`：实际根 `artifacts/` 上按预期退出 **1**；0个版本通过，5个问题（四仓无版本目录及无版本通过）。独立目录检查确认四个固定组件目录均为空。

仅运行了 Python 标准库测试与文件/哈希静态检查；未运行应用或项目平台构建。没有提交、推送或联系/派生代理。

## Hosted、Release 与下一步

本轮没有新提交 SHA，GitHub-hosted `Control2 workspace` 未对本轮工作树运行；不把本地回归写作 hosted 通过。根 `artifacts/` 没有 Release 下载产物，本轮也没有用真实 Release API 数据验收。报告139记载的四仓候选 `v0.1.0-control2.1` 查询为404属于历史状态，本报告不将其表述为本轮远端查询结果。

待新的 `dev2` SHA 可用后，在该 SHA 上运行根 `Control2 workspace` 并核对 workflow 结果；真实 Release 与独立审核计划就绪后，再用计划 SHA 执行 `collect_release.py`，并复核 `verify_delivery.py`、`verify_artifacts.py` 对下载字节、来源证据和四仓归档的结果。
