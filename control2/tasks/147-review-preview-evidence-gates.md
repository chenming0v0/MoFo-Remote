# 任务 147：双平台预览与敏感 QA 证据独立审查

## 背景与目标

独立复核任务 120/127/143 的 Web/Wasm 双视口预览合同、服务器线路交互、账户身份/凭据遮蔽及 QA 证据脱敏。预览使用 Oreach `commonMain` 正式 Compose 页面，默认深色、四导航、线路卡与渐变磨砂视觉；目标是确认合同/测试仍完整且不会把演示内容说成真实连接或真实媒体。task143 刚完成 6 项 Python 回归，但未在新 SHA hosted 运行。

## 必读与工作根

根仓 `C:/Users/HEI/Desktop/MoFo-Remote(2)` `dev2`。读取根仓 `design-preview/**`，`control2/tasks` 和 `control2/reports` 的 105、119、120、123、127、139、143，`control2/UI-REQUIREMENTS.md`、`control2/DECISIONS.md`，以及当前 Oreach 45 个 commonMain 文件用于只读对照。参考 Oreach 路径为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain`。当前 Oreach 由其他代理并发接手；不要改写、生成或更新 Oreach 源码 hash 合同，如发现 Oreach 字节正在变化，仅记录审查时 SHA 与待整合条件。

## 独占写入范围

只可新增/更新 `control2/tasks/147-review-preview-evidence-gates.md`、`control2/reports/147-review-preview-evidence-gates.md` 与根外私有临时复现脚本 `.local/control2-ci/review147/**`。不得修改 `design-preview/**`、Oreach、其它仓库、workflow、其它任务/报告、`main`/`dev`/`main2`；不得提交推送，不派生/联系其他代理。

## 审查步骤

1. 先确认 branch/工作树和相关文件编码/行尾，记录当前合同 45 份 commonMain 的聚合 SHA，并列出正式 UI 当下的 git diff 是否使该合同暂时失配。这里仅诊断，不要更改合同。
2. 阅读 `verify_contract.py`、`verify_qa.py`、`package_preview.py` 及 Playwright 用例，写临时 Python 标准库复现脚本覆盖合理的正/负边界；审查不只看新增代码，也确认原有 UI 和总门禁仍有效。
3. 核实浏览器测试是否实际访问正式共享线路卡并能切换官方、自建与 TS route；显示身份按默认优先级/用户覆盖规则呈现；默认深色、服务器导航、渐变磨砂卡片以及两个视口的 41 交互、40 Canvas、8 几何、每平台 57 截图合同是否仍被验证。
4. 核实演示水印、`real_media_evidence=false`、未测速 RTT，不会将 demo 延迟/密码描述为真实。验证 Auth Key/服务器密码/合成账号口令在 trace、video、失败截图、DTO、ARIA、JSONL、报告和递归 ZIP 内的脱敏；确认敏感测试关闭自动 trace/video/截图，截图 helper 在保存前拒绝明文。
5. 使用临时复现脚本检验压缩 trace zip 内 `input.value`、interaction 明文凭据及嵌套 ZIP 的拒绝路径，验证脱敏普通日志/截图元数据的允许路径，并确认 `finish` 调用相关 gate；必要时做源码逻辑审计和 fixture 输出。
6. 审查必须保持只读源码。可运行本机 Python 标准库 QA fixture、Python AST、JSON、静态源码/行尾检查；不得运行 Node、Playwright、浏览器、Wasm、Gradle、Android/Windows 应用、媒体、Sunshine/Moonlight、模拟器或驱动。

## 务实原则

只报告真实可使敏感输入泄漏到可下载 artifact、让重要交互/视口漏验，或让用户误以为 demo 是真实连接的问题；无现实影响的理论边角列为建议或不提。不要把本地 fixture 描述成 hosted 截图或应用验收。

## 最终交付

任务文件和报告写明审查 SHA/共源合同是否暂时失配、每项临时复现命令及输出、发现等级与实际影响、是否需要修复、hosted Playwright/Wasm/截图仍待新 SHA。

## 审查状态（2026-11-30）

只读审查完成，详细结论见 `control2/reports/147-review-preview-evidence-gates.md`。根仓分支 `dev2`、HEAD `533298ced50a94267721b7778c356dddde1c0189`；Oreach HEAD `7e098535ca24a7b35610494f42b936c0c611a193`，根仓 gitlink `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164`。当前 45 份 commonMain 文件的聚合 SHA-256 为 `cb48ba05bc5f052bd692097b46486417701d978f861bd2391c6755bec95914f8`，合同记录值为 `cccec2a28e7e31aec790e7f1d2ea1899d235669a03ec3836180f5e93cc1c8a44`；文件集合无缺漏，但 `AccountStore.kt`、`EngineJson.kt`、`Components.kt` 三个摘要漂移，`verify_contract.py` 与 hosted preflight 当前会失败。

发现两项 P2：集成前须在 Oreach 源码冻结后同步完整 45 文件合同；浏览器 QA 目前没有官方可用线路的正向选线/拨号用例，自建和 Tailscale 正向选线路径有覆盖。复现脚本验证敏感 trace、interaction、递归 ZIP、DTO/trace 字段和报告明文均被拒绝，脱敏日志/ARIA/PNG 元数据/JSONL 通过。

临时材料在仓库外：`C:/Users/HEI/.fastctx/world/conversations/codex-474b006a/scratch/review147_repro.py`。执行 `python -B "C:/Users/HEI/.fastctx/world/conversations/codex-474b006a/scratch/review147_repro.py"`：通过，45/45 文件集合、3 个摘要漂移、Python AST 4/4、JSON 7/7、交互/Canvas/截图/几何计数 41/40/57/8，全部临时泄漏负例拒绝且安全 fixture 通过。执行 `python -B design-preview/scripts/test_verify_qa.py`：6/6 通过。执行 `python -B design-preview/scripts/verify_contract.py` 与 `python -B design-preview/scripts/preflight.py --require-clean-source`：均退出码 1，原因是上述合同漂移；预览和 Oreach commonMain 的 `git diff --check` 均通过。

任务147的原始审查发现已由任务153分别处理：45份合同SHA同步到 `cb48ba05bc5f052bd692097b46486417701d978f861bd2391c6755bec95914f8`；官方线路双平台选择/同route_id拨号回归及官方选中截图已加入。静态 preflight/verify_contract 与新 QA Python fixture 7/7通过；交互定义43/42、几何8、每平台58图门禁完整。Wasm、Playwright、几何Node测试和两视口截图仍未在最终 root/Oreach 新SHA hosted运行，见报告153。任务147只读审查范围与代码无修改保持不变。
