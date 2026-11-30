# 147：双平台预览与敏感 QA 证据独立审查报告

审查日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。审查分支：`dev2`。

## 结论

敏感证据门禁的当前静态实现通过了本机 Python 回归和根外临时复现：压缩 trace、交互 JSONL、递归 ZIP、DTO/trace 凭据字段及报告文本中的合成凭据会被拒绝；脱敏后的 ARIA、日志、截图元数据和 JSONL 可以通过。演示 DTO 保持 `prototype_demo`、`real_media_evidence=false`，媒体帧与事件为零。

发现两项需要集成前处理的 P2：Oreach 当前工作树字节与 45 文件共享源码合同有三处摘要不符，`preflight` 会在构建前失败；现有浏览器用例没有验证“官方线路可用时”的正向选线和拨号。第二项是验收覆盖缺口，不代表已证明 `RouteCard` 产品逻辑失效。

本轮只读源码、合同和工作流；没有修改源码、Oreach 合同、QA 用例或 workflow，没有提交、推送或联系/派生代理。新增此报告和任务状态记录；复现脚本及日志保存在仓库根外的会话 scratch。

## 工作树与共享源码合同

根仓当前 HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`，根仓的 `Chenova-Oreach` gitlink 指向 `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164`；本地 Oreach HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`，其工作树有大量未提交改动。因此这些 HEAD/gitlink 不能代表当前全部源码字节，也不是包含当前改动的集成 SHA。

合同记录 45 份 `commonMain` Kotlin 文件，预期聚合 SHA-256 为 `cccec2a28e7e31aec790e7f1d2ea1899d235669a03ec3836180f5e93cc1c8a44`。审查时实算仍为 45 份，缺失 0、额外 0；当前工作树聚合 SHA-256 为 `cb48ba05bc5f052bd692097b46486417701d978f861bd2391c6755bec95914f8`。逐文件比较有 3 个摘要漂移：

| 当前 commonMain 文件 | 合同 SHA-256 | 审查时字节 SHA-256 |
|---|---|---|
| `domain/AccountStore.kt` | `a9d0a1c5e16ea973f7f92ad614eb4cda3e398564c3453931987dbf762068d649` | `267c03bcbb699c7caa713eb0e9050a7391c3fb71520899e62f0d7f6b671fa979` |
| `domain/EngineJson.kt` | `45a475c57f930f7623a2c483b89406820e5b4261a02a686fe5f338d5e66580c7` | `cd4c5884b8ced995eaaa11700dea7d55491ec4c8fe53f19be88eff4a9724526a` |
| `ui/Components.kt` | `a315f8295b505c0a624037c3a6b727249b71e5e7e0d46e61e01cd3ccab067b72` | `30622d9ea1965a4ed6ce5c189360e7bf03e8aa558d3d398f971678ad5dea407a` |

Oreach `commonMain` 中有 8 个工作树修改文件：`App.kt`、`domain/AccountState.kt`、`domain/AccountStore.kt`、`domain/EngineJson.kt`、`domain/ServerProfiles.kt`、`ui/AccountScreen.kt`、`ui/Components.kt`、`ui/MineScreen.kt`。其余 42 份当前字节与合同逐文件摘要一致。合同中的 45 项路径集合完整；差异限于上表三份文件摘要。

`verify_contract.py:253-260` 对文件集合、每文件 SHA 和聚合 SHA 做严格相等校验；`preflight.py:25-26` 在任何 Wasm 构建前调用该检查。实际运行 `python -B design-preview/scripts/preflight.py --require-clean-source` 时 wrapper 校验通过，随后在合同断言处以退出码 1 停止。即使合同同步，`preflight.py:58-62` 仍要求根 gitlink 等于 Oreach HEAD 且 Oreach 工作树干净。故当前合同状态会阻止包含这些工作树字节的预览门禁；待 Oreach 改动冻结并提交、根仓更新 gitlink 后，预览 owner 需按最终 45 份源码重新核对合同。此处没有改写合同。

## 双视口与线路验收

正式 UI 仍从 Oreach `commonMain` 编译。`App.kt:212-225` 在“远程协助”和“服务器”页面调用同一个 `RouteCard`；`RouteCard.kt:38-69` 从 `ConnectionStore` 路由状态生成选项，仅允许可用且未过期路线被选择。共源代码默认使用深色主题（`App.kt:99-100`、`Preferences.kt:9-11`），导航顺序为“我的设备、远程协助、服务器、我的”（`Navigation.kt:10`）。服务器 HTTPS 耗时与设备加密 RTT 使用不同标签；未测速、过期和不可达分别呈现，不把空测量写成 `0 ms`（`Latency.kt:6-28`、`RouteCard.kt:92-98`）。卡片使用渐变背景、局部模糊和半透明实色层（`FeatureCard.kt:24-39`）；低能力平台仍有渐变与底色回退。

现有浏览器测试确实对正式共享 `RouteCard` 执行 Canvas 点击：`control-plane.spec.mjs:9-22,80-104` 选择并拨号自建服务器路线，检查 `source=self_hosted` 和连接请求使用同一 `route_id`；`tailscale.spec.mjs:92-120` 在服务器页选择 Tailnet 路线，先断言未测状态，再检查演示测量与传输状态。另有 Ornova 直连路径测试。官方路线目前只出现在 `accounts.spec.mjs:114-137` 的不可用线路拒选场景；扫描所有 QA 用例，没有找到官方线路可用后的正向选择、选中 DTO 或 `route_id` 拨号断言。因此这套浏览器门禁无法在官方线路映射、选择或拨号回归时发现问题。

门禁计数静态合同为 41 组 Playwright 交互、40 组应用 Canvas 交互、8 项几何回归、Windows 与 Android 每平台 57 张必需截图。`test_verify_qa.py` 对这些数量作回归断言；`verify_qa.py:67-99` 对运行结果要求恰好 41 份交互日志、40 组 Canvas 应用交互及可信浏览器事件；`package_preview.py:21-35,119-149` 检查 57 张截图和最终打包证据。现有账号测试检查默认深色与四导航；视口为 Windows 1440×900、Android 390×844（`interactions.mjs:7-10`）。以上是源码与门禁结构证据，本机未运行浏览器。

**P2 — 官方可用路线缺少正向选线回归。** 触发条件是官方服务返回可用线路，影响是 UI 官方来源映射、线路卡选中状态、HTTPS 延迟标签或连接 payload 的 `route_id` 回归不会被当前正向用例捕获。建议在现有双视口线路测试组中增加官方可用路线选择与拨号断言；保留当前 41/40 和每平台截图门禁，若新增独立截图则同步更新截图清单及数量。

## 演示状态与敏感 QA 证据

预览页面固定显示“演示数据 · 模拟连接”水印，并有演示横幅（`app.html:7-20`）。演示引擎在内存中响应；`DemoAudit.kt:11-23` 为 DTO 标记 `evidence_kind=prototype_demo`、`demo=true`、`real_media_evidence=false`，并对 token、password、auth key、invite 等字段输出 `[redacted]`。`DemoRoutes.kt:42-48,72-79` 与 `DemoConnection.kt:37-42` 使用固定演示延迟；README 明确 6.25 ms、18.42 ms、24.75 ms 均为演示值且不访问演示域名。Tailnet 媒体测试断言不得进入 streaming/host_active、帧数与音频帧为 0、事件数组为空（`tailnet-media.spec.mjs:63-79`）；预览 QA 结果不构成真实连接或媒体首帧证据。

敏感测试范围与产物处理如下：

- 输入 Auth Key、账号密码或显示密码的测试在定义处关闭自动 trace、video 和失败截图；现有测试仍只在密码隐藏时调用手动截图。`test_verify_qa.py` 对这些定义的设置数量作了精确断言。
- 敏感输入断言只返回布尔结果；交互 JSONL 记录字段标签、长度和遮蔽状态，不写入原值。DTO 与失败 ARIA 附件在写入前经过 `redactFailureEvidence`（`evidence.mjs:5-15,41-51`）。
- 手动截图 helper 在 `interactions.mjs:179-200` 先检查应用 ARIA 文本中的 Auth Key/合成密码标记，命中即抛错，之后才保存 PNG 和 ARIA 附件。
- `verify_qa.py:17-53` 扫描结果目录和附加路径的原始字节；验证 `demo-dto.json`、`interactions.jsonl`、`.trace` 中的字段脱敏，并递归展开 ZIP 内的 ZIP。`package_preview.py:119-149` 在 finish 阶段先运行 Python 负例回归，再验证 QA 交互与截图，最后对 Playwright 结果、报告、BUILD-INFO 和 dist 递归执行脱敏检查。
- Workflow 失败时会直接上传 `qa/test-results/` 和 `qa/playwright-report/`（`prototype-control2.yml:82-105`），不会进入正常 finish。该路径下敏感测试自己的自动 trace/video/失败截图已禁用，DTO/ARIA 在落盘前脱敏，JSONL 不记录原值；本地复现验证了这些约束对应的扫描门禁行为。

**P2 — 当前共享源码合同与工作树不匹配。** 触发条件是以当前 Oreach commonMain 字节准备预览集成；影响是在 `verify_contract.py` / `preflight` 阶段被拒绝，Wasm 与 Playwright 验收无法开始。最小处理是在 Oreach 源码冻结并提交、根 gitlink 更新后，根据最终 45 个文件重生成逐文件摘要和聚合摘要，再运行完整静态合同核验；本次按任务边界保留现状并记录 SHA。

## 临时复现与命令结果

根外脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-474b006a/scratch/review147_repro.py`。完整标准输出保存在同目录 `review147_repro.log`；脚本只读仓库文件，并在系统临时目录创建/清理合成 fixture。

| 命令 | 结果 |
|---|---|
| `python -B "C:/Users/HEI/.fastctx/world/conversations/codex-474b006a/scratch/review147_repro.py"` | 通过：45/45 文件集合、0 缺失/0 额外；3 个 SHA 漂移；当前聚合 SHA `cb48ba05bc5f052bd692097b46486417701d978f861bd2391c6755bec95914f8`；Python AST 4/4、design-preview JSON 7/7；门禁计数 41/40/57/8；33 个审查输入文件与 45 个 commonMain 文件均为 UTF-8/LF、无 BOM/CRLF/裸 CR、均有末尾换行。 |
| 同一脚本的脱敏 fixture | 通过：拒绝压缩 `trace.zip` 的 `input.value` 明文；拒绝 interaction JSONL 明文；拒绝 ZIP→ZIP→trace 中的输入明文；拒绝未脱敏 DTO `password` 字段和 trace `password` 字段；拒绝报告文本中的合成 Auth Key；允许脱敏 ARIA、普通失败日志、含 `[redacted]` 元数据的 PNG 和只含长度/遮蔽状态的 JSONL。 |
| `python -B design-preview/scripts/test_verify_qa.py` | 通过，6/6：嵌套失败 trace、interaction 明文拒绝；脱敏失败截图/日志允许；DTO/ARIA 脱敏锚点、敏感录制关闭及 41/40/8/57 门禁保持。 |
| `python -B design-preview/scripts/verify_contract.py` | 退出码 1，准确报告 45 项文件 SHA 与合同不一致；差异仅为上表三份文件。 |
| `python -B design-preview/scripts/preflight.py --require-clean-source` | 退出码 1；Gradle wrapper 校验通过，随后在 `verify_contract()` 处因同一三项 SHA 漂移终止。 |
| `git diff --check -- design-preview` | 通过。 |
| `git -C Chenova-Oreach diff --check -- app/src/commonMain` | 通过。 |

未运行 Node、Playwright、浏览器、Wasm、Gradle、Android/Windows 应用或媒体。源码 AST/JSON、SHA、现有 Python fixture 和根外 Python fixture 属于静态/逻辑复现证据；它们不能证明 hosted 编译、浏览器交互截图或真实应用表现。

## 后续修复状态（任务153，2026-11-30）

审查发现的两项 P2 已在独立任务153中按边界处理，报告147本身保持原始审查快照：根仓合同已同步 Oreach 当前稳定的45份 commonMain 字节，SHA 为 `cb48ba05bc5f052bd692097b46486417701d978f861bd2391c6755bec95914f8`，`preflight.py` 与 `verify_contract.py` 现均静态通过；官方可用路线新增双视口真实 Canvas 卡片选择、同一 route_id 拨号及审批→connected 的 prototype 回归。当前运行定义43组交互/42组Canvas、8项几何、每平台58张截图，低门槛仍为41/40，演示 `real_media_evidence=false`。官方路线和截图仅由源码/Python fixture 验证，Playwright/Wasm与真实截图仍待最终新SHA hosted。详细改动和检查见 `control2/reports/153-preview-contract-and-official-route.md`。

## 新 SHA hosted 待验

当前根 HEAD `533298ced50a94267721b7778c356dddde1c0189`、Oreach HEAD `7e098535ca24a7b35610494f42b936c0c611a193` 和根 gitlink `ac7ff0088572f54b6c7a04ffa74317a8f1e9a164` 处于不同状态，且 Oreach 与根工作树有未提交修改。审查没有新 SHA hosted run；历史 run 和本地静态通过都不包含或验证这组最终集成字节。

待 Oreach 改动冻结并提交、根仓同步 gitlink 和完整 45 文件合同后，由 GitHub-hosted `prototype-control2.yml` 在同一集成 SHA 上完成 `preflight --require-clean-source`、Wasm 编译、8/8 几何回归、41 组 Playwright（40 组 Canvas，unexpected/skipped/flaky 均为 0）、每平台 57 张截图和 `package_preview.py finish` 递归脱敏/打包。官方可用路线的正向选线与拨号也应纳入这次浏览器验收。只有同一新 SHA 的这些 hosted 结果才能证明云端构建、双视口实测交互和截图交付；本报告中的 Python/AST/JSON/哈希结果仅证明静态合同与本地 fixture 的行为。
