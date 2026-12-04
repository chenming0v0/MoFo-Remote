# 55：Android MediaCodec/Surface/AudioTrack 媒体控制端交接

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。
实现根：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。

## 交付状态

已在任务55及用户额外授权的 androidTest 范围实现 Android 平台 sink、JNI/Opus、Rust NativeSinkFactory、SurfaceView/输入/生命周期，以及真实媒体 instrumentation 和独立云端构建/执行入口。媒体协议直接消费任务51的统一 common-c，不复制配对或路由，不改冻结公共 ABI。

本机只执行源码/文档编辑、Python 静态解析和只读 Git 检查。未本机编译、安装、启动、运行或调试应用/媒体；未派发或联系代理；未写 Git。云端编译与运行尚未执行，交主代理接线后在 GitHub/真实云端设备执行。

最终应用的 registry、入口、顶层 Cargo/Gradle、Manifest、workflow 不在本次写范围；它们的消费片段与具体职责已写在下述 README。原项目 `scripts/media/build.py` 当前只有 Windows Sunshine 分支，Android 应使用本次独立脚本。

## 完整交接入口

- 完整接线说明、Rust/Kotlin 消费示例、Gradle 源集与云端命令：
  `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/android-client/README.md`
- 云端 native 构建入口：
  `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/android-client/cloud_build.py`
- 云端真实媒体 instrumentation 入口：
  `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/android-client/cloud_instrumentation.sh`
- 云端 H.264/Opus 样本生成：
  `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/android-client/make_fixtures.py`
- 本机允许的纯静态检查：
  `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/android-client/check_sources.py`
- GPL 来源、固定版本、许可和实际依赖：
  `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/android/SOURCES.md`
- 静态结果与交付文件哈希：
  `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/android-client/static-validation.json`

## 文件清单

以下路径相对实现根，详细哈希见 static-validation.json：

| 路径 | 内容 |
|---|---|
| `engine/client/android/{Cargo.toml,build.rs,CMakeLists.txt}` | 独立 crate/native 子目标；build.rs 不隐式编译；NDK28.2.13676358、API24+、64位、16KB链接参数。 |
| `engine/client/android/src/{lib,native,registry,sink}.rs` | 动态库装载、错误转换、统一 registry pin 包装、实现任务51 NativeSinkFactory/NativeSinkOwner，传入 StreamOptions 静音设置。 |
| `engine/client/android/native/android_media.hpp` | 私有 owner/JNI 类型及有异常隔离的辅助函数。 |
| `engine/client/android/native/client_android.cpp` | 冻结 android_sinks_capabilities/create/destroy、模块登记号、表初始化、错误/事件、私有 options 接口。 |
| `engine/client/android/native/decoder_jni.cpp` | JavaVM attach、应用 ClassLoader 方法缓存、RegisterNatives、视频表、Surface detach 屏障。 |
| `engine/client/android/native/audio_opus.cpp` | 1..8声道 Opus multistream/mapping、PCM、音频表和取消回收。 |
| `engine/client/android/java/io/github/chenming0v0/oreach/media/client/CodecSelector.java` | 真实 AVC 尺寸/fps探测、硬件低延迟优先、具体 codec 配置错误、标准配置回退。 |
| 同目录 `AvcAccessUnit.java` | Annex-B完整AU、SPS/PPS独立codec config、有限SPS/VUI处理，保留真实参考帧数。 |
| 同目录 `CodecDecoder.java` | 同步输入复制、MediaCodec→Surface、唯一PTS票据、真实rendered回调、IDR/重配置恢复、stop/join。 |
| 同目录 `AudioOutput.java` | 真实 AudioTrack 探测/初始化、speaker mask转换、PCM队列、非阻塞写、播放头累计与pause/flush/release。 |
| 同目录 `{DecoderEvents,NativeBridge}.java` | 事件桥、具体错误JSON、真实呈现/播放统计及实际decoder_name。 |
| `engine/client/android/{SOURCES.md,LICENSE.GPL-3.0}` | 固定GPL来源与原许可。 |
| `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaView.kt` | 可嵌入AndroidView的SurfaceView容器、letterbox布局、焦点、IME。 |
| 同目录 `{ClientInputMapper,ClientKeyMap}.kt` | 协商能力门控、direct touch/单指鼠标回退/trackpad、绝对/相对鼠标、滚轮、VK、UTF-8、release_all。 |
| 同目录 `ClientSurfaceLifecycle.kt` | Application级session适配合同、即时detach/cancel、注销busy重试、IO停止与重连序列。 |
| `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/{AndroidMediaSinkTest,ClientInputMapperTest,NativeSinkFixture}.kt` | 真实Surface/PixelCopy/Opus播放头、IDR恢复、Activity重建与二次连接、不可用codec失败、输入映射。 |
| `tests/media/android-client/{CMakeLists.txt,fixture_jni.cpp}` | androidTest专用JNI库，调用生产sink ABI；不打入发行APK。 |
| 同目录 `{cloud_build.py,cloud_instrumentation.sh,make_fixtures.py,check_sources.py,README.md,static-validation.json}` | 云端构建/运行、样本、静态入口与证据。 |

原有 `.gitkeep` 保留。源码均模块化，单个实现文件少于250行；GPL正文原样附带。

## ABI、所有权与生命周期

- 对外实现任务45冻结 `oreach_media_android_sinks_{capabilities,create,destroy}_v1`。结构带精确header；创建失败out_handle为0；buffer不足设置written且不部分复制；C++/JNI异常不跨ABI。
- 平台私有 `oreach_media_android_sinks_options_v1(handle,muted,codec,error)` 仅在setup前设置静音和云端指定codec，不修改公共头/远端JSON。
- Rust工厂通过同一 `oreach_engine` registry acquire SurfaceId，持有pin；JavaVM/Surface GlobalRef/ANativeWindow全部借用binding。sink只持有并释放自己的Java bridge GlobalRef，统一registry负责原始Surface引用。
- video/audio各自的setup/start/submit/stop/cleanup消费51回调；stop不等待队列或MediaCodec超时，cleanup等待线程及Java呈现回调退出。活跃destroy返回busy；cleanup失败保留owner/pin供重试。
- 数据面完整AU/压缩Opus直接C→JNI；DirectByteBuffer不进入异步队列、不经UniFFI逐帧传大数组。Java在回调返回前完成压缩数据复制或PCM复制。
- 只支持H.264 SDR8，capability根据实际codec能力公布保守尺寸/fps组合；setup再检精确请求。无HEVC/AV1/HDR假支持，也不宣告reference invalidation/direct-submit/pull-renderer。
- SPS/PPS单独作为BUFFER_FLAG_CODEC_CONFIG送入；图像另行提交。唯一codec PTS票据关联原始frame_index/pts，flush丢弃旧票据；晚到回调不会对应新帧。
- FRAME_DECODED来自真实解码输出；FRAME_PRESENTED只来自OnFrameRenderedListener，不以releaseOutputBuffer或收到包冒充首帧。ERROR带具体codec诊断；队列/坏AU恢复和可恢复codec错误发独立IDR_REQUESTED。
- Opus按上游sample_rate/channels/streams/coupled/mapping初始化，解为PCM16；Windows speaker mask转换为Android mask。播放统计只来自AudioTrack playback head并累计32位回绕；写入量不冒充播放量。静音不创输出、不增长played，audio_source为none。
- Surface销毁先同步停新queue/release，再interrupt并使registry ID失效，异步stop/join/release pin后完成注销。新Surface等待旧资源回收后重连；应用级会话/授权可跨Activity存活，新媒体连接不复用旧ID。
- 触摸和键鼠只在连接且有焦点时发；失焦/停止释放全部按下态，坐标剔除黑边；host无touch则转换鼠标，IME提交与raw key分流。

## 云端构建和验证

依赖：Opus1.6.1固定revision、NDK28.2.13676358、同版本libc++、Android API24+；Rust1.100.1、JDK21、仓库Gradle及现有androidTest依赖。无需新增录音/录屏权限。source sets/registry/session/加载顺序见README。

以下命令仅在真正GitHub hosted云端执行，当前本机没有执行：

```bash
cd Chenova-Oreach
python3 tests/media/android-client/cloud_build.py --abi x86_64 \
  --ndk "$ANDROID_SDK_ROOT/ndk/28.2.13676358" \
  --opus-source "$VERIFIED_MEDIA_SOURCES/opus" --tests
cargo check --manifest-path engine/Cargo.toml -p oreach-android-media --target x86_64-linux-android
./gradlew :androidApp:assembleDebug :androidApp:assembleDebugAndroidTest -PandroidAbis=x86_64
ANDROID_SERIAL=emulator-5554 \
MEDIA_APP_APK=androidApp/build/outputs/apk/debug/androidApp-debug.apk \
MEDIA_TEST_APK=androidApp/build/outputs/apk/androidTest/debug/androidApp-debug-androidTest.apk \
MEDIA_CODEC=c2.android.avc.decoder \
bash tests/media/android-client/cloud_instrumentation.sh
```

构建前需要root workspace/source sets和原项目Rust/UniFFI生成步骤。arm64用独立job将abi改为arm64-v8a、cargo target改为aarch64-linux-android；真实arm64运行需真正云端设备runner，x86_64 AVD通过不能代表arm64已测。

测试保存 `build/media-evidence/android-client/` 的JUnit输出、logcat、实际PixelCopy PNG、真实帧/播放头统计和decoder_name。样本由云端FFmpeg编码动态testsrc2/440Hz音频，测试调用生产C ABI，无模拟首帧回调。

Windows Sunshine动态桌面→Android以及双AVD互连还需要最终registry/媒体页/51协议/53路由装配、06host及云端Windows交互桌面资源。验收必须发送随机文本/按钮输入并观察host OS结果及回传画面，持续30秒；该端到端验收流程在README列明，当前没有编译、AVD、真机、Sunshine或声音听感证据。

## 已执行的本机静态检查

- `check_sources.py --dependency-path C:/Users/HEI/.fastctx/world/conversations/codex-86d77c9e/scratch/static-deps`：源文件语法、LF/BOM/空白、17个JNI描述符、3个固定ABI签名通过。
- `bash -n tests/media/android-client/cloud_instrumentation.sh`：通过。
- `git diff --check -- <本任务四个目录>`：通过。新增未跟踪文件另外逐文件检查，未用diff遗漏新文件的结果冒充全量检查。
- 起始目标只有`.gitkeep`，无既有改动/CRLF问题；新增文件为UTF-8/LF。
- 固定文件SHA-256保持任务45值：`contracts/media-v1.md`为`8e2fd9c68c70576ffe6b7ae3fa99f59a6b525702db1432df73e3a2834dc2a3a7`；`engine/native/include/oreach_media_v1.h`为`9c8756f1ac35ad92ec86fe9a4f8ddbd4b61fecc7c774e5ab150ff4ed33e30885`。

静态解析不验证Android SDK类型检查、链接、设备codec行为和真实媒体互通；这些由上述云端入口提供执行路径并等待真实结果。
