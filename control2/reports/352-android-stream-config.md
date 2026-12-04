# 352：Android 首次协商流配置实施报告

## 实施前记录

- owner：本任务会话 `codex-fe9c03c0`；不派生或联系其他代理。
- S0_SHA / 固定源码基线 / 初始 HEAD：`14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4`。
- 独占工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-352-android-stream-config`，分支 `codex/android-stream-config`。父仓仅写本报告。
- 已全文读取任务（含文末派发）、350及六份配套报告、CLOUD-ONLY、HANDOFF冻结段、STATE最新段；已读取S0七份公共源码。初始工作树干净、diff --check通过，目标文本均为LF。
- 公共状态使用 `StreamConfigurationOwner`；公共app/core/ffi/media-api/media-client、vendor/patch/hash、workflow/构建入口及其他平台保持冻结。

## 修改前确认与方案

1. `AndroidMediaPort.start` 在首次异步等待前 begin，owner 保存原不可变 attempt；Coordinator 从可信offer与上游默认decoder精确候选取交集，验证冻结偏好后用公共policy序列化v1请求。accepted、实际呈现、失败和完整释放分别回填 submitted/streaming/failed/closed。
2. 新增 `EncoderSelection` 统一H264 Surface/Baseline/尺寸率/对齐/码率校验。prepare先真实启动默认720p30/8000，按最终成功codec逐模式查询并保守发布连续候选包络；高档受API29公开Surface限速通路与当前源刷新率限制。设备声明、configure接受和首IDR分别观察，不进行主线程codec预检。
3. launch的两次prepare_display只幂等记录tuple；RTSP归一码率后、session alloc前调用私有configureStream。capture配置owner串行进行输入暂停/手势释放、同VD detach、旧drain join/释放、新encoder configure/start、同VD resize/attach、授权重查、revision/几何发布和新IDR。停止标志不可复活；失败进入统一撤销/回收。
4. native capture绑定已接受revision，touch_port及鼠标分母消费真实video尺寸；输入使用不可变video/capture/display/rotation/revision快照并丢弃旧映射事件。系统resize/rotation更新源几何，同VD按当前video尺寸调整，API34未知/部分区域保持观看。
5. 增加针对性Android配置/几何/同VD测试与纯Python静态合同，保留现有音频、输入、PiP、30秒及重复consent门禁。先写scratch临时审查脚本，检查真实接线、生命周期顺序与冻结范围；本机只运行Python静态/文件/hash，所有编译/媒体/设备运行由父集成云端执行。
6. 最终仅允许文件逐一暂存并commit --only；记录完整SHA、文件、静态结果、JNI签名、云端接线清单及S1/高刷新真机阻断。

## 精确允许写集

以下相对于上述独占工作树，实际提交清单在最终交付段收敛：

- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaState.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfiguration.kt`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightCapabilities.java`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightDecoder.java`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CapturePreparation.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CaptureStreamConfiguration.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometry.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/AccessibilityInputBridge.kt`
- `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java`
- `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderSelection.java`
- `engine/host/android/native/apps_android.cpp`
- `engine/host/android/native/apps_android.h`
- `engine/host/android/native/video_mediacodec.cpp`
- `engine/host/android/native/input_android.cpp`
- `engine/host/android/native/media_android.h`
- `engine/host/android/native/sunshine_core_adapter.cpp`
- `engine/host/android/integration.md`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfigurationTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamConfigurationHostTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometryTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/HostSystemTests.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/ProductionHostDeviceHarness.kt`
- `tests/media/android-host/test_stream_config.py`
- `tests/media/android-host/check_static.py`
- `tests/media/android-host/README.md`


## 实施结果与精确接线

已实现本轮S0 Android新连接配置和首次RTSP编码配置。客户端使用同一个公共owner，在start首次异步等待前冻结preference；真实offer和本机上游默认decoder精确tuple求交集后通过原androidMediaStart传入完整v1。next变更不修改submitted；accepted与实际呈现分别进入Submitted/StreamingUnconfirmed，confirmed保持null。当前修改返回Unsupported。失败、迟到poll/取消和完整释放沿原attempt/key和sessionSerial处理。

host默认prepare真实启动720p30/8000，保留一次consent/唯一VD。EncoderSelection同时供快速声明和实际EncoderBridge使用，检查H264 Surface/Baseline/8bit SDR、宽高对齐、areSizeAndRateSupported和码率区间；最终成功实例提供name/hardware。高于30需API29公开Surface限制通路、当前源刷新率及该实例模式声明；候选有洞时收紧连续v1包络。未逐模式预建codec，因此非当前模式仅为DeviceDeclared；本机没有设备查询或configure运行结果。

prepare_display的launch/resume/execute重复调用只幂等记录tuple；accept_stream验证无活动stream、live授权、launch/RTSP一致、H264/SDR/BT709 limited/音频后，使用已归一的encoder目标调用私有configureStream。返回configured和实际实现/tuple/码率/revision经native核对后才允许原session alloc。JNI异常转换为真实协商失败并统一stop，不吞错。

同模式更新真实setParameters目标码率并清旧AU/requestIDR；变模式暂停输入等待手势抬起→同VD detach→join旧drain/清队列/释放旧Surface及codec→同implementation按新tuple configure/start→主线程同VD resize/attach→重查授权→发布revision和几何→新IDR。中间不消耗第二次consent，不释放Projection/VD/音频，不把旧live/consumed/stopped重置。失败和系统撤销进入统一stop；native session先join再bridge最终释放。晚到主线程attach在前后核验授权。

编码目标在Java最后转换为bps；客户端网络预算和归一后编码目标分开，去掉native 500–20000 clamp及Java min(maxBitrate)。API29+ max-fps-to-encoder使用float，保留no-B/Baseline/BT709 limited及重复旧帧保活语义；没有capture-rate或PTS伪造。IDR请求清AU/partial与解析状态，仅重载当前实例参数集；新codec不继承旧SPS/PPS。实际输出尺寸不一致失败；缺失的output frame-rate/bitrate保持null。

video.capture绑定已接受revision，readVideo long[3]携带PTS/IDR/revision，保持首IDR超时与PTS单调检查。touch_port、绝对/相对鼠标初始位置、边界和分母使用配置宽高。输入携带不可变video/capture/display/rotation/revision快照与队列mappingRevision，旧事件丢弃、旧手势抬起后再开放新映射；授权generation不复用为几何revision。API34等待真实resize，未知/部分区域禁止输入；来源旋转用当前video尺寸resize原VD。客户端offer.display仍作来源几何，不伪作confirmed视频尺寸；呈现Surface/SurfaceId、音频和PiP所有者保持现有链路。

精确实现入口（以下路径相对独占工作树）：

| 函数 | 路径及行号 |
| --- | --- |
| `AndroidMediaPort.start` | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt:68` |
| `MediaCoordinator.startIfReady` | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt:163` |
| `AndroidStreamConfiguration.validate` | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfiguration.kt:16` |
| `EncoderSelection.supports` | `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderSelection.java:17` |
| `EncoderBridge.configure` | `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java:53` |
| `HostCaptureBridge.configureStream` | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt:187` |
| `CaptureStreamConfiguration.configure` | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CaptureStreamConfiguration.kt:47` |
| `prepare_display` | `engine/host/android/native/apps_android.cpp:36` |
| `accept_stream` | `engine/host/android/native/apps_android.cpp:46` |
| `video.capture` | `engine/host/android/native/video_mediacodec.cpp:17` |
| `input.geometry` | `engine/host/android/native/input_android.cpp:20` |
| `AccessibilityInputBridge.updateGeometry` | `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/AccessibilityInputBridge.kt:56` |
| `MoonlightDecoder.setup` | `engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightDecoder.java:43` |

## 模式与观察层级

| 模式 | 发布条件 | 证据层级与本轮状态 |
| --- | --- | --- |
| 1280×720@30 | 默认8Mbps配置成功，实际最终codec精确声明 | prepare运行成功时ConfigureAccepted；本轮仅源码/静态完成，云端待执行 |
| 1280×720@60/90/120/144 | 同一最终codec精确尺寸率/对齐/默认码率声明、API29+、当前源刷新率不低于目标，且更低产品候选无空洞 | offer为保守包络；本机详细mode_evidence为DeviceDeclared；该模式首次RTSP真实configure/start后才是当前ConfigureAccepted |
| 首IDR | 已安装实例、请求IDR的PTS边界、同revision读取 | 单列first_idr_pts_us/first_idr_monotonic_ns；不作为持续吞吐 |
| 客户端FPS | 实际frames_presented及呈现单调时钟 | 沿原呈现采样；不以请求/配置FPS填充 |
| 远端confirmed | v1无版本化实际参数回执 | confirmed保持null，S1后续提供 |

私有JNI新增`HostCaptureBridge.configureStream(width:Int,height:Int,fps:Int,encoderBitrateKbps:Int):String`，descriptor=`(IIII)Ljava/lang/String;`。readVideo descriptor仍为`(Ljava/nio/ByteBuffer;[J)I`，本机metadata改为long[3]。原setBitrate(Int)保留本机bps接口且显式失败，native视频线程不再重设/clamp码率；它不是远端操作。既有HostCaptureBridge `{ public *; }`覆盖新方法，最终R8/APK仍需云端验证；C导出维持10项。

## 本机验证与审查

- `tests/media/android-host/check_static.py`：70文件、45棵语法树通过；新增14项静态合同全过，固定Sunshine源码/hash/补丁精确应用、10个C ABI声明/导出和JNI文本接线通过。
- `tests/media/android-client/check_moonlight.py`：8份vendor字节与锁定归档一致，8个私有上游字段、9个生产Annex-B源码夹具、真实factory/setup/stop接线通过。没有改变上游解码算法。
- `engine/ci/check_static.py`：406文件的UTF-8/LF、TOML、Python AST与绑定配置通过。
- scratch `review_352.py`：39项检查、27实际文件通过；精确写集、LF/无BOM、唯一VD/consent、归一后RTSP、同revision、无固定分母/clamp和局部重配合同。
- scratch `replay_352.py`：纯Python合同模型覆盖7个停止边界及正常路径、22几何点/黑边和8个FEC/音频/开销预算例；明确为模型，不计Android执行。
- 初次静态stage复用的350取证目录缺LICENSE，未完成该次stage；随后从固定Sunshine归档复核SHA256=`c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb`后仅提取src/LICENSE到本任务scratch，完整检查通过。未修改原证据目录或锁定vendor。
- 人工复审了同mode码率、变mode编码器释放/附着、停止/主线程回调、原音频/输入/PiP清理。修正accepted编号先保存再进行可能失败的平台绑定，poll/取消使用原attempt；补当前实例CSD恢复、同几何重复resize去重、实际输出尺寸检查。原30秒、音频、PiP、框架撤销、deny/cancel、重复consent测试均保留。

证据目录：`C:/Users/HEI/.fastctx/world/conversations/codex-fe9c03c0/scratch`，关键文件为`host-static-final.txt`、`moonlight-static-final.json`、`engine-static-final.txt`、`review-352.json`、`replay-352.json`、`commit-paths.txt`、`source-references.json`。

## 父集成云端接线与未关闭项

完整类名、方法、参数和文件交换见独占树`tests/media/android-host/README.md`第352节。独立instrumentation新增AndroidStreamConfigurationTest 7项、StreamConfigurationHostTest 2项，DisplayInputGeometryTest现4项，共13项；系统方法不混进无配对名单。新增StreamConfigurationHostSystemTest的首次配置正例及系统stop阶段例，与StreamConfigurationClientSystemTest的普通/正式Phone配置入口及预期撤销入口配对。

先保留旧默认8000完整矩阵，再用新批准连接14000、muted/stereo、正式Phone/同Surface，设备声明允许时再跑非默认FPS。host保存stream-configuration-prepared/streaming.json，验证同CaptureId/Projection/VD/displayId、唯一VD创建、bootstrap/current编码器实例、revision=2、归一后码率、首IDR、返回视频中的真实点击/文本与30秒持续采样。client wrapper在播放中保存下次偏好并调用Unsupported当前修改，核验同注册Surface和继续呈现。对request budget与encoder target逐份比对真实RTSP日志。

系统撤销测试在consent之前安装内部阶段observer，在input_paused/detached/before_codec/codec_started/before_attach/attached调用真实MediaProjection.stop，并要求原授权无法再次configure、旧CaptureId/输入失效。除input_paused外需真实非默认模式；能力不足不能以skip或模拟声明通过。仍须云端复验拖动中resize、旧mapping排队后失效、Surface丢失、系统PiP与音量、stop→新批准重连。

本机没有编译、Android instrumentation、ADB/AVD、应用或媒体执行。Kotlin/Java/C++类型与SDK常量、Android双ABI/APK/R8/JNI解析、实际设备生命周期竞争全部等待父集成在同一候选SHA运行并确认0 skip。ProjectionService超出352写集：源码唯一getMediaProjection点与一次性guard已核验，运行次数需云端trace补采；新增运行观察直接计数VD创建并保存Projection身份，未把源码计数伪装成系统运行计数。

S1认证动态切换/restart与完整远端确认消息未提供，因此活动流修改明确Unsupported；当前实现只处理首次RTSP alloc前配置。真实120/144仍需要已授权高刷新Android真机/可靠真机服务，按350固定双轮30秒/预热3秒/12秒窗口记录源新帧→编码PTS→传输→解码→呈现及显示trace。当前AVD与静态结果不能关闭硬件吞吐验收。

## 实际提交文件

以下27文件均在任务限定写集，apps_android.h无需修改；公共/冻结路径未改：

- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfigurationTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/ProductionHostDeviceHarness.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometryTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/HostSystemTests.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamConfigurationHostTest.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfiguration.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaState.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/AccessibilityInputBridge.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CapturePreparation.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CaptureStreamConfiguration.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometry.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightCapabilities.java`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightDecoder.java`
- `engine/host/android/integration.md`
- `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java`
- `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderSelection.java`
- `engine/host/android/native/apps_android.cpp`
- `engine/host/android/native/input_android.cpp`
- `engine/host/android/native/media_android.h`
- `engine/host/android/native/sunshine_core_adapter.cpp`
- `engine/host/android/native/video_mediacodec.cpp`
- `tests/media/android-host/README.md`
- `tests/media/android-host/check_static.py`
- `tests/media/android-host/test_stream_config.py`


## 最终提交与工作树状态

- 完整commit SHA：`2926b3e1d4546b879f30fc557daf2f9df427f0a6`。
- commit：`feat: 按协商配置 Android 捕获流`。
- 唯一父提交、S0_SHA及实施基线均为`14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4`，未使用浮动dev增量。
- 分支：`codex/android-stream-config`；独占工作树仍为`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-352-android-stream-config`。
- 精确27路径逐文件stage后以`git commit --only --file <scratch/commit-message.txt> -- <27个明确路径>`提交。提交父节点/路径集合与预先保存清单一致；提交前后diff --check、LF/无BOM检查通过；提交后工作树与暂存区均干净。
- 最终对全部27修改路径再核验，其中23份Kotlin/Java/C++/头文件语法树通过（包括ProductionHostDeviceHarness）；记录为`changed-syntax-final.json`。这仍是静态解析，不是类型编译。
- 提交清单、完整文件SHA256与工作树复核见scratch `delivery-352.json`。
- 父仓报告仅本文件，留给父集成收录，未纳入Oreach源码提交。未推送、dispatch、合并或发布；未派生或联系其他代理；未执行本机编译、设备或媒体运行。

本轮交付为可审查的首次启动配置/真实能力接线/同VD重配源码及测试入口。云端类型编译、APK/R8、设备功能与真实120/144吞吐待父集成按上述清单验收。
