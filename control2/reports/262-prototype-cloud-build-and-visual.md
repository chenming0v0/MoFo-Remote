# 262：同根预览云端编译失败定位与交接

指定的两个 prototype run 均在 attempt 1 结束为 failure，失败点是 Oreach 共享源码的两条 Kotlin 编译错误。两次运行未进入 Playwright，没有应用/原型截图可审阅。当前失败日志没有预览自身可修的错误，按任务约定交付精确证据，等待主集成方更新 gitlink 并统一触发后续验证。

本任务证据提交为主仓 dev `241ff1b189e2d937f9b6ba066178807c1cc2bcc7`（`docs: 留存正式预览云端编译失败证据`），包含任务实施方案和两份机器可读 run 证据。本报告另行提交。没有修改预览实现、workflow 或 Oreach 源码。

| 项目 | push | pull_request |
| --- | --- | --- |
| run / attempt | [46660157015](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46660157015) / 1 | [46660175888](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46660175888) / 1 |
| prototype job | [142687611591](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46660157015/job/142687611591) | [142687540736](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46660175888/job/142687540736) |
| job 结束时间（UTC） | 2026-12-01 13:50:10 | 2026-12-01 13:50:17 |
| API head_sha | `7c7850637d975c0dd7a6b9639bb49c2c1b021028` | `7c7850637d975c0dd7a6b9639bb49c2c1b021028` |
| 实际 checkout / GITHUB_SHA | `7c7850637d975c0dd7a6b9639bb49c2c1b021028` | `f7df7fbae3dc522ba365ef0207df8791c5d5bdee` |
| Oreach 来源 SHA | `f852fbef3871677477193d1493c9c46c27ca9dd7` | `f852fbef3871677477193d1493c9c46c27ca9dd7` |
| 失败任务 | `:compileKotlinWasmJs` | `:compileKotlinWasmJs` |

PR 的 API head_sha 是分支提交；失败制品名称与 `build/diagnostics/failure.json` 记录实际测试的合并提交，两种 SHA 均已保留。两个 run 的 branch-policy、Node 检查、geometry 回归、wrapper 验证、共享源码门禁和字体准备均成功。`Build shared Compose UI for Wasm` 失败后，组装站点、安装 Playwright、业务/截图验收及成功制品打包全部 skipped；失败诊断上传成功。

两次运行的编译信息完全一致，以下为实际完整路径和原始消息：

```text
e: file:///home/runner/work/MoFo-Remote/MoFo-Remote/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneComponents.kt:592:9 Unresolved reference 'rotate'.
e: file:///home/runner/work/MoFo-Remote/MoFo-Remote/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneShell.kt:90:23 Argument type mismatch: actual type is '() -> Any', but '(() -> Unit)?' was expected.
```

已按固定 Oreach `f852fbef` 读取源码核对：PhoneComponents 的 Canvas 在第 592 行调用 rotate，缺少 drawscope.rotate 导入；PhoneShell 第 90 行的 `onGuide ?: { guideReplay++ }` 在 Elvis 表达式中推断为返回 Any 的回调。这两处属于共享 Oreach，不能通过预览排除源码或改调用路径规避。

检查期间，共享仓已有主代理提交 `71ee673701fd72922f9717b675285216ffd7ff57`（`fix: 修复云端共享界面的旋转导入和回调类型`）。只读核对该提交，恰好增加 `androidx.compose.ui.graphics.drawscope.rotate` 导入，并将回调改为 `{ guideReplay++; Unit }`。这份修复没有包含在上述两个失败 run 中，需要主集成方以新 gitlink 调度云端。262 没有代替主代理修改或提交 Oreach。

两个精确下载的诊断包共约 24 KB，均只有以下三个文件：`build/diagnostics/failure.json`、`build/diagnostics/gradle.log`、`build/diagnostics/shared-source-before.json`。

| artifact ID | ZIP 字节数 | 已核对的 GitHub SHA-256 |
| --- | ---: | --- |
| 15493892999 | 11770 | `52a83a8bd889ad14f3f487c31e71a2a612350bc409e344de23d8e062fd31a4c8` |
| 15494321741 | 12073 | `d7143043eb3e70466d8b914bd086b071146b471a17e1a18c6bcac195a0c13cca` |

两份 `shared-source-before.json` 均含 148 个 commonMain 文件，摘要为 `d8cc8aa51044c96d07e8af085b15ec9506d61579aa47b06eef0294ed1e7412ff`。已从固定 `f852fbef` Git archive 重新逐文件计算 hash，所有路径、文件 hash 和总摘要均一致；两条编译错误也与 GitHub job 日志交叉核对一致。

可复查的交付文件：

- [push run 证据](<C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/cloud-evidence-46660157015.json>)：run/attempt、job、来源 SHA、原始错误、全部步骤结果、制品和包内文件 hash。
- [PR run 证据](<C:/Users/HEI/Desktop/MoFo-Remote(2)/design-preview/qa/cloud-evidence-46660175888.json>)：保留 PR head 与实际 merge SHA 的区别，其余证据同上。
- 本会话原始 ZIP、API JSON 和日志：`C:/Users/HEI/.fastctx/world/conversations/codex-fa2dda56/scratch/262/`。
- [临时 Python 核对脚本](<C:/Users/HEI/.fastctx/world/conversations/codex-fa2dda56/scratch/262/verify_262.py>)及同目录 `verification.json`：GitHub ZIP hash、archive 清单、148 份共享源码逐项一致、错误消息一致、验收数量保持不变。

本轮 Python 文件/归档/hash 检查通过，新增文件为 UTF-8/LF，显式暂存路径的 `git diff --check` 通过。`acceptance-manifest.json` 与任务基线 `7c785063` 逐字节相同：148 项用例、111 张业务截图、64 组对照及精确门槛保持原状。本机未运行 Gradle、Node、npm、浏览器或应用。

这次是确定的源码编译失败，没有 Maven HTTP429 或依赖解析网络失败，未使用任务授权的一次同 SHA 重跑。两个 run 都已结束，继续等待相同 run 不会产生新截图。

审图状态为 `blocked_before_render`：0 张应用/原型截图，0 组已审阅对照；因此没有可据以报告的主题、尺寸或像素差异。后续由主集成方更新 gitlink 并触发新云端流程，先通过共享编译与测试，再执行 148 项用例，取得 111 张业务截图、64 组同尺寸深浅主题对照及资产图后进行实际审阅。跨重启引导与正式远控挂载已由 258/252 接入，仍需新云端运行验证。
