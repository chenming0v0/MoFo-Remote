# 任务 133：交付证据布局与递归完整性门禁

## 背景与目标

129独立复审发现真实发布接缝：collector 把 `_delivery/<version>` 放进它刚生成的 `artifacts/` 根，故默认 `verify_artifacts artifacts/` 会因未知 `_delivery` 拒绝；release checklist要求每版本杂项保留完整run/log/asset/source记录，collector却只放 provenance；`verify_artifacts` 和 `verify_delivery` 都会放过版本目录中未列的嵌套内容；collector未拒绝Release API上不在冻结计划里的额外资产。调整统一布局并补 fail-closed回归。`verify_delivery` 继续负责20个冻结角色、source SHA、Actions ZIP/tag/Release匹配；`verify_artifacts` 负责四仓目录、版本、递归内容允许集合和官方 SHA256SUMS哈希。

## 必读与工作根

根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`。先读 task/report 24、33、117、124、129；`RELEASE-CHECKLIST.md`、`scripts/delivery_policy.py` 的 `evidence_root`/`validate_release`、`collect_release.py`、`verify_delivery.py`、`verify_artifacts.py`、`test_delivery.py` 与 `test_verify_artifacts.py`。检查 Task132 是否已完成并读取其最终报告；不得和正在编辑的同一个 `test_delivery.py` 代理冲突。先记录实施方案和 CRLF检查。

## 独占写入范围

仅修改 `scripts/delivery_policy.py`、`scripts/collect_release.py`、`scripts/verify_delivery.py`、`scripts/verify_artifacts.py`、`scripts/test_delivery.py`、`scripts/test_verify_artifacts.py`、`control2/RELEASE-CHECKLIST.md` 与本任务/报告。不要修改 workflow、其它仓、根TODO、Issue #2或其他代理范围；不提交/推送、不派生代理。

## 实施要求

1. 发布根 `artifacts/` 下顶层只保留用户指定四组件目录；将 `_delivery/<version>` 原始run/log/Release API/Actions ZIP证据迁移到根外私人归档（例如 `.local/control2-delivery/<version>`），仍由同一审核计划和 hash 校验。collector输出根必须在成功后可直接运行无参数 `verify_artifacts.py`。
2. 每组件版本目录的 `杂项/构建记录/<本次构建记录目录>/` 必须包含 checklist 要求的 run URL/API JSON、完整日志、Release asset JSON、source SHA/计划 provenance；利用已有原始证据复制/规范链接到该目录，保持根外原始完整API/ZIP不丢失。若输出summary必需存在，则将其作为杂项内副本纳入报告，不必放进云端Release SHA。
3. `verify_delivery` 对组件目录递归枚举：根一层允许且仅允许计划内资产、`SHA256SUMS`、`杂项/`；杂项结构要符合构建记录目录与交付报告。任何其它嵌套目录/文件 fail closed，不跟随junction/symlink逃逸。
4. `verify_artifacts` 对每个版本做同样递归枚举和symlink/junction/reparse逃逸检查；校验器默认只验证自洽SHA与结构，报告/帮助清楚表述此脚本不替代带计划hash的verify_delivery。清单可递归列出合法的组件发布资产，不允许漏掉顶层或嵌套资产。
5. `validate_release`/collector将Release API `assets[].name` 与冻结 `checksum_asset` + 计划中该仓所有role资产名 + 明确白名单精确比较；未计划额外Release asset、重复/大小写碰撞名必须失败。若最终 `release-SHA256SUMS` 资产成员名应列出，按现有下载计划处理。
6. 在 `test_delivery.py` 和 `test_verify_artifacts.py` 增加实质负例：extra nested file/dir、symlink/junction逸出、完整release角色+证据移出artifact根后checker与collector成功、collector产物随后两个checker均通过、计划外Release asset拒绝、缺失必要record（若运行计划要求）；不降低现有64+ fixture。临时测试数据写 `$RUNNER_TEMP`/scratch，绝不写真实artifacts。
7. 本机仅允许运行 Python标准库测试、zip/tar/checksum、JSON/TOML和行尾检查；禁止项目构建、应用、媒体、Rust/Kotlin/Gradle、Sunshine/Moonlight。报告记录固定的外部plan hash需要在首次真实Release前独立审核，当前没有真实Release资产。
8. 修改 `RELEASE-CHECKLIST.md` 只为真实交付证据路径和两个checker的职责；与release plan example/schema、Issue 不改，避免未确认的版本角色重定。

## 开工前核对与实施方案

- 任务132及最终报告已确认完成；报告记录 `python -B scripts/test_delivery.py --scratch .local/control2-ci/task132` 为 **64/64 通过**，无 ERROR，修改仅修复 Tailnet 内层循环变量覆盖。
- 本次目标文件原始内容均为 UTF-8/LF，未混用 CRLF。工作树已有 `scripts/verify_artifacts.py` 修改（任务124默认根与四仓检查）和 `scripts/test_delivery.py` 修改（任务132及当前传输夹具）；`scripts/test_verify_artifacts.py` 为已有未跟踪回归文件。保留这些内容并做最小叠加。
- `delivery_policy.evidence_root` 当前把原始证据写在输出根的 `_delivery/<version>`，导致根 `artifacts/` 有第五个顶层项；`validate_release` 仅拒绝大小写完全相同的重复名，未核对 Release API 完整资产集合。
- `collect_release.py` 当前只在组件记录写 `provenance.json`；`verify_delivery.py` 只枚举组件目录顶层文件；`verify_artifacts.py` 只比对顶层未列文件，未递归约束版本树，也没有拒绝仓库/版本/资产路径上的 junction/reparse point。

实施顺序：

1. 在 `delivery_policy.py` 定义唯一的根外证据路径、计划资产名集合（固定角色、云端校验清单与显式白名单）、不跟随链接的递归树枚举，以及每组件记录所需 run/release 证据映射；计划资产名按大小写折叠检查碰撞。
2. 更新 collector：将完整原始 API、日志与 Actions ZIP 存入 `<artifacts父目录>/.local/control2-delivery/<version>`；将根门禁、组件仓及 Ornova 依赖仓的原始 run JSON/完整日志，以及组件仓 Release/tag/checksum JSON/文件复制到 `杂项/构建记录/<version>/`；保存含计划 SHA 与各来源 SHA 的 provenance。
3. 更新 `verify_delivery.py`：逐组件比较精确计划资产集合和完整递归文件/目录集合；校验构建记录结构及其每个证据副本与根外原始证据逐字节一致；校验 Release API 的名称集合精确等于计划角色、checksum 与固定白名单；拒绝任何链接/junction/reparse 逃逸。
4. 更新 `verify_artifacts.py`：只验证本地四仓/版本结构、自洽 SHA256SUMS、记录 manifest 声明的证据树完整性及递归允许集合；明确 CLI 说明此校验不取代需外部计划 SHA 的 `verify_delivery.py`。支持清单中的嵌套发布文件，但拒绝任何未列资产、额外目录和 reparse point。
5. 扩充纯 Python 回归，覆盖 Release API 额外名/大小写冲突、根外证据布局、完整构建记录、递归额外文件/目录、链接逃逸及 collector→`verify_delivery`→`verify_artifacts` 闭环；保留现有 64 项 delivery 场景和所有负例，测试数据只写 scratch。
6. 运行完整 `test_delivery.py`、`test_verify_artifacts.py`、Python AST、目标文件 UTF-8/LF、限定路径差异和归档 SHA/结构复核；不运行构建、应用或媒体，不提交/推送。

## 务实原则

只统一当前真实冲突的collector/checker/checklist目录合同和已证实漏验；严禁用测试绕过缺角色、重生成错误hash或允许任意额外Release assets。

## 执行结果

- [x] 根外原始证据统一写入 `.local/control2-delivery/<版本>/`；`artifacts/` 输出根严格只有四个固定组件目录。
- [x] 每组件 `杂项/构建记录/<版本>/` 保存 provenance、对应根仓/组件仓/Ornova 依赖仓的 run API JSON 与完整日志，以及组件仓 Release/tag JSON 和原始 checksum 副本；`verify_delivery.py` 逐字节对照根外原件。
- [x] Release API 资产名精确匹配20个冻结角色、每仓 checksum 资产和显式白名单（当前为空）；拒绝额外资产、重复/大小写冲突名。原始 SHA256SUMS 也必须精确覆盖该仓计划角色及其审核哈希。
- [x] 两个 checker 递归校验资产与证据树；未列文件/目录、符号链接、junction 和 reparse point 均拒绝。`verify_artifacts.py` 文档明确只做本地自洽结构/hash检查，不代替带审核计划 SHA 的 `verify_delivery.py`。
- [x] 完整纯 Python 回归：`test_delivery.py` **70/70**，`test_verify_artifacts.py` **25/25**；实际 Windows junction 逃逸负例通过。完整 collector→`verify_delivery`→`verify_artifacts` 闭环通过。
- [x] 限定文件 `git diff --check`、6个 Python 文件 AST、UTF-8/LF 与 artifacts 根目录结构检查通过；未运行应用、媒体、Rust、Kotlin、Gradle 或构建。
- [ ] 未提交或推送，故没有新 SHA 的 hosted CI 结果。根 `artifacts/` 四类目录仍为空；task129 的历史 GitHub 查询记录四仓候选 Release 均为 not found。本轮运行环境的 `gh` 未认证，未能重新查询真实 Release；没有真实 Release 资产可做哈希验收。

详细实施与验证记录见 `control2/reports/133-delivery-layout-and-recursive-gates.md`。
