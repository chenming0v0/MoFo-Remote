# 381：连接前配置的云端实际界面验收入口

状态：实现、静态/内存/mock核验和独立提交完成，完整SHA `a95fd5a93177adfb4a7c76c503c4a1b4a72b1879`，工作树干净。18项Playwright、36张命名截图和9项Kotlin回归均为云端待执行计划。现有根不提供显式远端批准入口，因此浏览器失败页采用已有批准过期夹具，能力拒绝与冻结值隔离由真实S0端口Kotlin测试覆盖；没有把这两种证据混同。

## 基线、owner 与写集

- 父仓 R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；只写本报告，保留父仓WIP。
- 根基线：`781b489d39410e4680f85d90c1e55626cb18534d`。
- 独立根工作树 W：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-381-preconnect-cloud`。
- 分支：`codex/preconnect-cloud-userpath`；负责人为本任务当前执行者，未派生或联系代理。
- Oreach只读来源：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-370-preconnect`；精确HEAD `d36ef91081e3d9287435a6bf4194645047824bd1`，读取和核验时工作区干净。
- 原型只读来源：`C:/Users/HEI/Desktop/MoFo-Remote(3)`；不修改原型。
- 独占写集为新增preconnect QA/辅助清单、独立demo配置fixture和preview测试；现有源码仅小改 `DemoEnginePort.kt`、`DemoMediaPlatform.kt`。
- 375持有的现有QA、reference adapter及workflow、shared-ui-contract、正式Oreach UI/domain和媒体均未写入。父仓只维护本报告。
- 初始 `git diff --check` 通过，相关现有Kotlin/QA为index/worktree LF；九份交付文件均UTF-8/LF、无BOM、CR=0。未改文件按Git attributes后的基线字节核对，已有 `gradlew.bat` 的CRLF保留。

## 实施前方案与依据

已先全文读取381、CLOUD-ONLY、370任务/最终报告、359报告；核对preview README、自动发现配置、evidence/interactions/flows、scope语义定位、demo适配与取证、静态/截图门禁，再先写本报告方案、建立指定工作树，随后修改源码。

原方案：确认370双端实际入口与S0合同；通过demo媒体适配接入正式owner/store；新增scope定位的真实Canvas交互，不改DOM选中态；为可表达的保存/失败恢复/冲突/延迟/布局路径落测试；Python临时脚本核验语法、源码接线、计划、截图和负例；完整复审后只提交自己精确写集。所有应用、编译、浏览器和媒体执行只交云端。

源码确认：正式 `PhoneApp` / `DesktopRoot` 已通过 `engine.mediaPlatform` 注入媒体端口，370组件调用 `UiAction.SaveNextStreamConfiguration → UiRuntime → MediaStore.streamConfigurations → StreamConfigurationStore`。旧DemoMediaPlatform没有配置端口，保存会返回平台未接入，因此必须补端口，不能靠点击或DOM着色冒充保存成功。

## 最终实现与九份交付文件

以下路径均相对于W；报告本身留在父仓，不进入提交。

1. `design-preview/qa/preconnect.spec.mjs`：18项可自动发现的实际用户路径。
2. `design-preview/qa/preconnect-helpers.mjs`：scope定位、真实Canvas点击/码率滑块、owner只读记录与界面文案双重断言、截图侧车。
3. `design-preview/qa/preconnect-plan.json`：由Python AST从spec实际循环展开的18例标题、视口、场景与36张精确截图，附两类Kotlin计划和覆盖边界。
4. `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoEnginePort.kt`：注入独立demo S0配置端口。
5. `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoMediaPlatform.kt`：暴露配置端口；批准核验后begin/submitted；配置拒绝发生在OperationAccepted前时完成无target回收；释放时关闭对应attempt。
6. `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoPreconnectConfiguration.kt`：使用真实 `StreamConfigurationOwner`。普通场景正常保存；`preconnect-saving`首个请求挂起20秒；`preconnect-conflict`由合法竞争保存推进revision，再让owner拒绝旧revision。平台获授权启动时提供明确标记的合成双角色720p30声明，用于真实策略拒绝路径。
7. `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoPreconnectEvidence.kt`：白名单导出next/submitted/attempt/phase/capability，confirmed必须为空。DTO审计统一 `prototype_demo`、`demo=true`、`real_media_evidence=false`。
8. `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/DemoPreconnectConfigurationTest.kt`：7项真实owner/端口回归。
9. `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/DemoPreconnectRuntimeTest.kt`：2项真实双平台模型→UiRuntime→store→owner回归。

现有两个适配器修改合计13行新增、3行删除；其余为独立新增文件。Main.kt和正式根不变；原有批准、零帧、空事件、无音频和禁止远程输入语义保留。

## 实际用户路径

两端各6例，普通视口为Android390×844和Windows1440×900：

- 设备详情→控制→连接确认→展开画质设置；保存120帧偏好后同时断言owner next和正式组件“当前偏好”改变；随后保存超清14000kbps。submitted/confirmed/attempt仍为空，不发连接。
- 自定义码率：从真实标签与保存按钮几何定位28dp轨道，鼠标必须命中Canvas；依次选择2/14/20Mbps。移动草稿不改变owner，点击保存后才写2000/14000/20000kbps。原画始终禁用。
- 冲突：用户保存120时另一个合法保存抢先写60、revision=1；显示真实“配置已更新，请重新选择”；重读不重发；再次用户点击才保存新revision。
- 延迟保存：选中真实可拨号Tailnet线路后保存120；期间偏好保持30，连接与配置项禁用，重复真实点击不多发请求；完成后更新120。20秒延迟可能跨过30秒候选TTL，因此完成后由用户明确刷新线路再核对可连接状态。
- 批准过期失败：先保存120、明确点击连接，现有12秒批准超时产生正式失败页；点击恢复保存720p30/8000，连接次数仍为1；显式重新选线仍不连接；再次点击连接才变为2，仍无批准/平台start/首帧。
- 更换目标：官方工作站保存120后取消，改选家庭主机；来源/目标请求更新，保留next偏好，界面说明能力未知、全部产品候选仍按产品策略可选；不多发保存或连接。这个浏览器用例不声称已经提供旧会话能力证据。

另6例覆盖390×844、844×390、960×640 × Dark/Light：展开、保存、原画禁用、恢复/连接/取消按钮经真实滚轮可达、收起后选项消失；每例展开与收起各取证。

复用原有 `capture`，每张图仍有 `.aria.yml`、`.metadata.json` 和BUILD-INFO来源绑定；另添 `.preconnect.json`，记录同一时点的owner只读状态、配置DTO轨迹与该弹层ARIA。没有直接调用Compose语义动作、直接改DOM状态或从浏览器脚本写业务结果。

## Kotlin云端必需类

| 类（包 `io.github.chenming0v0.oreach.preview`） | 用例数 | 覆盖 |
| --- | ---: | --- |
| `DemoPreconnectConfigurationTest` | 7 | 合法与越界预算/原画、真实revision冲突、延迟前后状态、120拒绝后默认恢复与显式新begin、submitted隔离/无confirmed、旧能力目标/来源/确认入口隔离、实际DemoMediaPlatform授权拒绝与失败释放/后续零帧submitted |
| `DemoPreconnectRuntimeTest` | 2 | 两端正式模型的实际Save动作经UiRuntime/store/owner；冲突重读不重试；保存期间busy/不提前选中/无重复派发；没有connect、start、interrupt、release副作用 |

这9项通过现有wasmJsTest源集发现。370的3类14项commonTest仍按370报告纳入主集成合同；不以本任务替代它们。

## 静态验证、负例与复审

临时文件都在 `C:/Users/HEI/.fastctx/world/conversations/codex-7973e1e8/scratch/`：

- `validate_381_preconnect.py` / `381-static-memory-validation.json`：297项检查通过。使用已有Python tree-sitter解析6份Kotlin和2份MJS，语法错误0；核对实际UiAction/store/owner接线、批准先于begin、busy禁用、滑块几何依据、零帧/无confirmed、无浏览器状态伪造、九文件hash和写集。
- 同脚本从JS AST按真实循环/条件展开18例和36张唯一截图，并逐项与 `preconnect-plan.json` 比较。内存回放覆盖双端保存、30声明拒绝120、恢复不改冻结attempt、未释放不能begin、显式新begin、revision冲突、预算边界。
- 门禁mock只在scratch生成明确标记的假文件，验证新增计划与旧计划合并为166/147；遗漏新用例、旧用例失败、重试成功、缺图、缺侧车和源码漏套件均被拒绝。mock文件不作为运行或截图证据。
- `validate_381_integration.py` / `381-integration-validation.json`：只在Python内存投影主集成必要的构造签名检查与manifest增量；原型36文件hash、165份正式共享来源、14处入口、53个可发现共享/preview类、166项计划检查通过。
- 原始 `static_qa.py --source-root <只读370树>` 当前会被旧构造签名字面量拦截，更新该检查后还需追加新suite的精确集合；没有宣称当前未接线合同直接通过。
- 14项既有Python回归（test_verify_suite/test_qa_contract）通过。旧148交互、111业务命名截图和64组三联图的文件及门槛未修改；参考adapter、workflow及正式Oreach来源未改。
- 已逐项复审浏览器路径和端口生命周期；修正测试中的Long断言类型，批准前平台负例使用实际Tailnet来源；预算以kbps只换算一次。`git diff --check`通过。

上述均为Python/源码核验。Kotlin类型检查、Compose运行、实际Playwright结果和截图视觉验收必须由整合提交在云端执行。

## 主集成所需精确接线

精确可审阅补丁：`C:/Users/HEI/.fastctx/world/conversations/codex-7973e1e8/scratch/381-main-integration.patch`，未应用到任何工作树。它仅建议四处既有文件变化：

1. `design-preview/qa/acceptance-manifest.json`：在 `tests_per_suite` 追加 `"preconnect.spec.mjs": 18`；把新文件 `qa/preconnect-plan.json.required_app_screenshots` 的36项原样追加，保留原111项。总数166交互、147业务图，64三联不变。完整标题/图名/视口以新plan为精确清单。
2. `design-preview/scripts/legacy_contract.py:115`：构造签名检查由 `internal val mediaPlatform = DemoMediaPlatform(tailnet)` 改为 `internal val mediaPlatform = DemoMediaPlatform(tailnet, DemoPreconnectConfiguration(scenario))`；不删除其他批准与零媒体合同。
3. `design-preview/scripts/test_qa_contract.py:119`：业务图精确总数由111增至147，保留原其他断言。
4. `design-preview/scripts/verify_matrix.py:82`：在既有preview必需类集合追加 `DemoPreconnectConfigurationTest`、`DemoPreconnectRuntimeTest`；原正式commonTest必需类集合保留，370三类按其报告加入。

主集成还需将Oreach gitlink指向包含精确d36实现的已提交来源，随后在同一整合根SHA执行原云端编译、wasmJsBrowserTest、Playwright和取证门禁。Playwright自动发现无需改配置或workflow。README如同步数字，使用166/147/64。

## 能力拒绝浏览器路径的接线缺口

当前 `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/Main.kt:59` 直接挂正式两端根，没有远端演示批准入口。虽已有 `DemoTailnetPeerPanel.kt:19` 的 `DemoTailnetPreview` 与 `DemoEnginePort.kt:20–21` 的待审状态/显式决定，但 `scripts/verify_contract.py:57` 明确禁止把旧伙伴面板重新塞回通用正式根。不能通过自动批准或浏览器调用 `decideAsDemoPeer` 绕过。

主集成若要追加真实“合成能力拒绝→失败页恢复→再次授权→Submitted”浏览器路径，应在独立、明确命名的配置验收场景中接入显式演示伙伴批准按钮，限定Main的该场景分支，并同步该分支的合同；普通场景继续直达正式根。批准入口需经真实Canvas点击调用已有 `decideAsDemoPeer`，随后由ConnectionStore交接授权、DemoMediaPlatform触发已实现的S0拒绝/回收流程。首次120拒绝后恢复30仍须第二次连接和第二次批准；检查submitted留存120直到新begin，confirmed始终为空。该接线涉及本任务写集之外的根入口/合同，因此交主集成，不增加跳过用例凑数。

真实硬件120FPS、编码/解码实际回执、首帧与吞吐仍属于真实媒体云端验收；本任务所有demo证据明确false。

## 提交与交付

- 完整SHA：`a95fd5a93177adfb4a7c76c503c4a1b4a72b1879`。
- 标题：`test: 增加连接前流配置云端用户路径`。
- 分支：`codex/preconnect-cloud-userpath`；父提交严格为 `781b489d39410e4680f85d90c1e55626cb18534d`。
- 使用九条精确路径 `git commit --only --file <scratch说明> -- <paths>`；9文件，981行新增、3行删除。父仓报告单独保留，不包含其他任务文件。
- 提交后逐文件确认Git blob与工作树字节及静态验证SHA256完全一致；staged/unstaged干净，提交diff空白检查通过，只读Oreach仍为精确d36且干净。
- 提交核验记录：`C:/Users/HEI/.fastctx/world/conversations/codex-7973e1e8/scratch/381-committed-source-validation.json`。

全程未本机运行Node/npm/浏览器/应用/Java/Gradle/cargo/rustfmt/FFmpeg/媒体，未构建子模块，未派生/联系代理，未push/dispatch/cancel，未执行clean/reset--hard/rm-rf。
