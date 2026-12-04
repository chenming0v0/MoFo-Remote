# 任务 127：将任务123密码显隐状态同步到双平台预览

## 目标

同步 Oreach 任务123新增的官方/自建 profile 加密凭据显示 UI 到根目录 Web/Wasm 共源原型合同与QA。保持正式 `app/src/commonMain` 直接编译，演示登录/密码必须明确脱敏；“我的”默认显示密码隐藏，显式显示后再隐藏，不把测试凭据写入截图、trace、DTO或artifact。

## 必读与工作根

`C:/Users/HEI/Desktop/MoFo-Remote(2)` root `dev2`。先读任务/报告105、119、120、123，`design-preview/shared-ui-contract.json`、`verify_contract.py`、`verify_qa.py`、`package_preview.py`、`qa/accounts.spec.mjs`、`qa/interactions.mjs` 与当前 `git status`。核对 Oreach `commonMain` 实际文件总数和本次7个 changed/add files；用报告123与实际来源逐文件确认，禁止 blanket accept。先在本任务写方案并检查当前行尾。

## 独占写入范围

- 根仓 `design-preview/**`
- 本任务和 `control2/reports/127-prototype-sync-password-ui-123.md`

不得修改 Oreach commonMain/commonTest、其它子仓、根发布脚本、workflow或其它代理范围；不提交/推送，不派生/联系代理。

## 实施方案与基线核对

当前根仓与 Oreach 分支均为 `dev2`。根仓 HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`，Oreach HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`；根仓已有其它授权工作留下的差异，本任务只增量修改上列范围内的文件。

Oreach `app/src/commonMain` 当前有45份文件，预览合同有43项。逐 SHA 对比得到恰好7个不一致项，且与报告123的七个新增/修改文件相同：`domain/AccountState.kt`、`domain/AccountStore.kt`、新增 `domain/PasswordDisplayResult.kt`、`domain/ServerProfiles.kt`、`ui/AccountScreen.kt`、`ui/MineScreen.kt`、新增 `ui/PasswordVisibilityState.kt`。实施时完整刷新45项文件合同，并写入共源文件数和与 preflight 同定义的聚合摘要；其余38个原有条目保留各自摘要。

增量计划：

1. 在 `shared-ui-contract.json` 记录45份共源完整 SHA、总数及聚合摘要，并增加密码显隐/旧 token-only/Tailscale/profile 隔离合同；`verify_contract.py` 严格核对文件集合、摘要和安全行为源码锚点。
2. 只在预览的内存 SecretStore 增加有明确标记的合成凭据夹具；扩展双平台既有账号场景验证默认隐藏、显式显示后隐藏及不同 profile 不串值，并在现有 legacy 与 Tailnet 场景验证未保存和无密码状态。
3. 在截图入口拒绝当前界面出现合成口令；在 QA 证据门禁检查 DTO、交互记录、运行摘要、截图元数据和 trace 中不得出现合成测试值或旧 `demo-password` 字面值。截图捕获仍处于隐藏态，不增加截图文件或测试组，保持41组交互、40组Canvas应用交互、8项几何回归和每平台57张截图。
4. 修正文档中“密码不保存”的过期说明；只运行 Python/JSON/AST/静态核验，报告当前工作树摘要与新 SHA hosted 重验条件。

编码前已检查任务单、报告123及相关预览/共源源文件的行尾：目标文本文件均为 UTF-8、无 BOM、LF、无 CR、末尾有换行。实现只按当前 SHA 对比结果更新，不对 Oreach 或其它仓库写入。

## 实施与验收

1. 更新 `shared-ui-contract.json` 中全部实际 `commonMain` 文件名/SHA与文件总数；同步 `verify_contract.py` 所需的计数和预览适配合同、README说明。合同仍须覆盖100%的 shared source，不能只放宽计数/跳过哈希。
2. 扩展 Android/Windows 现有账号/“我的”场景：有真实演示账号名，默认密码遮蔽；点击“显示密码”才短暂显示 synthetic demo value，再点击“隐藏密码”回到隐藏。TS账号只显示实际演示身份名和“无密码凭据”。旧 legacy token-only fixture显示“密码未保存，可重新登录保存”。选择不同 profile 时不能串密码。
3. 测试使用专用合成值并确认 `demo-dto.json`、`interactions.jsonl`、运行摘要及截图元数据均按现有门禁脱敏；捕获截图时密码必须隐藏。不得在截图/trace里保留真实值或 `demo-password` 明文。状态机/DTO仍标示 `prototype_demo`，不产生真实登录、网络或媒体结论。
4. 保持当前41组交互、40组Canvas应用交互、8项几何回归及Windows/Android每平台57张截图基线；若新增遮蔽态截图，扩展两平台必要截图数量与 manifest。不得删减/放宽 `unexpected/skipped/flaky` 和 Canvas 证据门禁。
5. 只做 Python/JSON/Kotlin/JavaScript静态解析、摘要和行尾检查；禁止本机 Node、浏览器、Wasm、Gradle、Playwright、应用、媒体、Sunshine/Moonlight、模拟器或驱动。真实预览/截图在 hosted workflow运行。
6. 报告注明 shared source file count与聚合hash、测试/截图门禁数量、秘密脱敏检查与hosted重跑条件；未跑新SHA预览CI时不要声称通过。

## 执行状态

本地原型合同、双平台凭据状态覆盖、证据脱敏门禁、文档和静态检查已完成。合同覆盖当前45份共源文件，聚合 SHA-256 为 `cccec2a28e7e31aec790e7f1d2ea1899d235669a03ec3836180f5e93cc1c8a44`。真实预览编译和截图必须等包含当前 Oreach 源码的新集成 SHA 进入 `dev2` 后，由 hosted workflow 验收；当前没有该 SHA 的 hosted 结果。

## 务实原则

只同步本次登录凭据状态的新UI行为；不新增真实后端能力，不用固定常量伪装延迟、密码保存成功或媒体证据。
