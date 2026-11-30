# 任务157：根仓 Release 收集与双重校验独立复审

## 目标

独立复审任务117/124/129/132/133/145的根仓资产计划、Release collector、原始证据、组件构建记录与两个checker。任务145已修复 `.local/control2-delivery/<version>` 根外原始证据清单能混入计划外文件/空目录的问题；需完整从真实collector和API mock链复现，不只看新增测试。

## 路径与权限

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)` 根仓 `dev2`。读取 `RELEASE-CHECKLIST.md`、tasks/reports 117/124/129/132/133/139/145、`scripts/collect_release.py`、`delivery_policy.py`、`transport_delivery.py`、`verify_delivery.py`、`verify_artifacts.py`、所有相邻测试、workflow与 release-plan schema。只写任务157、报告157和 `.local/control2-ci/review157/**`，绝不改任何源码/测试/plan/Issue；不提交推送、不派生/联系代理。

## 审查步骤

1. 确认四固定组件/20个资产角色/13 workflows 精确一致，版本路径、Release API/tag/run/headSha、checksum资产与白名单精确覆盖，大小写/重复/额外角色fail-closed。
2. 通过纯Python复现真实 collector 正例到 `verify_delivery` 和 `verify_artifacts`；分别注入根外原始证据额外文件、空目录、组件额外路径/目录、链接和junction/reparse；验证两级checker的不同职责。
3. 验证 `verify_delivery` 用外部plan及hash绑定Actions原始ZIP、release/tag/API digest、run attempt/head SHA/source gitlinks、component provenance和逐字节复制构建记录；验证本地checker不能单独声称云端来源成立。
4. 核对 APK/PE/ZIP实际结构校验和错误哈希、错误Release源、旧attempt、空artifacts拒绝。不得制造真实或伪造Release资产；当前四归档为空是预期状态。
5. 可运行 Python 标准库相关测试与临时fixtures；不运行应用/平台构建或外部部署。
6. 只报告真实可误收错产物/错SHA/额外记录的问题；只读审查，不改源码。

## 务实原则

聚焦成功Release收集时实际的错误放行或错误拒绝；不因空artifacts导致验收失败而宣称实现有错，也不测试与这20个冻结角色无关的假设。

## 最终报告

列命令/通过数/负例、执行SHA/plan来源、发现与现实影响、当前真实Release尚未形成的边界，并供主集成者按路径修复。
