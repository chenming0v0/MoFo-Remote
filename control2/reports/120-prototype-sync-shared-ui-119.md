# 120：服务器页线路卡同步到双平台原型

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`，root 与 Oreach 当前分支均为 `dev2`。

## 执行结果

根仓 Web/Wasm 预览的共享源码合同和 QA 已同步任务119的服务器页线路卡。正式共源 `App.kt` 在 `Destination.Servers` 中复用与“远程协助”相同的 `RouteCard`；预览构建直接编入全部43份 `commonMain` 源文件，因此两视口会渲染同一正式 Compose 控件。

当前源码 SHA-256：

| 对象 | SHA-256 |
|---|---|
| `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt` | `90665249711d070c8b93d4eb6aad526ef44d017de8103c3c49eda8435a23af7f` |
| 43份 `commonMain` 聚合摘要 | `d643f87420c8ffe34d475dd62c469b9703c415fc8a779bb6f2498d4212f0d39c` |

合同更新前逐文件比较确认只有 `App.kt` 与任务119后的当前源码不同，另外42份摘要均一致。本次只更新 `shared-ui-contract.json` 中的 `App.kt` 摘要，保留全部43个条目、完整 SHA-256 核验、清洁源码检查及原合同元数据；没有把 Oreach 其它工作树差异并入合同。

## QA 变化

扩展 `design-preview/qa/tailscale.spec.mjs` 中既有的双平台“TS peer测速、缺端口拒选及隧道连接”流程。它先以未测速状态发现 Tailnet 线路，再进入“服务器”，通过真实 Canvas 点击打开线路卡并选中 Tailnet 路线；测试断言：

- 服务器页线路卡出现 `已选择 · 演示 Tailnet 工作站`；
- 同一卡片显示 `到设备 · 加密 RTT：待测速`；
- route DTO 仍为演示证据，`real_media_evidence=false`，线路数据明确为 `measurement_state=unmeasured`、无 RTT、无测量时间；
- 完成未测速截图后，原有 Tailnet 延迟测量和隧道连接验证继续执行。

由于发现线路发生在演示测量之前，测试相应断言线路初始 `path=unknown`；随后真实演示测量后仍校验 `24.75 ms`，保留原测量与隧道场景。`design-preview/scripts/package_preview.py` 将 `tailscale-server-route-selected` 加入 Windows 和 Android 的必需截图清单。每视口必需截图由56张增至57张。41组交互、40组 Canvas 应用交互、8项几何回归以及 unexpected/skipped/flaky 零容忍门禁未放宽。README 已同步43份源码和57张截图基线。

## 静态检查

- `python -B design-preview/scripts/verify_contract.py`：通过，43份共享源码及既有 Tailnet DTO/演示接口合同一致。
- Python 静态审计：43/43 个逐文件 SHA 与合同完全相同；`App.kt` 摘要与上表相符；聚合摘要与上表相符。
- JSON 与 Python AST：共享合同 JSON 可解析；`verify_contract.py`、`verify_qa.py`、`package_preview.py` 的 Python 语法解析通过。
- QA 清单检查：每视口57个必需截图，包含新增服务器线路截图；41组交互/40组应用交互计数保持；fixtures 加独立几何回归合计8项。
- `git diff --check`（本任务修改文件）：通过。修改文件 UTF-8、LF、无 BOM/CRLF、均有末尾换行。
- 未在本机运行 Node、浏览器、Wasm、Gradle、Playwright、应用、媒体或模拟器；未提交、未推送、未触发 workflow。

## Hosted 待验

静态合同通过不代表双平台预览已编译或截图已生成。当前 root HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`；Oreach 工作树 HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`，root 当前 gitlink 仍是 `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164`，Oreach 工作树也有未提交改动。因此现在没有包含本次 `App.kt` 字节的干净集成 SHA，按任务要求不拿旧 SHA 的 run 充当验收结果。

集成后的 root/Oreach 新 SHA 进入 `dev2` 后，由 GitHub-hosted runner 执行 `prototype-control2.yml`。完成条件是：clean-source 与 Wasm 编译通过；8/8 几何回归通过；Playwright 至少41组且 unexpected/skipped/flaky 均为0；交互证据通过 `verify_qa.py` 的41组/40组真实 Canvas 门禁；Windows、Android 各交齐57张必需截图（含服务器页未测速选线图）；预览打包成功且 BUILD-INFO 保留演示水印与 `real_media_evidence=false`。这些 hosted 结果仍待运行。
