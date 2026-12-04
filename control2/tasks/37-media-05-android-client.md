# 37-media-05：Android控制端MediaCodec与Surface

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。先读报告36§3–7、00 ABI/registry合同、01媒体回调。参考 `.temp/media-plan36/moonlight-android-b48494cb96bff23d8886c4775cc4f39a1075495d/app/src/main/java/com/limelight/binding/{video/MediaCodecDecoderRenderer.java,video/MediaCodecHelper.java,audio/AndroidAudioRenderer.java}`和`nvstream/jni/MoonBridge.java`及`app/src/main/jni/moonlight-core/`。禁止其他组、联络/再派代理、Git写和本地编译。

## 唯一可写范围

`engine/client/android/{Cargo.toml,build.rs,CMakeLists.txt,src/lib.rs,src/sink.rs}`；`engine/client/android/native/{decoder_jni.cpp,audio_opus.cpp,client_android.cpp}`；`engine/client/android/java/io/github/chenming0v0/oreach/media/client/{CodecSelector.java,CodecDecoder.java,AudioOutput.java,DecoderEvents.java}`。

壳：`androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/client/{AndroidMediaView.kt,ClientInputMapper.kt,ClientSurfaceLifecycle.kt}`。

测试：`androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/`、`tests/media/android-client/`。不修改MainActivity/Manifest/FFI（00）、Gradle/CI（07）、common-c（01）、Projection/Accessibility（06）。

## 实施清单

1. 只用01一份common-c b618ef的回调；Android上游原gitlink874ac954…只作差异参考，避免两个全局common-c实例或结构体布局冲突。保留上游MediaCodec设备处理逻辑的来源/版权，不复制整个Moonlight Activity/偏好系统。
2. Rust控制会话，JNI调用引擎目录中的framework实现。SurfaceView→00 ffi注册→SurfaceId，GlobalRef/ANativeWindow由00管理；Surface对象不放common，不将其地址当网络字段。Gradle需要添加的Java source directory提交给07。
3. CodecSelector真实枚举video/avc decoder能力/尺寸/fps；优先低延迟硬件，emulator可指定软件codec，失败给具体codec错误。使用实际minSdk24可用API，高版本低延迟字段做版本判断。
4. 接收完整Annex-B access unit，SPS/PPS与BUFFER_FLAG_CODEC_CONFIG区分；采用同步DirectByteBuffer→MediaCodec input buffer复制，明确数据生命周期，不能保存native回调已释放内存。上游 `MediaCodecDecoderRenderer.java:1346`的SPS/VUI处理按本次需要裁取。
5. decoder输出直接Surface；OnFrameRenderedListener报告PTS、renderTime和FirstFramePresented；`releaseOutputBuffer(render=true)`只记提交，不独自报Streaming。不得通过UniFFI每帧传大ByteArray。
6. 输入从显示有效矩形映射远端坐标，触屏可配置直接触摸/触控板模式；仅在已连接且有焦点时发LiSend事件。键盘区分文字和键码，避免IME输入重复。touch不支持时按公布的鼠标能力转换，不能假报多点触控。
7. Opus在native解码PCM，AudioTrack负责设备输出，采样率/通道mask/最小buffer按实际初始化，停止flush/release。首次音频播放状态来自playback head/真实输出时间，不是网络包计数。
8. Surface销毁先detach/停输出，重建时明确恢复或重连，不对无效Surface继续queue。Activity重建仍使用应用级会话；后台按前台服务/会话需求运行。取消start无需等MediaCodec超时，所有线程可停止。
9. `media.capabilities`报告真实codec与audio；H.264 SDR/720p30先通过，再按能力添加HEVC/AV1。源集所有native库使用NDK28.2.13676358并由07检查16KB对齐，含Opus/OpenSSL/JNA/libc++依赖，不靠pickFirst掩盖冲突。

## 回归和交付

instrumentation覆盖真实Surface呈现+PixelCopy读取、旋转/Surface销毁、解码失败IDR恢复、停止/第二次连接、音频播放。至少从Windows Sunshine host收到真实动态窗口；Android→Windows输入改变host文本/按钮后，返回画面必须带新内容。

07在x86_64双AVD上也用本实现接06 Android host，arm64在真机/设备runner安装运行。不能把emulator通过写成arm64真机已测。提供最小接口消费示例、Gradle source set/Manifest所需片段、测试class名单、截图/日志与源码许可来源。测试聚焦真实功能，不写只断言假回调触发的成功用例。
