# 任务 124：将本地产物校验默认根目录对齐到 artifacts/

## 目标

用户要求根仓私人目录使用 `artifacts/` 保存四类本地发布产物。任务117加固了结构和哈希校验，但校验器默认参数仍指向旧 `.local/artifacts`，导致无参数运行时校验错目录。将默认根目录设为仓库根 `artifacts/`，并验证根目录中固定四类目录（Chenova-Oreach-app、Chenova-Oreach-exe、Chenova-Onexus、Chenova-Ornova）均存在；实际 Release 文件尚未下载时必须明确失败，不得伪报通过。

## 工作根与先读

`C:/Users/HEI/Desktop/MoFo-Remote(2)` 根仓 `dev2`。先读用户 TODO、D001 Issue/决策、`RELEASE-CHECKLIST.md`、任务/报告117、`scripts/verify_artifacts.py`、`scripts/test_verify_artifacts.py`、`.gitignore` 和根 `artifacts/`、旧 `.local/artifacts/` 当前树。先记录方案和当前差异/CRLF；只处理默认路径错位。

## 独占写入范围

- `scripts/verify_artifacts.py`
- `scripts/test_verify_artifacts.py`
- 本任务和 `control2/reports/124-artifacts-root-default.md`
- GitHub `chenming0v0/MoFo-Remote` Issue #2：同步归档根路径决定/修正结果

不得修改 release collector、delivery policy、workflow、其它仓库、产物内容、根 `control2/TODO.md` 或其它代理范围；不提交/推送，不派生/联系代理。

## 实施要求

1. 默认路径由脚本文件位置推导为 `<repo-root>/artifacts`，不能依赖运行命令时的当前工作目录；显式参数仍优先覆盖默认值。
2. 补回归验证默认绝对路径与四个顶级仓库名；无参数 CLI 在本地空根目录上应明确报缺版本/资产并返回1。现有19项回归与 workflow 接线必须保留。
3. 只创建根 `artifacts/Chenova-Oreach-app/`、`Chenova-Oreach-exe/`、`Chenova-Onexus/`、`Chenova-Ornova/` 空目录用于私人归档结构；不移动、不复制、不改写 `.local/artifacts` 或任何源资产。Release 下载后由 collector 按冻结计划写入每个版本目录。
4. 运行新旧 Python回归、`git diff --check`、UTF-8/LF及根目录实际结构检查。仅 Python 文件/哈希与路径静态操作；不执行应用/媒体/平台构建。报告明确没有真实 Release 资产时验收尚未完成。
5. Issue #2 中只记实际目录/默认路径改正，不宣称发布完成。

## 执行结果

- [x] 默认根目录由脚本位置推导为仓库根 `artifacts/`，相对当前工作目录运行时仍指向同一处。
- [x] 补充默认绝对路径、四个固定目录名和跨工作目录无参数 CLI 回归；保留显式路径覆盖及原有 19 项测试和 workflow 接线。
- [x] 根 `artifacts/` 下四个固定归档目录均存在且为空；无参数 CLI 返回 1，并报告四类仓库均无版本目录。
- [x] `.local/artifacts/` 未修改；本次只运行纯 Python 校验。
- [ ] 新 SHA 的 hosted workflow 验收与真实 Release 资产哈希验收待后续完成。

## 务实原则

修正唯一真实路径错配；不扩大变更到交付计划、资产格式或已有 Release API 收集流程。
