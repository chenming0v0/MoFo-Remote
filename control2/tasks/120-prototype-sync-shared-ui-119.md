# 任务 120：Web/Wasm 预览同步共享 UI 任务 119

## 目标

在共享 UI 任务 119 完成后，将其 `App.kt` 服务器页线路卡变化同步到根仓高保真 Web/Wasm 预览源合同，并确保 Android/Windows 两视口预览能展示服务器页内的真实可点击线路选择控件。保持演示水印和 `real_media_evidence=false`；预览不得冒充真实后端、媒体或 RTT 证据。

## 工作根与先读

`C:/Users/HEI/Desktop/MoFo-Remote(2)` 根仓 `dev2`。先读 `control2/tasks/105-prototype-cloud-repair.md`、`control2/reports/105-prototype-cloud-repair.md`、任务/报告 119、`control2/ISSUE-D001.md`、`design-preview/shared-ui-contract.json`、`design-preview/scripts/verify_contract.py`、`verify_qa.py`、当前 QA 用例与 `git status`。确认根仓原型直接编译 Oreach `app/src/commonMain` 的全部 43 份源文件；逐项核对共享源码现有差异的归属，不要把未审查的其它差异笼统纳入合同。

## 独占写入范围

- 根仓 `design-preview/**`
- 本任务文件及 `control2/reports/120-prototype-sync-shared-ui-119.md`

不得改 Oreach commonMain/commonTest、其它仓、GitHub workflow、媒体/发布脚本、根仓其它任务文档或其它代理范围；不提交/推送，不派生/联系代理，不询问用户。

## 执行方案（任务120）

1. 保留 `shared-ui-contract.json` 的43份完整 commonMain 文件清单与逐文件 SHA-256 门禁；当前静态比对仅 `App.kt` 与任务119后的源码不同，更新该文件摘要，不吸收其他 Oreach 工作树差异。
2. 扩展现有双平台 Tailscale 线路测试：保持线路未测速时进入“服务器”，真实点击共源 `RouteCard` 并选择线路，断言卡片选中态、待测速和 DTO 的 `real_media_evidence=false`，记录一张服务器页截图。
3. 将截图加入 `package_preview.py` 的逐平台必需截图门禁，基线由每平台56张增至57张；保留41组交互、40组应用动作组、8项几何回归、零跳过/零 flaky 门禁与演示水印。
4. 仅执行 Python/JSON/JS 静态解析、SHA/合同/行尾与限定路径 diff 检查；记录当前 root/Oreach 源码尚未进入新 SHA 的 hosted 待验。

## 实施与验收

1. 先在本任务记录短实施方案，确认现有源合同/QA逻辑与行尾。以 task119 报告和当前实际源文件为依据更新共享源摘要；保留完整文件集合和清洁源码门禁，不用 blanket accept 或跳过哈希。
2. 核对当前 Wasm 演示对官方、自建、Tailscale 身份和线路的演示 fixture。增加或更新有意义的 QA 交互，证明进入“服务器”后可点击现有线路卡并看到选中态/未测延迟状态。使用演示 DTO 时明确保留水印和 `real_media_evidence=false`，不得将展示数据算作真实网络测量。
3. 保持至少现有 41 组交互、8 项几何回归、Windows/Android 每视口 56 张截图与零跳过/零 flaky 的验收基线；新需求需增加断言，不删除或放宽既有门禁。若现有 QA 已覆盖服务器页路线，说明并以精确测试位置证明，不重复造假用例。
4. 本机只允许 Python/JSON/Kotlin/JavaScript 静态解析与文件检查；不运行 Node、浏览器、Wasm、Gradle、Playwright、应用或媒体。`verify_contract.py` / `preflight.py` 若会触发构建则只静态审阅，不执行。真正预览与截图在 GitHub-hosted runner。
5. 报告列出源码摘要、QA变化、保留的门禁计数、命令及结果；明确这只是本地静态检查，必须在包含 root 与 Oreach 当前子仓 revision 的 hosted workflow 新 SHA 上通过后才可视为完成。

## 当前状态

本地源码合同、QA 源码与静态门禁更新完成；hosted Wasm/Playwright、双视口截图与打包门禁待集成新 root/Oreach SHA 后验证。完整结果见 `control2/reports/120-prototype-sync-shared-ui-119.md`。

## 务实原则

只修复真实导致预览与正式共享页面脱节或关键交互漏验的问题；不通过更换固定数据、降低断言或让 demo 伪装成功来取得 CI 绿灯。
