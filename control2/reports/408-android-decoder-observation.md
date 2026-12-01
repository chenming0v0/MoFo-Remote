# 408：Android 真实 MediaCodec 输出观察

## 修改前方案、owner、基线与写集

owner：本会话 `codex-3166a7c3`。独立执行，不派生或联系代理。已全文读取任务408、CLOUD-ONLY、374/382报告、设计§6.4/6.5/7，以及实际 Java/JNI owner、上游恢复流程和现有测试接线。

固定基线：`bfc165aef412a4c944ae2927c1ba3b72996ec860`。工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-408-decoder-observation`，分支：`codex/android-decoder-output-observation`。父仓只写本报告，不提交。原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。

源码初始无diff；允许范围的既有文件均为UTF-8/LF。新文件与编辑保持UTF-8/LF，提交前后检查diff --check、CR/BOM及精确写集。

精确计划写集（相对独占工作树）：

- `engine/client/android/native/client_android.cpp`
- `engine/client/android/native/decoder_jni.cpp`
- `engine/client/android/native/android_media.hpp`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightRenderer.java`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/NativeBridge.java`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/DecoderEvents.java`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/StreamOutputObservation.java`（新增）
- `tests/media/android-client/test_output_observation.py`（新增纯Python回归）
- `androidApp/src/androidTest/java/io/github/chenming0v0/oreach/media/client/StreamOutputObservationTest.java`（新增Java/instrumentation）
- `androidApp/src/androidTest/java/io/github/chenming0v0/oreach/media/client/StreamOutputObservationDeviceTest.java`（新增真实Surface/生产Java解码观察）
- `tests/media/android-client/observation_fixture_jni.cpp`（新增，仅测试APK的真实C ABI调用夹具；父集成补CMake source delta）

现有测试目录为 `androidApp/src/androidTest/kotlin`、`tests/media/android-client`；新增Java使用默认androidTest/java source set。现有NativeBridge全成员keep已覆盖新JNI getter，初步无需修改moonlight-rules.pro。若编译/测试接线需要额外delta，只在报告列明交父集成，不改CMake/workflow/原59项名单。

实施顺序：

1. 新增独立观察对象，仅由生产OnFrameRenderedListener及对应原始Stamp填入当前serial的首份真实格式/首帧证明；格式取同MediaCodec.getOutputFormat的width/height与完整合法inclusive crop，implementation取实际codec.getName。缺字段/查询异常保持空；非法尺寸/crop经当前代次核验后报告既有decode错误。
2. 缓存恢复监视器引用，保持 `recoveryMonitor → stampsLock`；呈现先捕获codec/recoveries/Stamp快照，释放锁查询格式，再按相同锁序核对并发布。submit早到回调在锁外完成查询，提交跨恢复则丢弃旧票据；不持stampsLock调用上游submit。首份有效证明后不逐帧查格式/建JSON。
3. 同codec恢复也推进decoder_serial、清尺寸/首帧。getter只复制缓存并核当前codec/recoveries/Surface/accepting，恢复尚未被observeCodec接收时只返回新serial空观察，不因读取安装监听器或修改状态。
4. NativeBridge新增独立 `streamObservation(long mediaId, long wireMediaId, long generation)`；native可选私有导出 `oreach_android_sinks_observation_v2` 保持冻结buffer/error/context布局，两段读取无副作用，shared_ptr lookup与既有destroy busy约束保证owner隔离。64位frame/PTS/context完整保存，JSON输出unsigned数值身份。
5. scratch临时Python源码绑定/确定性并发模型复现恢复穿过格式查询、早到回调、锁序、旧codec、Surface/stop失效、crop/缺字段、64位、统计不补帧、buffer查询及destroy竞争；新增长期Python回归和云端Java测试，核原59项与13+3场景源码不变。
6. 仅本机Git、Python静态/文件/hash/mock验证；Java/Gradle/Kotlin/C++/Cargo/Node/ADB/模拟器/应用/媒体均不执行。精确git add与commit --only，专业中文正文、英文提交前缀；交完整SHA、JSON/JNI/export/构建/名单delta与云端待验。

## 验证与交付

实现及本机允许的静态/模型验证已完成；本次不执行云端编排。提交SHA：`eceb7c9c7d6db4d741ac05e52d50d4282e7a2e8c`。

实际写集就是前述11路径：6份既有生产文件、1份新增生产Java文件、1份Python回归、2份Java instrumentation与1份测试JNI夹具。生产CMake、workflow、Rust/C0、host/平台Kotlin、公共C头、vendor、锁文件、原59项名单均未写。`moonlight-rules.pro`无新增规则；`androidApp/proguard-rules.pro`已有NativeBridge全成员keep覆盖新getter，观察对象由Java直接引用。

## 实际输出、锁序与读取语义

- `MoonlightRenderer.onRendered`只接收当前codec、当前recoveries、accepting且Surface有效的回调。以该回调的实际上游timestamp查原始Stamp，保留64位frame_index/PTS；没有Stamp的回调不能构造输出证明。提交未返回时的早到回调保存codec/recoveries/ns，提交结束核同代次后在锁外完成观察。
- `StreamOutputObservation.readFormat`只调用该MediaCodec的`getOutputFormat()`及`getName()`。coded尺寸来自输出width/height；crop全缺时visible=coded，完整crop按右/下边界inclusive计算。部分crop/缺宽高/类型错误/查询异常保持空；负crop、越界、反转或非正尺寸经当前代次复核后只报一次既有decode错误。
- `queryAndReport`在不持恢复监视器及stampsLock时查询格式，随后按`recoveryMonitor → stampsLock`再次核codec/recoveries/accepting/Surface，再把格式和对应首份可验证呈现帧一起写入。早到回调亦走同一复核。上游submit期间不持这两把锁；silence只取stampsLock并在后续prepareForStop前释放，没有反向取锁。
- 同对象restart/reset与对象替换都推进decoder_serial并清旧proof/stamps/earlyRenders。getter发现恢复已发生但observeCodec尚未接收时计算应有新serial、返回空proof，不写观察缓存；后续observeCodec按相同公式接收代次。原owner在新帧真正呈现前无法以旧尺寸/首帧通过。
- 成功后固定保存当前代次的首份完整输出及同帧first_presented；普通后续回调直接发原decoded/presented，不再查格式或分配观察对象。缺格式时仅真实回调可触发250ms限频重试；只有getter构建JSON。
- NativeBridge的原statistics、emit、decoded/presented/played和音频调用块与基线逐字节一致。统计、setup尺寸、Surface尺寸不能填观察。JNI原提交的`frame_index`/`pts_us`仍是jlong；JSON用无符号十进制保留owner/context/frame的uint64位型，PTS沿原INT64_MAX校验完整输出。
- 原生getter以lookup取得shared_ptr后再读Java，不持owners_mutex进入Java。并发读期间既有destroy的use_count检查返回Busy；destroy成功后的lookup返回StaleHandle。buffer先报告written，容量不足只返回BufferTooSmall；重读允许观察自然变化，没有启动/提交/配置或消费缓存操作。

## 私有接口与固定JSON

生产可选导出（位于`liboreach_android_media.so`，默认可见性）：

```c
int32_t oreach_android_sinks_observation_v2(
    uint64_t owner, oreach_media_buffer_v1* output, oreach_media_error_v1* error);
```

生产Java方法：`NativeBridge.streamObservation(long mediaId, long wireMediaId, long generation): String`，JNI descriptor精确为`(JJJ)Ljava/lang/String;`。三个context身份来自native Owner持有的冻结C context；owner来自NativeBridge构造身份。既有构造`(JLandroid/view/Surface;)V`、videoSubmit`(Ljava/nio/ByteBuffer;JJ)I`、nativeEvent`(JIIJJJJLjava/lang/String;)V`均保持。

以下为接口形状示例，数字用于说明字段，不是本轮设备测量：

```json
{"schema_version":2,"owner":12,"native_context":{"media_id":42,"wire_media_id":77,"generation":1},"decoder_serial":1,"decoder":{"source":"mediacodec_output_format","frame_index":3,"pts_us":100000,"coded_width":1280,"coded_height":720,"visible_width":1280,"visible_height":720,"implementation":"c2.android.avc.decoder"},"first_presented":{"frame_index":3,"pts_us":100000,"monotonic_us":9090000}}
```

没有完整真实输出、恢复后尚无新帧、stop或Surface无效时，同根其余字段保持，`decoder`与`first_presented`均为null。根字段精确6项，没有追加Applied/FPS/会话租约或借用v1 Statistics。

## 本机验证证据

scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-3166a7c3/scratch`。

- `review_408.py` / `review-408.json`：源码锁区间检查、11文件UTF-8/LF/无BOM/无尾空白和hash、冻结路径相对固定基线无diff、JNI18签名/冻结ABI3签名、原13类59方法和新增2类7方法源码清单通过。
- `python-regressions.txt`：新增`test_output_observation.py`的14项纯Python回归全部通过。覆盖同codec恢复、替换codec、Surface/stop失效、早到回调、提交跨恢复、同codec旧timestamp不认领新帧、crop/缺字段/错类型、未呈现/统计不补帧、两段buffer读无副作用、destroy隔离。删掉查询后复核和反转锁序的两个源码反例均被拒绝。
- `review_408.py`还以Python线程和Event屏障固定4种交错：restart、replace、surface、stop穿过锁外格式查询；恢复线程能拿锁，查询回填全部被拒绝。此为并发模型，不是MediaCodec执行。
- 同脚本直接解释生产Java的`fromFormat`、`readFormat`、`Snapshot.json`有限语法树：9份格式输入、3份codec查询返回/异常、2份JSON状态通过；`source-interpreted-observation.json`精确保留大于2^63的frame、uint64最大owner、大于2^53的context/PTS和裁剪尺寸。该JSON为源码解释结果。
- `check-sources-with-type-delta.json`：现有`check_sources.py`需要新增Java参数类型映射，原仓文件运行会抛`KeyError: StreamOutputObservation`；临时脚本只在内存应用下节精确映射后，62文件语法、18 JNI descriptor、3冻结ABI声明通过。新Java测试目录另外两份语法树也通过。
- `moonlight-static.json`：原check_moonlight验证8份vendor字节/hash、8个反射字段、9份生产Annex-B源码夹具及工厂/停止接线通过。
- 原13+3双端编排、59项名单及对应冻结目录与基线无diff；diff --check通过。新增测试未算入既有设备成功数。

## 父集成所需精确增量与云端待验

本任务按独占写集交付以下delta，不修改相应公共文件：

1. `tests/media/android-client/check_sources.py`的`names`字典添加`'StreamOutputObservation': 'Lio/github/chenming0v0/oreach/media/client/StreamOutputObservation;'`。这是纯Java私有观察回调的参数类型，现有扫描器会扫描所有public void方法；不增加JNI原生回调。其ROOTS应同时加`androidApp/src/androidTest/java/io/github/chenming0v0/oreach/media/client`，覆盖两份新Java测试。
2. `tests/media/android-client/CMakeLists.txt`第2行的测试库来源改为`add_library(oreach_android_media_test SHARED fixture_jni.cpp observation_fixture_jni.cpp)`。生产库仍用原3个cpp，Gradle主Java目录与androidTest默认Java目录已存在，无需新增生产构建目标。父集成未接此行前，新增设备类的native方法不可执行。
3. `scripts/release_media/native_contract.py`的Android media分支，对包含本提交的v2安装清单追加`oreach_android_sinks_observation_v2`符号核验；双ABI库/APK摘要、同SHA打包来源与实际符号表一并验。运行时消费仍按设计把该符号视为可选；旧包没有getter时不支持新观察。
4. 在`.github/workflows/media-control2.yml`现有Moonlight源码检查步骤追加`python -B tests/media/android-client/test_output_observation.py`；实际设备名单在`tests/media/android-client/instrumentation_contract.py`原CLASSES之外追加以下两个类，保留原13类59方法。整合后应15类66方法，新增7项必须逐方法真实执行、0skip，并绑定同SHA/run/attempt/APK/JNI；13+3系统场景继续独立验收。

| 新增完整测试类 | 精确方法 |
| --- | --- |
| `io.github.chenming0v0.oreach.media.client.StreamOutputObservationTest` | `inclusiveCropUsesOutputBufferDimensions`、`missingFieldsAndPartialCropRemainPending`、`invalidCropAndNonpositiveDimensionsAreRejected`、`jsonPreservesUnsignedIdentityAndPairedFrame`、`firstProofIsStableAndRecoveryClearsBothParts` |
| `io.github.chenming0v0.oreach.media.client.StreamOutputObservationDeviceTest` | `nativeGetterTracksRealOutputAndRejectsDestroyedOwner`、`actualCodecRestartRequiresNewPresentedProof` |

新增测试JNI类为`io.github.chenming0v0.oreach.media.client.StreamOutputObservationDeviceTest`；六个static native方法和descriptor：`nativeOpen(Landroid/view/Surface;)J`、`nativeStart(J)V`、`nativeVideo(J[BJJ)I`、`nativeSnapshot(J)Ljava/lang/String;`、`nativeProbe(J)[J`、`nativeClose(J)V`，只进入测试库。

五项规则测试使用人工MediaFormat。两项设备测试分别经真实C ABI和生产MoonlightDecoder：640×360实际Surface显示1280×720媒体，以不同尺寸证实没有读Surface尺寸；高位frame/PTS/context、无输入时反复两段读不产生帧、真实呈现后同帧proof、Surface销毁失效、destroy后-7和新owner初始空观察；另向上游注入restart请求，实际stop/configure/start仍由生产线程执行，要求计数推进、新serial先为空、后续IDR实际呈现才重新填proof。原始JSON保存为`media-evidence/output-observation-*.json`，超时保留pending快照。

云端待验：上面delta接入后的Java/C++类型编译、arm64-v8a/x86_64产物与私有符号、release R8、原59项+新增7项、原13+3场景的设备执行与恢复行为。CLOUD-ONLY下本轮只完成源码/静态/模型证据，没有设备通过或持续120FPS结论。没有push、dispatch、cancel或代理通信。

后续397应以包含本提交的基线继续，保留本Java/JNI观察及新增测试；Rust ticket/ObservationRegistry与C0消费由父集成接入。


## 最终提交记录

- 完整提交：`eceb7c9c7d6db4d741ac05e52d50d4282e7a2e8c`，`feat: 添加 Android 解码真实输出观察`。
- 父提交精确为固定基线：`bfc165aef412a4c944ae2927c1ba3b72996ec860`；分支：`codex/android-decoder-output-observation`。
- 前述11路径逐文件git add并使用commit --only；提交路径集合、每个提交blob与验证时hash、UTF-8/LF、diff --check全部核对，工作树与暂存区干净。
- `scratch/commit-verification.json`保存提交、父节点、精确路径和验证状态；父仓仅本报告未提交。
- 本轮交付为实现与源码/模型验证；父集成按上节delta接入同SHA云端构建及7项新增测试后验收真实设备结果。
