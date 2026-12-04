# 436：固定候选真实云端 UI 验收与编译修复

状态：四个固定云端运行已取证；根构建修复已提交，公共输入测试的最小 delta 已准备。当前 UI 云端验收未通过，新提交待父整合后以新固定 SHA 复验。本候选没有 XML 或 PNG，原型截图对比尚未执行到。

## 实施前方案、owner、基线与换行

- Owner：`codex-d2feb35b`，独立执行。
- 已全文读取436任务、CLOUD-ONLY、432完整MD/JSON、423/425/426报告及任务，核对420/428背景、433实际首流输入变更、根构建及正式验收入口。
- WR：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-436-ui-cloud`；分支`codex/ui-followup-cloud`；固定基线`dcc2a3901e8f44a65fd2a65dbdfeb6b52f7d3b11`。
- WO：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-436-ui-cloud`；分支`codex/ui-followup-compile`；固定基线`b6646467d70076b002da774a97a99b7ef2e5a03d`。
- 初始两树index/worktree干净，diff --check及暂存检查通过；根gitlink精确为上述Oreach，WR子模块保持未初始化。
- 两个构建文件为UTF-8/LF，无BOM或CRLF差异；全部2406份已跟踪普通文件的初始摘要已记录。除两个根构建文件外，其余源文件字节保持。
- P：`C:/Users/HEI/Desktop/MoFo-Remote(3)`，只读；36份原型引用文件与固定reference manifest逐份摘要匹配。
- S：`C:/Users/HEI/.fastctx/world/conversations/codex-d2feb35b/scratch`。后文S为该绝对路径；基线收据`S/436-baseline.json`。

正式改动前已在本报告落方案：先锁定自动运行并读实际失败、完整日志/源码；通过临时Python复现源绑定依赖关系及拒绝条件；只修写集内现实阻断；保持全部来源校验、168交互、157业务图、64组三联；最后精确提交、核干净状态并交付原始证据。新补丁由父统一整合和推送。

写集：WR的design-preview构建及来源校验、必要UI接线、accessibility专用测试/fixture与Demo批准夹具；WO的commonMain ui/phone、ui/desktop、ui/theme、ui/session及对应组件测试。公共domain/currentstream/input桥、平台/engine/来源锁/workflow、QA定位器/断言/像素阈值保持。

## 当前候选的真实云端结果

全部为自动触发的attempt 1，已完成为failure；无dispatch、rerun或cancel。

| 仓库/事件 | run | 实际checkout | 结果 |
|---|---|---|---|
| 根push | [46773847992](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46773847992/attempts/1) | `dcc2a3901e8f44a65fd2a65dbdfeb6b52f7d3b11` | 依赖图构建时发现来源校验与主编译循环 |
| 根PR | [46773857315](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46773857315/attempts/1) | `415501915e56e266105faee0743b233ec3443860` | 相同循环 |
| Oreach push | [46773842261](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46773842261/attempts/1) | `b6646467d70076b002da774a97a99b7ef2e5a03d` | 生产编译完成，测试源码第57行类型推断失败 |
| Oreach PR | [46773847486](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46773847486/attempts/1) | `5c6d0537ddc587a8f7f4ce903eacf4c343678e86` | 相同测试编译错误 |

API head分别精确为固定根/Oreach SHA。两个PR的commit API tree与固定候选本地Git tree独立匹配：根`370d736a0c55bd4b10659d9d32c53afbf8df6c00`，Oreach`9823b8041f5f16217238c6a6a1fdb2b990e56472`；PR证据仍按实际合并提交记录。两根checkout日志均确认子模块`b6646467d70076b002da774a97a99b7ef2e5a03d`。

本候选实际完成：根两run均通过31项几何/语义夹具回归、65项Python门禁、wrapper/36份参考/178份共享文件及14处入口检查；Oreach两run均通过73图标/134路径核验及14项素材回归。Oreach的固定NDK 28.2.13676358均安装成功，`:app:compileKotlinDesktop`、`desktopMainClasses`及`desktopJar`完成，旧CurrentStreamControls同名错误已消失。

实际执行边界：根在任务图阶段失败，尚未执行Kotlin/Wasm编译；Oreach在`:app:compileTestKotlinDesktop`失败，尚未执行desktopTest。四run的实际Kotlin XML共0份、已执行Kotlin用例0项；失败/错误/跳过计数无XML可统计，不能称零失败通过。Playwright运行结果、BUILD-INFO及PNG均为0。

## 已提交的根构建修复

提交：`c70181280dddb332893121cb5cf4482d683c7ef1`，标题`fix: 按编译阶段拆分预览来源校验`；父提交`dcc2a3901e8f44a65fd2a65dbdfeb6b52f7d3b11`。

真实根因：两个181行gradle.log均显示`compileKotlinWasmJs → verifyComposeWebSemantics → compileKotlinWasmJs/wasmJsMainClasses`。Gradle v9.7.0固定提交`3defbfc59d757b873d787b2261de5c7f8a00970a`的`LocalFileDependencyBackedArtifactSet.java:187`无条件传递文件依赖的buildDependencies；组件筛选只在读取内容阶段生效。Kotlin 2.4.21的`KotlinCompilationAssociator.kt:45`将main.output.classesDirs接入测试配置，该目录绑定主编译任务和生命周期类任务。此前单一校验任务同时消费main/test，因而主编译等待自己的产物。

方案和实现：

1. `design-preview/build.gradle.kts:76`：真实配置名改以main/test为key传递，继续由实际Kotlin编译对象提供，不在独立脚本引入插件类型。
2. `design-preview/compose-web-verification.gradle.kts:39`：按main/test分别注册来源校验。主编译只依赖main校验；测试校验保留测试类路径的真实主编译依赖，测试编译通过原统一入口要求两份校验完成。
3. 原`verifyComposeWebSemantics`入口保留。版本锁、外部UI组件筛选、sources JAR/listener/KLIB文件名与SHA256、制品唯一性、全部任务输入均保持；不复制依赖配置或删除真实文件生产依赖。

| 修改路径 | 行数 | SHA-256 |
|---|---:|---|
| `design-preview/build.gradle.kts` | 91 | `d25ea22cf8d3b7c75d06b65de81ecf691fc3fe7d24ded48b7067e66e3a62e515` |
| `design-preview/compose-web-verification.gradle.kts` | 80 | `33b0fd778c25afebd769116c8ece6c664a985dd1d4eee67a1a3a687746b84569` |

精确git add与commit --only完成；提交后两工作树/index干净，文件与Git blob逐字一致、UTF-8/LF及diff --check通过。WO没有新提交，根gitlink保持固定基线。required_test_classes增量：`[]`。

根mbox补丁：`C:/Users/HEI/.fastctx/world/conversations/codex-d2feb35b/scratch/436-root-ui-cloud.patch`，7484 bytes，SHA-256 `96765ef228c67307759ddf7fe05a31cb2cb8bfa1e8d54bb69fb77e1731fd4d73`。补丁在独立临时index从固定基线实际应用，生成tree`afb9304205f7601629d1afb8aa4a030080e40b3f`与提交tree一致。收据：`S/436-commit-receipt.json`。

## 公共输入测试阻断与未应用的最小delta

实际文件：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-436-ui-cloud/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/CurrentStreamInputQueueTest.kt:57`。

两Oreach run完整348行构建日志均报告`TYPE_INFERENCE_ONLY_INPUT_TYPES_ERROR`。`actions`声明为`MutableList<UiAction>`，预期列表仅含单例`UiAction.Stop`时，assertEquals的泛型推断失败。

```diff
-        assertEquals(listOf(UiAction.Stop), f.actions); assertTrue(f.batches.isEmpty())
+        assertEquals(listOf<UiAction>(UiAction.Stop), f.actions); assertTrue(f.batches.isEmpty())
```

该公共输入队列测试位于ui/integration，超出436的组件及对应测试写集，因此正式源未改、未提交。建议显式指定列表元素类型，保持4项测试以及只派发一次Stop、顺序、无输入发送全部断言。临时Python模型核对空列表、重复Stop、额外输入仍被拒绝；git apply --check通过。该建议尚未实际Kotlin编译。

补丁：`C:/Users/HEI/.fastctx/world/conversations/codex-d2feb35b/scratch/436-owner-input-test-minimal.patch`；SHA-256 `ceb2203ef21103cd1f5cd373457f485cedad40baac3cd94b02261c6a17ea3ac0`。收据：`S/436-owner-input-test-delta.json`。由父在公共输入测试写集处理，无需改公共输入生产逻辑。

## 原始产物、日志与源码绑定

| 原始artifact | run | API/实际大小 | API/实际SHA-256 | CRC |
|---|---|---:|---|---|
| 15554815600 | 46773847992 | 11963 bytes | `26793d23e641d1854c41529d6d98e618e16f40745af0e553d0fb748896907c40` | 通过 |
| 15554100595 | 46773857315 | 11963 bytes | `a6ccf5734b4db465b4a028ef2df0d7ca8f6e245fa24e4310018e3a5fac64d2c0` | 通过 |

两份根归档均只有build/diagnostics下的failure.json、gradle.log、shared-source-before.json；failure身份匹配run/attempt/实际checkout。178份共享文件全部匹配WO固定源，聚合SHA-256为`083d050ec54265e4815e9d3b9071ad6b63c6840bcb802319343a93a97834dc96`。Oreach artifact API均为空，上传日志明确无测试结果文件。

各run原始目录（均在S下，目录中有attempt/jobs/artifacts API、logs.zip及逐文件摘要）：

- `C:/Users/HEI/.fastctx/world/conversations/codex-d2feb35b/scratch/436-root-push-46773847992-attempt-1`；原始logs.zip SHA-256 `ee9fced7edcb70370e0b6a275cd40a5958db322496d899097dbc7ca312f2c593`。
- `C:/Users/HEI/.fastctx/world/conversations/codex-d2feb35b/scratch/436-root-pr-46773857315-attempt-1`；原始logs.zip SHA-256 `93c67007566c4fb4f648493d536f909db61ab754dcde2e17f1ee47d151f68189`。
- `C:/Users/HEI/.fastctx/world/conversations/codex-d2feb35b/scratch/436-oreach-push-46773842261-attempt-1`；原始logs.zip SHA-256 `5dd31decc07b566573ccdb41592981cdbef97852024689109350d680d2d8d878`。
- `C:/Users/HEI/.fastctx/world/conversations/codex-d2feb35b/scratch/436-oreach-pr-46773847486-attempt-1`；原始logs.zip SHA-256 `a2bcf73faca049a86227e01d2a65dcc41627c5548f581f7e77b5d84d8c3d792f`。

关键定位：根push的`artifact-15554815600/build/diagnostics/gradle.log:27`；根PR的`artifact-15554100595/build/diagnostics/gradle.log:27`；Oreach push的`logs/shared-ui/9_Compile shared UI and run state tests.txt:129`，PR同名文件`:128`。

完整证据索引：`S/436-evidence-index.json`；66项来源核验与逐方法待验清单：`S/436-cloud-evidence.json`。实际XML没有生成，源清单单独记录61类、365共享+27预览=392方法，其中CurrentStreamInputBarrierTest为7项，包含433新增两项；所有方法当前状态均为not_executed。该计数是新候选源清单，不是执行通过数。

## 本机验证与截图状态

- `S/validate_436_gradle.py --before`：修改前6项源码/日志检查重现实际循环；修改后29项源码绑定、依赖图、来源断言保留、全写集与LF检查通过。
- `S/replay_436_input_test.py`：两份实际错误日志绑定第57行，核单行建议补丁、4方法保持、列表拒绝条件和应用检查；正式文件不变。
- `S/verify_436_evidence.py`：66项run/head/attempt/checkout/tree/gitlink/归档/API digest/CRC/共享源码及门禁结果检查通过。
- 原有preflight/static_qa通过：36份参考、178份共享文件、174份共享Kotlin源码、14入口、61可发现类、168项云端计划。共享Kotlin摘要`587184c0007a4b854ff783a88e6630af69eeae9b01e77923b0a659b6902f5fb2`。
- 本轮PNG为0张，逐张视觉验收未开始；425的竖图玻璃、离线底色、desktop/compact列表与添加行仍待新候选真实截图和滚动证据。未凭旧图或布局模型追加样式改动，pixel_pass=false。

以上本机检查均为Git或Python文件/归档/hash/静态模型。新根提交的真实Gradle任务图、Kotlin/Wasm/浏览器执行待云端。

## 父整合后的下一步

1. 拣选根`c70181280dddb332893121cb5cf4482d683c7ef1`，处理公共输入测试单行delta；先推新Oreach，再更新根gitlink并推新根，记录新的精确run/attempt。
2. 云端验证main来源校验→主编译→test来源校验→测试编译；原统一入口和workflow命令保持。`:app:desktopTest`与`wasmJsBrowserTest`全部执行后读取实际XML，逐方法核对392项来源清单，包含420、433两项首流barrier、428合同、D019密码隔离、D025两次显式批准、423两类6项无障碍回归；零失败/错误/额外skip。
3. 原168交互、157业务图、64组三联完整执行和逐张审图，保留全部阈值。phone/landscape深浅空态需真实滚动到玻璃；离线缩略图核固定底色；desktop/compact需滚动到家庭服务器及添加行，核文本完整和动作可达。
4. 对新候选再次核原始ZIP/API size/digest/CRC、实际checkout/gitlink、BUILD-INFO、源码摘要和每张截图侧车；新修复通过结论必须来自该新候选。

父仓仅新增本MD与JSON且未提交；两个独占工作树干净。未push、dispatch、rerun、cancel、合并或发布；未派生/联系代理，未在本机编译、运行浏览器/应用/媒体/OCR。任务交付为根修复提交与公共测试最小delta，完整UI验收待父整合新候选。
