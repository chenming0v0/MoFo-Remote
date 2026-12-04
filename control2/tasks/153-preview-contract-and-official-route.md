# 任务153：预览共源合同同步与官方线路正向交互

## 背景

独立审查任务147发现，根仓 `design-preview/shared-ui-contract.json` 记录45份 Oreach `commonMain` 文件，但当前工作树字节有3份摘要变化，聚合 SHA 为 `cb48ba05bc5f052bd692097b46486417701d978f861bd2391c6755bec95914f8`，合同旧值为 `cccec2a28e7e31aec790e7f1d2ea1899d235669a03ec3836180f5e93ec1c8a44`（如实际文件核实值不同，以重新计算为准）。preflight 与 verify_contract 因此会失败。review147 另发现 QA 覆盖自建/Tailscale 正向选线，但没有官方线路实际点击和拨号的正向回归。

## 工作根、先读与独占范围

根仓 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，分支 `dev2`。读取 review147/task/report 105、120、127、143，Oreach 任务119/123/146与真实所有 commonMain 文件，`design-preview/shared-ui-contract.json`、`verify_contract.py`、`package_preview.py`、相关 Playwright QA 和 README。独占写入仅 `design-preview/**`、本任务和 `control2/reports/153-preview-contract-and-official-route.md`。不得改 Oreach、workflow、交付脚本、其他仓、其他代理任务/报告、main/dev/main2；不得提交推送、不派生/联系代理。

## 实施前核对与方案

先确认分支/差异/CRLF；重算当前45份 commonMain 文件的路径集合、每文件 SHA 与聚合 SHA，找到3个变化的文件并与报告146和当前 Oreach diff逐一映射。任务149/150仅限平台目录，若发现 commonMain 仍在变化则等待其稳定，不要按半截状态写合同。

1. 将合同逐文件同步到最终 stable commonMain 字节；保持文件集合精确、所有源码逐文件哈希/聚合SHA强验证，不使用 blanket accept 或跳过验证。若实际文件数/变化集不同，记录并核实所有差异。
2. 在双平台现有交互测试体系新增官方线路正向回归：进入服务器导航，选择可用的官方演示线路卡，断言选中状态与真实拨号 UI/状态推进；延迟字段保持明确的演示或待测状态，不将演示毫秒宣称为真实网络 RTT/媒体。继续保留自建与TS路径、未登录状态和身份优先级。
3. 增加有意义的双视口截图或在可复用现有截图时明确证明 official route selected 状态；如果需新增截图，manifest 两个平台对称更新。交互基线保持不少于41（新增场景时可增加，不得删减）、40 Canvas、8几何、每平台57必需截图；零 unexpected/skipped/flaky 门禁不变。
4. 重新审查143：合成密钥/密码继续关闭trace/video/失败截图；Screenshot helper/递归ZIP gate必须保留。任何官方route demo不可生成真实 RTT 或 `real_media_evidence=true`。
5. 仅运行 Python 标准库 fixture、preflight/verify_contract（两者若静态且不触发构建）、JSON/Python/静态 JS 与行尾/diff检查。禁止 Node、Playwright、Wasm、Gradle、浏览器、应用/媒体/Sunshine/Moonlight/模拟器/驱动；真实构建与截图交 GitHub-hosted 新 SHA。

## 务实原则

仅修复合同失配和真实缺失的官方线路交互验收；不改真实产品源码，不降低脱敏、源码覆盖率、交互/截图门槛，不将mock计为网络通过。

## 最终交付

报告精确列出最终45文件SHA合同与聚合SHA、改变的文件及对应报告、官方线路交互步骤/断言、截图与所有基线数量、每条静态命令真实输出、尚待 hosted 的条件。保留既有工作树差异，不提交推送。

## 执行状态（2026-11-30）

已完成45文件合同同步、官方线路双视口测试定义、对称截图门禁与静态计数/脱敏回归。完整SHA清单、改动映射、命令输出和 hosted 条件见 `control2/reports/153-preview-contract-and-official-route.md`。本地 Python/preflight/合同检查通过；严格 clean-source preflight 因根仓 gitlink 与 Oreach HEAD 不一致而停止。未运行 Node、Playwright、Wasm、Gradle、浏览器、应用或媒体；未修改 Oreach，没有提交、推送或联系/派生代理。
