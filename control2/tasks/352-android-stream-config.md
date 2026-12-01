# 352：Android 真实启动流配置与同 Capture 的协商编码

状态：供父集成审核后派发。先依赖350报告的S0共享合同；本任务实现首次流协商和capture内部重配，S1未落地前不提供正在播放会话的远端动态修改。

## 背景、目标与现有事实

用户希望Moonlight/Sunshine最终实现120FPS，画质/FPS/码率设置真正进入媒体链。350基于Oreach `71a4df200c0598da40a419c9f1cc0418111d10b6` 查明：

- Android客户端 `MediaState.streamOptions` 固定1280×720@30/8000kbps，`MediaCoordinator.startIfReady`直接消费它。
- `MoonlightCapabilities.capabilities`只测720p30、1080p60、2160p60，120请求即使host支持也过不了本机能力闸门。
- host的 `ProjectionService → HostCaptureBridge.prepare → EncoderBridge.configure → createVirtualDisplay` 在offer和client launch之前完成，已固定720p30编码器；单改客户端或FPS常量不会配置实际链。
- Android已有自有 `apps_android.prepare_display/accept_stream` 接缝，分别由锁定Sunshine补丁从launch/resume和RTSP调用。`accept_stream`拿到扣除FEC/音频/开销后的编码目标码率，在session alloc/start之前执行。
- API34 consent和MediaProjection只允许一次createVirtualDisplay；同一个VD的resize/setSurface是可用的真实重配路径。客户端呈现Surface与被控端encoder输入Surface是不同所有者。
- 输入native分母1279/719、touch_port和Kotlin DisplayInputGeometry均固定720p，修改视频尺寸必须同步几何。
- 完整media.stop会取消批准/route并终止Projection；当前没有同批准的远端restart事务。Java setBitrate不是远端操作接口。

目标：接通S0新连接配置；按设备真实模式能力生成保守offer并按首次协商参数配置encoder；复用同CaptureId、Projection、VirtualDisplay，保留API34一次性consent、输入/音频/PiP/停止合同；默认720p30回归可用。支持声明、configure成功、实际吞吐分别报告。

## 必读、路径与工作树

- 父仓 `R = C:/Users/HEI/Desktop/MoFo-Remote(2)`；原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)`只读。
- 读 `R/control2/CLOUD-ONLY.md`、`R/control2/HANDOFF-20261201.md`冻结段、`R/control2/STATE.md`最新段、`R/control2/reports/350-high-frame-rate-implementation-boundary.md`全文。
- 配套报告精确路径：`R/control2/reports/288-prototype-100-parity-audit.md`、`R/control2/reports/294-120fps-hardware-runner-feasibility.md`、`R/control2/reports/335-cloud-android-readiness.md`、`R/control2/reports/293-android-host-pair-cloud-failure.md`、`R/control2/reports/278-android-pointer-and-pinch.md`、`R/control2/reports/328-pip-review-and-cloud-wiring.md`。
- 只读源码基线 `R/.temp/agent-worktrees/oreach-350-hfr-plan` 固定71a4df2；实际修改基线由父集成提供包含S0的共同dev SHA。
- 指定实施工作树 `W = C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-352-android-stream-config`；分支 `codex/android-stream-config`。记录完整`S0_SHA`和实际HEAD，不在主Oreach或350工作树修改。已存在目录先读Git状态，不覆盖/清理。
- 父仓仅写 `R/control2/reports/352-android-stream-config.md`。改源码前先写基线/owner/方案/精确写集，检查现有逻辑、diff和CRLF。
- 上游已验证源码/证据：`C:/Users/HEI/.fastctx/world/conversations/codex-6b158180/scratch/sunshine`；`C:/Users/HEI/.fastctx/world/conversations/codex-cd209d3b/scratch/350-source-evidence.json`；同目录`aosp-api34/{MediaProjection,VirtualDisplay,MediaFormat}.java`。优先复用，只读，不运行上游。

## S0共同依赖：父集成先提交

父集成独占所有共享app/domain/UI及其测试，提供350第7节的类型、状态与可选`MediaPlatformPort.streamConfigurationPort`：

```kotlin
interface StreamConfigurationPort {
    val streamConfiguration: StateFlow<StreamConfigurationState>
    suspend fun saveNextStart(value: StreamPreference): StreamChangeResult
    suspend fun changeCurrent(target: MediaTarget, value: StreamPreference): StreamChangeResult
}
```

默认720p30/8000、H264 8-bit SDR、packet_size=1024，audio依真实能力。`StreamPreference`包含revision、width/height/fps/bitrateKbps、可选qualityPreset；请求预算与encoder目标码率分开，初期网络预算产品策略2000–20000kbps，超限明确拒绝。`nextPreference`、`submittedPreference`、`confirmed`分离；SavedForNextStart不能当Applied。S0需将120加入共同候选目录并按能力禁用/启用，平台不另造公共模型或UI。

派发时S0缺失可继续源码取证，依赖它的修改保持阻断并报告具体缺项；不得自行改共享文件或绕开合同。344视觉、348扫码均不在本任务写集。

## 独占写集

以下相对绝对W。新增模块限定如下；实际只改需要的文件：

**Android客户端与平台owner**

- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaState.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfiguration.kt`（新增）
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightCapabilities.java`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightDecoder.java`（仅精确模式/所选decoder验证及必要观察，不动上游解码算法）

**Android捕获与协商**

- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CapturePreparation.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CaptureStreamConfiguration.kt`（新增，配置/几何revision与encoder-only重配）
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometry.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/AccessibilityInputBridge.kt`
- `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java`
- `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderSelection.java`（新增，精确候选与设备能力）
- `engine/host/android/native/apps_android.cpp`
- `engine/host/android/native/apps_android.h`
- `engine/host/android/native/video_mediacodec.cpp`
- `engine/host/android/native/input_android.cpp`
- `engine/host/android/native/media_android.h`
- `engine/host/android/native/sunshine_core_adapter.cpp`（仅新内部状态初始化/清理和私有JNI必要接线，外部ABI不变）
- `engine/host/android/integration.md`

**针对性测试与文档**

- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfigurationTest.kt`（新增）
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamConfigurationHostTest.kt`（新增）
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometryTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/HostSystemTests.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/ProductionHostDeviceHarness.kt`（仅必要的实际配置/证据访问，不删既有用例）
- `tests/media/android-host/test_stream_config.py`（新增Python静态合同）
- `tests/media/android-host/check_static.py`（将固定常量断言改为真实参数接线/授权/唯一VD断言，不能削弱门槛）
- `tests/media/android-host/README.md`

只读冻结：`engine/native/include/oreach_media_v1.h`、整个`engine/media-api`、`engine/media-client`、`engine/core`、`engine/ffi`、锁及所有vendor/上游补丁与hash、workflow、Gradle/CMake公共构建入口、shared app与测试、Windows所有实现、扫码/视觉范围。新增私有JNI方法由现有HostCaptureBridge公开方法keep规则保留；若实际构建证明还需规则变更，给父集成精确路径/签名，不偷偷扩写集。

## 实施顺序与具体函数合同

### A. 客户端真实初次配置

1. 读 `AndroidMediaPort.start`、`MediaCoordinator.begin/startIfReady/refreshSnapshot`、`MediaState.streamOptions`、`MediaBindings.startMedia`与Android FFI授权路径。保留真实route一次接管、Surface登记、授权校验和cancel/release。owner在start第一次异步等待前固定submitted preference；下一次save不改变本次。
2. `streamOptions`改为接收已验证的preference和audio；数值传进现有 `androidMediaStart`，不加未知v1字段。新的`AndroidStreamConfiguration`实现S0port及状态，避免把所有逻辑堆到Coordinator。
3. 从本次可信offer的单条codec capability和本机decoder精确tuple求交集。`MoonlightCapabilities.capabilities`使用上游默认selected算法，逐个查询有限产品候选，并按S0要求投影保守v1包络；`MoonlightDecoder.setup`仍核查实际renderer选中的MediaCodecInfo支持该tuple。不得把多个模式的宽/高/FPS独立取max。
4. 首阶段候选是1280×720的30、60、90、120、144；只发布设备查询/配置和产品策略确实允许的项。1920×1080等扩展由父集成另行加入共同目录后再启用。代码以参数传递真实尺寸，不能仍在native/几何里写死；测试可直接覆盖不同几何，但不借此扩大产品能力。
5. `changeCurrent`在S1前返回Unsupported，不改当前target/Projection/Surface；允许saveNextStart并明确其作用范围。OperationAccepted不作完整生效回执，当前FPS继续使用真实呈现采样；实际宽高/encoderFPS/码率没有观察就为空。

### B. host能力与编码器选择

1. `CapturePreparation.capabilities`与`EncoderBridge.configure`共享`EncoderSelection`。候选需H264、Surface输入、Baseline、8bit SDR、精确areSizeAndRateSupported、宽高对齐、码率上下界，所选implementation/hardware真实来自最终成功实例。
2. 为发布的有限模式区分DeviceDeclared、ConfigureAccepted、实际首IDR。若逐模式configure/start预检，只在媒体管理线程的prepare阶段、创建VD前串行创建/释放codec；快速capabilities查询只读设备声明/已完成快照，不在主线程做codec预检。不得消耗第二次projection授权，不假设双codec并发。最终prepare仍真实启动默认720p30并唯一创建VD，保留当前可用回归。
3. 高于30/60的候选必须来自本次设备的精确模式证据，不因机型名或一个max_fps推断。源Display当前刷新率单列观察，可作为产品限档条件；它不能替代MediaCodec能力或吞吐证据。来源不明、模式不支持、旧API无可验证FPS限制通路时保守不发布高档。
4. configure时传入真实width/height/fps和encoder目标码率。`KEY_FRAME_RATE`是预期PTS/码控提示；API29+ Surface输入还配置float类型`KEY_MAX_FPS_TO_ENCODER`限制过量源帧，具体API可用性按云端SDK编译核验。保留必要的`KEY_REPEAT_PREVIOUS_FRAME_AFTER`但记录其重复帧语义；禁止capture-rate时间缩放、伪造PTS或仅靠重复帧宣称120。
5. `KEY_I_FRAME_INTERVAL`、no-B/Baseline、BT709 limited、队列/Annex-B规范化原行为保留。码率使用范围校验，单次最终bps换算；不得保留未报告的clamp。MediaFormat input/output format不一定含frame-rate，该字段缺失不能伪造回读。

### C. 首次launch/RTSP接缝与同VD重配

1. 当前 `prepare_display`在launch/resume调用，还会被`AndroidApps::execute`再次调用：改为幂等验证/记录待选tuple，不在每次调用消费consent或重建codec。它拿不到最终bitrate，不能承诺码率已应用。
2. `accept_stream`位于既有补丁RTSP码率归一之后、session alloc之前。验证无活动stream、活授权/同Capture owner、launch与RTSP宽高FPS匹配、codec/HDR/colorspace/音频符合合同，再调自有bridge方法：

```text
HostCaptureBridge.configureStream(width:Int, height:Int, fps:Int, encoderBitrateKbps:Int): String
JNI descriptor: (IIII)Ljava/lang/String;
```

返回JSON仅用于同进程host私有状态，例如`config_revision,width,height,fps,encoder_bitrate_kbps,encoder_name,hardware,configured`；它不是远端v1回执，不得塞进冻结HostPrepared/MediaStatistics。方法内部失败抛出并让native返回真实RTSP失败；错误不得吞掉当成功。实际首IDR另外观察。

3. 同mode只需应用真正的首次目标bitrate；mode变化使用encoder-only重配：关闭输入映射并释放手势；主线程同VD.setSurface(null)；join旧drain清队列、释放旧encoder Surface/Codec；新codec.configure/start；主线程同VD.resize/setSurface；重查授权/停止；更新配置和几何revision、请求新IDR。最终唯一VD的对象/displayId和CaptureId/Projection不变。
4. 不调用 `HostCaptureBridge.interrupt/stopAndJoin`来做上述局部重配，前者会置live=false，后者释放VD/音频/Projection。不把consumed/stopped/live复位来复活旧授权。拆出小的CaptureStreamConfiguration owner，避免主线程等待自己或锁内回调死锁。
5. 系统onStop、用户stop、route撤销在任何重配阶段优先：迟到main任务、新codec或旧回调不能重新附着。Native stop先join session，再bridge.stopAndJoin释放系统资源；既有顺序保持。部分失败时清理新/旧实例并走统一失败结束，不假装旧流仍在播放。
6. `video_mediacodec.capture`取消固定tuple，验证配置等于已接受revision；readVideo读取同一个已安装实例，正确处理revoke并保持首IDR超时。touch_port使用真实video宽高；请求IDR必须清旧AU/SPS/PPS关联状态，PTS单调和帧身份保留。不得将旧队列帧记作新配置生效。
7. `setBitrate`必须向调用者传递失败或保存最终采用值。现有native clamp500–20000和Java min(maxBitrate)要改成明确策略/范围处理；客户端预算经过Sunshine处理后可能不同于encoder值。首阶段不承诺远端UI可收到这一私有确认，S1以前保持对应确认字段为空。

### D. 输入几何和客户端呈现

1. `video_mediacodec`的touch_port、`input_android.cpp`的鼠标初值/上下界/归一分母均用同config尺寸。绝对和相对鼠标都要处理，不能只改1280/720字符串遗漏1279/719。
2. `DisplayInputGeometry`与`AccessibilityInputBridge.activate/updateGeometry/map`接受同一不可变video/capture/display/rotation/revision快照，更新时先释放手势、清旧队列并推进mappingRevision。retain当前授权generation，不用它替代几何revision。
3. API32+按capture与video比例去letterbox后映射；API24–31不支持的宽高比继续禁止输入。API34等待真实onCapturedContentResize确认区域，源宽高与默认显示不匹配/未知原点时输入禁用而观看保留；不能把编码尺寸当源尺寸。
4. `HostCaptureBridge.onCapturedContentResize/onDisplayChanged`更新源几何并用当前协商尺寸resize同VD。旋转不是另一次create，也不自行改变协议格式；下一次协商才切video tuple。
5. Android客户端 `remoteWidth/Height`目前来自offer.display，是源几何。保持其输入含义，不把它当confirmedVideoSize；参数化后的输入映射、client viewport和PiP回归须验证。客户端同一registered Surface/SurfaceId/挂载owner不得因配置编辑或重新投影UI而更换。若真实多分辨率显示接线需要改出独占范围的client视图文件，提交具体阻断给父集成，不绕过Surface合同。

## 真正动态切换的边界

本任务的host重配发生在**初次流**RTSP alloc前，解决“host prepare早于client请求”的问题。它没有赋予远端正在播放时的动态修改能力。

S1必须由父集成先提供带requestId/expectedStreamRevision的版本化manager动作和认证控制交易，保留活lease/route/Capture/呈现Surface并有界协调预期断流。当前media.stop/MediaStore.retire会撤销授权，无法同批准重用。固定Moonlight没有公开FPS/分辨率/bitrate热改API，native句柄取消后不可重新configure。S1可复用backend stop/create/start但必须有双方时序、旧回调隔离和真实回执；本任务不能改冻结core/media-client或用本地setBitrate伪装远端成功。

## 具体回归与云端证据

本机只允许读/编辑源码文档、Git、Python静态/文件/归档/hash；不运行Gradle/Kotlin/Java/Node/Rust/Cargo/NDK/ADB、模拟器、应用、媒体或编译。所有下述运行由父集成云端执行。

1. **配置路径**：默认720p30/8000等价；第二次新批准连接选择14000确实进入ClientStart；start等待时修改next不会改变当前submitted；不同revision/target的迟到响应拒绝；Unsupported当前修改不关闭流。
2. **能力**：同一decoder/encoder对应精确tuple；720p120与1080p60不能拼接；不支持120/144返回明确原因；预检成功但实际configure失败必须失败；最终fallback codec不满足原tuple时不能继续宣称该模式支持。
3. **host首次非默认协商**：沿现有ProductionHostDeviceHarness与正式Phone入口取得系统真实consent、CaptureId和可信offer，用设备实际支持的非默认参数经完整配对/launch/RTSP；验证encoder收到width/height/fps/归一后码率、实际首IDR、decoder/呈现计数。无高档的AVD使用码率变更正例及高档拒绝用例。
4. **API34真实生命周期**：记录getMediaProjection/createVirtualDisplay计数均为1、VD对象/displayId、CaptureId及配置revision；重配前后同VD，旧codec/drain清理，新帧来自新实例；系统onStop在detach、codec创建、main attach前后的竞争；deny/cancel等待、Surface丢失、stop/join和新批准重新consent。保留 `consumedApi34ConsentCannotCreateAnotherDisplay` 的拒绝回归。
5. **帧率语义**：检查KEY_FRAME_RATE及公开max-fps-to-encoder参数类型/值；真实源变化和encoded PTS间隔分开统计；重复帧不算源新帧。低刷新源不能宣布120成功；UI实测FPS来自呈现事件而非设定值。
6. **几何**：横竖屏、不同video/capture比例、四边与中心、黑边拒绝、拖动中resize释放、旧mappingRevision入队后失效、部分区域仅观看。至少一条真实点击结果在视频里可见，不能只测试数学函数。
7. **原功能**：保留正式控制/观看、音频muted/stereo/会话音量、输入释放、系统PiP同Surface进出、框架Projection撤销和30秒capture→stop→新批准重连原用例；不用修改授权结果或替换Surface制造成功。
8. **构建来源**：同候选Android arm64-v8a与x86_64原生、APK/R8/JNI keep检查，现有ABI导出和锁定vendor字节校验。新JNI私有方法必须在最终APK可解析；不改变冻结C导出表。
9. **测试接线**：父集成把新增AndroidStreamConfigurationTest、StreamConfigurationHostTest加入现有必需instrumentation/host-pair名单；报告提供具体类/用例/运行参数，核验实际执行与0 skip。任务自身不改workflow或dispatch。
10. **真实120/144**：必须云机房实际高刷新Android设备/可靠真机服务，记录真实硬编/硬解、源与目标Display.Mode、同session的源新帧→编码→传输→解码→呈现身份和单调时钟，依350第10节固定观测窗口验收。API34 Google APIs模拟器、c2.android.avc.decoder、软件截图只覆盖功能；无设备资源列具体外部阻断。

## 临时审查、提交与交付

- 先在本任务scratch写Python临时静态脚本，复核configure参数接线、launch双调用幂等、RTSP归一位置、唯一VD创建、revoke/join/attach顺序、动态几何和旧回调闸门。脚本不得调用编译器/设备。分清源码检查与真实系统测试。
- 结合实际用途做人工review：是否破坏默认30、音频/输入/PiP、失败清理；是否达成首次协商；是否伪造任何实际值。只报告现实触发的问题，禁止套娃或联系代理。
- 最终报告列完整S0_SHA/基线SHA、精确函数与路径、各模式的证据层级、JNI私有签名、同VD生命周期、几何、静态结果、云端待验与S1/硬件阻断。源码完成不写成真机120已通过。
- 仅指定W的实际允许路径可提交。先`git diff --check`、`git diff --name-only`及CRLF检查；逐文件stage新增路径，使用`git commit --only -- <明确列出的实际路径>`，不git add -A，不带无关变更。标题英文前缀+简洁中文，例如`feat: 按协商配置 Android 捕获流`；正文详写参数、授权生命周期、回归与待验；代码注释简体中文、专业。
- 返回完整commit SHA、写集、工作树状态、父仓报告路径；父仓报告由父集成收录。本任务不提交主Oreach/350工作树/父仓无关文件，不推送、dispatch、合并或发布。
- 禁止派生或联系代理；禁止clean/reset --hard/rm -rf；遵守CLOUD-ONLY；348扫码、344视觉和所有共享/冻结范围不修改。


## 主代理派发补充：已固定的S0源码与共同基线

S0_SHA = `14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4`，已合入Oreach本地dev。请以此提交建立指定独立工作树。公共应用合同已实现，不再等待350或344；主代理在不重叠的ui/session、ui/integration继续控件接线。344仅独占phone/desktop/theme与preview，不能改你的平台媒体；357独占scan/MainActivity扫码接线，352不要修改MainActivity。

必须先读此SHA的domain/StreamConfiguration.kt、StreamConfigurationPolicy.kt、StreamConfigurationOwner.kt、StreamConfigurationStore.kt和MediaPlatformPort/MediaState/MediaStore；这些具体定义优先于350中的建议名称/字段。公共接口getter为MediaPlatformPort.streamConfigurationPort，默认null。推荐平台持有StreamConfigurationOwner并将其作为该getter，所有配置状态使用同一owner，不复制公共状态机。

- `begin(authorization): StreamStartAttempt`必须在start入口第一次await之前执行，仅client角色调用。返回不可变key/preference；平台自己的锁/失败清理仍保持。实际start失败必须failed(key,reason)，平台完全释放后closed(key)，否则下一次begin会准确拒绝未回收旧流。
- 拿到可信offer与本机精确能力后构造`StreamConfigurationCapability`，每个候选提供Host与Client两角色的`StreamModeEvidence`，字段level/owner/observedAtMillis/unsupportedReason按实际证据填写。使用`capabilities(key,value)`与`StreamConfigurationPolicy.validateForStart(frozenPreference,capability)`；禁止靠默认next或独立max组合启用高档。无精确高模式证据保持拒绝。
- `StreamConfigurationPolicy.options(preference,audioEnabled)`生成原v1完整JSON。偏好qualityPreset须和预算一致；custom用null，自动标签统一“自动”。next revision由owner原子递增，save时旧revision拒绝覆盖新选择。
- `submitted(key,MediaTarget)`在真实OperationAccepted后，`streaming(key,target)`在实际首帧/呈现后；两者不生成ConfirmedStream。`failed/closed`及迟到回调使用原key，不能用最新state.attempt冒认旧回调。
- `StreamConfigurationStore`由MediaStore持有并收集到MediaUiState.streamConfiguration。`changeCurrent`在当前阶段返回Unsupported，不调用原停止路径。ConfirmedStream各字段为带来源的ObservedStreamValue，当前缺远端回执时保持null。
- 新公共StreamConfigurationTest共12项源码已提交，类型编译/运行等待云端；本机8文件Kotlin静态语法解析、原v1字段和LF检查通过。若云端发现公共合同编译/语义缺陷，报告确切点，不能越界改公共源。

任务完成按原限定路径提交和交最终报告，父代理复审整合后统一云端运行。S1/S2后续仍单独实施；本轮启动配置、真实能力和错误路径要做完。
