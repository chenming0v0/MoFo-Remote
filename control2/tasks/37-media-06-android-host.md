# 37-media-06：Android被控端真实采集、GameStream服务与受限输入

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。先读报告36§4–7、00公共合同和`.temp/Sunshine/AGENTS.md`。参考固定Sunshine738edb646494753fed1a4e4155389ae8e6e11fba的`src/{nvhttp.cpp,rtsp.cpp,stream.cpp,video.h,video.cpp,audio.h,audio.cpp,input.cpp,platform/common.h}`，以及官方MediaProjection/MediaCodec/Accessibility文档。禁止其他组、联络/再派代理、Git写和本地编译。

本任务要实现Android host新平台适配；Sunshine当前没有可直接编译的Android host。不得通过空实现消除链接错误并宣称完成，也不得换成另一套RTP/输入/密码协议。

## 唯一可写范围

- `engine/host/android/{Cargo.toml,build.rs,CMakeLists.txt,src/lib.rs,src/host.rs}`。
- `engine/host/android/native/{sunshine_core_adapter.cpp,platform_android.cpp,apps_android.cpp,video_mediacodec.cpp,audio_android.cpp,input_android.cpp,config_android.cpp,media_android.h,source-manifest.cmake,export.map}`及相应私有头。
- `engine/host/android/java/io/github/chenming0v0/oreach/media/host/{EncoderBridge.java,PlaybackCapture.java,HostNativeEvents.java}`。
- `third_party/media/patches/sunshine-android/{series,*.patch}`，仅Android隔离编译/生命周期与平台hook，不改Windows构建行为。
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/{ProjectionConsent.kt,ProjectionService.kt,RemoteAccessibilityService.kt,HostCaptureBridge.kt,AccessibilityInputBridge.kt}`。
- `androidApp/src/main/res/xml/oreach_remote_accessibility.xml`、`androidApp/src/main/res/values/media_host_strings.xml`。
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/`、`tests/media/android-host/`。

Manifest/MainActivity/Application/现有SessionController与ffi registry归00；Gradle/工作流/锁归07。本任务在自己的`integration.md`明确需合入的service/permission/XML/sourceSet/生命周期调用片段，不抢写公共文件。

## 阶段A：Sunshine核心可运行库

1. `engine/host/android/CMakeLists.txt`包含`native/source-manifest.cmake`；据S `cmake/compile_definitions/common.cmake:135–200`列入`nvhttp.cpp/httpcommon.cpp/rtsp.cpp/stream.cpp/crypto.cpp/input.cpp/network.cpp/config.cpp/file_handler.cpp/logging.cpp/globals.cpp/stat_trackers.cpp`及必要utility/线程头。加入Sunshine自身固定common-c依赖树的`src/RtspParser.c`、`nanors/rs.c`、`nanors/deps/obl/{oblas_common.c,oblas_lite.c}`和Input.h/Rtsp.h/Video.h。07锁定Boost/OpenSSL/Simple-Web-Server/ENet/nanors/Opus。config与核心文件内桌面引用用Android patch/hook隔离，不直接编入原main/video/audio/process/display_device/confighttp/system_tray实现，不走顶层UNIX→Linux依赖链。
2. `sunshine_core_adapter`提供create/start/stop/join/destroy，初始化mail::man/task_pool/config/logging，开启GameStream HTTP/HTTPS和RTSP/stream线程；退出先停止session并join，再销毁全局对象。进程内host只允许一个活动实例，停止后再启动必须真实可用。
3. `config_android/apps_android`提供私有目录配置、稳定host证书和配对state、单一Android Screen应用；保留上游nvhttp配对/证书验证、serverinfo、applist、launch/resume/cancel、rtsp状态机。关闭PIN_STDIN；按00的pair.prepare/armed调度等待getservercert，以`nvhttp::get_pending_pairings()`取得唯一待批准请求id并关联attempt，后台调用`nvhttp::pin(pairing_id,pin,name)`。该函数等待真实握手完成，不能在HTTP处理线程或管理器锁内调用；取消走`nvhttp::cancel_pairing(pairing_id)`和连接关闭。多个pending时拒绝歧义，不按客户端提供的设备名猜选（nvhttp.h:248/256/338）。将`nvhttp.cpp`内desktop process/display_device/probe调用改为平台hooks：launch必须检查真实capture授权和编码器可启动，否则返回明确失败；不启动外部桌面进程。
4. `platform_android`实现平台线程/高精度时间、UDP send/send_batch/QoS按Android实际支持能力、IP地址、输入context；对不支持手柄/桌面display等返回能力不可用。用源文件引用/链接未解析符号清单逐项实现，交付symbol-inventory.md，不能加一堆返回0的stub。
5. `video_mediacodec`实现Sunshine调用的video::capture、编码器能力/必要查询；能力源于真正MediaCodec枚举与configure验证。H.264 SDR先通，HEVC/AV1未实现不得发布SCM位。仅需要头部类型时引入固定FFmpeg avutil/avcodec头与必要库，不能把桌面FFmpeg capture误编进Android。
6. video::capture等待编码access unit，封装`video::packet_raw_generic`（video.h:692–750），设置channel_data、frame_index、frame_timestamp、idr并写mail::video_packets。依旧使用stream.cpp的视频包化、FEC、加密与发送。读mail::idr事件调用MediaCodec request-sync，并实际看到新IDR。codec配置buffer不是普通视频帧，SPS/PPS先缓存并随首/新IDR正确送出。
7. audio::capture以真实PCM/Opus输出喂audio_packets；无系统音频能力时可明确video-only并以静音协议保活，状态标audio_source=none，不能标采集成功。
8. 重点隔离`input.cpp`对`platform/virtualhid_input.h`、`stream.cpp`对process/display_device/system_tray的依赖；实际保留调用按symbol-inventory落实Android平台hook，不能仅删除include后跳过行为。
9. host DSO与client DSO可能各含ENet/OpenSSL；默认隐藏内部符号，仅导出00 C ABI入口，Android version script/必要-Bsymbolic和加载方式由07审计。不能让两个不同依赖版本的enet_*或crypto符号在进程内被意外抢占。

## 阶段B：系统采集与编码

1. 从可见Activity调用ProjectionConsent，系统授权Intent只留Android壳，单次使用。拒绝返回permission_denied且不创建host ready。
2. 启动ProjectionService（FOREGROUND_SERVICE_MEDIA_PROJECTION，service type mediaProjection），及时startForeground；之后getMediaProjection、注册onStop，再createVirtualDisplay一次。00装配Manifest、通知停止和ActivityResult入口。
3. NDK AMediaCodec或引擎Java MediaCodec创建video/avc encoder，COLOR_FormatSurface，720p30初始配置，bitrate/i-frame interval/max-bframes=0按支持项配置；创建输入Surface后通过ffi桥交ProjectionService。最终输出必须可由01/05的标准common-c客户端解码。
4. drain处理offset/size/PTS/flags，AVCC→Annex-B需要按实际输出格式转换，不能盲目前加startcode；首帧必须带匹配SPS/PPS。所有编码包带同一单调时间基与逐帧索引，buffer在release前复制到拥有内存的packet。
5. `onCapturedContentResize`/旋转更新既有VirtualDisplay的size/Surface；必要时重建encoder并发送新参数与IDR，不能重用授权token创建第二个VirtualDisplay。第一轮可通过停止并重新申请授权安全恢复，但UI必须明确需要授权，不能后台伪恢复。
6. 系统onStop、锁屏、通知停止、断网和客户端取消统一进入00 stop；依次停止编码drain、释放VirtualDisplay/Surface/Codec/Projection，释放后旧CaptureId失效。记录实际停止原因。
7. API29+AudioPlaybackCaptureConfiguration+AudioRecord，另申请RECORD_AUDIO；同用户profile且源应用允许捕获才有数据。Opus沿上游采样/包化参数。API24–28或拒绝音频使用明确静音模式，麦克风不偷偷替代系统播放音频。

## 阶段C：受限系统输入

保留Sunshine `stream.cpp:1263/1326`→`input::passthrough`解析与解密；平台hook把语义事件交AccessibilityInputBridge。RemoteAccessibilityService声明BIND_ACCESSIBILITY_SERVICE、canPerformGestures=true，由用户手动启用。只执行当前授权session/generation的输入，停止后拒绝旧事件。

- MouseAbsolute/Touch归一化映射到所捕获显示/内容区域，tap/drag用dispatchGesture；按钮按下/抬起合成为真实手势。API26+连续stroke需正确willContinue；API24使用完整有界手势，不能调用不存在的API。
- 相对鼠标可维护虚拟光标后转换为绝对触摸，能力必须标明语义；scroll映射可支持手势。
- 系统返回/主页映射performGlobalAction；文本仅对明确可编辑节点ACTION_SET_TEXT，报告失败；不能把它说成任意键盘注入。任意raw-keyboard、密码/安全界面控制未实现时capability=false。
- 全屏捕获与单应用捕获的可控制区域不同；无法可靠获得全局坐标时拒绝直接输入或要求全屏采集，不能用错误坐标点击另一个应用。

## 云端验证

A完成先在Android x86_64库真实启动HTTP/HTTPS/RTSP并用01配对，保存未解析符号解决记录、依赖清单。B/C在两个KVM AVD上运行正式ProjectionService：UIAutomator点击真实系统授权框，MediaProjection捕获测试Activity；另一端05显示动态nonce与帧号并通过上游输入改变host按钮/文本。再Windows client→Android host，真arm64设备安装运行。

必跑：拒绝录屏、授权后停止、API34重复token拒绝路径、旋转/重建、无障碍关闭后输入失败、断线释放、再次启动、受保护内容明确黑屏/不可采集结果。30秒媒体与输入闭环必须真实，不能用测试生成H.264替代采集；生成码流只可用于A阶段局部验证。

交付native库和壳源、Android移植patch、symbol/source清单、Manifest/Gradle装配说明、UI/instrumentation证据。若某依赖NDK不兼容，给出确切编译错误/文件/替换hook；不能把整个任务降格成“Android host暂无支持”。
