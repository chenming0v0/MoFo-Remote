# Task 210：根仓 Windows/Android 双视口原型最终同步

## 目标

独立收尾根仓 `design-preview`，确认它直接复用 Oreach `app/src/commonMain/kotlin` 的正式共享 UI 和状态行为；保留 Windows 1440×900、Android 390×844 两个固定视口、默认深色主题、miuix 渐变磨砂卡片、四项导航、官方/自建/Tailscale 线路状态、身份与密码安全规则，以及显式演示证据边界。确保 GitHub-hosted 严格预览门禁能在最终 Oreach gitlink SHA 上运行。

## 约束与实施顺序

1. 审阅当前根仓原型差异、45 项源码合同、Oreach 当前共享 UI 和历史任务119/120/123/127/153/164/170/202的证据；不覆盖其他工作树差异。
2. 核实 45 份 `commonMain` 源码逐项 SHA、聚合摘要、预览适配器合同、交互/截图门槛和敏感数据脱敏规则。只有出现可复现缺陷时，才在本任务独占文件范围内修复。
3. 保持 `.github/workflows/prototype-control2.yml` 的 `preflight.py --require-clean-source` 作为首个源码门禁；不可降低门槛或以旧 SHA 的结果代替最终集成验收。
4. 仅可写 `design-preview/**`、`.github/workflows/prototype-control2.yml`、本任务文件和对应报告 `control2/reports/210-prototype-final-sync.md`。不得写子仓、根 `scripts/**`、`control2/STATE.md`、`control2/TODO.md`、artifact 或 task209 文件；不提交、不推送、不触发 workflow、不调用其他代理。
5. 依据 CLOUD-ONLY，只执行源码、hash、静态解析和纯 Python fixture。禁止在本机运行 Node、Gradle、Playwright、浏览器、应用、Cargo、模拟器、媒体或驱动。

## 验收

- 45 项路径集合与逐文件 SHA 完整匹配当前 `commonMain`，Tailnet、密码显隐和演示媒体合同通过。
- Python `preflight.py`、`verify_contract.py`、`test_verify_qa.py`、Python AST/JSON、UTF-8/LF、无 BOM/CR/尾随空白、`git diff --check` 通过；严格 clean-source 的结果按实际 gitlink 和子仓清洁状态准确记录。
- 预览双平台用例保持 43 组定义、至少41组运行通过/至少40组 Canvas 应用交互、8项几何回归、每平台58张截图；失败、跳过和 flaky 为零；演示媒体帧/音频帧/事件保持零，QA递归检查凭据脱敏。
- hosted 待验依赖顺序明确：Oreach `dev2` 完成并提交最终工作树 → 根仓更新 `Chenova-Oreach` gitlink 并纳入预览改动 → 推送最终根仓 `dev2` SHA → 监控该 SHA 对应的 `prototype-control2.yml`。只有该 SHA 的 Wasm、双视口交互、截图、脱敏与打包全部通过，才报告预览 hosted 验收完成。
