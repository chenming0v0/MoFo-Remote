# 56：Android Sunshine 核心与系统平台适配交接

日期：2026-11-29。

状态：阶段A/B/C的实现源码、Android隔离补丁、装配文档与云端测试材料已写入任务56独占范围。本轮只完成静态验证；未编译native库或App，未产生SO/APK，未安装或运行Sunshine、Moonlight、App、模拟器及媒体测试。真实构建、系统授权、配对、30秒采集呈现与输入闭环交主代理在GitHub云端验收。

## 依据与执行边界

已完整读取任务56、37-media-06、CLOUD-ONLY、报告36/45、37-media-00公共任务、contracts/media-v1.md、公共C ABI头及上游AGENTS；对照固定Sunshine `738edb646494753fed1a4e4155389ae8e6e11fba` 的实际实现和Android系统API文档。先确认方案、实际源码和已有diff/CRLF；上游保持CRLF与原内容，新增文件统一UTF-8/LF，stage在独立scratch/构建目录精确应用归一化补丁。

全程shell使用fastctx on hei1491；无Git写、无代理联络/再派、无本机runner、无本机构建/安装/运行调试。未改公共Cargo/Gradle/CMake/workflow/Manifest/main入口、ABI、client或其他平台目录。

## 已实现

### A：Sunshine核心库

- 独立CMake列入12个固定上游核心编译单元，以及Sunshine自身common-c的RtspParser和nanors/obl。未编入桌面main/video/audio/process/display_device/confighttp/system_tray实现。
- 保留nvhttp配对、HTTPS客户端证书验证、serverinfo/applist/launch/resume/cancel、RTSP、stream.cpp的RTP/FEC/加密发送、原输入解密和解析。新模块负责平台适配，没有另造协议栈。
- 10个公共android_host C ABI入口；非地址句柄登记表；进程内单活动host、单流。prepare真实绑定3TCP/3UDP且编码器已configure/start才ready。第二个busy句柄stop不会清理活动host的mail。
- 稳定私有证书和配对state、首次未配对也持久化UUID；单一Android Screen（124658286）。launch/resume检查本机授权和已实现模式。
- 配对先armed再等待唯一pending，关联attempt与授权client_unique_id，提交PIN在独立后台控制线程，cancel不等待PIN控制锁。上游验证完成才发PairingVerified。多pending、错误PIN、过期或旧attempt明确拒绝。
- HTTP/RTSP/session/broadcast/task/drain顺序停止，重建RTSP Asio对象、清理延迟任务和按键状态。任务捕获对象在锁外释放，避免输入析构取消任务时重入死锁。清理失败不释放仍被使用的pin，也不报告Closed。
- 平台实现pthread线程名、Android nice、单调时钟、高精度等待、真实UDP sendmsg/逐包send_batch、可选QoS、地址转换。手柄/pen等未实现能力明确禁用。
- hidden内部符号、仅10 ABI导出、Bsymbolic/exclude-libs、16KB ELF对齐、no-undefined；依赖使用static PIC，云端ELF审计防host/client跨版本符号混用。

### B：系统采集、编码与音频

- 可见Activity的ProjectionConsent→前台ProjectionService→一次getMediaProjection→callback→一次VirtualDisplay。授权Intent仅在Android壳消费，不持久化、不重用。
- MediaCodec枚举video/avc Surface encoder，验证720p30/Baseline后实际configure/createInputSurface/start。编码输出按offset/size复制完整AU，处理codec-config/partial-frame，支持Annex B、avcC长度封装及独立CSD。
- AVC解析按slice引用的PPS/SPS id选择参数集，区分长度字段与start-code歧义；未知封装拒绝。首帧和新IDR附参数集。IDR请求设置单调时间门槛，原生5秒内必须观察到新IDR。
- owned packet_raw_generic携带逐帧index与单调PTS写上游video_packets；原协议执行包化/FEC/加密。统计不把编码帧冒充客户端呈现。
- API29+ AudioPlaybackCapture/AudioRecord读取真实48k stereo PCM，Opus参数沿上游，支持5/10/20ms。muted走零PCM协议保活，audio_source=none、captured=0；不回退麦克风。
- 旋转/捕获尺寸改变停止并要求新授权；系统onStop、通知Stop、断连和租约撤销进入统一停止。停止等待输入与编码收尾，释放VirtualDisplay/AudioRecord/Surface/Codec/Projection，旧CaptureId失效。

### C：受限系统输入

- Sunshine原输入解密/解析→语义JNI→AccessibilityInputBridge。每个输入带media/generation，并在执行前同步核验本机租约。
- 相对/绝对鼠标映射单指触摸，左键tap/drag、滚动、ESC返回、LWIN主页；文本仅当前普通可编辑节点ACTION_SET_TEXT替换，密码字段与任意raw-keyboard拒绝。
- API26+连续stroke从上一提交端点续接，正确willContinue；stop等待最终抬起回调。API24–25积累完整有界手势，不调用更高版本API。
- 队列上限64，溢出释放输入；停止后丢弃旧事件；无障碍关闭报告输入失败。

## 能力边界与待装配项

当前固定H264 SDR 1280×720/30、8bit、BT709 limited（encoderCscMode=2）、stereo/静音、一条流。HEVC/AV1/HDR/4:4:4/参考帧失效/多路流不发布。MediaCodec厂商行为、Baseline输出可解码性与PTS需云端/真机确认。

API32–33按全屏letterbox映射输入；API24–31只在捕获显示和720p同宽高比时发布输入。API34+请求default-display授权，但系统可覆盖共享选择且公开API不能可靠证明全屏区域，因此本轮input能力全部false，仅观看；UI须明确显示无法确认全屏输入坐标。API34+输入没有被计作完成验收能力。

00还需接入Manifest、Activity入口、registry和SessionManager的Callbacks；新增`isSessionAuthorized(bridge, mediaId, generation)`必须读取线程安全的本机租约。onRevoked失效CaptureId并异步stop，不能在回调中等待join。07还需接入root workspace、Gradle Java源、native DSO打包/R8规则、静态PIC依赖与云端工作流。没有改写这些公共文件。

instrumentation交付了真实系统测试契约和断言；实际`HostDeviceHarness`由00连接正式App与另一端05，未配置时测试明确失败。当前没有设备测试证据。

## 文件与符号清单

实现根：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/`。

| 独占目录 | 文件 |
| --- | --- |
| engine/host/android | Cargo.toml、build.rs、CMakeLists.txt、stage_upstream.py、upstream-hashes.json、integration.md、symbol-inventory.md、NOTICE.md、LICENSE.sunshine |
| engine/host/android/src | lib.rs、host.rs、native.rs、worker.rs |
| engine/host/android/native | source-manifest.cmake、export.map、media_android.h、android_hooks.h、apps_android.h、sunshine_core_adapter.cpp、abi_support.cpp、pairing_android.cpp、config_android.cpp、apps_android.cpp、platform_android.cpp、video_mediacodec.cpp、audio_android.cpp、input_android.cpp |
| engine/host/android/java/io/github/chenming0v0/oreach/media/host | HostNativeEvents.java、EncoderBridge.java、PlaybackCapture.java、AvcAccessUnits.java |
| androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host | ProjectionConsent.kt、ProjectionService.kt、HostCaptureBridge.kt、AccessibilityInputBridge.kt、RemoteAccessibilityService.kt |
| androidApp/src/main/res | xml/oreach_remote_accessibility.xml、values/media_host_strings.xml |
| androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host | HostSystemTests.kt |
| third_party/media/patches/sunshine-android | series、0001-android-platform-lifecycle.patch |
| tests/media/android-host | check_static.py、check_exports.py、verify_evidence.py、AvcAccessUnitsTest.java、abi_smoke.c、cloud_build.sh、README.md |

完整符号对应与源文件引用审计见 `engine/host/android/symbol-inventory.md`。C ABI、JNI descriptor、Manifest/Gradle/R8片段、加载顺序和registry生命周期见 `engine/host/android/integration.md`。

补丁仅修改7个上游文件的Android分支：nvhttp.cpp、httpcommon.cpp、rtsp.cpp、stream.cpp、input.cpp、thread_pool.h、logging.cpp。精确基线SHA在upstream-hashes.json；未修改`.temp/Sunshine`，最终只读git status为空。GPL全文与复制来源保留，独立模块标注AGPL SPDX。

## ABI接线速查

Rust HostBackend→`oreach_media_android_host_{create,capabilities,prepare,snapshot,arm_pairing,submit_pairing_pin,cancel_pairing,interrupt,stop,destroy}_v1`。prepare/snapshot使用公共NativeHostPrepare/HostPrepared JSON；配对使用NativeHostArm/PairingPin/NativeAttemptRequest；公共ABI结构版本与大小必须为v1精确值。

registry通过`oreach_media_acquire_capture_v1`提供借用JavaVM/GlobalRef，由pin保活；stop/join成功后`oreach_media_release_platform_pin_v1`。JNI使用动态RegisterNatives注册`HostNativeEvents.signal(JIILjava/lang/String;)V`；无额外导出或JNI_OnLoad。bridge `prepare(JJJZZ)Ljava/lang/String;` 实际建立采集，`readVideo(ByteBuffer,long[])`/`readAudio(ByteBuffer,int)`提供owned数据，`input(JJIDDI[B)Z`接收语义输入。

## 已执行检查

最终纯静态脚本结果：49个交付文件检查，28份C++/Java/Kotlin/Rust语法树通过，10个host ABI导出名与公共头、实现和version script一致，JNI调用文本与bridge方法存在性匹配，7文件固定SHA补丁精确应用成功。Python AST、JSON/TOML/XML、UTF-8/LF/BOM/尾随空白检查通过；cloud_build.sh的`bash -n`通过；独占路径`git diff --check`通过。新增文件未被Git跟踪，因此另用脚本逐文件检查换行与空白。

静态脚本输出明确为：

```json
{"kind":"static-source-check","files":49,"syntax_trees":28,"host_abi_exports":10,"patch_applied":true,"built":false,"device_run":false}
```

本机没有运行javac/cargo/cmake/NDK编译，也没有运行ABI/AVC/媒体测试。以上检查不能证明类型检查、链接、MediaProjection、网络或输入成功；没有真实编译错误可供列举，不能伪造“未解析符号已全部链接解决”的结论。

## 云端命令与验收交接

完整前置条件、命令和用例在 `tests/media/android-host/README.md`。GitHub云端由07提供固定源码解包目录MEDIA_SOURCES、每ABI静态PIC前缀HOST_DEPS、NDK28.2.13676358/JDK21/Rust1.100.1：

```bash
export HOST_OUTPUT="$RUNNER_TEMP/android-host-build"
mkdir -p "$HOST_OUTPUT"
bash tests/media/android-host/cloud_build.sh
# root workspace装配后：
OREACH_ANDROID_HOST_LIB_DIR="$HOST_OUTPUT/x86_64" cargo check --locked --target x86_64-linux-android -p oreach-host-android
OREACH_ANDROID_HOST_LIB_DIR="$HOST_OUTPUT/arm64-v8a" cargo check --locked --target aarch64-linux-android -p oreach-host-android
./gradlew :androidApp:assembleDebug :androidApp:assembleDebugAndroidTest
```

脚本保存configure/build日志、nm/readelf清单，拒绝非10入口导出、未隔离共享依赖及小于16KB LOAD对齐。ABI smoke须在云端AVD加载真实DSO；A阶段随后真实启动HTTP/HTTPS/RTSP并由01配对。

B/C在双KVM AVD通过正式ProjectionService及UIAutomator真实授权，05呈现动态nonce/帧号至少30秒，通过GameStream改变host按钮和文本；再Windows client→Android host、arm64真机。必须保存真实系统授权录像、客户端呈现录像/截图、host应用输入观察日志、native日志、设备信息和stop/旧ID拒绝结果。verify_evidence.py只核验证据索引与文件哈希，不生成成功证据。

剩余验收：NDK两ABI编译和无未解析符号、实际JNI/R8、真实listener与配对、720p30首帧/新IDR/时间基、系统音频许可与静音、双端30秒呈现及输入、拒绝录屏、授权后停止、API34重复token、旋转重授权、无障碍关闭、断线回收、再次启动、受保护内容、Windows客户端及arm64真机。完成这些云端验收后才能把任务状态升级为媒体链路已验证。
