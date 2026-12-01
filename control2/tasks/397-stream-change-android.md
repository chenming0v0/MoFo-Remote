# 397：Android 同批准流切换、同VD重配与实际输出回执草案（未派发）

状态：DRAFT。父集成固定公共合同SHA后才能执行；不得派发、联系或派生其他代理。

## 前置与边界

`R=C:/Users/HEI/Desktop/MoFo-Remote(2)`，`O=R/Chenova-Oreach`，只读原型`P=C:/Users/HEI/Desktop/MoFo-Remote(3)`；394取证固定`56cbaae80a43895fd6259bc86fea5be226d44dd7`。`CONTRACT_SHA=待父集成填完整40位SHA`；媒体联验依赖395的`RUNTIME_SHA`及v2 bootstrap。禁止以浮动dev替代。

全文读取`R/control2/design/stream-change-v2.md`、394报告、CLOUD-ONLY、350第5–8节、352/359/374报告及任务384。压缩后重读。先写方案/基线/写集，核实际源码、初始diff与LF，再建独立执行树。

本机只源码/Git/Python文件静态mock；所有Android编译、Java/Gradle、ADB/AVD/真机、应用及媒体在真正云端。本草案不授权push/dispatch/cancel，不clean/reset --hard/rm -rf。平台不得改公共core/media-api/共享app/FFI/公共media-client，不擅改Applied条件。

## 精确写集

相对O，`A=androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media`；与设计§8 A1–A4一致：

- `engine/host/android/src/{lib,host,native}.rs`与新`stream_change.rs`；`engine/host/android/native/{apps_android.cpp,media_android.h,sunshine_core_adapter.cpp,video_mediacodec.cpp}`与新`stream_change.h/.cpp`。
- `A/host/{CaptureStreamConfiguration,HostCaptureBridge,DisplayInputGeometry,AccessibilityInputBridge}.kt`；`engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java`。
- `third_party/media/patches/sunshine-android/{0001-android-platform-lifecycle.patch,0002-stream-rtsp-dependency.patch,series}`；`engine/host/android/{stage_upstream.py,upstream-hashes.json,CMakeLists.txt,integration.md}`。
- `engine/client/android/src/{lib,native,sink}.rs`与新`stream_observation.rs`；`engine/client/android/native/{client_android.cpp,decoder_jni.cpp,android_media.hpp}`；`engine/client/android/java/io/github/chenming0v0/oreach/media/client/{MoonlightRenderer,NativeBridge,DecoderEvents}.java`与新`StreamOutputObservation.java`；`engine/client/android/moonlight-rules.pro`。
- `A/{AndroidMediaPort,AndroidStreamConfiguration,MediaCoordinator,MediaState}.kt`与新`AndroidCurrentStreamConfiguration.kt`。
- 新`androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/CurrentStreamConfigurationTest.kt`及同目录host下`StreamChangeHostTest.kt`；新`tests/media/android-host/test_stream_change.py`；新`tests/media/app/android/{stream_change_pair.py,stream_change_evidence.py,test_stream_change_evidence.py}`。

公共锁/workflow/FFI/构建及导出名单由父集成收明确delta；Windows完全互斥。既有374场景保留，不能改名当同批准切换验收。

## 必须实现的真实顺序

1. Rust AndroidHostBackend实现公共HostStreamControl，经独立私有v2 command/query进入native。保留原10个v1导出和冻结C sink。系统/授权watch取消仍用session_signal，不能被流取消切断整个capture。
2. native新增当前stream serial与下一次permit。prepare只验证/arm；commit在旧client已join后，调用旧host session stop/join，确认RTSP slot移除与input reset，再允许route激活/新RTSP consume permit。不是简单把stream_accepted改false。
3. 现`apps_android.cpp`prepare_display/accept_stream只允许首次，`CaptureStreamConfiguration.configure`直接check(!accepted)。新增显式armReconfigure/configurePrepared一次性permit，旧native session join后消费，同CaptureId同authorization、旧config revision精确匹配。
4. 同mode setParameters后清AU并新IDR；变mode沿真实pause input→抬手势→同VD detach→旧drain join/release→同implementation新codec→同VD resize/attach→再次核授权→revision/geometry发布→IDR。原Projection/VD/audio对象和唯一consent保持，禁止重置stopped/consumed/live或重调Host::start/prepare。
5. `Host::stop_request`会interrupt并raise全局shutdown；预期旧session结束必须在调用它之前识别，只处理匹配serial的正常旧流结束。Capture撤销、应用终止、encoder错误或非预期disconnect仍全停。受控上游补丁新增真实session joined/alloc hook，不能用session_count猜尚未join的流。
6. host回执分开RTSP原始budget、归一encoder目标、setParameters/configure接受与codec实际output。EncoderBridge现字段width/height/fps/bitrate是接受层，不能填actual；outputFormat缺fps/bitrate或同mode沿用旧输出值时必须null。按严格合同Pending到期后Failed并完整Stop，不把configured=true/新IDR当Applied。
7. client真实OnFrameRenderedListener对应MediaCodec.getOutputFormat给出输出尺寸/crop，绑定同Stamp、sink handle和recoveries。避免stampsLock/recoveryMonitor反锁序。新私有getter由factory精确ticket查询，setup入参/Surface大小不得补证据。
8. Kotlin仅消费公共owner/API；同Surface/PiP/音量继续，输入队列旧代次清除；config revision、input geometry revision、stream revision和authorization generation各自独立。停止与迟到主线程attach竞争必须胜出，不能复活旧capture。

## 验证与交付

自己的scratch先写临时验证脚本完整复现：第二次configure拒绝、旧readVideo revision、同mode输出码率陈旧、系统stop在attach前后以及decoder恢复旧回执。只报现实中会发生且影响这次改动的问题，不调用其他代理。

云端场景：同批准8000→14000→8000，两次不同业务revision，host同CaptureId/Projection/VD/displayId且getMediaProjection/createVirtualDisplay调用各1，client同Surface、实际RTSP/codec新输出/首IDR/首新帧和ACK；保存原始JSONL/logcat及客户端/host身份、APK/JNI/source hashes。若设备没有实际fps/bitrate回执，严格失败如实交付，不降验收门槛。

每阶段Stop优先、先drain后失败、跨session/重复/旧revision、Surface撤销、Tailnet断线、host窗口超时；普通AVD必须跑可达的input_paused系统撤销。变mode的detached/before_codec/codec_started/before_attach/attached仅在真实能力支持时执行，缺硬件明确pending_hardware。保留374原新批准双轮/音频/PiP/输入及原默认30/8000/普通Stop完整回收。

父集成注册新instrumentation方法与pair runner；0skip并核实际方法/同SHA产物。静态/Python/mock与Kotlin/Java/C++类型、双ABI/R8/JNI及媒体结果分别记录。

按A1/A2/A3/A4小提交，交完整SHA、精确路径、来源/patch hash delta、私有导出/JNI/keep/FFI装配delta、实际测试与待验清单。不得改共享合同来适配本平台、派发后续任务或自行触发云端运行。
