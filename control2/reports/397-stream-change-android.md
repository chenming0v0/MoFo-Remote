# 397：Android 同批准流切换实施

## 实施前方案、owner、基线、写集与LF

- owner：本会话 `codex-02d9373a`，独立执行，不派生或联系其他代理。
- R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；源码 O：`R/Chenova-Oreach`；只读原型 P：`C:/Users/HEI/Desktop/MoFo-Remote(3)`。
- 固定 CONTRACT_SHA：`dc900a0e5c7e79733f580f946cfe52a2ec3be6d4`。独占树 W：`R/.temp/agent-worktrees/oreach-397-stream-change`，分支 `codex/android-current-stream-change`。
- 临时脚本、归档副本与验证证据 T：`C:/Users/HEI/.fastctx/world/conversations/codex-02d9373a/scratch`。父仓仅本报告，不提交父仓。
- 已全文读取任务397及父集成补充、413/415、设计581行、394/406/407/408/410/352/359/374报告、350（包含5–8节）、384及CLOUD-ONLY。已核对实际Rust stream_backend/stream_v2/stream_primitives、Kotlin CurrentStream合同及Android host/client主要调用链。压缩后重读任务397。
- O源码初始干净，HEAD与固定合同相同；diff --check通过、core.autocrlf=false，目标源码检查无CR。父仓存在其他任务WIP，保留。新增及修改文件使用UTF-8/LF。
- 本机只Git、源码、Python静态/文件/归档/mock；不执行编译、Java/Gradle、ADB/设备/应用/媒体，不push/dispatch/cancel。

精确写集按任务397第15–22行A1–A4；实现优先收敛于host Rust四文件、native五份现有及stream_change.h/.cpp、CaptureStreamConfiguration/HostCaptureBridge/EncoderBridge；Android patch两份及stage/hash/CMake/integration；client Rust四文件；平台AndroidCurrentStreamConfiguration及原port/coordinator/configuration/state；指定新instrumentation与Python场景。已有408 Java/JNI观察保持只读消费；公共core/media-api/media-client/media-transport/共享app/FFI/锁/catalog/workflow、Windows及原测试名单只读。新增JNI、私有导出、FFI factory构造、来源锁hash和测试注册delta由报告交父集成。

实施顺序：

1. **A1**：在真实host生命周期新增独立stream ledger与私有v2命令；prepare校验/arm旧serial，commit通过RTSP owner线程stop/join旧session并确认slot移除与input reset，再安装一次性Kotlin permit。正常旧流结束在stop_request之前按serial和窗口识别；撤销、错误和未知断线保持全停。Rust实现固定HostStreamControl，watch仍绑定初次session operation，不借流取消切断capture。
2. **A1**：CaptureStreamConfiguration保留首次configure拒绝重复；新增armReconfigure/configurePrepared精确旧revision、一次性permit；同mode更新码率/清AU/新IDR，变mode沿原pause→detach→join/release→同implementation新codec→同VD attach→重核授权→revision/geometry发布。输入reset使用可恢复pause，最终Stop仍关闭。actual仅取新鲜输出，缺fps/bitrate保持null。
3. **A2**：固定738edb6归档上精确增加alloc、带serial正常disconnect、join后RTSP erase及drain任务hook，保持上游媒体算法。stage校验before/after及补丁摘要；CMake接新增源与私有导出；公共锁/catalog只交delta。
4. **A3**：同factory维护预约ticket、create后绑定真实owner及精确context；getter可选加载、read/close串行，销毁和pin释放完成才撤销登记。完整消费408原JSON/恢复serial/同帧身份，不重复实现观察算法。
5. **A4**：平台委托公共controller/同owner，保存真实初次options并只按可信engine status attach，Stop先retire；独立输入通路消费同公共barrier。新增同批准双切、系统停止及严格证据测试源码/云端runner；原15类66项与13+3场景保留。
6. scratch先复现重复configure拒绝、旧readVideo revision、同mode旧output、attach前后Stop、decoder恢复旧证明；再定向Python/static审查与实际源码绑定。按A1/A2/A3/A4精确路径小提交，交完整SHA、hash/JNI/export/接线delta与云端待验，不以静态结果代替设备结果。

## 实际源码风险依据

- `Host::stop_request`立即interrupt并raise全局shutdown；同批准切换须在该调用前精确处理旧serial正常结束。
- `CaptureStreamConfiguration.configure`当前check(!accepted)，原生prepare_display/accept_stream亦拒绝stream_accepted；不能清标志绕过。
- 原`HostCaptureBridge.releaseInput`调用`AccessibilityInputBridge.release`会置closed=true；旧input::reset只排队，不等待Android手势释放。新增S1同步释放必须走可恢复pause，完整interrupt/stop保留release。
- `EncoderBridge.outputFormat`在setParameters后仍保留旧fps/bitrate；旧actual不能用于新config revision。408 client观察保持原实现。

状态：源码实现与限定提交已完成；下文为最终交付。本节方案记录先于执行树创建及源码编辑。


## 最终交付状态

平台A1–A4实现、指定新增测试源码、静态/文件/mock验证及4个小提交完成。最终HEAD为`642f6178dbcb9fb2771c4072706e197f8bcf115d`，独占树干净；四提交构成从固定CONTRACT_SHA出发的单一链。未push/dispatch/cancel，未执行本机编译/格式工具/应用/媒体，未派生或联系代理。父仓仅本报告，不提交。

这不是S1整链运行通过结论：固定C0 controller仍默认Unsupported；运行还需要父M1/I1、411/412、固定Ornova profile的装配及下列导出/来源/测试名单增量。实际output fps/bitrate缺失或陈旧时仍为null，严格Pending截止后Failed并完整Stop，不降Applied门槛。

## 提交与精确路径

### A1 — `cdb118b9aa6afc4d8da0d3448db643f890fcad26`

父提交：`dc900a0e5c7e79733f580f946cfe52a2ec3be6d4`。路径相对W，共12个：

- `engine/host/android/src/lib.rs`
- `engine/host/android/src/host.rs`
- `engine/host/android/src/native.rs`
- `engine/host/android/src/stream_change.rs`
- `engine/host/android/native/apps_android.cpp`
- `engine/host/android/native/media_android.h`
- `engine/host/android/native/sunshine_core_adapter.cpp`
- `engine/host/android/native/stream_change.h`
- `engine/host/android/native/stream_change.cpp`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CaptureStreamConfiguration.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt`
- `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java`

### A2 — `228324e7332daacec50e4a489382110d6394f76a`

父提交：`cdb118b9aa6afc4d8da0d3448db643f890fcad26`。路径相对W，共5个：

- `engine/host/android/CMakeLists.txt`
- `engine/host/android/stage_upstream.py`
- `engine/host/android/upstream-hashes.json`
- `engine/host/android/integration.md`
- `third_party/media/patches/sunshine-android/0002-stream-rtsp-dependency.patch`

### A3 — `62131b8c571485a4f4b0ea9c1dfcf57c2a0446df`

父提交：`228324e7332daacec50e4a489382110d6394f76a`。路径相对W，共5个：

- `engine/client/android/src/lib.rs`
- `engine/client/android/src/native.rs`
- `engine/client/android/src/sink.rs`
- `engine/client/android/src/stream_observation.rs`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/NativeBridge.java`

### A4 — `642f6178dbcb9fb2771c4072706e197f8bcf115d`

父提交：`62131b8c571485a4f4b0ea9c1dfcf57c2a0446df`。路径相对W，共9个：

- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidCurrentStreamConfiguration.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/CurrentStreamConfigurationTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamChangeHostTest.kt`
- `tests/media/android-host/test_stream_change.py`
- `tests/media/app/android/stream_change_pair.py`
- `tests/media/app/android/stream_change_evidence.py`
- `tests/media/app/android/test_stream_change_evidence.py`

## 实际调用链与复审结论

1. Rust AndroidHostBackend实现实际公共HostStreamControl，使用StreamRequestId、HostQuiescent::after_join；原HostBackend::prepare保留同名固有转发入口，避免FFI现有glob trait导入发生方法歧义。后续流操作不建立新授权watch，初次session取消源与lease校验仍控制完整capture。
2. native ledger在初次Host.start里建立，process_instance来自本机随机数；真实alloc分配serial，prepare只登记旧serial/配置revision/20秒许可。drain经RTSP io_context投递，仅匹配旧session执行stop/join；join完成video/audio/control后等待原task_pool输入队列重置和Android手势释放，RTSP erase通知到达才创建HostQuiescent。不是session_count==0推断join。
3. stream.stop与join hook只接受有效窗口中同旧serial的正常断开或本机明确drain。应用取消、cert撤销、广播失败、ping/控制错误、编码错误、系统/授权撤销均完整Stop。私有命令不调用Host::start/prepare来切流。实际session start与interrupt共用短锁；撤销穿过accept→alloc时，RTSP捕获错误并返回失败，避免未捕获异常终止进程。
4. Kotlin普通configure仍check(!accepted)；configurePrepared消费一次性permit并核精确旧revision。同mode沿setParameters→清AU/新IDR，变mode沿pause/抬手势→同VD detach→旧drain join/release→同implementation新codec→同VD resize/attach→再次核授权→revision/geometry发布。Projection/VD/音频采集对象和consent不重建。
5. 编码观察将接受值与实际outputFormat分开；setParameters清掉actual缓存，新格式中与旧值相同的fps/bitrate不重新冒充本轮实际值。首IDR按配置代次保持。观察读取穿过配置变化时返回configured=false，避免新接受值贴上旧revision；查询不持配置锁等待主线程。缺实际字段保持null。
6. Rust AndroidSinkFactory消费408原getter，预约绑定真实handle/context并保留完整ticket；同owner锁覆盖读取和close，destroy及pin释放完成前不能retire。MoonlightRenderer、StreamOutputObservation、DecoderEvents和三个原生观察文件相对dc900a0逐字节不变；NativeBridge从decoderName开始的getter、统计及帧事件部分亦逐字节相等。
7. NativeBridge新增的是音频接续，不是另一套观察算法。原SessionAudioOutput从pending表单次认领Surface，原AudioOutput.cleanup清除旧listener且将音量复位100；新sink无法自动认领原owner，已依据真实代码确认。新增纯JavaStreamAudioBinding由同coordinator登记，停止前保存实际音量，旧sink回收后重新绑定原批准/target的播放owner，在新音频首个PCM前恢复。没有改写禁止范围内的SessionAudioOutput/AudioOutput。
8. AndroidMediaPort只暴露同owner的公共controller。初次options来自实际startMedia字符串，streaming后以严格status的可信revision attach/bind。stop先retire，迟到状态不能重挂。coordinator独立输入队列在入队捕获同barrier token，在发送时再次验证；共享controller/输入状态机仍归I1。
9. 原PiP的current()==null会finish窗口。平台在同target交易Pending期间继续读取真实批准和可信offer校验，保留原PiP会话，Stop/失败仍关闭。Surface注册编号和Application owner不随切换重建。

## 本机实际验证

| 检查 | 结果及范围 |
|---|---|
| 新host生命周期与源码绑定 | `tests/media/android-host/test_stream_change.py`：20项通过，0失败/0skip；含不同阶段Stop前缀、许可一次性、旧serial/非预期断开、input/slot屏障、旧输出、ticket/close与输入/音频接线 |
| Android app文件/mock回归 | unittest discover：80项通过，含原61项及新严格S1证据19项；缺actual任一字段、陈旧码率、旧sink/decoder、错帧/尺寸、重复请求/系统对象、错误join顺序、缺finalize和回收不完整均拒绝 |
| 408观察原回归 | `tests/media/android-client/test_output_observation.py`：14项通过；原JSON/Stamp/recovery实现保留 |
| 修改前固定源码复现 | `T/replay_397.py`：6项通过，读取T/baseline-source中的dc900a0 Git blob；覆盖第二次configure拒绝、readVideo旧revision、旧output、attach前后Stop、decoder旧serial及异步input reset |
| 临时线程/事件模型 | `T/review_397.py`：5项通过，getter持owner锁时close不能越过，destroy→pin release完成后才释放；其余为许可/Stop/观察身份模型，不是JNI运行 |
| 源码静态语法 | 22份变更Kotlin/Java/Rust/C++/头文件tree-sitter通过；31个交付文件UTF-8/LF/无BOM和diff --check通过 |
| 客户端来源/接线 | 原check_moonlight：8份vendor字节/hash、8反射字段和9份生产Annex-B源码夹具通过；本轮未另校验Moonlight归档 |
| 固定Sunshine | 归档SHA实际核对；原before→两补丁精确应用→3个修改单元after hash通过，篡改补丁拒绝；未运行任何产物 |
| 原host静态检查 | 原样14项中12过、2因必需实现移动了文本锚点失败；仅在内存应用下节精确delta后14/14通过。原文件未改，不能宣称原样门禁全绿 |
| 原client源码扫描 | 原样因新增纯Java参数StreamAudioBinding的类型表缺项退出；内存追加下节映射后65文件、18 JNI descriptor、3冻结ABI签名通过 |
| 设备清单 | 原15类66方法仍完整且来源文件未改；新增2类7方法、S1系统2类6方法均按源码发现。此为注册清单，未在本机执行instrumentation |

主Python回归合计114项通过（80+14+20）；修改前6项和临时5项模型另列，不把重复运行、内存投影或源码方法数量折算成设备成功。原始日志与逐文件SHA见T/review-397.json、T/app-python-regressions.log、T/408-regressions.log、T/397-lifecycle.log、T/thread-models.log、T/projected-host-check.log、T/projected-client-check.json、T/syntax-final.json。

## 父集成私有导出、JNI、keep与FFI精确delta

- `engine/host/android/native/export.map`在原10项global之后、`local: *;`之前追加且只追加`oreach_android_host_stream_command_v2;`。当前名单按任务归父集成，因此本提交在此名单更新前HostStreamControl.supported会为false。对应`tests/media/android-host/check_exports.py`和`scripts/release_media/native_contract.py`新增私有附加符号检查，原10项v1仍完整保留。冻结C头和生成器不变。
- 新host JNI：`armStreamChange` `(Ljava/lang/String;J)Z`；`configurePreparedStream` `(Ljava/lang/String;IIII)Ljava/lang/String;`；`streamObservation` `()Ljava/lang/String;`。原HostCaptureBridge公开成员keep覆盖它们，无额外Java_导出。
- client消费的导出仍是408已有`oreach_android_sinks_observation_v2`，没有重声明冻结ABI或改JSON。原18 JNI方法与NativeBridge构造descriptor保持。
- `tests/media/android-client/check_sources.py`的`names`添加：`'StreamAudioBinding': 'Lio/github/chenming0v0/oreach/media/client/NativeBridge$StreamAudioBinding;'`。此类型只用于纯Java注册方法；现keep及普通引用覆盖，无需修改moonlight-rules.pro。
- `engine/ffi/src/android_assembly/host.rs`的Host wrapper应委托同一个`native: AndroidHostBackend`实现六个HostStreamControl方法；prepare继续核job.bind_context，后续控制核job/check_media及同context。不能建立第二个native backend。现HostBackend::prepare调用仍由新增固有入口保持源码兼容。
- `engine/ffi/src/android_assembly/runtime.rs`把实际factory保存为Arc，MoonlightClient接factory.clone，ClientStreamObservation接同一Arc。构造字段仍为library/registry/options，无额外构造参数；其registry随实际library/factory持有。初次create前也必须arm(revision=1,request_id=None)，close成功后retire。Tailnet的route.rs运行装配也必须绑定当次实际Host Arc，不能拿默认host的流控制操作另一个capture。
- manager的session_signal必须继续用于HostBackend.prepare。新流cancel只进入Client/交易OperationContext；HostStreamControl没有新watch。HostQuiescent之后按M1合同quiesce/activate route，再restart客户端；最终strictApplied与ACK仍完全由公共manager判断。

## 父集成静态检查与云端注册delta

旧host两处断言需随实现迁移而更新（不是删除检查）：

```python
# test_start_uses_validated_frozen_preference_and_real_acceptance
ordered(self, text, 'JSONObject(bindings.offer())', 'streamConfiguration.validate',
        'streamOptions(requireNotNull(streamAttempt).preference, audio)',
        'currentStreamConfiguration.submitted', 'bindings.startMedia')
# test_launch_is_idempotent_and_does_not_configure_encoder
self.assertIn('stream_can_configure(*h)', prepare)
self.assertIn('!h.stream_accepted ||', source(HOST + 'native/stream_change.cpp'))
```

在`tests/media/android-client/instrumentation_contract.py`的既有15类后追加下列2类，最终17类73方法；保留原类及每个方法，要求同候选SHA的实际方法执行、0skip：

- `io.github.chenming0v0.oreach.android.media.CurrentStreamConfigurationTest`：`absentV2StatusKeepsInitialPlayback`、`foreignStatusCannotAttachCurrentStream`、`realInitialOptionsBindToTheSameOwner`、`stopWinsAgainstLateInitialStatus`。
- `io.github.chenming0v0.oreach.android.media.host.StreamChangeHostTest`：`permitIsSingleUseAndRequiresExactConfigRevision`、`privateJniMethodsKeepExactTypes`、`sameModeCannotReuseOldOutputAndStopWins`。

独立S1系统场景不计入上述单机73方法：

| case | host选择器 | client选择器 | 参数 |
|---|---|---|---|
| `sameApprovalStreamChanges` | `host.StreamChangeHostSystemTest#sameProjectionAndVirtualDisplayAcrossTwoChanges` | `CurrentStreamClientSystemTest#sameApprovalChangesTwice` | 同批准8000→14000→8000；muted/stereo分别执行 |
| `streamChangeProjectionStop` | `host.StreamChangeHostSystemTest#frameworkStopDuringPreparedConfiguration` | `CurrentStreamClientSystemTest#projectionRevocationDuringChange` | 普通AVD必须revokeStage=input_paused；其余stage仅真实mode能力支持时执行 |
| `streamChangePhaseStop` | `host.StreamChangeHostSystemTest#clientStopDuringChange` | `CurrentStreamClientSystemTest#stopDuringChangePhase` | stopPhase为要求验证的真实阶段；未到达即失败，不计skip通过 |

系统类前缀均为`io.github.chenming0v0.oreach.android.media.`。`source_contract`已发现准确6方法，文件hash位于T/new-instrumentation-source.json。

`tests/media/app/android/cloud_pair.py`由父集成加入以下真实接线，原13+3入口全部保留：

1. 从新stream_change_evidence导入CASES/HOST_TESTS/CLIENT_TESTS/source_manifest/validate_archives，从stream_change_pair导入run_pair；HOST_CASES追加3个新case。
2. 增加`--stop-phase`、`--revoke-stage`、`--stream-fps`参数。正例固定30；stop默认input_paused，非默认mode须使用真实能力。stop两类用muted，正例分别跑audio false/true；不允许view-only冒充输入验收。
3. 安装前保存新source_manifest到`current-stream-source.json`，它继承原producer/APK/JNI/source/run/attempt校验并追加准确S1选择器及Rust/patch/hash文件。两端身份方法继续逐方法check_test，不只看OK摘要。
4. 新case调用`stream_change_pair.run_pair(args, shared_params, host_identity, client_identity, source, launch=..., read=read, write=write, attempts=client_attempts)`。复用现有process/stream登记的launch封装，必须恰好一个host与一个client批准；runner只转移夹具/观察，不制造媒体或输入。
5. finally原样保存logcat、原始instrumentation、APK/JNI来源、设备状态、录屏及两端files tar。调用新validate_archives时传case/source/audio/native_log；保存`current-stream-validation.json`并纳入run-status/最终hash。严格对照原始status JSONL、系统trace、RTSP预算、host receipt、同帧decoder/首帧及host finalize。不将native configured/IDR单独视为Applied。
6. `stream_suite.py`追加新S1调用及二次归档复验，仍保留原13+3。workflow静态步骤追加`python -B tests/media/android-host/test_stream_change.py`与`python -B tests/media/app/android/test_stream_change_evidence.py`。

此runner本身有真实GitHub-hosted guard；本任务没有设置伪runner环境或调用云端编排。普通AVD若缺实际新鲜fps/bitrate，正例严格失败并留原始JSONL；不能将失败改skip或调低证据门槛。Tailnet断线、Surface撤销、host窗口超时还需父M1/411/412运行矩阵结合这些平台回收入口做真实联验；新S1 PiP保持逻辑已接，系统PiP运行验证仍须与原矩阵一起执行。

## 来源摘要与公共锁delta

固定Sunshine归档：`738edb646494753fed1a4e4155389ae8e6e11fba`，实际SHA256=`c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb`。0001及series原字节保留，0002继承原rtsp.h依赖并增加受控生命周期hook。upstream-hashes保存原始19文件摘要，并新增三个实际修改单元after及两补丁hash。

下面是相对固定合同的3处现存integration_files增量；公共锁/catalog本任务只读，父集成按path串行更新，随后重新生成catalog：

| 路径 | 原SHA256 | 新SHA256 |
|---|---|---|
| `engine/host/android/stage_upstream.py` | `63e4c4cff2663ffc0810df9358191618b45bdd289dbe7b0ee5c5a7ddef9c760c` | `64f1078511fdbcf7d66ed54d82979833f8c33a5642ba035469db441fef919c34` |
| `engine/host/android/upstream-hashes.json` | `50fd2678d102f967a9721dd51081c0620201a2c5c1fde84b8ad38673295e3bd5` | `3caf9cff77e1d2934f12a6ba41656a69d6157df39674054fcc9f308e029b0fe1` |
| `third_party/media/patches/sunshine-android/0002-stream-rtsp-dependency.patch` | `70c0f7e990962192d1d370a697c4e967d0067cae8e9a2b83fcd54050292281cf` | `4c5a03d716d33311ffcf04b18be274529d7b555bcf01137b534376f0f39ff511` |

最终补丁输出：

- `src/stream.cpp`：`1fb927ec81fe82ca0cbaa404ccd5c44726fafd99c4738d4b2eaaab6319118955`。
- `src/rtsp.cpp`：`92e8e17239ac69fc7391f227add1676839f50a42696ba25fc49916b1447ff7ed`。
- `src/input.cpp`：`bb1e123aacf8a83df6e912584815624d4574f463be4dd078306b00f4beeb4fc6`。

父集成按上述唯一一行更新export.map时，其预期SHA256为`c46eb9565aa24566e9ef32fc92e6a8c7208e804fa1b05745d9d48d5a9dd5ef6f`，还需同步该文件现有integration_files记录；此值是明确delta的预计算，不是本分支已修改的文件摘要。父集成自身后续增加其他导出时应以实际最终字节重算。

## 云端待验与交接证据

- 编译/类型/链接：实际Rust Android trait及可选loader、Kotlin controller适配、Java音频桥、C++/Boost/RTSP patch；rustfmt等格式工具也留真正云端。静态语法不替代这些结果。
- 安装包：arm64-v8a与x86_64 JNI、host私有新增导出、原v1导出、release R8、三项host JNI及原18 client JNI按实际安装包核对。
- 设备：17类73单机方法应真实0skip；原13+3保持；新单批准双切、完整Stop、普通AVD input_paused系统撤销及可达阶段Stop。detached/before_codec/codec_started/before_attach/attached与高模式缺真实能力时记录pending_hardware，不能伪造声明。
- 运行依赖：固定M1/411/412的RUNTIME_SHA与Ornova profile实际合入；CONTRACT_SHA仍为本任务固定dc900a0，不能用浮动dev改变公共签名。
- T/commits-397.json保存四个完整SHA、父节点和精确路径；T/review-397.json保存全部31文件SHA及保护/来源检查；T/source-lock-delta.json为3处锁增量；T/new-instrumentation-source.json为准确方法及源hash。

提交完成后逐文件Git blob与已审查工作树hash相等；W工作区/暂存区干净，base→HEAD diff --check通过。当前交付可由父集成按A1→A2→A3→A4顺序整合，补齐明确公共装配增量后以同一候选获取云端编译与真实媒体证据。
