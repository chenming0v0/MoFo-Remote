# 344：根订阅修复后的原型验收与实际差异修正

日期：2026-12-02。任务来源：`control2/tasks/344-prototype-current-acceptance.md`。状态：指定云端运行已跟到终态并完成精确取证；两份根仓修复和一份 Oreach 修复已提交，完整新候选视觉验收待主流程整合后云端复验。

## 当前结论

**完整原型验收未通过。** 指定 `46729564900 / 1` 已有真实页面证据：266 项共享浏览器测试通过；148 项交互为 34 通过 / 114 失败 / 0 跳过；111 张业务图仅 18 张，64 组只有 40 张 app 原图、0 张 reference/difference、0 组完整三联。

本轮已证实根订阅修复消除了旧页面快照停滞：117 份历史全部有完整双槽初态，117 份最终观测均初始化完成，两槽设备数一致、时间差 0。设备数分布为 65×0台、44×4台、4×6台、4×2台；success 的实际双端 ARIA 已显示四台设备。

已按真实证据提交：根仓 `49284f3` 修复必需测试目录漏扫，`02bf4ba` 修复合并语义定位/弹层范围和参考适配器未定义变量；Oreach `09e7ebc` 修复已登录空设备页仍要求登录。58 张已产出的业务/矩阵原图已逐张目视，64 组逐项状态见文末及工作树 `design-preview/qa/cloud-images-344.json`。修复后的 JS/Compose 与新截图没有运行记录，不能计为云端通过。

## 实施前方案、HEAD、写集和行尾

- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；读取时 `dev`/HEAD：`777ceea4456f818a92cfc953b4ef07fff05e78dc`。
- 从该 dev 建立独占工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-344-prototype`，分支 `codex/prototype-current-acceptance`。若实际云端图证明正式 UI 缺陷，再从当时 Oreach dev 建 `oreach-344-prototype` / `codex/prototype-visual-fix`。
- 根仓允许写集为独占工作树 `design-preview/qa/**`、必要 preview adapter / scripts；若需改正式 UI，先在报告列出证据和精确文件，再限于 Oreach 独占工作树 `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/{phone,desktop,theme}/**` 及对应 commonTest。父仓仅写本报告。
- 两根 `.collectAsState().value` 保留；UiFormalRemoteMount、RemoteSessionContract、平台媒体/PiP、engine/decoder/ABI、认证 domain、339 workflow/scripts、合同/gitlink、原型/图片 baseline/manifest/像素门槛/必需类为保护范围。
- 初始父仓 staged/unstaged `git diff --check` 通过。design-preview 141 份相关文本 CRLF=0、裸 CR=0。新文件采用 UTF-8/LF；每次修复先读源码、核对 LF/diff，再精确改动和验证。
- 初始父仓已有 261/265 证据 JSON 修改、339 报告和本任务书；均保留。原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。

## 实施步骤

1. 先跟完 `46729564900`，按 run/attempt 下载精确 artifact，校验 API digest、ZIP CRC、root checkout/gitlink、共享 source manifest 和 XML。独立记录后续 `777ceea4` 及更晚候选，禁止跨候选拼接图或通过数。
2. 读取实际 148 项结果、111 业务图、64 三联矩阵；逐组以原图尺寸/主题/页面/参考路径作目视记录；复核双快照与页面设备、身份、线路状态。没有新图时如实保留未产出状态。
3. 从失败日志、ARIA、原图及实际几何证据定位允许范围内的真实问题。临时 Python 脚本回放原归档/状态/几何/manifest，不把静态回放计为云端通过。
4. 只做证据支持的最小修复；有修复时精确路径 `git commit --only`，记录 SHA、验证及待云端项。没有可证实修复则交完整证据。
5. 本机仅 Git/文本/Python 文件归档校验和图片读取；GitHub 只读/下载，轮询至少 3 分钟。不运行 Gradle/Kotlin/Node/npm/浏览器/应用/模拟器/媒体/编译，不派生或联系代理，不推送/dispatch/合 PR，不 clean/reset--hard/rm-rf。

## 首次云端来源核对

核对时间：2026-12-01 20:11 UTC（北京时间 2026-12-02 04:11）。

| run / attempt | API head | 实际状态 |
|---|---|---|
| 46729564900 / 1 push | 7dfa21abdbfa941c014e5c1b58c19bd49dd4cdc5 | prototype job 142936979732 正在实际页面/截图步骤；构建步骤 success，artifact 尚未上传 |
| 46729580407 / 2 PR | 7dfa21abdbfa941c014e5c1b58c19bd49dd4cdc5 | failure，构建阶段依赖失败；保留两次产物，不重跑 |
| 46734326522 / 1 push | 777ceea4456f818a92cfc953b4ef07fff05e78dc | pending，尚无 job/artifact |
| 46734344393 / 1 PR | 777ceea4456f818a92cfc953b4ef07fff05e78dc | failure，Verify pinned shared source and wrapper 阶段失败，待下载精确日志定位 |

当前基线 gitlink：Oreach `fdd9536b97dc97475e9ff99575ced00ec7916f7a`、Onexus `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`、Ornova `1c2c613f3a61eea277e22368598407875ee8a011`。148 项清单合计 148，必需业务图片 111，视觉矩阵 4 尺寸×2主题×2场景×4页面=64。

临时证据目录：`C:/Users/HEI/.fastctx/world/conversations/codex-6e49caf7/scratch`；保存初始 API run/jobs/artifacts JSON 和修改前文本摘要。最终结果随实际产物更新。

## 修复一：静态检查遗漏预览侧必需测试

- 真实来源：PR run `46734344393` attempt 1，实际 checkout `c47d471f54836cc3bcd3878fba8c192983174b4e`，API head `777ceea4456f818a92cfc953b4ef07fff05e78dc`。artifact `15534548711` SHA256 `65d889cdf67083c880ae61984768426b7cece575f18d512bc25b9883245eab09`，7988 bytes / 2 files，API digest 与 ZIP CRC 全通过。
- 原始日志 `344-46734344393-attempt1-logs-extracted/prototype/8_Verify pinned shared source and wrapper.txt`及汇总 `0_prototype.txt:350–357`：`static_qa.py:18` 报 `缺少共享测试：{'ComposeRootStateRegressionTest'}`；预检 source hash 已成功，后续编译/浏览器步骤均 skipped。
- 原因：`static_qa.py:15–18` 只扫 Oreach commonTest。`build.gradle.kts:58–72` 同时编译正式 commonTest 与预览自身 commonTest/wasmJsTest；334 实际根回归存在于 `design-preview/src/wasmJsTest/.../ComposeRootStateRegressionTest.kt:27`，并由当前合同要求执行。源码存在却被静态门禁漏检。
- 已用未修改的工作树脚本和只读 Oreach 源码重现完全相同 AssertionError，临时输出 `344-static-before.log`。修复前脚本与测试文本 LF、无 CR，工作树初始 diff 为空。
- 精确允许写集：`design-preview/scripts/static_qa.py`、新增 `design-preview/scripts/test_static_qa.py`。方案：按实际 Gradle 三个测试源码根发现类，继续要求完整 required_test_classes 集合；不扫描未加入 Wasm 编译的 Android/Desktop 测试或生产源码。以缺失预览回归、缺失正式类两个反例确认门禁仍然有效。

### 修复一提交与验证

- 提交 `49284f34757432c0c1ed3e66ba356776d0efed47`，`fix: 修正预览必需测试的源码集扫描`，限定上述两路径 `commit --only`，工作树干净。
- 修正后完整静态入口通过：14 处正式源码入口、46 个实际测试源码类、148 项计划。42 项既有及新增 Python 检查全部通过；3 项新增用例验证预览根测试可见、缺失时仍失败、正式测试缺失仍失败；Android/Desktop/生产目录的同名类不能替代。
- 其余 design-preview 既有文件全部与实施前摘要一致；合同、manifest、334 测试、339 范围、gitlink、正式源码未修改。两份修改文本 UTF-8/LF，staged/unstaged diff 检查通过。
- 这份提交尚未在云端运行；整合/push/dispatch 由主流程执行。

### 20:15 UTC 云端状态更新

- `46729564900` 仍在实际页面/截图步骤，尚未上传 artifact。
- `46734326522` 从 pending 变为 cancelled，未启动 job、无 artifact；不能作为 `777ceea4` 的截图或测试结果。
- 新候选 API source 为 `c8d7c68ca731aca7d1e9119b3e356fe2202014af`，push `46735077308` pending、PR `46735091152` queued。逐候选保存，不混用来源。
- PR `46729580407` 两轮 artifact `15532404500` / `15533003633` 的 digest/CRC、merge checkout 与 head 同树、Oreach gitlink `0d25217` 的 154 份文件/摘要和双根立即 value 均已验证；均在插件 `org.jetbrains.kotlin.multiplatform:2.4.21` 获取处失败，无 XML/业务图/三联。
- PR `46734344393` 的 gitlink `fdd9536` 同样完成 154 文件校验；当前 36 份原始参考文件与 Git 快照逐字节摘要一致。
- 临时可复现脚本 `C:/Users/HEI/.fastctx/world/conversations/codex-6e49caf7/scratch/audit_344_artifact.py` 已回放上述三份归档；每份写出 `*-verified.json`，含 64 组逐项缺图清单与全部归档文件 hash。这些 PR 的未执行状态不用于推断正在运行的 push。

### 后续候选的独立证据

- `c8d7c68` PR `46735091152 / 1` 已 failure：精确 artifact `15536330696`（7987 bytes / 2 files），API/ZIP SHA256 `bf25dad2a2812a434c83d7e7eb1833e138305cd0af91a1b0941d8fa9c9f6710c` 与 CRC 通过。checkout `45e2570fc71a22fdbfcd7f69e2f66b2720b6d975` 的 tree 与 API head 一致。
- gitlink `2a8e08d39add44903695c4d3972fc7696613a2d0` 的 154 份 commonMain Git blob 与包内 source manifest 一致，聚合 `ffbff2a6979e83c9c4011856faa3ead6e13dad3e29b3127212ae423dd3251e34`；36 份参考文件通过。
- 完整日志 `344-46735091152-attempt1-logs-extracted/prototype/8_Verify pinned shared source and wrapper.txt:17–24` 仍为相同 `ComposeRootStateRegressionTest` 缺失误报。没有 XML、业务图或三联。`49284f3` 修复尚未进入此来源。
- 同源 push `46735077308` 被新候选替换，未启动。20:18 UTC 的新候选 `e1ca10de5cacf753ea0fac9620ab0240ba5a1da2`：push `46736045292` pending、PR `46736061877` queued；本任务只读记录。

- `e1ca10d` PR `46736061877 / 1` 已 failure，同一静态检查漏扫；artifact `15533874519`，7987 bytes / 2 files，API/ZIP SHA256 `40bc6f5c9c5232d669b5efbf2ee8348b5dab70bea8ffd0563c21ff782d081462`、CRC/source 全通过。实际 checkout `f5bc44a50197eab812248a67fd93623a57b1b44e` 与 API head 同 tree，gitlink `71a4df200c0598da40a419c9f1cc0418111d10b6`，154 文件摘要仍为 `ffbff2a...`。没有 XML/业务图/三联。
- 工作树新增持久证据 `design-preview/qa/cloud-evidence-344-preflight.json`，逐项保留上述 5 个精确归档的 run/attempt/head/checkout/gitlink、API digest、CRC、全部包内文件 hash、失败阶段和未运行状态；最终已扩为7份并随证据提交7980636保存。

- 在等待原轮次时核对允许 UI 范围：Oreach `0d25217` 与当前 dev `71a4df200c0598da40a419c9f1cc0418111d10b6` 的 phone/desktop/theme 三目录 Git diff 为空。此项只证明相关源码一致；原轮次图片仍按 `7dfa21a / 0d25217` 的实际来源单独记录。

## 指定原轮次终态与修复二方案

`46729564900 / 1` 已结束 failure。精确 artifact `15539025329`：30,189,702 bytes、1569 文件；API/ZIP SHA256 `49d102db97532dac2f2d820c0fe8836a2d16f511eadd061212f8013853d299c9`，全部 CRC 通过。root checkout/API head 均为 `7dfa21abdbfa941c014e5c1b58c19bd49dd4cdc5`，Oreach gitlink `0d2521723432a8b215d7d31fcf81f1d227b0beda`。154 份共享 Git blob、shared-source-before、BUILD-INFO 完整 source snapshot 一致，摘要 `ff1f9fe8958dadd582a8c57248a5bb8934d2996d9945f043ea0dd1991a5f9457`；36 份原型文件 hash 一致。

- 44 份 XML / 266 项全部通过，failure/error/skip=0，精确该 root 的全部必需类齐全。
- 148 项 Playwright：34 通过、114 失败、0 skipped/flaky。18/111 业务命名图存在；64 组中 40 组只有 app 原图，24 组完全缺图，reference/difference/完整三联均为 0。不能交付 100%。
- 117 份正式根观测均已经越过 boot 双快照门禁；109 份最终观测仍符合初态；其余 8 份中，3 份已进入选线状态，5 份采样于账号刷新 busy 时。117 份历史中均存在完整初态，两槽最终设备数一致、初始化完成且采样时差为 0。success 双端 failure ARIA 均出现 4 台真实夹具设备，旧页面空态停滞已不再是本轮失败原因。
- 所有失败按实际首个断言归类：40 项参考 ready 标记缺失；73 项合并语义名称/文本定位不匹配；1 项桌面协助的背景/弹层“连接”重名。分类来自完整结果 JSON，不从历史 310 推导。

已读实际 ARIA、interactions.jsonl 几何、正式 PhoneDevices/DesktopDevices/PrototypeModal 源码及参考 core/app/adapter。代表证据目录均在当前归档 `qa/test-results`：`preview-{android,windows}-C01-C02-C11-success-正式根与四页面`、`accounts-android-C03-空表单不请求，真实登录注册后退出`、`guide-android-C09-首次引导跨弹窗后跳过不登录`、`assistance-windows-C05-协助查询携带指定账号和伙伴ID`。

本次精确写集：

- 新建 `design-preview/qa/semantic-locators.mjs`；修改 `qa/interactions.mjs`、`qa/final-state.mjs`、`qa/flows.mjs`、`qa/identity.mjs`、`qa/assistance.spec.mjs`。控件按真实可访问名称完整词段匹配，并排除含同名子控件的包装层；计数、侧栏/正文边界、真实 Canvas 鼠标/输入及 disabled/业务请求断言保留。非点击文本允许 Compose 合并到相邻文本节点；桌面协助的禁用断言限于实际“远程控制 · 选择线路”弹层。
- 修改 `design-preview/reference/adapter.js:14`：回调访问 `MF.state.auth.servers`，修复当前作用域未声明的 `S`。原型 `core.js`/`app.js` 的 `S` 都是各自 IIFE 内的局部变量，不能被独立 adapter 访问。40 个参考页在设置 ready 之前经过这个回调，因此均失败。原始 prototype/ 和 source manifest 保持不变。
- 更新 `scripts/static_qa.py` 对 adapter 的正确入口检查；新增 `qa/reference-adapter.test.mjs`，由既有 `qa/geometry.test.mjs` 导入，仅在 GitHub 执行实际 adapter 的 JS 作用域回归。既有 8 项几何测试及 148/111/64 清单不变。
- 上述既有文本均为 LF，无 CR；变更前摘要已保存。临时 Python 仅回放原 ARIA/状态/几何与源码绑定，不冒充浏览器执行；改动后的真实运行由主流程合入后云端复验。

## 修复三：手机已登录空设备页仍要求登录

- 实际证据：本轮 `preview-android-C01-C02-C11-devices-empty-正式根与四页面/android-devices-empty-devices.png`，390×844 / Dark；同目录 metadata 与双槽均为已登录、设备 0。图中主卡片“登录后，你名下的设备会出现在这里。/去登录”与下方“刷新设备”同时存在。另两张 android-theme-light/dark 也显示相同已登录空态。
- 对照逻辑：正式 `DesktopDevicesPage.kt:231–246` 已按 `identities().isEmpty()` 显示登录或刷新。手机 `PhoneDevicesPage.kt:96–109` 则始终渲染登录说明并 push LoginPick，现实中已登录但尚未绑定其他设备的用户会遇到这个错误引导。
- 基线：当前 Oreach dev `835d2dca3b2854508043f9711eb36f6aee3704eb`；从该提交新建父仓 `.temp/agent-worktrees/oreach-344-prototype`，分支 `codex/prototype-visual-fix`。
- 精确产品写集：`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneDevicesPage.kt`。改前 Git blob LF/无 CR，摘要已保存。修正主卡片按真实身份选择提示与登录/刷新动作，刷新繁忙时禁用；有设备的列表仍保留原刷新按钮，空态避免重复刷新入口，分页入口继续保留。
- 根工作树 `qa/final-state.mjs` 的既有设备页断言增加空态动作核对：已登录空态恰有一个刷新且没有去登录，未登录保留去登录。仍在原 148 项内，不改 manifest，不伪造设备或账号状态。

## 最终验证和独立提交

| 仓库 / 工作树 | 提交 | 内容 |
|---|---|---|
| root-344-prototype | `49284f34757432c0c1ed3e66ba356776d0efed47` | 静态测试源码集扫描及三项缺失反例，共2文件 |
| root-344-prototype | `02bf4ba83277380fd598187afc4eb23fbfa24f05` | 语义定位/参考适配器修复、原ARIA夹具及13项待云端JS回归，共12文件 |
| oreach-344-prototype | `09e7ebc793c868d59309da8d190213fe8c476da6` | PhoneDevicesPage 单文件，已登录空态显示刷新并避免重复入口 |
| root-344-prototype | `7980636a227201f769f621b77c876ab87b1e5e4f` | 三份独立来源/交互/逐组图片证据索引 |

- 两工作树绝对路径分别为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-344-prototype` 和 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-344-prototype`。分支分别为 `codex/prototype-current-acceptance`、`codex/prototype-visual-fix`。
- Oreach 建树实际基线 `835d2dca3b2854508043f9711eb36f6aee3704eb`；修复只改变 PhoneDevicesPage，后半设备分组/卡片逻辑逐字节不变，分页和真实 RefreshAccounts 动作保留，两处 `.collectAsState().value` 未变。
- 最终静态入口对独占 Oreach 修复树通过：161 份 commonMain、48 个可发现测试类、14 处入口、148 项计划；42 项 Python 检查通过。这里的161/48对应新工作树来源，不替代旧云端154/44/266的实际数量。
- 临时 `replay_344_evidence.py` 回放7份原ARIA、30项控件数量/弹层断言、117份状态与历史、129次云端真实点击的Canvas命中及几何边界；全部通过。修正后的名称匹配从标题开头查找，仅接受设备真实“在线”前缀，防止线路说明中的Tailscale误匹配登录入口。没有本机执行JS。
- 新增 `qa/semantic-locators.test.mjs` 含7份真实树回放+1项文字边界测试；`qa/reference-adapter.test.mjs` 含双平台×双状态4项、旧S反例1项，均由既有几何入口导入，等待云端执行。现有8项几何回归保持。
- `verify_344_empty_ui.py` 依据原归档三种账号/空态回放，核对新源码的登录/刷新分支、busy禁用、单入口、分页和根订阅保护。静态检查不记为Kotlin编译或实际点击通过。
- 原 BUILD-INFO 中352份已跟踪来源文件已逐个对上Git checkout字节；`gradlew.bat` 按该root `.gitattributes` 的 CRLF规则校验，摘要为 `d228565307df93fcd8dcaf83f7cdbaf17de2f147fc602f4c8e6938033aa3bc20`。另有生成的 `design-preview/kotlin-js-store/wasm/package-lock.json` 只记录摘要 `bec5d5b7b7759883c0be9d844340250a55cbef055c921adcaeb5ccd1a5e4d52a`，失败归档未附原文件，因此没有逐字节复验这一生成文件。
- 合同、148/111/64 manifest、参考prototype/及36份原始来源、像素标准、原有双快照门禁、334测试、339 workflow/scripts、root gitlink都保持工作树基线。根源码变更无CR/尾随空白，Git diff检查通过。
- 新增证据文件：`design-preview/qa/cloud-evidence-344-preflight.json`（7份独立前置失败归档）、`cloud-evidence-46729564900.json`（精确来源、44XML/266项、148项结果及状态回放）、`cloud-images-344.json`（全部64组、111业务图条目、58张已审原图路径与hash）。

## 当前来源队列终态

截至2026-12-01 21:03 UTC（北京时间12月2日05:03），后续最新来源为root `c656c81af5f66fead419fc7805460e054f939512`。push `46737389558` 和PR `46737407507` 均因相同的静态测试漏扫而失败，未编译/截图；本轮已下载并核对artifact `15538515638` / `15536193181`，ZIP SHA256分别为 `02e6d8893777ba557505be16021d41fdc42702e3310841f9be8ed27fe220373d` / `9eef28a6b8faebbdead28290dd07c01ac73f3b2e6bc80138635804503781663a`。两包CRC、gitlink `71a4df200c0598da40a419c9f1cc0418111d10b6` 的154份shared源码通过。修复49284f3尚未整合到这些来源。

777ceea4/c8d7c68/e1ca10d三个pending push均被后续候选替换，未启动job，不能计入截图结果。原7dfa21a轮次已完整取得终态，无轮询或下载后台任务待继续。没有推送、dispatch、合PR或联系代理。

## 64组原图目视记录

以下每组都保留实际尺寸/主题/状态/页面。`app已审`仅表示已查看该云端原图；全部缺少同轮reference/difference，pixel_pass均为false。完整路径与SHA256见 `cloud-images-344.json`；归档根为 `C:/Users/HEI/.fastctx/world/conversations/codex-6e49caf7/scratch/344-46729564900-artifact-15539025329-extracted`。对应参考源码只读路径为 `C:/Users/HEI/Desktop/MoFo-Remote(3)/js/{pages,assist,page-servers,desktop-pages}.js` 与 `css/{pages,route,desktop}.css`，每组JSON分别列明。

| 组 | 尺寸 | 应用原图 | 具体观察/阻断 |
|---|---|---|---|
| `phone-Dark-signed-out-devices` | 390×844 | app已审 | 设备空态主图、说明与登录动作完整显示，边框内无明显裁字。 |
| `phone-Dark-signed-out-assist` | 390×844 | app已审 | 未登录协助说明、输入框与登录入口可见。 |
| `phone-Dark-signed-out-servers` | 390×844 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `phone-Dark-signed-out-mine` | 390×844 | app已审 | 未登录头部、扫码图标与设置列表可见。 |
| `phone-Dark-success-devices` | 390×844 | 未产出 | 设备卡片合并名称断言失败，未生成应用原图；双槽/ARIA已有设备。 |
| `phone-Dark-success-assist` | 390×844 | app已审 | 已登录协助页显示明确批准与三行本机ID；查看请求按钮在首屏底部，需复验滚动可达性。 |
| `phone-Dark-success-servers` | 390×844 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `phone-Dark-success-mine` | 390×844 | app已审 | 账号头像、来源标签、遮蔽密码与设置列表可见。 |
| `phone-Light-signed-out-devices` | 390×844 | app已审 | 设备空态主图、说明与登录动作完整显示，边框内无明显裁字。 |
| `phone-Light-signed-out-assist` | 390×844 | app已审 | 未登录协助说明、输入框与登录入口可见。 |
| `phone-Light-signed-out-servers` | 390×844 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `phone-Light-signed-out-mine` | 390×844 | app已审 | 未登录头部、扫码图标与设置列表可见。 |
| `phone-Light-success-devices` | 390×844 | 未产出 | 设备卡片合并名称断言失败，未生成应用原图；双槽/ARIA已有设备。 |
| `phone-Light-success-assist` | 390×844 | app已审 | 已登录协助页显示明确批准与三行本机ID；查看请求按钮在首屏底部，需复验滚动可达性。 |
| `phone-Light-success-servers` | 390×844 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `phone-Light-success-mine` | 390×844 | app已审 | 账号头像、来源标签、遮蔽密码与设置列表可见。 |
| `landscape-Dark-signed-out-devices` | 844×390 | app已审 | 横屏仅见470dp空态主图上部，登录动作在首屏以下；需真实滚动复验。 |
| `landscape-Dark-signed-out-assist` | 844×390 | app已审 | 横屏伙伴输入与操作卡下部进入导航边界；主机卡和尾部操作在首屏以下，需真实滚动复验。 |
| `landscape-Dark-signed-out-servers` | 844×390 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `landscape-Dark-signed-out-mine` | 844×390 | app已审 | 头部与列表上部可见，下部条目需滚动；未登录头部可见。 |
| `landscape-Dark-success-devices` | 844×390 | 未产出 | 设备卡片合并名称断言失败，未生成应用原图；双槽/ARIA已有设备。 |
| `landscape-Dark-success-assist` | 844×390 | app已审 | 横屏伙伴输入与操作卡下部进入导航边界；主机卡和尾部操作在首屏以下，需真实滚动复验。 |
| `landscape-Dark-success-servers` | 844×390 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `landscape-Dark-success-mine` | 844×390 | app已审 | 头部与列表上部可见，下部条目需滚动；密码遮蔽且身份头部可见。 |
| `landscape-Light-signed-out-devices` | 844×390 | app已审 | 横屏仅见470dp空态主图上部，登录动作在首屏以下；需真实滚动复验。 |
| `landscape-Light-signed-out-assist` | 844×390 | app已审 | 横屏伙伴输入与操作卡下部进入导航边界；主机卡和尾部操作在首屏以下，需真实滚动复验。 |
| `landscape-Light-signed-out-servers` | 844×390 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `landscape-Light-signed-out-mine` | 844×390 | app已审 | 头部与列表上部可见，下部条目需滚动；未登录头部可见。 |
| `landscape-Light-success-devices` | 844×390 | 未产出 | 设备卡片合并名称断言失败，未生成应用原图；双槽/ARIA已有设备。 |
| `landscape-Light-success-assist` | 844×390 | app已审 | 横屏伙伴输入与操作卡下部进入导航边界；主机卡和尾部操作在首屏以下，需真实滚动复验。 |
| `landscape-Light-success-servers` | 844×390 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `landscape-Light-success-mine` | 844×390 | app已审 | 头部与列表上部可见，下部条目需滚动；密码遮蔽且身份头部可见。 |
| `desktop-Dark-signed-out-devices` | 1440×900 | app已审 | 设备空态主图、说明与登录动作完整显示，边框内无明显裁字。 |
| `desktop-Dark-signed-out-assist` | 1440×900 | app已审 | 未登录协助说明、输入框与登录入口可见。 |
| `desktop-Dark-signed-out-servers` | 1440×900 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `desktop-Dark-signed-out-mine` | 1440×900 | app已审 | 桌面“我的”映射设置页；常规设置、浅深主题与系统设置不可用提示可见。 |
| `desktop-Dark-success-devices` | 1440×900 | 未产出 | 设备卡片合并名称断言失败，未生成应用原图；双槽/ARIA已有设备。 |
| `desktop-Dark-success-assist` | 1440×900 | app已审 | 四台设备侧栏、两行本机ID、账号监听开关、伙伴输入与禁用连接按钮可见。 |
| `desktop-Dark-success-servers` | 1440×900 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `desktop-Dark-success-mine` | 1440×900 | app已审 | 桌面“我的”映射设置页；常规设置、浅深主题与系统设置不可用提示可见。 |
| `desktop-Light-signed-out-devices` | 1440×900 | app已审 | 设备空态主图、说明与登录动作完整显示，边框内无明显裁字。 |
| `desktop-Light-signed-out-assist` | 1440×900 | app已审 | 未登录协助说明、输入框与登录入口可见。 |
| `desktop-Light-signed-out-servers` | 1440×900 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `desktop-Light-signed-out-mine` | 1440×900 | app已审 | 桌面“我的”映射设置页；常规设置、浅深主题与系统设置不可用提示可见。 |
| `desktop-Light-success-devices` | 1440×900 | 未产出 | 设备卡片合并名称断言失败，未生成应用原图；双槽/ARIA已有设备。 |
| `desktop-Light-success-assist` | 1440×900 | app已审 | 四台设备侧栏、两行本机ID、账号监听开关、伙伴输入与禁用连接按钮可见。 |
| `desktop-Light-success-servers` | 1440×900 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `desktop-Light-success-mine` | 1440×900 | app已审 | 桌面“我的”映射设置页；常规设置、浅深主题与系统设置不可用提示可见。 |
| `compact-Dark-signed-out-devices` | 960×640 | app已审 | 设备空态主图、说明与登录动作完整显示，边框内无明显裁字。 |
| `compact-Dark-signed-out-assist` | 960×640 | app已审 | 未登录协助说明、输入框与登录入口可见。 |
| `compact-Dark-signed-out-servers` | 960×640 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `compact-Dark-signed-out-mine` | 960×640 | app已审 | 桌面“我的”映射设置页；常规设置、浅深主题与系统设置不可用提示可见。 |
| `compact-Dark-success-devices` | 960×640 | 未产出 | 设备卡片合并名称断言失败，未生成应用原图；双槽/ARIA已有设备。 |
| `compact-Dark-success-assist` | 960×640 | app已审 | 四台设备侧栏与两行本机ID可见；伙伴输入卡位于首屏以下，需真实滚动复验。 |
| `compact-Dark-success-servers` | 960×640 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `compact-Dark-success-mine` | 960×640 | app已审 | 桌面“我的”映射设置页；常规设置、浅深主题与系统设置不可用提示可见。 |
| `compact-Light-signed-out-devices` | 960×640 | app已审 | 设备空态主图、说明与登录动作完整显示，边框内无明显裁字。 |
| `compact-Light-signed-out-assist` | 960×640 | app已审 | 未登录协助说明、输入框与登录入口可见。 |
| `compact-Light-signed-out-servers` | 960×640 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `compact-Light-signed-out-mine` | 960×640 | app已审 | 桌面“我的”映射设置页；常规设置、浅深主题与系统设置不可用提示可见。 |
| `compact-Light-success-devices` | 960×640 | 未产出 | 设备卡片合并名称断言失败，未生成应用原图；双槽/ARIA已有设备。 |
| `compact-Light-success-assist` | 960×640 | app已审 | 四台设备侧栏与两行本机ID可见；伙伴输入卡位于首屏以下，需真实滚动复验。 |
| `compact-Light-success-servers` | 960×640 | 未产出 | 线路页导航或合并文本断言失败，未生成应用原图。 |
| `compact-Light-success-mine` | 960×640 | app已审 | 桌面“我的”映射设置页；常规设置、浅深主题与系统设置不可用提示可见。 |

## 必须继续的验收项

1. 主流程先整合Oreach `09e7ebc` 与两份root修复，再统一合同/gitlink和真实源SHA后执行原云端链；root设备空态断言需要对应Oreach修复一起进入候选。
2. 验证新增13项JS回归实际通过，当前完整必需共享测试类全部实际执行；旧7dfa21a的266项不包含后来加入的334真实Compose根回归，334/339正负对照仍按其独立来源验收。
3. 原148交互必须全部通过。当前114个首失败虽已定位并补修，后续未到达的登录/退出、Tailnet、密码切换、完整引导与连接取消仍需要新run继续执行，不能按修复数折算通过数。
4. 必需111张业务图补齐当前缺少的93张；64组补齐24张app和全部64张reference、64张difference，重新绑定同run/attempt/source，逐组审阅并保留真实差异状态。
5. 横屏设备登录动作、协助页尾部操作以及紧凑桌面已登录协助的下半部位于首屏以下，应在同来源以真实滚动核对可达性。当前截图不足以判定不可达，也不据此盲改布局。
6. 58张已审原图中，已证实的手机已登录空态错误已修。密码显隐D019与明确审批差异保留；本轮没有另外扩展媒体/认证/平台协议能力。完整高保真视觉、原生平台专属行为和未产出状态仍逐项待验。

## 交付检查

- 根工作树最终 HEAD `7980636a227201f769f621b77c876ab87b1e5e4f`，Oreach工作树最终 HEAD `09e7ebc793c868d59309da8d190213fe8c476da6`；两者Git status干净，staged/unstaged diff检查通过。
- 根仓三份提交与Oreach一份提交均使用精确路径 `commit --only`；父仓仅维护本报告，没有改动主checkout源码、合同或gitlink。
- 临时完整原归档、API来源、日志及可复现Python脚本保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-6e49caf7/scratch`。提交索引逐项重新与ZIP核对，图片/XML/关键来源摘要一致。
- 本机仅使用Git、文本/Python静态与归档校验及fastctx图片读取；没有启动Gradle/Kotlin/Node/npm/浏览器/应用/模拟器/媒体或编译，没有派生/联系代理、推送/dispatch/合PR，也没有clean/reset--hard/rm-rf。
