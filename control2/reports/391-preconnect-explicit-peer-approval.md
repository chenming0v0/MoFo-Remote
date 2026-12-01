# 391：显式伙伴批准后的能力拒绝与默认恢复

状态：授权写集内实现与静态/内存/mock核验已提交，完整SHA `9b12fdd5d03bbca104f4164129339a52e0125f7e`，独立工作树干净。新增2条浏览器路径、10张截图计划和3项Kotlin回归。当前正式gitlink存在重连错误生命周期阻塞，真实浏览器链路尚未通过；越界修复已作为精确未应用补丁交主集成。

## Owner、基线与边界

- Owner：当前任务执行者 codex-98b02c85；不派生、不联系其他代理。
- 父仓 R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`，只写本报告，保留现有 WIP。
- 精确根基线：`801a7014ba21d607b4d8c505d782eb408885b517`。
- 指定工作树 W：`R/.temp/agent-worktrees/root-391-peer-approval`；分支 `codex/preconnect-peer-approval`。
- Oreach 只读来源：根基线 gitlink `f0e76a14ca2ba02813cda5e985ea3d4d840595e2`，含 370。父仓 Oreach 当前 checkout 已前进到 `807d3ba5a85971163fe15770aff35cdd938b21a2`，不移动它；读取精确 gitlink 的提交内容并为静态检查提供独立的只读来源。
- 原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读；375 的其他 QA、reference adapter、workflow、shared-ui-contract 不进入写集。
- 已全文读取任务391、CLOUD-ONLY、381/390任务与报告，并检查 Main、旧显式伙伴面板、DemoTailnet、配置端口及现有 preconnect 路径/根合同。初始 `git diff --check` 通过，现有授权修改文件 index/worktree 均为 LF；新增文件使用 UTF-8/LF、无 BOM。

## 实施前方案

1. 从精确根基线建立指定独立工作树，核对 Oreach gitlink、父提交和空 diff；先确认实际正式模型、UiAction、ConnectionStore、MediaStore 和 S0 owner 的失败/释放语义。
2. 仅在 Main 的 `scenario == "preconnect-approval"` 分支挂独立 `DemoPreconnectPeerPanel`，保留正式 PhoneApp/DesktopRoot。面板持续明确演示身份，批准按钮以本次待审 session 调用已有 `engine.decideAsDemoPeer`；不自动批准、不新建业务运行时。
3. 在现有 preconnect spec 追加两端用户路径：保存120 → 显式选线/连接 → 第一次真实 Canvas 批准 → 合成720p30能力拒绝 → 失败页恢复30/8000 → 显式重新选线/连接 → 第二次真实批准 → Submitted/等待首帧。检查恢复保存保留旧 submitted120，关闭释放发生在新 begin 前，两次批准对应不同 session/generation，confirmed=null、frames/audio=0；追加截图和只读证据。
4. 新增必要 preview Kotlin 回归，使用真实双端模型、UiRuntime、端口/owner；覆盖完整释放、重复/旧/非法会话批准和缺少第二批准的反例。必要 fixture 与测试均写在新测试文件中。
5. 只增补明确场景的根合同、preview 必需类、精确计划/图名及对应总数/README。保持既有166交互、147业务图与64组三联的集合和顺序；若越界依赖存在，报告精确集成片段。
6. 使用临时 Python 静态解析、JS 计划展开、内存生命周期复现与门禁 mock，核对授权先于 begin、失败回收、旧批准失效、来源绑定、文件写集和 LF。运行相关现有 Python 门槛。Kotlin/Compose/Playwright 实际执行只列为同 SHA 云端待验。
7. 复审最终 diff，使用精确路径 `git commit --only`，提交英文前缀、中文专业标题与详细正文；报告完整 SHA、文件、用例标题/计数/图名、静态验证和云端待验。

## 精确独占写集（相对 W）

- `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/Main.kt`：只增加命名场景分支。
- `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoPreconnectPeerPanel.kt`：新增独立演示批准面板。
- `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/DemoPreconnectApprovalTest.kt`：新增真实模型/端口回归。
- `design-preview/qa/preconnect.spec.mjs`
- `design-preview/qa/preconnect-helpers.mjs`
- `design-preview/qa/preconnect-plan.json`
- `design-preview/scripts/verify_contract.py`：仅明确场景合同增量。
- `design-preview/scripts/legacy_contract.py`：仅在明确场景合同确需时增加检查。
- `design-preview/scripts/verify_matrix.py`：追加新 preview 必需类。
- `design-preview/qa/acceptance-manifest.json`：保留旧集合，追加新用例计数与图名。
- `design-preview/scripts/test_qa_contract.py`：只更新精确业务截图总数。
- `design-preview/README.md`：场景说明、精确数量及同 SHA 云端验收要求。

本机禁止 Node/npm/浏览器/应用/Java/Gradle/Cargo/rustfmt/FFmpeg/媒体；不 push/dispatch/cancel，不 clean/reset --hard/rm -rf。


## 最终实现与精确交付

实际提交11文件；预留的 `legacy_contract.py` 无需修改。

- `design-preview/README.md`
- `design-preview/qa/acceptance-manifest.json`
- `design-preview/qa/preconnect.spec.mjs`
- `design-preview/qa/preconnect-helpers.mjs`
- `design-preview/qa/preconnect-plan.json`
- `design-preview/scripts/test_qa_contract.py`
- `design-preview/scripts/verify_contract.py`
- `design-preview/scripts/verify_matrix.py`
- `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/Main.kt`
- `design-preview/src/wasmJsMain/kotlin/io/github/chenming0v0/oreach/preview/DemoPreconnectPeerPanel.kt`
- `design-preview/src/wasmJsTest/kotlin/io/github/chenming0v0/oreach/preview/DemoPreconnectApprovalTest.kt`

Main只增加 `scenario == "preconnect-approval"` 的明确分支。普通场景继续直接挂正式PhoneApp/DesktopRoot，图集入口优先级不变；移除新分支后Main逐字等于根基线。新面板只收集既有 `demoPeerRequest`，有待审session才启用按钮，真实点击调用既有 `engine.decideAsDemoPeer(id, true)`。页面始终显示“演示验收 · 连接前伙伴批准”和“合成 720p30 能力 · 无真实画面或声音”；伙伴栏与正式弹窗分别布局，无新UiRuntime、无自动批准。

两端新增路径完整编写为：保存120 → 收起设置 → 明确刷新并选择Tailnet线路 → 点击连接 → 第一次伙伴按钮批准 → 真实S0合成720p30策略拒绝 → 正式失败页显示实际错误 → 显式恢复30/8000 → 原submitted120与attempt保留 → 重新选线/连接 → 等待至少两次真实pending查询仍无新begin/start → 第二次伙伴按钮批准 → Submitted/等待首帧 → 点击取消并完成第二次释放。

断言核对两次真实session不同、authorization generation递增；第一批准先于begin/rejected，interrupt与cancel先于release，closed先于第二begin；恢复保存不改旧冻结值，新begin才采用revision2的720p30/8000。两次批准之外没有control_plane/tailnet_media accept请求。所有配置confirmed=null，真实DemoMediaPlatform快照frames/audio=0，事件为空，没有将demo计作媒体证据。

截图沿用真实Canvas点击、滚轮、scope定位和原ARIA/metadata/BUILD-INFO来源绑定，并给该明确场景的 `.preconnect.json` 增加批准/回收/媒体快照轨迹。旧18例正文只增加公共导入，原用例内容、标题、视口和主题保持；其他QA和reference文件逐字节核对不变。

## 精确场景、计数与图名

- URL场景：`app.html?platform=android&scenario=preconnect-approval&theme=Dark&framed=1&motion=still`，Windows只将platform改为windows。
- 页面场景标题：`演示验收 · 连接前伙伴批准`。
- 新增Windows：1440×900、Dark；新增Android：390×844、Dark。
- preconnect套件由18增至20例、36增至46图；全套由166增至168交互、147增至157业务图，64组三联完整保留。
- 原381的390×844、844×390、960×640 × Dark/Light展开/收起用例保留；旧298等原用例所在其他QA未改。精确AST清单在 `design-preview/qa/preconnect-plan.json`。

用例：`windows C05 显式伙伴批准拒绝120并恢复30后二次批准等待首帧`

- `windows-preconnect-approval-first-pending.png`
- `windows-preconnect-approval-rejected-120.png`
- `windows-preconnect-approval-default-restored.png`
- `windows-preconnect-approval-second-pending.png`
- `windows-preconnect-approval-submitted-30.png`

用例：`android C05 显式伙伴批准拒绝120并恢复30后二次批准等待首帧`

- `android-preconnect-approval-first-pending.png`
- `android-preconnect-approval-rejected-120.png`
- `android-preconnect-approval-default-restored.png`
- `android-preconnect-approval-second-pending.png`
- `android-preconnect-approval-submitted-30.png`

以上十张均为待云端生成的命名图，未产生本机浏览器截图。

新增必需类 `io.github.chenming0v0.oreach.preview.DemoPreconnectApprovalTest` 共3项：

1. `androidExplicitApprovalRejects120AndRequiresSecondApprovalAfterRestore`
2. `windowsExplicitApprovalRejects120AndRequiresSecondApprovalAfterRestore`
3. `staleDuplicateUnknownAndUnapprovedSessionsCannotStartOrReviveMedia`

前两项使用真实两端模型→UiAction→UiRuntime→ConnectionStore/MediaStore→DemoEnginePort/DemoMediaPlatform/S0 owner；委托包装仅记录调用。覆盖恢复前后冻结值、两次批准、完整释放、零帧无confirmed，并保留“第二次等待首帧不能仍fail”的断言。第三项使用真实Tailnet与媒体端口，检查非法session、旧授权、重复批准、未interrupt释放、未回收重启、缺第二批准和关闭后复活反例。原9项配置preview回归保留，共12项配置相关Kotlin计划。

## 静态验证与复审结果

- 临时目录：`C:/Users/HEI/.fastctx/world/conversations/codex-98b02c85/scratch/`。
- `validate_391.py` / `391-static-memory-validation.json`：298项检查通过，包括源码写集、UTF8/LF、Tree-sitter Kotlin/JS解析、Python AST、真实JS循环展开、旧集合保留、显式批准顺序、内存生命周期、旧错误反例与门禁mock。五份Kotlin/JS文件无语法ERROR；三份修改的Python可解析。
- `static_plan_391.py`：通过已存在的Python Tree-sitter库展开实际JS，不运行Node。20例/46图与plan逐项一致，新增2例/10图准确追加manifest。
- `static_qa.py --source-root <scratch>/oreach-f0-readonly` 通过：36份原型快照hash、165份正式共享文件、14处入口、54个可发现共享/preview测试类、168项计划。共享摘要：`763dec39bdc4449910302826ec954e18c9c982875c06375e41c0531c94f6695c`。
- `verify_clean_tree`确认精确f0e76a1的commonMain文件集与Git blob逐字节一致，工作区干净。最初只读引用的 `.local/wt/and` 被其他任务正常推进后，已改用scratch中的独立detached源码快照；其commonMain/commonTest与f0未发现差异，后续核验固定精确SHA。
- 原 `test_qa_contract.py` 8项、`test_verify_suite.py` 6项通过，共14项。临时文件均定向scratch。
- 门禁mock确认：缺新增用例、旧例失败、重试成功、缺新图、缺metadata、新必需Kotlin类缺XML均拒收；通用批准入口、自动批准副作用、无待审仍启用按钮的合同负例拒收。mock字节明确写为 `MOCK-NOT-A-SCREENSHOT`，不进入交付截图。
- `git diff --check`通过，11份文件UTF-8/LF无BOM、CR=0。原workflow/shared-ui-contract、legacy_contract、其他QA、reference与正式Oreach未改。
- 以上通过的是静态/内存/mock与Python门禁；Kotlin类型编译、3项新回归和实际Canvas点击/截图均未运行。

## 阻塞与待主集成精确片段

当前gitlink的两个实际问题经源码和Python内存推演复现，新增验收不会绕过：

1. **第二次连接锁定第一次失败。** `domain/MediaStore.kt:133` 在释放时保留 `notice`；`ui/integration/UiActions.kt:114` 的新显式Connect分支不清理它。`ui/integration/UiModelProjection.kt:63` 将旧media.notice投影为失败，`ui/phone/PhoneModel.kt:342` 与 `ui/desktop/DesktopModel.kt:570` 使用 `fail = fail || ...` 锁定该状态。第二次批准虽能使平台达到Submitted/WaitingForFrame并清空媒体notice，新弹窗的fail仍为true。新浏览器在第二次pending或最终等待首帧断言处会拦截，两个Kotlin生命周期回归也保留最终失败断言。
2. **手机失败原因被回收取消覆盖。** `ui/phone/business/PhoneRouteModals.kt:198` 优先显示connection.notice。平台拒绝后，正常回收cancel的终态轮询会写入“操作已取消”，遮住media.notice中的原始unsupported；桌面已有媒体错误优先。手机新用例要求显示实际能力错误，因此不接受取消提示替代。

任务明确禁止写正式UI/domain，以上三处只能交主集成合并。建议在新的明确Connect完成所有校验后、发起新连接前清理已释放会话的notice，保留S0的旧submitted/attempt；并让手机优先显示原媒体失败。建议补丁保存于：

`C:/Users/HEI/.fastctx/world/conversations/codex-98b02c85/scratch/391-main-integration.patch`

已对精确f0源码 `git apply --check` 通过，并对内存应用后的三份Kotlin做静态解析；**未应用到任何Oreach工作树，也未执行Kotlin验收**。完整片段保存在报告内，避免依赖临时文件：

```diff
--- a/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt
+++ b/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt
@@ -70,6 +70,13 @@
                 stop(); throw cancelled
             } catch (error: Exception) { fail(error); stop() }
         }
+    }
+
+    /** 新的显式连接已通过前置校验；保留旧流配置诊断，只清理已释放会话的错误。 */
+    internal fun prepareNextStart() {
+        val current = mutable.value
+        check(!current.retainsResources)
+        mutable.value = current.copy(notice = null)
     }
 
     fun detach() {
--- a/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt
+++ b/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiActions.kt
@@ -112,6 +112,7 @@
             route.source != RouteSource.Tailscale && route.profileId != action.device.profileId -> UiResult.Unavailable("线路与目标账号来源不一致")
             route.source == RouteSource.Tailscale && action.device.profileId != TAILSCALE_IDENTITY -> UiResult.Unavailable("请选择 Tailscale 来源的目标")
             else -> {
+                media.prepareNextStart()
                 sessionMode = action.mode
                 connections.selectRoute(route.id)
                 connections.connectTarget(action.device.id, SessionPurpose.RemoteControl, true, route.id)
--- a/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneRouteModals.kt
+++ b/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/business/PhoneRouteModals.kt
@@ -195,7 +195,7 @@
                 }
             }
             DialogRow("实际状态", snapshot.connection.activity ?: snapshot.media.phase.label.takeIf { snapshot.media.authorization != null } ?: snapshot.connection.phase.label)
-            ErrorText(modal.error ?: snapshot.connection.notice?.message ?: snapshot.media.notice?.message)
+            ErrorText(modal.error ?: snapshot.media.notice?.message ?: snapshot.connection.notice?.message)
             if (modal.fail) PreconnectStreamConfiguration(stream, failed = true, enabled = !modal.pending)
             if (modal.pending) WaitingBox(if (modal.cancelling) "正在停止连接并释放媒体资源…" else "正在停止旧会话并重新查询…")
         }
```

主集成应复审并补足正式生命周期相关回归，更新Oreach gitlink；当前任务不联系或派生代理。

## 同SHA云端待验与交付状态

当前提交只交付独立验收入口、完整失败检测路径和精确计划，不标记真实UI通过。云端应对同一根SHA及其gitlink运行既有preflight、wasmJsBrowserDistribution、wasmJsBrowserTest、全部168项Playwright、157图/64三联与来源/脱敏门禁；不得仅运行新增2例替代旧集合，不得跳过当前失败断言。若直接验收当前gitlink，保留上述阻塞的真实失败产物；主集成修复后需以更新的同一整合SHA重新执行并审图。

全程仅源码、Git和Python静态/文件/内存/mock；未在本机运行Node/npm/浏览器/应用/Java/Gradle/Cargo/rustfmt/FFmpeg/媒体，未push/dispatch/cancel，未派生或联系代理，未clean/reset --hard/rm -rf。父仓只写本报告。


## 提交收据

- 完整SHA：`9b12fdd5d03bbca104f4164129339a52e0125f7e`。
- 父提交：`801a7014ba21d607b4d8c505d782eb408885b517`；分支 `codex/preconnect-peer-approval`。
- 标题：`test: 增加连接前显式伙伴批准验收场景`。
- 精确11路径 `git commit --only --file <scratch>/391-commit-message.txt -- <paths>`，543行新增、20行删除；报告只留父仓。
- 提交后工作树与index干净，11份提交blob逐字节等于最终工作文件及298项验证记录的SHA-256。`git show --check`通过；Oreach gitlink仍为精确f0e76a1，未混入其他任务内容。
- 收据：`C:/Users/HEI/.fastctx/world/conversations/codex-98b02c85/scratch/391-committed-source-validation.json`。
- 当前SHA的Kotlin/浏览器/实际截图仍为云端待验，并保留正式错误生命周期阻塞。不得将本报告的静态通过或计划截图数量标作实际UI通过。
