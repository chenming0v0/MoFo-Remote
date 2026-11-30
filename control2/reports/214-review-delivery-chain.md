# task214：根仓发布收集与二次产物校验链独立复审

复审日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`，分支：`dev2`。

## 结论

当前工作树的 collector → 外部计划来源验收 → 本地产物结构/哈希校验链，在合成 GitHub API 正例及本次回归覆盖的错误计划 SHA、错资产 SHA、计划外 Release asset、损坏 ZIP、缺少固定角色、junction、空 `artifacts/` 等情形下符合预期；**未发现 P1**。发现一个 **P2 收集失败后的重试阻断**：collector 在首次网络/下载失败后保留固定根外证据目录，同一版本按同一路径重试必定失败，需手动清理或改用另一输出根。

实际 Release 仍未生成：本轮对三个组件仓库的 `v0.1.0-control2.1` Release API 查询均为 HTTP 404；本地 `artifacts/` 只有四个固定组件空目录。**这会阻断最终版本发布验收和产物交付**，但不影响本次静态代码复审及合成 fixture 验证结论。

## 基线与审查范围

HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`。本轮看到的目标代码与清单差异是该 HEAD 上现有的未提交工作树变更，不代表该 HEAD 已包含这些行为。开始时目标 Python 脚本与 `RELEASE-CHECKLIST.md` 均为 UTF-8/LF，无 CRLF。相关旧任务与报告 117/124/129/132/133/145/157 已逐项对照。

当前目标 diff 概览为 7 个已跟踪文件、约 947 行新增/改动；`scripts/test_verify_artifacts.py` 是已有未跟踪回归文件，复审时只读。任务214仅新增本计划与本报告，没有修改实现、清单、测试、`STATE.md`、`TODO.md` 或子仓；未提交、未推送，也未触发 workflow。

## 主要门禁核对

- `scripts/delivery_policy.py:30-63,119-178` 固定四类组件的 20 个资产角色、仓库和必需 workflows，并校验计划字段、角色集合、SHA、run 身份及归档路径。`release_asset_names` / `validate_release` / `validate_release_checksums`（`492-536`, `512-518`）要求 Release API 文件名集合及云端 `SHA256SUMS` 成员与计划精确相等，拒绝额外文件、重复名及大小写碰撞。
- `scripts/collect_release.py:48-114` 读取带独立 SHA 的批准计划，收集所有必需 run JSON/完整日志、Release/tag/checksum API 与 Actions ZIP；按计划生成四组件目录、来源 provenance 和构建记录副本，随后依次运行 `verify_delivery` 与 `verify_artifacts`。输出根要求为空并拒绝 reparse point（`50-53`）。
- `scripts/verify_delivery.py:19-79` 对根外证据树核对预期文件/目录集合、计划摘要、run/attempt/head SHA/分支、Release/tag 和云端 checksum；`82-126` 对组件目录递归核对精确计划资产及构建记录，逐字节比较记录副本与根外原件，检查 Actions ZIP 成员与发布资产哈希，并调用 `inspect_asset`。`129-154` 拒绝错误四组件根目录、链接和不完整组件。
- `scripts/delivery_policy.py:205-256,259-411` 解析原始归档而不解压写盘，校验内部完整 SHA 清单、APK/ELF/PE/portable ZIP 与服务/协议包结构，并检查 Rust 依赖锁定到计划中的 Ornova SHA。`scripts/transport_delivery.py:66-177` 对 QUIC/Tailnet 的 run、attempt、源码提交、结果用例、完整日志和 Tailnet 媒体证据做精确匹配。
- `scripts/verify_artifacts.py:68-143,154-250,253-405` 递归拒绝未列文件/目录、特殊文件和符号链接/junction/reparse point，核对 SHA256SUMS、四组件、多版本目录、provenance 声明的 run/release 记录及其结构。其 docstring/CLI（`3-6,408-425`）明确仅证明本地目录与自带清单自洽；正式来源与角色完整性由带外部计划 SHA 的 `verify_delivery.py` 承担，职责边界清楚。
- `control2/RELEASE-CHECKLIST.md:22-39` 与实现一致，规定根外 `.local/control2-delivery/<版本>`、组件内 `杂项/构建记录/<版本>`、20 个固定角色、两级 checker、APK/PE/压缩包及版本/tag/SHA 对应关系。

## 发现

### P2：首次下载失败会锁住本版本的固定证据目录，无法按原路径重试

位置：[collect_release.py](../../scripts/collect_release.py#L48) 的 `collect`（重点 `50-53`、`123-126`），以及 [delivery_policy.py](../../scripts/delivery_policy.py#L414) 的 `evidence_root`。

collector 在执行网络请求前创建固定的 `.local/control2-delivery/<版本>` 目录（`collect_release.py:52-53`），但没有成功提交/失败回滚/续传逻辑。输出根要求为空（第51行），证据目录又以不带 `exist_ok` 的 `mkdir` 创建；失败虽由 `main` 转成退出码1（第123-126行），部分证据仍留在该固定路径。之后即使输出根尚未产生，重跑同一计划和输出根也会在 `evidence.mkdir()` 因目录已存在而退出；若已写入部分组件资产，输出根的“必须为空”检查也会先拒绝重跑。

在 scratch 中用纯 Python `FakeGitHub` 夹具令第一次 checksum 下载抛出 `CalledProcessError`：首次返回1，根外证据目录已存在而 `artifacts/` 根尚不存在；恢复正常下载后用相同计划/输出根重跑，仍返回1，Windows 错误为 `WinError 183`（证据目录已存在）。这模拟了真实收集期间可能遇到的网络中断，属于实际恢复路径缺失，会阻止该 Release 继续完成，除非人工辨认并清理两处部分状态。

建议后续修复采用逐次尝试的 staging 目录并在两级验证通过后原子发布，或实现有清晰来源绑定的续传/清理流程，同时保留失败 run/log 证据。task214 为只读复审，没有改实现。

## 验证记录

| 检查 | 结果 |
|---|---|
| `python -B scripts/test_delivery.py --scratch "C:/Users/HEI/.fastctx/world/conversations/codex-39b0d932/scratch/task214/delivery-fixtures"` | **71/71 通过**，包含完整 collector 正例、Release API 额外资产、错 run/SHA/attempt、Actions ZIP、传输证据、嵌套额外内容及 junction 拒绝。 |
| `python -B scripts/test_verify_artifacts.py` | **25/25 通过**，包含四仓、空根、错误/缺失/重复 hash、递归额外内容及 symlink/junction 逃逸。 |
| 临时端到端脚本 `C:/Users/HEI/.fastctx/world/conversations/codex-39b0d932/scratch/task214/reproduce.py` | **通过**。合成 API 正例经 collector、`verify_delivery`、`verify_artifacts` 连续验过 20 项、四组件及 13 个必需 workflows；计划 SHA 错误、Release 多余 asset、下载资产 SHA 不符、损坏 portable 内层 ZIP、缺少 `apk` role、Windows junction、空 artifacts 均按预期拒绝。原始输出：`scratch/task214/reproduce-final.log`。 |
| 临时失败重试复现 `scratch/task214/retry-repro.py` | 复现 P2：第一次下载失败留下根外证据目录；相同路径第二次运行因目录已存在而失败。 |
| `python -B scripts/verify_artifacts.py artifacts` | 按预期退出1：四个固定仓库都没有版本目录，共5条失败；没有伪报通过。 |
| Python AST、UTF-8/LF、末尾换行与空白检查 | 6个目标 Python 文件及 `test_verify_artifacts.py` 均解析成功；目标脚本、测试、清单与 task214 计划均无 CRLF、裸 CR 或尾随空白。 |
| `git diff --check -- <7个目标脚本和 RELEASE-CHECKLIST.md>` | 通过。 |

临时端到端脚本最初使用普通目录符号链接时受 Windows 权限限制；改用同一 Windows 环境可创建的 junction 后，两级 checker 均实测拒绝。现有完整测试的 junction/symlink 用例也通过。

## 真实发布状态与影响

本轮只读 GitHub API 查询 `chenming0v0/Chenova-Oreach`、`chenming0v0/Chenova-Onexus`、`chenming0v0/Chenova-Ornova` 的 `v0.1.0-control2.1`，三者均为 404。根 `artifacts/` 目前恰有 `Chenova-Oreach-app`、`Chenova-Oreach-exe`、`Chenova-Onexus`、`Chenova-Ornova` 四个空目录。因此还没有真实 Release/tag/API 资产、Actions ZIP、真实 APK/PE 或云端 SHA256SUMS 可以验收；最终 Release 与本地完整交付仍被此状态阻断。

本轮代码目标仍是未提交的工作树差异，HEAD 未变化；没有新 SHA 的 hosted CI 结果。完成本地 review 不代表 GitHub Actions 已验证这些差异，也不代表真实 Release 已发布。
