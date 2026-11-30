# task214：根仓发布收集与二次产物校验链独立复审

## 目标

只读复审根仓发布收集器、交付策略与验证器的当前工作树差异，确认从 GitHub Release/Actions 收集到本地 `artifacts/` 的证据链能否 fail closed，并满足四组件交付结构和可追溯要求。

## 范围

仅检查：

- `scripts/collect_release.py`
- `scripts/delivery_policy.py`
- `scripts/test_delivery.py`
- `scripts/transport_delivery.py`
- `scripts/verify_artifacts.py`
- `scripts/verify_delivery.py`
- `control2/RELEASE-CHECKLIST.md`
- 对应现有 Python fixtures，以及 task117/124/129/132/133/145/157 的任务和报告。

不进入、不修改 Oreach、Onexus、Ornova 子仓；不修改任何实现、清单或状态文件。仅新增本任务计划与报告，不提交、不推送、不触发 workflow，不调用代理。

## 复审步骤

1. 记录分支、工作树状态与目标文件 LF/CRLF；以当前 HEAD 为基准分别审阅真实 diff 和相关基线代码，避免把已有未提交变更误认为已提交行为。
2. 阅读指定历史任务/报告，逐项对照四组件目录、来源 run/attempt/SHA、Release/tag/API 资产、Actions ZIP、完整日志与 SHA256SUMS、根外证据树及 `dev2 → main2` / Release 约束。
3. 阅读 collector、transport、policy、artifact verifier、delivery verifier 的调用链与 fixtures，标出路径安全、资产集合、嵌套归档、PE/APK/hash、子模块来源及失败时清理/证据保留边界。
4. 编写并执行短期纯 Python 临时夹具，端到端复现 collector → verified evidence → 两个 checker；覆盖成功流及错误 SHA、额外资产、符号链接/junction、嵌套 ZIP、Delivery role、空 artifacts 等现实负例。临时文件只放本会话 scratch/temp，不写入仓库。
5. 运行与本次行为直接相关的现有 Python 测试；复核证据与实际源码一致。
6. 仅将现实中可遇到且影响显著的问题按 P1/P2 写入报告，给出文件、函数、行号、复现证据及对最终 Release 的阻断判断；完成后核对新增文档 LF 和 `git diff --check`，确认其他文件未被本任务改动。

## 交付

- 本计划：`control2/tasks/214-review-delivery-chain.md`
- 独立复审报告：`control2/reports/214-review-delivery-chain.md`

## 初始状态

开始时确认工作分支为 `dev2`。目标脚本与 checklist 当前均为 LF；工作树存在其他任务的并行修改与未跟踪文件，复审期间须精确保留并避免改动。
