# 80：真实云端原型交互修复

## 实施前方案与基线

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；根 HEAD `63bd6b6b0f4c0f8224223b96115dd239d739119e`，Oreach HEAD `c5c6fb20c95819d09ade7f231068b61bd6214fe1`。已完整读取任务80、CLOUD-ONLY、UI-REQUIREMENTS、report70、report71、report64、原型README和真实日志 `.local/control2-ci/prototype-46259483299.log`，核对共享App、连接页、身份页、TS面板及相关store实际逻辑。

修改前限定范围 diff 为空，`git diff --check` 通过；93个文件基线记录在 `C:/Users/HEI/.fastctx/world/conversations/codex-66132b3e/scratch/baseline80.json`。文本仅原有 `gradlew.bat` 保留82行CRLF，其余LF。

1. 下载run46259483299原始QA artifact，校验完整ZIP和SHA-256，逐项阅读10份trace、截图、ARIA、交互及DTO记录，保留可追溯索引。
2. 身份选择限定到身份列表中的明确选项；补共享UI账号同步状态语义；真实点击后等待弹层消失再断言首页身份，保留优先级、置顶和退出隔离全部验证。
3. Windows左右列加入真实区域无障碍名称；几何解析以目标所属列限制可见邻居与滚轮坐标。保持现有外层verticalScroll和双列布局，不能跨右侧状态栏推断左侧方向。离屏区域和过小裁剪继续用真实滚轮揭示。
4. TS设备跳转后等待折叠/展开入口之一确实出现再判断；不得用一次count=0把尚未同步的入口当作已展开。
5. 保留31组Playwright测试和双视口各47图；增加有针对性的云端回归与静态门禁。只修改预览及必要共享UI语义，不改媒体业务接口、domain或平台/core。
6. 本机仅文件/归档/哈希/语法与Python静态检查；编译、Node测试和浏览器交互由主集成方在GitHub统一执行。无Git写入、workflow触发、代理联络或派遣。

## 原始证据

- Run：https://github.com/chenming0v0/MoFo-Remote/actions/runs/46259483299 ，结果21通过、10失败。
- Artifact ID `15310018026`，名称 `oreach-prototype-failure-1774dfe06973291202d27b9b216242a1240eba12`，166162490字节。
- 完整ZIP SHA-256：`bb6a242a5c7a9260dd14e1255e9168442070b12cf34d964a2b30d3ed3b1ea538`，与GitHub artifact digest一致，全部424成员CRC通过。
- 本地原包：`C:/Users/HEI/.fastctx/world/conversations/codex-66132b3e/scratch/qa46259483299.zip`。
- 原始QA取证根：`C:/Users/HEI/.fastctx/world/conversations/codex-66132b3e/scratch/evidence/qa/test-results/`。
- 离线解析脚本 `scratch/analyze80.py`、摘要 `scratch/trace-summary80.json`；10份trace增量DOM已重建到各case的 `trace/resolved-dom.json`。未运行trace viewer。

## 实施结果

已完成10项原始失败的逐项定位与范围内源码修复，静态核验通过。**修复后的Wasm编译、8项Node几何回归、31组Playwright交互和双视口各47图，均待主集成方整合后在GitHub执行。** 原run的21通过/10失败保持原始状态，未标记为修复后通过。

run为pull_request事件：API的head_sha是`63bd6b6`；artifact名称及内部`build/diagnostics/failure.json`记录实际合并提交`1774dfe06973291202d27b9b216242a1240eba12`。索引同时保存两个SHA，不能混作同一ref。共离线展开1856份DOM快照，逐项对照10张失败截图、10份failure.aria.yml、10份error-context、逐动作JSONL和脱敏DTO。三张身份失败截图已经显示目标身份置顶；Android家庭身份截图仍停在灰显选项的弹层，具体差异见下表。

### 10项失败逐项对照

下表目录均相对原始QA取证根。每个目录都有`trace.zip`、`test-failed-1.png`、`failure.aria.yml`、`interactions.jsonl`、`demo-dto.json`；完整SHA-256、最后指针callId和失败几何见`design-preview/qa/cloud-evidence-46259483299.json`。

| # | case目录 | 实际失败与根因 | 本轮修复 |
|---|---|---|---|
| 1 | accounts-windows：双身份自动优先级、置顶与注销隔离 | `call@452`点家庭账号，随后`call@455`全页hasText同时命中弹层父button与选项。失败截图已显示家庭身份置顶，ARIA仍是旧弹层。 | 用可选身份列表及完整选项名定位；等待弹层消失，核对唯一首页身份卡与置顶状态。 |
| 2 | accounts-android：双身份自动优先级、置顶与注销隔离 | `call@1494`真实点击后立即严格模式失败；截图仍是弹层且身份选项灰显。尾部DTO只完成自建profile的周期同步，AccountStore.refreshControls仍在串行读取两个profile，UI busy禁用选择。 | 共享身份列表导出同步/可选状态；点击前等可选并重新取坐标；同一弹层未关闭时最多3次真实指针，最终必须关闭且置顶正确账号。 |
| 3 | control-plane-windows：route-id选线、审批等待与设备测量绑定 | 查询线路button bbox全零，诊断卡`(265,858,565,42)`；before是左列标题，after却是右列状态，旧方向0。尚未发送routes。 | 列语义与横向范围限制邻居及轮点，原始快照得向下、x=547.5；真实滚轮后继续原route_id/审批/probe断言。 |
| 4 | control-plane-windows：刷新及过期后显式线路不自动回退 | 同样42px裁剪和跨列方向0，尚未执行后续刷新/过期逻辑。 | 同上；刷新后的旧选择失效、31秒过期、不可选项拒选等原断言完整保留。 |
| 5 | preview-windows：超时与取消 | 邀请textbox bbox全零，诊断卡`(265,863,565,37)`；右列后继导致方向0，尚未输入/连接。 | 从目标左列判断向下并真实输入；原timeout、slow取消、预连接和延迟等待断言保留。 |
| 6 | preview-windows：邀请过期、身份错误和账号失败 | 同样37px裁剪和方向0；尚未进入expired/identity场景响应。 | 同上；原invitation_expired、identity_changed、invalid_credentials全部保留。 |
| 7 | tailscale-windows：TS授权URL、三身份优先级与置顶退出回退 | `call@3429`点击后`call@3432`命中弹层父button与Tailnet选项；截图已经置顶Tailnet身份。 | 完整选项名、列表范围、关闭等待与首页身份卡断言；三身份优先级及退出回退原流程保留。 |
| 8 | tailscale-windows：TS-peer测速、缺端口拒选及隧道连接 | `call@301`选择peer后routes已响应，但`call@306`单次queryCount=0直接跳过展开。截图和ARIA最终有折叠按钮，未点过高级入口。 | 等折叠/收起状态之一存在并稳定后分支；继续实际点击展开。 |
| 9 | tailscale-android：TS授权URL、三身份优先级与置顶退出回退 | `call@1036`点击后`call@1039`严格模式多义；截图已显示Tailnet置顶。 | 同第7项，保留390×844视口与全部截图。 |
| 10 | tailscale-android：TS-peer测速、缺端口拒选及隧道连接 | `call@318`选择peer、`call@323`抢先count=0；最终折叠按钮在离屏位置，未展开。 | 同第8项；随后由同一真实滚轮流程揭示入口，保留端口/网络/transport_ready及退出检查。 |

四个Windows失败不是“已经滚轮但滚不动”：日志显示在第一次滚轮前就因direction=0抛错。共享`App.kt`已有外层`verticalScroll`，既有Windows邀请成功用例也有有效滚动记录。本轮保留该布局，只增加列语义并修复测试方向计算。真实新布局可达性仍由下一轮Canvas滚轮结果验收。

### 源码改动及共享合同核对

- `geometry.mjs`：先找明确列语义，再以最近可见祖先横向范围限定旧现场；可见邻居和滚轮点都按同一区域选取。37/42px裁剪卡片提供列范围，滚轮落在更高的正文上。整列离屏时只参考列外页面区块，排除另一列。按钮/输入/单选至少露出24px才点击；原Shadow DOM穿透命中、48次上限和连续3次不动失败继续保留。
- `identity.mjs`：首页身份卡以“切换身份/自动选择身份”可见文案区分；选项在身份列表内按完整名称定位。可选状态检查后重新量取几何，每次仍是`page.mouse.click`。若周期同步挡住点击，只在同一弹层仍在时最多尝试3次，记录`identity-selection-pending`；等待可选期间弹层关闭则直接核对首页，最终关闭/账号/置顶断言不可省略。Playwright全组retries仍为0。
- `openDiagnostics`：用折叠或收起按钮的真实语义存在作为就绪条件，再稳定等待并点击，不把临时count=0当作已展开。
- `ConnectionScreens.kt`：仅给左右Column增加“高级诊断区域”“连接状态区域”contentDescription。Row权重、布局尺寸、所有连接回调、grant和媒体参数原样保留。
- `MineScreen.kt`：仅给身份列表Column增加“账号身份同步中/可选择的展示身份”contentDescription。身份选择、禁用条件、账号store及弹层业务回调未改。
- `shared-ui-contract.json`：完整核对40文件，变更恰为上述两文件；逐项确认都是语义修复后更新两个摘要，并增加task80、原始run与Oreach基线说明。其余38个摘要与基线一致。
- `geometry.test.mjs`及fixtures：四项原始trace几何回归，另四项覆盖向上、明确列范围、13px裁剪和整列离屏。新workflow步骤在GitHub的Playwright验收前运行，不计入31组应用交互。
- `verify_qa.py`：新增逐次wheel必须命中Canvas且有足量isTrusted Canvas wheel事件的门禁；指针、键盘、DTO脱敏及31组原门禁继续保留。

### 已完成静态核验

1. 完整artifact字节数、GitHub digest与全部424成员CRC一致；10份trace、截图、ARIA、交互和DTO索引完整。1856个增量DOM快照离线展开。
2. tree-sitter解析57个Kotlin/KTS及12个JavaScript源文件，无ERROR或缺失节点。JavaScript也包含新增云端几何测试；本机未执行Node。
3. `python -B design-preview/scripts/preflight.py`通过：Wrapper校验、40文件共享合同、共源路径、Python AST/JSON、行尾及现有构建约束。
4. 四个spec所有测试标题与HEAD逐项相同，仍为31组；`package_preview.py`及47个指定截图清单、`playwright.config.mjs`、`preview.spec.mjs`、`control-plane.spec.mjs`哈希均与基线一致。每平台47图、双外框图、无skip/flaky通过门禁保留。
5. Python仅对四份真实DOM数据独立复核几何：每项同列可见前驱6、后继0，正确方向向下、轮点x=547.5；新JS函数与8项Node回归的实际执行留在GitHub。
6. 读取原run的31份动作文件，通过新增滚轮证据检查；这只确认原始动作记录完整，不改变其10失败状态。临时文件夹具验证六类拒绝：非Canvas指针、不可信指针、缺键盘、缺滚轮、不可信滚轮、轮点不命中Canvas。
7. 两个共享语义文件以外的commonMain字节摘要未变，App、主题、四导航、FeatureCard、媒体port/store及domain合同均一致。commonTest未改。
8. Python写JSON时产生的CRLF已在交付前归一为LF；原gradlew.bat保留CRLF。限定范围`git diff --check`及UTF-8/无BOM/无尾随空白/末尾换行检查通过。

静态脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-66132b3e/scratch/validate80.py`；结果：同目录`validation80.json`。所有临时文件位于本会话scratch。

### 精确修改文件

以下均相对`C:/Users/HEI/Desktop/MoFo-Remote(2)`，共15个文件；其中新增5个（含本报告）。

1. `.github/workflows/prototype-control2.yml`
2. `design-preview/README.md`
3. `design-preview/shared-ui-contract.json`
4. `design-preview/qa/accounts.spec.mjs`
5. `design-preview/qa/tailscale.spec.mjs`
6. `design-preview/qa/interactions.mjs`
7. `design-preview/qa/geometry.mjs`
8. `design-preview/qa/identity.mjs`（新增）
9. `design-preview/qa/geometry.test.mjs`（新增）
10. `design-preview/qa/fixtures/geometry-46259483299.json`（新增）
11. `design-preview/qa/cloud-evidence-46259483299.json`（新增）
12. `design-preview/scripts/verify_qa.py`
13. `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/ConnectionScreens.kt`
14. `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/MineScreen.kt`
15. `control2/reports/80-prototype-real-interaction-repair.md`（新增）

### 主集成方云端验收交接

先整合两个共享UI文件与预览文件，固定对应Oreach gitlink，再对新提交统一运行；以下仅为交接命令，本轮未触发：

```bash
gh workflow run prototype-control2.yml --repo chenming0v0/MoFo-Remote --ref dev2
gh run list --repo chenming0v0/MoFo-Remote --workflow prototype-control2.yml --limit 5
```

workflow内的关键顺序：

```bash
cd design-preview
python3 -B scripts/preflight.py --require-clean-source
python3 -B scripts/prepare.py
bash ./gradlew --no-daemon --stacktrace wasmJsBrowserDistribution collectPreviewDependencies
python3 -B scripts/package_preview.py stage
cd qa
npm ci --no-audit --no-fund
npx --no-install playwright install --with-deps chromium
cd ..
node --test qa/geometry.test.mjs
cd qa
npm test
cd ..
python3 -B scripts/package_preview.py finish
```

云端验收必须8项几何回归通过、31/31应用测试无失败/skip/flaky，Windows1440×900和Android390×844各47图以及双外框图齐全。重点检查十个原失败、已通过Windows邀请用例从页底回到状态区、身份周期同步时的点击与弹层关闭、TS缺端口拒选和退出。全部动作继续保留真实Canvas指针/滚轮/键盘记录、ARIA、trace与脱敏DTO。

媒体平台port仍未注入；真实媒体申请按钮保持原有不可用提示，TS演示只验证transport_ready/media_ready=false。没有生成媒体成功场景或真实媒体验收结论。整个任务未执行本机App/browser/Playwright/Gradle/npm/Node运行、Git写入或代理联络；本报告与最终回复作为主集成方交接。
