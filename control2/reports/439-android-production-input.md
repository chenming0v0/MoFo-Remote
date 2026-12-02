# 439：Android 生产输入最终复审与 S0 场景前提迁移

## 实施前方案、owner、基线与写集

- owner：codex-192e135d；独立执行，不派生、不联系其他代理。
- R=`C:/Users/HEI/Desktop/MoFo-Remote(2)`；W=`R/.temp/agent-worktrees/oreach-439-android-input`；分支 `codex/android-production-input`。父已建树。
- 固定基线完整 SHA：`e0249d01ae385c98b49b0beb163680b61648a7dd`；HEAD 与基线一致，初始工作区及暂存区干净，`git diff --check` 通过，`core.autocrlf=false`。拟改的14个现有文件均 UTF-8/LF、无 BOM。
- 已全文读取任务439、CLOUD-ONLY、429报告、420/433任务，共享 controller/barrier、Android 平台/音量及 NativeBridge StreamAudioBinding、原 S0/S1 系统测试、stream_evidence/stream_suite。如遇上下文压缩，按任务要求重读任务439。
- 精确允许范围：MediaCoordinator、AndroidMediaPort、AndroidCurrentStreamConfiguration、ClientPlaybackVolume；必要 Android 测试及小职责输入 helper；stream_evidence/test_stream_configuration/stream_change_evidence/test_stream_change_evidence；instrumentation_contract 仅追加测试注册；既有 test_stream_change/test_stream_integration 静态锚点按真实调用链和方法计数迁移。
- 禁止写公共 app/shared domain/UI、engine/ffi/core/native、source lock/catalog、Windows、workflow。父仓只新增本报告与必要 JSON，不提交。
- scratch=`C:/Users/HEI/.fastctx/world/conversations/codex-192e135d/scratch`；基线注册17类73方法已精确保存至 baseline-439.json。

实施方案：

1. 沿实际 enqueue→worker→controller.inputBarrier、controller 内部 ReleaseAll、PiP enableInput(false) 和 Stop 调用链复审。复现后统一内部传输串行顺序；普通输入继续入队捕获且发送前核同一个公共 barrier，不另造流代次 owner，不在同一 Mutex 内重复取锁。
2. 确认取消最早 retire；检查迟到 initial status、Surface/PiP 回调、同 Surface 新 sink 与音量重绑，保留旧 engine 缺可选 v2 status 时的播放。新增调用生产 helper/controller 的真实协程测试源码，云端执行另计。
3. 保留 S0 case/方法及普通新批准、初次 requested、saveNext 隔离、原 target/submitted/Surface、帧增长、音频与完整回收断言。否定请求改为固定目录外720p@240，保存完整 rejected_preference 与真实 Unsupported reason，证据验证器拒绝合法候选及关闭平台假通过；明确这是“不支持配置保流”，真实 Legacy/v1 协商另列待验。
4. scratch 编写源码绑定时序复现和证据负例；运行必要 Python 静态/AST/文件/hash/内存 mock 验证，精确对照原17类73方法及原13+3/新4场景。
5. 复审修复和 S0 迁移先独立提交。最后单独提交 enabled 默认 false 参数及 MediaCoordinator 显式 enabled=true，供父在 FFI/最终输入检查后应用。
6. 精确 add 与 commit --only，英文前缀、专业中文标题/详细正文、简中注释；交付完整提交和精确路径、方法 delta、验证实际计数与父云端命令。W 最终干净。

本机仅 Git/Python 静态、AST、内存 mock、hash 和归档；不运行编译/格式器/设备/媒体/服务/socket/浏览器，不 push/dispatch/cancel。源码与模型结果不计设备结果。

## 最终交付状态

限定写集的生产输入/PiP/音量复审、S0前提迁移与最后独立启用补丁均已提交。W工作区及暂存区干净；相对完整基线共3提交、14个不同文件，提交内容逐Git blob与最终验证SHA256一致。

最终HEAD：`73575b043fd81cf171cec913be16781f685393c7`。

父按顺序先消费输入修复及S0迁移；最后启用提交 `73575b043fd81cf171cec913be16781f685393c7` 独立保留，待父完成同候选FFI/生产输入核验后应用。此树最后提交中的生产构造显式传入true，适配器默认仍为false；这表示源码开关补丁已备妥，真实生产启用和媒体结果仍待父集成、云验。

父仓仅新增本报告及同名JSON，均未提交。没有派生或联系代理，没有push/dispatch/cancel，没有运行本机编译、格式器、Java/Kotlin/Gradle/Node、ADB、应用、设备、媒体、服务、socket或浏览器。

## 复审结论与修复

1. **同一公共barrier与单向锁顺序**：普通输入在入队时捕获公共controller.inputBarrier票据和本地许可身份，发送前在同barrier内重核target、退休和许可。原inputGate职责移入小模块AndroidProductionInput的传输串行锁，controller内部ReleaseAll、PiP释放、普通发送、Stop共用它；顺序固定为公共barrier→传输锁，内部释放不重复进入barrier。没有新增StreamConfigurationOwner或CurrentStreamInputBarrier实例。
2. **暂停/释放并发**：原controller直接native与PiP释放能重叠，源码绑定内存复现观察到并行数2；修复模型为1。释放先捕获公共票据；若等待期间controller已暂停使票据失效，仍进入内部纯释放路径。普通旧票据直接丢弃，不触发通用Stop。
3. **旧sink已经回收后的PiP释放**：core允许暂停时纯ReleaseAll，但media-client在active slot为空时明确拒绝输入。controller释放已得到完整schema_version=1、accepted_count=1回执后，记录原submission.key；PiP只在同一未完成交易中复用这次实际释放，避免向已回收sink补发。失败、已结束或另一笔交易不能复用。此记录没有伪造引擎回执。
4. **PiP禁用与旧排队项**：窗口同步阻断与异步输入许可分别保存，迟到enable不能抵消PiP阻断；禁用前的本地排队项在恢复后也失效。重复设置同一许可不清掉正常待发输入。真实PiP owner仍使用原批准、Surface、窗口和flush路径。
5. **取消最早退休**：interrupt及PiP关闭在原owner身份锁内同步调用Stop，先retire再异步回收，不等待releaseGate后才退休，也不能在释放身份锁后误停新owner。Stop与stopAndAwait均先退休和阻断；迟到snapshot不会回填活动播放状态。
6. **音量与同Surface重绑**：NativeBridge原audioStop记音量、audioStart在PCM提交前恢复的链保持。ClientPlaybackVolume.reattach只接管现存同批准/SurfaceId/target，检查和重新登记在同一个monitor内；Stop与Surface重绑共用surfaceMonitor。停止清空之后的迟到重绑不能重新创建owner；旧audioCleanup不能清掉新sink音量。
7. **旧引擎初流**：initial status异常继续原v1播放。最后提交将4个既有适配器测试明确设为enabled=true，新增原测试内断言：缺可选v2 status时仍能通过同barrier发送普通输入；退休后的晚status不能重新开放输入。既有owner默认Unsupported测试仍是默认owner语义，不作为已启用生产切换通过证据。

## S0语义迁移与S1保留

原realConfiguredClient、realFormalConfiguredClient、realConfiguredPeerForRevocation和runner case名称全部保留。实际可达selected不再被当作“不支持”的前提；普通启动仍使用原保存偏好，否定请求从实际saved偏好派生720p@240。

客户端在真实初流状态和完整options绑定后请求，记录：

- `negative_scenario=unsupported_configuration_keeps_stream`；
- `rejected_preference`完整6字段：revision、width、height、fps、bitrate_kbps、quality_preset；
- 实际返回的`unsupported_reason`，须等于产品有限目录拒绝原因；
- 前后attempt_revision、stream_revision、context/target、submitted、Surface登记与帧增长。

验证器固定目录为720p的30/60/90/120/144，不采信证据自报目录；要求被拒项确为720p@240、其他字段等于实际请求且quality_preset=null。合法候选、缺字段、另一码率、平台关闭/未attach/peer_unsupported原因、target/attempt/revision/submitted变化均被拒。原requested冻结、saveNext仅改next、Surface/frames、音频、正式Phone surface、两次不同批准与完整Stop/回收断言保留。

此场景明确为“不支持配置保流”，不声称验证了真实Legacy对端。S1仍执行同批准8000→14000→8000，strict Applied、actual输出、同帧decoder/first_presented、原始JSONL和host finalize/ACK证据要求全部保留；额外要求公共controller终态也为严格Applied。stream_change_evidence.py及其24项原回归文件保持基线字节不变。

## 实际验证与计数

| 本机实际执行 | 数量/结果 |
|---|---|
| S0配置源码/证据/编排mock | 19项通过，包含新增4项证据负例回归 |
| S1证据、编排、失败收集mock | 24+13+3=40项通过 |
| PiP证据/编排/网络内存mock | 6+4+3=13项通过 |
| 音量证据/编排mock | 8+6=14项通过 |
| host既有源码/时序与集成静态回归 | 20+4=24项通过 |
| 仓库Python回归合计 | **110项**通过，零错误/失败/skip；重复执行不累计 |
| scratch源码绑定并发与生命周期复核 | **8项**通过，含暂停等待、释放票据失效、同交易释放复用与失败负例、PiP恢复、退休、新attempt、音量清空/重绑 |
| 修改前源码绑定时序复现 | 3个问题时序：内部释放重叠、禁用恢复后旧队列、Stop清空后分离重绑 |
| 静态语法与文件规范 | **9份Kotlin语法树、5份Python AST、14文件UTF-8/LF无BOM/尾空白**；diff --check通过 |
| Git/写集/回归保存 | 14文件逐Git blob与验证hash一致；app/engine/.github/third_party/licenses/Cargo.lock无差异；工作树及暂存区干净 |

新增Android测试是待云端执行的真实Kotlin/AudioTrack测试源码，未计入上述Python实际通过数。注册从**17类73方法→18类84方法**，增加1类11方法：AndroidProductionInputTest新增9方法，ClientPlaybackVolumeTest新增2方法。原73方法全部存在；69个原方法体与基线完全相同，其余4个仅为明确启用并加强旧v2缺失/退休断言的CurrentStreamConfigurationTest方法。

精确新增方法：

`io.github.chenming0v0.oreach.android.media.AndroidProductionInputTest`：

- `controllerReleasePipReleaseAndStopShareSerialization`
- `lateV2AttachKeepsSubmittedInputToken`
- `oldQueuedInputIsDroppedAfterPauseAndResume`
- `oldTargetReleaseCannotReachReplacementSession`
- `pauseWaitsForInFlightNativeSend`
- `pipDisableDropsQueuedInputEvenAfterReenable`
- `pipReleaseWaitsForOrdinaryInFlightInput`
- `releaseAcknowledgementCannotCrossChangesOrSurviveFailure`
- `retirementAllowsOnlyInternalReleaseAndNeverRevivesOldInput`

`io.github.chenming0v0.oreach.android.media.ClientPlaybackVolumeTest`：

- `clearedOwnerCannotBeRecreatedByLateReattach`
- `sameSurfaceReattachPreservesVolumeAndIgnoresOldCleanup`

没有将系统S0/S1方法混入单机84方法计数。原13轮外层case、原3轮初流配置和新增4轮S1均保留，stream_suite.py、cloud_pair.py和workflow与基线字节相同。

## 完整提交及精确路径

以下路径均相对W；同名JSON另存每个提交的完整父节点和全部文件SHA256。

### 1. 784b1b9c201ddc2dc618be603ceed3823ab85331

fix: 串行Android生产输入并收紧退休与重绑

父节点：`e0249d01ae385c98b49b0beb163680b61648a7dd`；9个文件。

- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidProductionInputTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/ClientPlaybackVolumeTest.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidProductionInput.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/ClientPlaybackVolume.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt`
- `tests/media/android-client/instrumentation_contract.py`
- `tests/media/android-host/test_stream_change.py`
- `tests/media/android-host/test_stream_integration.py`

### 2. 55e6dd085dabe1b6e8cdea1fd2ca10613c07d8e4

test: 迁移Android不支持配置保流场景

父节点：`784b1b9c201ddc2dc618be603ceed3823ab85331`；4个文件。

- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfigurationTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/CurrentStreamConfigurationTest.kt`
- `tests/media/app/android/stream_evidence.py`
- `tests/media/app/android/test_stream_configuration.py`

### 3. 73575b043fd81cf171cec913be16781f685393c7

feat: 显式启用Android生产当前流控制器

父节点：`55e6dd085dabe1b6e8cdea1fd2ca10613c07d8e4`；3个文件。

- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/CurrentStreamConfigurationTest.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidCurrentStreamConfiguration.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt`

## 父workflow命令与名单delta

本轮不修改workflow，不新增设备入口或case selector。429原有source→bind→classes→verify机制继续使用，classes动态读取新增类，实际验收计数应为18类84方法、零skip；原17类73方法名单不能替代新候选名单。云端`tests/media/android-client/cloud_instrumentation.sh`的media_classes仍由instrumentation_contract.py生成，因此无需另加独立调用。

相关静态回归可在父云端使用以下准确命令，合计110项（若429/原PiP音量步骤已包含它们，无须重复添加）：

```bash
python3 -B -m unittest discover -s tests/media/app/android -p 'test_stream*.py'
python3 -B -m unittest discover -s tests/media/app/android -p 'test_pip_*.py'
python3 -B -m unittest discover -s tests/media/app/android -p 'test_volume_*.py'
python3 -B tests/media/android-host/test_stream_change.py
python3 -B tests/media/android-host/test_stream_integration.py
```

单机名单仍用原命令：

```bash
python3 -B tests/media/android-client/instrumentation_contract.py classes --output build/media-evidence/android-client
```

原stream_suite bind/run与always归档保持；suite-status必须仍准确包含以下7轮，且同source/run/attempt/APK/JNI、逐方法真实执行和原始归档二次验证通过：

| case | audio | stop_phase | revoke_stage | stream_fps |
|---|---|---|---|---|
| realFormalStreamConfiguration | false | awaiting_receipts | input_paused | 30 |
| realFormalStreamConfiguration | true | awaiting_receipts | input_paused | 30 |
| realStreamConfigurationStop | false | awaiting_receipts | input_paused | 30 |
| sameApprovalStreamChanges | false | awaiting_receipts | input_paused | 30 |
| sameApprovalStreamChanges | true | awaiting_receipts | input_paused | 30 |
| streamChangeProjectionStop | false | awaiting_receipts | input_paused | 30 |
| streamChangePhaseStop | false | awaiting_receipts | input_paused | 30 |

S0真实legacy协商不通过改case名或关闭enabled伪造。父已有core/transport测试和最终矩阵继续覆盖，准确待验位置：

- `tests/media/manager/stream_wire.rs::legacy_change_sends_zero_bytes_and_missing_adapters_keep_stream`；
- `tests/media/transport/stream_epoch.rs::quic_legacy_default_keeps_wire_v1_and_rejects_stream_control`，该测试标为仅真正云端执行；
- `tests/media/transport/stream_epoch_codec.rs::strict_stream_header_preserves_fragment_tail_and_legacy_rejection`。

本轮没有执行这些Rust测试；父最终矩阵需保留实际Legacy/v1协商后继续原流和不发送新流请求的证明。

## 真实待验与证据路径

- 父按上述3提交顺序集成；最后enable提交需在父FFI同owner/profile、完整平台输入链核完后应用。源码开关与同候选实际启用分开记录。
- 同候选真实Rust/Kotlin/Java/NDK编译、链接、两ABI导出/R8/JNI与18类84方法实际执行；本机语法树不替代类型编译。
- 原13+3及新增4轮真实双端；同批准两次切换、原Projection/VD/Surface、PiP禁用/恢复与停止并发、音量恢复、严格actual/同帧/final ACK及完整回收。
- 上述真实Legacy/v1协商保流、其他Stop/撤销/断线阶段，及120/144持续硬件吞吐仍由父最终矩阵验证。此交付没有云端run/attempt或实际媒体成功结论。

父交付文件：`R/control2/reports/439-android-production-input.md`、`R/control2/reports/439-android-production-input.json`。

scratch保存baseline-439.json、reproduce-before-439.py/.json、review-439.py/.log、run-verification-439.py、verification-439.json、11份逐模块回归log及seal-439.py。同名交付JSON封存逐提交路径、14文件摘要、原73/新增11方法、原13与suite7轮场景，以及临时证据文件hash；所有结果均标注compiled=false、device_run=false。
