# 429：Android 流切换复审与限定集成

## 实施前方案、基线、写集及 LF

- owner：codex-9951318b，独立执行，不派生或联系代理。
- R=`C:/Users/HEI/Desktop/MoFo-Remote(2)`；W=`R/.temp/agent-worktrees/oreach-429-android-integration`；分支 `codex/android-stream-integration`。
- 固定基线完整 SHA：`c54f1f50214a627b6411c2516042206b0f4b41a7`。初始工作区和暂存区干净，diff --check 通过，core.autocrlf=false；397 写集现存 20 文件 UTF-8/LF、无 BOM。
- 已全文读取任务429、CLOUD-ONLY、397最终201行报告及任务、395报告、428任务/报告、420任务/报告、原设计581行。压缩后重读任务429。
- 临时文件仅 `C:/Users/HEI/.fastctx/world/conversations/codex-9951318b/scratch`。父仓仅写本报告、不提交。
- 写集为任务397 A1–A4、429明确授权的导出/映射/静态断言/注册/设备驱动/来源锁/catalog，以及 ProjectionService.kt；不修改 Cargo.lock、FFI、核心/公共应用、Windows、原型及两个媒体 workflow。controller 默认关闭。

实施顺序：

1. 在 W 顺序拣选397的 cdb118b9aa6afc4d8da0d3448db643f890fcad26、228324e7332daacec50e4a489382110d6394f76a、62131b8c571485a4f4b0ea9c1dfcf57c2a0446df、642f6178dbcb9fb2771c4072706e197f8bcf115d，核合并差异及 LF。
2. 复审实际 host serial/RTSP join/erase/input reset、同 Projection/唯一 VD/旧 codec join、新鲜 output、ticket→sink/read/close、原 S0/普通新批准/PiP/音量/取消回收；在 scratch 编写源码绑定时序复现，对可复现的实际问题补必要回归。
3. 最小修复旧云端 Kotlin 可空文件调用；接入私有附加导出、纯 Java 类型映射、迁移两处 host 断言，并准确注册17类73方法。
4. 将3个 S1 场景接入 cloud_pair/stream_suite，保留原13+3。补选择器、参数、来源清单、真实双端启动、原 finally 归档与严格二次验收，补 Python 驱动/来源/证据回归。
5. 串行按路径更新3处来源锁 delta 和实际 export.map 摘要，重算 catalog，核保留410 Windows修复及所有无关记录；做允许的静态/文件/hash/mock回归。
6. 精确 add/commit --only 小提交，交每个完整SHA、路径、结果及真实待验；向父报告 FFI/workflow 最小 delta。

## 旧云端错误核实

实际日志：`C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/422-media-56c-failed.log`，4004–4021行：旧 `56cbaae80a43895fd6259bc86fea5be226d44dd7` / run `46753400524` 的 `:androidApp:compileDebugKotlin` 在 ProjectionService.kt:130:31、130:58 报 nullable `File?` UNSAFE_CALL。该旧Git blob与当前基线的实际表达式均是 `file.parentFile?.mkdirs(); file.appendText(...)`，并非任务文字中的 exists/delete。将以局部非空变量最小修复该真实表达式，不改变测试掩盖编译失败。

本机仅 Git/Python 源码、文件、hash、归档、静态/mock、既有日志；编译、类型检查及设备媒体结果必须由同候选真实云端取得。不 push/dispatch/cancel。

## 最终交付状态

限定写集内的397复审、四提交整合、真实旧Kotlin错误修复、私有导出/来源/注册/双端驱动/严格归档复验已完成并提交。最终HEAD=`ca310457ea9906f8f8dbca472576b7910473b116`，共8提交、相对基线45个不同文件；W工作区及暂存区干净，所有交付Git blob与已核验源码SHA256一致。

父仓只修改本报告，不提交。没有派生或联系代理，没有本机编译/格式工具/应用/媒体/服务/设备运行，没有push/dispatch/cancel。controller仍默认关闭，父FFI和平台最终启用未越界修改。以下静态/文件/mock通过与设备实际成功分别记录。

## 复审及实际修复

1. **旧session真实回收**：对照固定上游实际join函数及受控补丁，video/audio线程join、controlEnd完成后才调用同步input.reset；task_pool清旧队列并完成reset_input_state及Android pauseAndJoin，随后stream_threads_joined、RTSP erase、stream_slot_removed。drain_and_arm等待精确旧serial及空slot之后才调用armStreamChange，不以session_count==0猜测join。
2. **正常结束与完整Stop**：预期结束要求有效permit窗口、同旧session/serial、ENet正常disconnect或本机显式drain。应用取消、cert撤销、广播/编码失败、未知或窗口外断开保持完整Stop。StreamStartGuard与interrupt共用stream_mutex；首次session watch仍使用session取消源，流交易不另建watch。
3. **同Projection/唯一VD及codec**：普通configure继续拒绝第二次调用；新许可精确匹配旧config revision且只消费一次。同模式setParameters→清AU/新IDR；变模式pause→detach→旧drain join/release→同implementation新codec→同VD attach→重核授权→发布revision/geometry。停止穿过attach前后仍使late attach失败，consumed/live/stopped不复位。
4. **新鲜output**：接受值与codec实际output分开。重配清actual缓存，旧fps/bitrate不被重新标记为新观察；缺值保持null。新readVideo仍核当前installed身份和配置revision，408的Stamp/recovery、JSON和帧事件实现保持字节一致。严格缺actual/同帧/host finalize证据继续失败。
5. **ticket与真实sink生命周期**：factory.create之前核预约context，实际native handle返回后才绑定ticket；read与destroy/pin release共用owner锁，回收未完成不能retire。临时线程复现确认getter尚未返回时close不能越过。
6. **S0/普通新批准/PiP/音量/取消**：原15类66方法来源文件、原13轮外层场景及原3轮配置保持；原61项app文件/mock回归通过。同Surface重配通过原播放owner重新认领音频，旧sink停止前记音量，新PCM提交前恢复；PiP pending继续核真实批准/offer；取消先retire，后续query及音频重绑不能重新激活已停owner。真实运行仍待云端。
7. **本轮发现并修复的测试接缝**：397系统测试在挂起的changeCurrent终态返回后才查询阶段，实际无法观察中途Stop，projection失败也会提前抛出而缺少JSONL。现并发提交、等待owner收到首次真实引擎状态、按原request_id轮询并保存原文，在真实指定阶段停止，最后cancelAndJoin测试协程。等待首条回执还避免owner先登记、engine尚无record时的过早查询。
8. **旧云端编译错误**：ProjectionService最小改成`file?.let { traceFile -> ... }`，两处文件操作使用该非空局部值。旧日志为parentFile/appendText调用的File?错误，非exists/delete；真实编译修复结果须在新候选云端确认。

## 已完成的导出、来源与设备接线

- host固定10项v1保留，独立追加`oreach_android_host_stream_command_v2`；check_exports同时拒绝v1缺项、私有符号缺项和额外导出，native_contract同步实际发布要求。
- 三个新host JNI：armStreamChange `(Ljava/lang/String;J)Z`、configurePreparedStream `(Ljava/lang/String;IIII)Ljava/lang/String;`、streamObservation `()Ljava/lang/String;`。既有public keep继续覆盖；原18个client JNI descriptor及3项冻结sink ABI签名通过静态核验。
- check_sources补纯Java `StreamAudioBinding`类型映射；两处host断言已迁移到实际调用链，原14项静态回归全部通过。
- instrumentation_contract为17类73方法；原15类66项逐文件hash等于基线，追加2类7方法准确发现；单独S1为2类6个方法，不计入73。
- cloud_pair增加3类S1精确选择器、stop_phase/revoke_stage/stream_fps参数，安装前保存current-stream-source.json，继续逐方法核对两端identity和实际用例。沿原process/stream登记启动恰好一个host和一个client，拒绝第二次批准、旧attempt和错误设备身份。
- finally保留两端设备、原始instrumentation、logcat、录屏和files tar，调用严格validate_archives并写current-stream-validation.json、run-status及最终hash。suite重新校验producer、源码/run/APK/JNI、逐方法执行和原始归档，不只采信passed摘要；某轮失败仍收集后续场景，最终失败。
- 原13+3轮保留；默认新增4轮：sameApprovalStreamChanges muted/stereo，streamChangeProjectionStop muted/input_paused/30FPS，streamChangePhaseStop muted/awaiting_receipts/30FPS。总计20次双端case调用（13+3+4），与单机73方法是不同计数。
- suite支持重复`--stop-phase`和`--revoke-stage`；非默认配置阶段需显式不同stream-fps及设备真实能力。任何选定阶段未真实到达即失败。当前manager在同步校验后首次公开preparing，validating不能当作已经可观测、已通过的阶段。

公共锁现有16条integration_files中仅4条变更；36个package及Windows410和其他记录保持。全部catalog许可文件字节与原摘要一致。

| 文件 | 最终 SHA256 |
|---|---|
| `engine/host/android/stage_upstream.py` | `64f1078511fdbcf7d66ed54d82979833f8c33a5642ba035469db441fef919c34` |
| `engine/host/android/upstream-hashes.json` | `3caf9cff77e1d2934f12a6ba41656a69d6157df39674054fcc9f308e029b0fe1` |
| `engine/host/android/native/export.map` | `c46eb9565aa24566e9ef32fc92e6a8c7208e804fa1b05745d9d48d5a9dd5ef6f` |
| `third_party/media/patches/sunshine-android/0002-stream-rtsp-dependency.patch` | `4c5a03d716d33311ffcf04b18be274529d7b555bcf01137b534376f0f39ff511` |
| `third_party/media/upstreams.lock.json` | `7776f370e310ba883f08ce779eacf4a348b806128f8e6d72b7118525c2f4aead` |
| `licenses/media/catalog.json` | `69d1e6c8e0d249fd63a7c6da6dfe0d1c9fd801154cb73f9d0fadb9f945c3f4c2` |

固定Sunshine修订仍为`738edb646494753fed1a4e4155389ae8e6e11fba`；本轮实际校验19份原始LF源码，精确应用两补丁并核对三个修改单元的after摘要，篡改补丁被拒绝。原0001/series保持。本轮使用397已保存的固定原始源码进行文件复核，未重新下载或运行Sunshine归档。

| 补丁输出 | SHA256 |
|---|---|
| `src/stream.cpp` | `1fb927ec81fe82ca0cbaa404ccd5c44726fafd99c4738d4b2eaaab6319118955` |
| `src/rtsp.cpp` | `92e8e17239ac69fc7391f227add1676839f50a42696ba25fc49916b1447ff7ed` |
| `src/input.cpp` | `bb1e123aacf8a83df6e912584815624d4574f463be4dd078306b00f4beeb4fc6` |

## 本机实际验证与计数

| 验证 | 结果与范围 |
|---|---|
| app既有文件/mock回归 | 原61项通过，包含S0双批准、音量、PiP、readiness及原归档路径 |
| 新S1证据/驱动/归档回归 | 40项通过：证据24、驱动/来源/归档13、失败收集及suite继续3；输入为明确mock，未造设备报告 |
| host流生命周期 | 20项Python源码/时序回归通过 |
| host原配置静态断言 | 14项通过，两处文本锚点随实际实现迁移 |
| 集成回归 | 4项通过：10+1符号、锁/catalog、17/73注册、并发阶段观察 |
| 原408输出观察回归 | 14项通过，原JSON/恢复/帧实现保持 |
| 临时源码绑定复现 | 7项通过，覆盖旧Kotlin日志、旧同步观察缺陷、首条引擎回执屏障、join/input/erase、codec/Stop、新鲜output及ticket/getter/close互斥 |
| host源码与补丁检查 | 78文件、49语法树、19份before、两补丁应用与3份after通过；build/device=false |
| client源码检查 | 65文件、18 JNI descriptor、3项冻结ABI签名通过；build/runtime=false |
| 最终交付静态 | 45文件UTF-8/LF无BOM、23源码语法树、15 Python AST、diff --check与逐Git blob hash通过 |
| 限定写集 | FFI/core/media-api/media-transport/media-client/公共app/Windows/Cargo.lock/.github相对基线无差异，controller默认关闭 |

不重复累计：仓库静态/文件/mock回归共153项（61+40+20+14+4+14），临时7项另列。原100项app全集日志随后增加1项归档复验，最终S1目标40项单独复跑；不把重复执行算新增测试，也不把73项注册计作设备执行。固定补丁篡改负例另以实际文件校验确认拒绝。

临时原始证据位于T：app-regressions.log（初次100项）、s1-final.log（最终S1 40项）、host-lifecycle.log、host-static.log、client-static.log、integration-regressions.log、408-regressions.log、review-429.log；verification-429.json保存45文件摘要、保护路径、方法清单、来源锁delta及最终Git一致性，commits-429.json保存逐提交父节点/文件。

## 父FFI及启用的最小delta

以下明确留父处理，本分支没有写FFI、公共controller或核心：

1. `engine/ffi/src/android_assembly/host.rs`：在现有Host的同一个`native: AndroidHostBackend`上委托HostStreamControl的supported/prepare/drain_and_arm/observe/abort_prepare/finish。prepare使用job.bind_context，后续核job.check_media及同context；不能新建第二个capture backend。首次HostBackend.prepare继续使用session_signal。
2. `engine/ffi/src/android_assembly/runtime.rs`：实际AndroidSinkFactory在创建时包装为Arc，MoonlightClient收factory.clone并保存同Arc用于ClientStreamObservation；保存同实际MoonlightClient Arc，不能仅留下被擦除的v1引用而另造实例。初流revision=1、request_id=None也在create前arm，close/destroy/pin完成后retire。
3. `engine/ffi/src/android_assembly/route.rs`：在移动transport前读取media_control_profile；Tailnet从当次owner读取。使用new_quic_readers_with_stream_control/new_tailnet_with_stream_control和RouteStreamConfig::negotiated；预算使用negotiate_for(size,profile)，装配同proxy的check_stream_mtu及stream_route_events，之后按当前角色configure_stream_v2四adapter。Tailnet必须取本轮namespace新建的实际host Arc，不能用self.host操作另一个capture。
4. 全部生产输入入口确认使用公共同barrier后，父再在平台适配构造中显式启用controller；本分支AndroidCurrentStreamConfiguration继续不传enabled，因此默认关闭。
5. **启用后的旧S0验收前提**：实际`AndroidStreamConfigurationTest.kt:156`的原系统场景要求changeCurrent为Unsupported，`stream_evidence.py:133`同样验收unsupported=true。当前关闭controller满足该前提；父启用S1后须把保留的旧端/未协商v2验收绑定到明确的真实Legacy场景，S1使用真实v2装配，避免同一运行前提同时要求Unsupported和Applied。原场景/断言未被本任务删改，此接缝需父在启用范围中解决。

## 父workflow精确增量

两个媒体workflow按任务只读。W基线包含media-control2.yml，media-native-control2.yml尚未在该基线出现，424新工作流由父整合；不要按旧文件整份覆盖。

1. 在Android源码静态阶段保留原test_stream_configuration/test_output_observation/check_sources，并追加：

```yaml
- name: Verify Android stream change source and evidence contracts
  run: |
    python3 -B tests/media/android-host/test_stream_change.py
    python3 -B tests/media/android-host/test_stream_integration.py
    python3 -B tests/media/app/android/test_stream_change_evidence.py
    python3 -B tests/media/app/android/test_stream_change_pair.py
    python3 -B tests/media/app/android/test_stream_change_collection.py
```

2. 保留原instrumentation_contract source→bind→classes→verify入口；类选择器自动来自新的17类73方法，不手写旧15/66名单。实际返回必须73方法全执行、零skip且同producer/source/run/attempt/APK/JNI。
3. 保留现有stream_suite.py bind与run命令和同一output目录/producer参数；脚本默认已经执行原3轮加新4轮，无需额外启动第二套设备或批准。原13个run_case及其失败归档完整保留。将suite子目录整体纳入现有always上传和最终SHA256SUMS。
4. 外层原13轮汇总保留；再读取`stream-configuration/suite-status.json`，核同source/run/attempt、status=passed、无errors，准确7条case/audio/options、每条exit_code=0与validation.status=passed，并把该子suite结果加入总状态。默认7条的精确增量为：

| case | audio | stop_phase | revoke_stage | stream_fps |
|---|---|---|---|---|
| realFormalStreamConfiguration | false | awaiting_receipts | input_paused | 30 |
| realFormalStreamConfiguration | true | awaiting_receipts | input_paused | 30 |
| realStreamConfigurationStop | false | awaiting_receipts | input_paused | 30 |
| sameApprovalStreamChanges | false | awaiting_receipts | input_paused | 30 |
| sameApprovalStreamChanges | true | awaiting_receipts | input_paused | 30 |
| streamChangeProjectionStop | false | awaiting_receipts | input_paused | 30 |
| streamChangePhaseStop | false | awaiting_receipts | input_paused | 30 |

其中S1原始归档已由stream_suite调用validate_current_run二次核验；阶段目录分别为`streamChangeProjectionStop/audio-false/stage-input_paused-fps-30`和`streamChangePhaseStop/audio-false/phase-awaiting_receipts`，正例仍在case/audio目录。父额外选择其他阶段时按实际参数单独计数，未达阶段不得skip计通过。
5. host两ABI构建继续调用现有check_exports.py；发布APK继续调用native_contract.require_exports，现已要求10项v1+私有v2。将实际symbol/readelf、R8 APK及JNI核验产物与同候选绑定。

## 真实待验

- 本候选没有云端run/attempt或设备成功证据；没有push/dispatch。旧56cbaae/run46753400524的compileDebugKotlin失败已明确定位，最小源码修复尚需新候选真正编译确认。
- 父FFI同Arc四adapter、route v2/真实profile/初流ticket、全部生产输入及最终平台启用、上述旧S0运行前提；核心430的实际云端回归和424工作流最终合入仍由父完成。
- 同SHA Rust类型/格式、Kotlin/Java/C++/Boost/NDK链接、arm64-v8a+x86_64导出、release R8和三个新增host JNI，以及17类73方法真实零skip。
- 同候选原13+3及新增4轮真实双端，包含同批准8000→14000→8000、同Projection/VD/Surface、音量接续、原PiP、新鲜actual、同帧decoder/首帧、最终ACK及普通Stop完整回收。缺actual fps/bitrate必须严格失败并保留原始JSONL。
- 其他交易阶段Stop、Surface撤销、Tailnet断线、host许可超时仍需父整合运行矩阵；非默认mode的detached/before_codec/codec_started/before_attach/attached和120/144持续吞吐需要真实能力及硬件。当前validating不可轮询，不能登记已验。

## 完整提交与精确文件

下列顺序从固定基线线性整合；前四项对应397 A1→A4。每项均为W中的提交；父报告没有提交。

### 1. 9e15f565450bed14b1c6e4cc7433f48a0ce1fd39

feat: 实现Android同批准流重配生命周期。父节点：`c54f1f50214a627b6411c2516042206b0f4b41a7`。本提交12个文件：

- [androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CaptureStreamConfiguration.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CaptureStreamConfiguration.kt>)
- [androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt>)
- [engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java>)
- [engine/host/android/native/apps_android.cpp](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/native/apps_android.cpp>)
- [engine/host/android/native/media_android.h](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/native/media_android.h>)
- [engine/host/android/native/stream_change.cpp](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/native/stream_change.cpp>)
- [engine/host/android/native/stream_change.h](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/native/stream_change.h>)
- [engine/host/android/native/sunshine_core_adapter.cpp](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/native/sunshine_core_adapter.cpp>)
- [engine/host/android/src/host.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/src/host.rs>)
- [engine/host/android/src/lib.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/src/lib.rs>)
- [engine/host/android/src/native.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/src/native.rs>)
- [engine/host/android/src/stream_change.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/src/stream_change.rs>)

### 2. 069348965098c57d3b23b243861c44c0c59dbb32

build: 接入Android流切换上游生命周期钩子。父节点：`9e15f565450bed14b1c6e4cc7433f48a0ce1fd39`。本提交5个文件：

- [engine/host/android/CMakeLists.txt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/CMakeLists.txt>)
- [engine/host/android/integration.md](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/integration.md>)
- [engine/host/android/stage_upstream.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/stage_upstream.py>)
- [engine/host/android/upstream-hashes.json](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/upstream-hashes.json>)
- [third_party/media/patches/sunshine-android/0002-stream-rtsp-dependency.patch](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/third_party/media/patches/sunshine-android/0002-stream-rtsp-dependency.patch>)

### 3. 790c92ee8d38e89f3d16652709574200e6d1f925

feat: 绑定Android新流输出观察票据。父节点：`069348965098c57d3b23b243861c44c0c59dbb32`。本提交5个文件：

- [engine/client/android/java/io/github/chenming0v0/oreach/media/client/NativeBridge.java](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/client/android/java/io/github/chenming0v0/oreach/media/client/NativeBridge.java>)
- [engine/client/android/src/lib.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/client/android/src/lib.rs>)
- [engine/client/android/src/native.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/client/android/src/native.rs>)
- [engine/client/android/src/sink.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/client/android/src/sink.rs>)
- [engine/client/android/src/stream_observation.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/client/android/src/stream_observation.rs>)

### 4. c6257269190111e9225cad43aab9f9f86554cd4b

feat: 接通Android当前流平台与验收入口。父节点：`790c92ee8d38e89f3d16652709574200e6d1f925`。本提交9个文件：

- [androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/CurrentStreamConfigurationTest.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/CurrentStreamConfigurationTest.kt>)
- [androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamChangeHostTest.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamChangeHostTest.kt>)
- [androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidCurrentStreamConfiguration.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidCurrentStreamConfiguration.kt>)
- [androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt>)
- [androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt>)
- [tests/media/android-host/test_stream_change.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/android-host/test_stream_change.py>)
- [tests/media/app/android/stream_change_evidence.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/app/android/stream_change_evidence.py>)
- [tests/media/app/android/stream_change_pair.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/app/android/stream_change_pair.py>)
- [tests/media/app/android/test_stream_change_evidence.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/app/android/test_stream_change_evidence.py>)

### 5. bc5e11c04620af6d2c3e68dd4e5ee3881dfcf098

fix: 修复Android捕获日志可空文件调用。父节点：`c6257269190111e9225cad43aab9f9f86554cd4b`。本提交1个文件：

- [androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/ProjectionService.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/ProjectionService.kt>)

### 6. aa2b6f37b396d476ef90c708eac983f5f8ae6665

build: 补齐Android流切换导出来源与注册。父节点：`bc5e11c04620af6d2c3e68dd4e5ee3881dfcf098`。本提交8个文件：

- [engine/host/android/native/export.map](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/native/export.map>)
- [licenses/media/catalog.json](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/licenses/media/catalog.json>)
- [scripts/release_media/native_contract.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/scripts/release_media/native_contract.py>)
- [tests/media/android-client/check_sources.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/android-client/check_sources.py>)
- [tests/media/android-client/instrumentation_contract.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/android-client/instrumentation_contract.py>)
- [tests/media/android-host/check_exports.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/android-host/check_exports.py>)
- [tests/media/android-host/test_stream_config.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/android-host/test_stream_config.py>)
- [third_party/media/upstreams.lock.json](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/third_party/media/upstreams.lock.json>)

### 7. 5168fd3aa5297a5b452225a20b8c5115d516a922

test: 修正Android切换阶段观察并收紧归档证据。父节点：`aa2b6f37b396d476ef90c708eac983f5f8ae6665`。本提交5个文件：

- [androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/CurrentStreamConfigurationTest.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/CurrentStreamConfigurationTest.kt>)
- [androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamChangeHostTest.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamChangeHostTest.kt>)
- [tests/media/android-host/test_stream_integration.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/android-host/test_stream_integration.py>)
- [tests/media/app/android/stream_change_evidence.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/app/android/stream_change_evidence.py>)
- [tests/media/app/android/test_stream_change_evidence.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/app/android/test_stream_change_evidence.py>)

### 8. ca310457ea9906f8f8dbca472576b7910473b116

test: 接通Android同批准双端验收与归档。父节点：`5168fd3aa5297a5b452225a20b8c5115d516a922`。本提交6个文件：

- [engine/host/android/integration.md](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/engine/host/android/integration.md>)
- [tests/media/app/android/cloud_pair.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/app/android/cloud_pair.py>)
- [tests/media/app/android/stream_change_pair.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/app/android/stream_change_pair.py>)
- [tests/media/app/android/stream_suite.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/app/android/stream_suite.py>)
- [tests/media/app/android/test_stream_change_collection.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/app/android/test_stream_change_collection.py>)
- [tests/media/app/android/test_stream_change_pair.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-429-android-integration/tests/media/app/android/test_stream_change_pair.py>)

## 最终45文件字节摘要

| 文件（相对W） | SHA256 |
|---|---|
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/CurrentStreamConfigurationTest.kt` | `47f15e008c844984a3e4a91122e4282e99b15e3c4f892eea9a80e68bec7f71af` |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamChangeHostTest.kt` | `21f381315cc053b9844f62e5c1fac658c456c2d54169ea487aa6bf5d778c1eaf` |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidCurrentStreamConfiguration.kt` | `640943aed45dcd3178a065fa7c33ee093efbcd95e776bc64ccea0745ea5a5804` |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt` | `5a9ec0b68103bba9a4649f43649459227c4e8217be5878c409e4add0ff495bfd` |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt` | `283d5069679ef2fcee64987d7643d3d3e8c2fc90365b7cd19cce6111b94e699d` |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CaptureStreamConfiguration.kt` | `4c653ced186523a7d9fd714a6b7526c78e9b489f0b2795df99a87c2b01a8ed8a` |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt` | `dbbba09c35779168555a97ea0aa1e4f443c453229ab02e603a08753a46742120` |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/ProjectionService.kt` | `1e47f401d05f43235586de2e67ccb64ff9b90ba75f187788db42a64cbda2e29e` |
| `engine/client/android/java/io/github/chenming0v0/oreach/media/client/NativeBridge.java` | `8fda254fc9d2f49ee1d6895987f19dc7cd368ba9a6a60b9e061fa3f973d291d0` |
| `engine/client/android/src/lib.rs` | `e5fe6b60791d5425221171df330f3adfb598aebf24ee83652584c69784b4f6b8` |
| `engine/client/android/src/native.rs` | `53ce0bf6106c99c0738b65613e3a85764f10bae0709caed3031da0ea6039343d` |
| `engine/client/android/src/sink.rs` | `3de4e26d1a3553aee67b3167c5931767e3007239494fa014f5286550368b998d` |
| `engine/client/android/src/stream_observation.rs` | `90368f477d0ea0f6b7569ed4cdb01d1f558906b69644cf541f1d8253e63f032c` |
| `engine/host/android/CMakeLists.txt` | `ee5bdd999335ee5c3773de05f53b670006665a6735177b8aac3a2ff8cec96074` |
| `engine/host/android/integration.md` | `272e4ecb8c833292e7f06a3167934f5790eebc29b0dabf4685ffa1332a516e7f` |
| `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java` | `da8374009fee1c01c97a5432a8e132e979fbffb556a54766dc74d8140269f830` |
| `engine/host/android/native/apps_android.cpp` | `6501cab115011dfcc46c8cd07e71237cd9ef0b2a096b2ce60382307e90135123` |
| `engine/host/android/native/export.map` | `c46eb9565aa24566e9ef32fc92e6a8c7208e804fa1b05745d9d48d5a9dd5ef6f` |
| `engine/host/android/native/media_android.h` | `14f7cf5f857a6b40d32c3728c382f11ff169954a6be40aa897fbfd5e82f2264e` |
| `engine/host/android/native/stream_change.cpp` | `ce41ba33c0180dc3cd236ef827921cde10af438289f9efe6c15235141e2f70b7` |
| `engine/host/android/native/stream_change.h` | `3c9c14d2043b9663160da9674733b1b262ecde0840897a34312b6d59a325da99` |
| `engine/host/android/native/sunshine_core_adapter.cpp` | `fb4e0022b72e19a96b23406531754962fb388215c4831557c7e5a109dd47e057` |
| `engine/host/android/src/host.rs` | `4b3f54fa2b31f4378d8ba7c9b47417b2b27bceeb106e0e8f2869ae2bb136ded2` |
| `engine/host/android/src/lib.rs` | `3f0b0942f64cb9fa19a5d8224f591c7429126ab126c908e17b6df007eca1367c` |
| `engine/host/android/src/native.rs` | `e122b6ddf631f5591903634cee55c9a5284f1d95d964a29cd05cafce1807da17` |
| `engine/host/android/src/stream_change.rs` | `29c7944704dab3fe8f42c774e043655daaec8dd57f5c433cc84d432119ead753` |
| `engine/host/android/stage_upstream.py` | `64f1078511fdbcf7d66ed54d82979833f8c33a5642ba035469db441fef919c34` |
| `engine/host/android/upstream-hashes.json` | `3caf9cff77e1d2934f12a6ba41656a69d6157df39674054fcc9f308e029b0fe1` |
| `licenses/media/catalog.json` | `69d1e6c8e0d249fd63a7c6da6dfe0d1c9fd801154cb73f9d0fadb9f945c3f4c2` |
| `scripts/release_media/native_contract.py` | `982746460849f23f0f32643f7d62aae2edc68059ab9c76d498f3696e124809e7` |
| `tests/media/android-client/check_sources.py` | `70fb9c13750c84761102efec294ced6a7afff0fc9348aeb1d19e1bca28a35a84` |
| `tests/media/android-client/instrumentation_contract.py` | `966e98a9abc333a014dd09c846777a63ab72d62a9f0a097f9d83824abbfd199e` |
| `tests/media/android-host/check_exports.py` | `7a2caed8170f367d00f632c035bb75216a5c1af661efe0f095a99e58ef47f174` |
| `tests/media/android-host/test_stream_change.py` | `c7d7446ca260845b8aaa41432ba29bce98ff04d2701889c778b08412e4300c02` |
| `tests/media/android-host/test_stream_config.py` | `79ae7cce388fe900613627d283a6517367eab6656603857fda3ce8c8b7670bfe` |
| `tests/media/android-host/test_stream_integration.py` | `23e10389d76dd4ac6708baa337ce3c05d7e34db1944aec56da7d0a1184c595ed` |
| `tests/media/app/android/cloud_pair.py` | `72aef791a4b4767f24415d7a3e91f8b39b06714f1dc83730a1fae371901d9fa2` |
| `tests/media/app/android/stream_change_evidence.py` | `cb8d108a7ed18dada6daa2f1f9633ad90823fe2ce8638bbe8568dfae4824a53e` |
| `tests/media/app/android/stream_change_pair.py` | `a957b12b8bb9ffd6d555be7ae0b88a99abed0ed6d5c3fb2bac4ed54339121bb3` |
| `tests/media/app/android/stream_suite.py` | `5719b59a5973a94e38055664268e288ea63c13ed8d7b4f90939aecc7ed1f2b73` |
| `tests/media/app/android/test_stream_change_collection.py` | `f5adbd41927198556f7641003617515c500474e951e8fb18a42e70f4804670d3` |
| `tests/media/app/android/test_stream_change_evidence.py` | `8e540dea540df94db4b8f076203b8917d125c9f81c606b9234b2a154022a99f4` |
| `tests/media/app/android/test_stream_change_pair.py` | `045e5af8eeaf9749f7f19a49f453daa14f928104ad910181857ee29665ffd344` |
| `third_party/media/patches/sunshine-android/0002-stream-rtsp-dependency.patch` | `4c5a03d716d33311ffcf04b18be274529d7b555bcf01137b534376f0f39ff511` |
| `third_party/media/upstreams.lock.json` | `7776f370e310ba883f08ce779eacf4a348b806128f8e6d72b7118525c2f4aead` |
