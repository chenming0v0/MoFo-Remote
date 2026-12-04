# 310：原型云端跟进与双端根快照停滞定位

日期：2026-12-02。任务来源：`control2/tasks/310-preview-cloud-followthrough.md`。指定两次运行已完成核验，证据提交已生成；共享根缺陷交主代理修复。当前原型验收仍失败。

## 结论与交付

- push `46717068765`、PR `46717078287` attempt 1 均完成 Wasm 编译，43类259项共享浏览器测试全部通过，failure/error/skip均为0。
- 两轮 Playwright 均为148项实际执行：31通过、117失败、0跳过、0重试。31项是30项资源图集与1项双端外框；117项均在 `qa/final-state.mjs:63` 的 boot 最终状态门禁失败。
- 每轮111张业务命名图产出0张，64组三联产出0组。没有本轮业务原图可审，不能关闭设备/线路视觉验收。已有31张资源/外框图不计入业务图门槛。
- 真实状态证据已将旧设备空态问题定位到双端正式根组件的快照订阅边界：运行态持续更新，页面模型停在启动旧快照。任务明确要求“若实际产品共同源码缺陷，交准确文件/复现给主代理，不越界”，因此保留正确的双快照门禁，交主代理修正 Oreach 两处根订阅。
- 限定证据提交：`5637ecbc2690b85bd8336d103cf37c42bd8b28f9`，标题 `docs: 记录原型双端快照停滞证据`。提交只新增 `design-preview/qa/cloud-evidence-46717068765.json` 与 `design-preview/qa/cloud-evidence-46717078287.json`。使用精确路径 `git commit --only`，提交后工作树干净。
- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-310-preview`；分支 `codex/preview-cloud-followthrough`。父仓本报告已写入，供主代理与证据提交统一整合和推送。

## 实施前方案、HEAD、LF 与 owner

实施前完整阅读任务、CLOUD-ONLY、295/306/309报告，核对307正式共享测试来源，并阅读最新preview入口、适配器、状态观测与QA源码；未发现额外适用AGENTS.md。随后先在本报告记录方案，再建立后续证据索引。

- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；建立工作树时 `dev`/HEAD 为 `fa463810cbedd6a6fc7552cbfb4d2bf3f75eb4f0`，新工作树从该提交建立。
- 独占写集：新工作树 `design-preview/src/**`、`design-preview/qa/**`、`design-preview/scripts/**`；`karma.config.d/**` 仅允许核对既有片段加载所需修正。报告写父仓本文件。
- 根仓 gitlink：`cafb4086ef2068ace0aeb4a100658f2136922ef2`。原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)`、shared/historical合同、资源manifest、workflow、gitlink、Oreach及其它工作树只读。
- 新工作树初始 staged/unstaged diff 为空。写集87个既有文件 CRLF=0、裸CR=0；`git diff --check` 与 cached检查通过。新增JSON最终统一为LF，提交前再次验证。
- 原方案：核验指定run/attempt/SHA与精确artifact的digest/CRC；按真实XML、状态JSON、ARIA和原图定位；仅修有证据的preview问题，正式共同源码缺陷交主代理；保留259/148/111/64、D019/D025和业务时限；限定提交，不推送或dispatch。

## 云端来源与归档完整性

| 项目 | push | PR |
|---|---|---|
| run / attempt | `46717068765 / 1` | `46717078287 / 1` |
| API head SHA | `fa463810cbedd6a6fc7552cbfb4d2bf3f75eb4f0` | `fa463810cbedd6a6fc7552cbfb4d2bf3f75eb4f0` |
| 实际 checkout SHA | `fa463810cbedd6a6fc7552cbfb4d2bf3f75eb4f0` | `bcf2d657afd167c263deeb7b326e5108323f5ee7` |
| artifact ID | `15530357301` | `15531575383` |
| ZIP bytes / 文件数 | `9,521,753 / 1233` | `9,745,715 / 1233` |
| ZIP SHA256 | `c9e9fb127f7b6ce9fae992f3a951fca22d68ed639ee9549d19cce2b4843b888d` | `5e1536c2f8a918f31a18417adfe5b3c9c0275488b2dcb905d04da94950516d49` |
| Gradle | `BUILD SUCCESSFUL in 3m 58s` | `BUILD SUCCESSFUL in 4m 14s` |
| XML / cases / failure / error / skip | `43 / 259 / 0 / 0 / 0` | `43 / 259 / 0 / 0 / 0` |
| Playwright pass / fail / skip / flaky | `31 / 117 / 0 / 0` | `31 / 117 / 0 / 0` |

两份ZIP逐一核对API run/head/expired状态、下载摘要与API digest一致，全部文件CRC通过；Actions checkout日志、failure.json及BUILD-INFO的实际SHA、run、attempt一致。PR合并提交的父提交为main `c773dee7ab91f534d900e286e363cf4190fdb4e2` 与dev `fa463810...`，tree=`e64d0ef9bc14657fc6e561ca21dfe437d3bc4191`，与dev文件树完全一致。

两轮 Oreach commit/gitlink 均为 `cafb4086ef2068ace0aeb4a100658f2136922ef2`。直接从该Git对象逐文件计算的153份commonMain摘要为 `d7893597be5da7d7478cd7acac1fe97ea813d9e340a0e5dc7c3ced4f0c7a7f58`；与两轮shared-source-before、BUILD-INFO快照、共享文件清单和source_files_sha256逐项一致。参考36份原始依赖的静态hash也通过。

两轮BUILD-INFO记录的 `karma.config.d/mocha-timeout.js` SHA256均为 `97c6ce715e5c5525d6f487d228b45c7f814b3af0754ffb02e52972befe760754`，与309片段一致；本轮5项PreviewFinalStateTest与2项PreviewObservationTest全部通过，未出现外层2000ms或内部10秒失败，无须再调时限。

前轮 `46715850306` 的artifact `15526545506` 也重新下载核验：SHA256=`aad208916e1816bf31a3705f990f1a0d3766cb0c557243db43389ab352395cb3`、CRC通过，259项中唯一失败确为multi-profile的Mocha 2000ms。前轮不计入本轮通过数。

本轮精确归档在会话scratch：

- `C:/Users/HEI/.fastctx/world/conversations/codex-c0482c19/scratch/310-46717068765-artifact-15530357301.zip`
- `C:/Users/HEI/.fastctx/world/conversations/codex-c0482c19/scratch/310-46717078287-artifact-15531575383.zip`
- 同目录两份 `310-<run>-artifact-<id>-audit.json` 含1233个文件的逐文件摘要；提交的证据索引保留每轮64个关键文件摘要、样本状态与完整测试类计数。
- 两份attempt1日志ZIP的SHA256分别为 `f65164c0ea01edd5129777a45597ed7d2ada3a3b1cc6416cd9d9b12c5a9ec2e3`、`6096db5318d0158051ca7a1723d02f2a2ed53708482dd99f6ca6c0278286d370`，CRC通过。

## 真实失败证据

两轮各117份正式根状态观测都具有两个独立槽位。其中一个停止变化，另一个持续发布；未凭slot编号预设角色，而按状态时间和历史更新识别停滞槽。234份观测的共同结果：

- 停滞槽的 `tailscale_initialized=false`，持续更新槽为true。
- 持续更新槽的账号、共享投影、手机和桌面设备计数均符合场景：每轮65份0台、44份4台、4份6台、4份2台。停滞槽全部0台。
- 停滞跨度：push为16,066～20,643ms，PR为17,262～20,696ms；每份历史至少5次后续发布中停滞槽内容完全未变。
- 42份success场景/轮中，两profile的真实list各返回2台，持续更新槽收到4台；失败ARIA仍显示“还没有可控设备”。
- 所有117个错误位置都为最终状态等待，业务点击尚未开始。未登录场景同样因TS初始化未传播到另一槽而失败。

push的两份代表性success证据：

| 平台 | 停滞槽 | 持续更新槽 | 页面 |
|---|---|---|---|
| Android | now=`1796151472108`，busy=true，设备0，display=`1`，TS未初始化 | now=`1796151492109`，busy=false，设备4，display=`demo-official`，TS已初始化 | ARIA仍为空态 |
| Windows | now=`1796151288027`，busy=true，设备0，display=`1`，TS未初始化 | now=`1796151308001`，busy=false，设备4，display=`demo-official`，TS已初始化 | ARIA仍为空态 |

解包根为 `C:/Users/HEI/.fastctx/world/conversations/codex-c0482c19/scratch/310-46717068765-artifact-15530357301-extracted/qa/test-results/`。代表目录为 `preview-android-C01-C02-C11-success-正式根与四页面/`、`preview-windows-C01-C02-C11-success-正式根与四页面/`，各含 `demo-dto.json`、`preview-state.json`、`preview-state-history.json`、`failure.aria.yml`。PR对应解包根使用 `310-46717078287-artifact-15531575383-extracted/`，其余结构相同。

## 根因、精确路径与主代理最小修正

1. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopApp.kt`：本轮gitlink第22行使用 `val snapshot by runtime.state.collectAsState()`；实际读取在第24行SideEffect及第27～28行会话/引导内容lambda。委托声明本身没有读取State值，普通设备页的根组合作用域未订阅这个State，后续流更新不能持续触发根SideEffect的 `model.applySnapshot(snapshot)`。
2. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/phone/PhoneShell.kt`：第80行同样使用委托，第86行SideEffect消费；第89行 `snapshot.media` 的组合读取位于 `OreachTheme`/`CompositionLocalProvider` 内容lambda，订阅落在内层作用域，不能使外层SideEffect重新执行。
3. 最小修正：两处根内改为下面的立即读取，保留现有SideEffect、模型、正式状态、会话和引导挂载：

   ```kotlin
   val snapshot = runtime.state.collectAsState().value
   ```

4. 主代理当前Oreach已前进到 `4e87e8d8d58503378e53e4d22c9e65d9f629e328`，DesktopApp加入系统设置接口，委托位置现在为第28行、SideEffect第30行；PhoneShell仍为第80/86行，缺陷仍在。应只改这两条订阅声明，避免覆盖并行的新系统设置/音量工作。本报告的来源判断使用本轮gitlink精确源码。
5. `PreviewFinalStateTest` 在已取得运行态后手工调用 `phone.applySnapshot(value); desktop.applySnapshot(value)`，所以259项全过可证明adapter/store/模型投影链，却未运行实际根重组接缝。主代理应补实际Compose根在首次组合后继续接收状态的回归，再提交Oreach、更新根仓gitlink及来源锁，按新SHA执行完整原链。

预览适配器与正确门禁不需要为该共同源码缺陷打补丁；扩大时间或只检查一个槽都会掩盖本轮已证实的页面停滞。

## 本机验证与交接状态

- 临时 `reproduce_310_snapshot_scope.py` 回放两轮234份真实JSON，检查持续更新槽的设备数、身份、TS、无默认线路和停滞历史；全部通过。
- 同脚本用纯Python作用域依赖模型复现两种情况：委托在副作用/子内容读取时根不重新执行，根直接读取时后续两次状态更新传播到模型。四种双端/修正前后模型检查通过。该验证解释订阅机制，不替代真实Compose修复后的云端运行。
- 临时脚本及结果位于 `C:/Users/HEI/.fastctx/world/conversations/codex-c0482c19/scratch/reproduce_310_snapshot_scope.py`、同目录 `310-snapshot-scope-reproduction.json`。
- 新增两份JSON均重新与原ZIP核对，每轮64个关键摘要、8个样本槽位一致；按套相加的31通过+117失败与原148项manifest完全一致。JSON解析、临时Python AST、LF、staged/unstaged diff检查通过。
- 精确提交仅包含上述两份证据索引。src、scripts、Karma、验收manifest、共享/历史合同、原型资源、workflow和gitlink均与工作树基线相同。
- 没有本机执行构建、Node、浏览器、应用或媒体，没有派生/联系代理、推送或dispatch。父仓仅写本报告；正式共享源码修复和新来源云端复验由主代理接手。
