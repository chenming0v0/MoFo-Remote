# 任务 145：根仓 Release 交付闭环接手复核

## 背景与目标

接手旧任务 117/124/129/132/133 的根仓交付链。校验器、collector 和递归/reparse 防护已有实现，但真实 Release 尚未生成；需要对当前代码、角色合同、报告与 `artifacts/` 结构做一次独立闭环审查，修复实际会造成漏收、误收、证据错绑或资产哈希误判的问题。

## 必读与路径

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，只操作根仓 `dev2`。读取 `control2/RELEASE-CHECKLIST.md`、任务/报告 117、124、129、132、133、139，`scripts/collect_release.py`、`delivery_policy.py`、`transport_delivery.py`、`verify_delivery.py`、`verify_artifacts.py` 及相关 `scripts/test_*.py`、根 workflow 和 `artifacts/`。参考路径为当前 MoFo-Remote(2) 根仓，不访问另一组。

## 独占写入范围

允许修改根仓 `scripts/collect_release.py`、`scripts/delivery_policy.py`、`scripts/transport_delivery.py`、`scripts/verify_delivery.py`、`scripts/verify_artifacts.py`、这些脚本对应的 Python 测试、任务145和报告145。不得修改子仓、根 workflow、设计预览、其它 task/report、`main`/`dev`/`main2`，不得提交或推送，不派生或联系代理。

## 核对与实施方案

先核实当前分支/差异、目标文件 CRLF 与受保护改动；在报告写出审查路径后再动代码。检查真实交付闭环：

1. 冻结资产角色集合、三仓四组件布局、Release API 实际资产集合是否精确匹配计划（含 checksum/白名单、大小写冲突、重复名及缺失/额外资产）。
2. collector 是否绑定同一 source SHA、run/attempt、成功 gate、Release/tag 与 API digest；证据保存路径是否避开公开 `artifacts/`，而组件构建记录是否逐字节保存要求的记录。
3. `verify_delivery.py` 是否校验外部计划 SHA、Actions 原始 ZIP/Release/API 证据及组件副本，并递归拒绝未列内容、符号链接和 Windows junction/reparse 逃逸；`verify_artifacts.py` 是否只验本地目录自洽且不被错误描述成云端来源证明。
4. 20 角色/实际版本路径是否与当前合同一致；拒绝空目录、错版本、错误 PE/APK/ZIP、错误 checksum、额外文件和伪造来源。
5. `artifacts/` 当前四个归档目录应可存在但无版本产物；不要制造伪造 Release 或假产物。

允许在根仓运行相关 Python 标准库回归（含 `test_delivery.py`、`test_verify_artifacts.py` 以及已有的交付校验 fixture）、AST/JSON/行尾/diff 检查；不得运行应用或项目平台构建。若修复，只限上述独占范围并保持既有dirty files。

## 务实原则

只修复现实中会让错误资产放行、真实 Release 无法收集、或证据与源 SHA 脱钩的问题；不为理论极端情况增加复杂框架，不降低资产精确集合及 fail-closed 要求。

## 最终交付

报告必须列出真实测试命令与通过数、精确修改路径、未能验证的 hosted/Release 条件、下一步在 dev2 新 SHA 上的动作。不得称真实产物或 GitHub Release 已验收。
