# 37-media-04：Windows视频呈现、音频与输入客户端

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。阅读报告36§4–7、00公共头/合同、01客户端ABI。上游参考完整根 `.temp/media-plan36/moonlight-qt-a85f933ed0bcdefd47e70719a3b8d2f98b840897`，重点`app/streaming/video/{ffmpeg.cpp,ffmpeg.h,ffmpeg-renderers/sdlvid.cpp,ffmpeg-renderers/d3d11va.cpp}`、`app/streaming/audio/renderers/sdlaud.cpp`、`app/streaming/session.cpp`。禁止其他组、联络/再派代理、Git写和本地编译。

## 唯一写入范围

`engine/client/windows/{Cargo.toml,build.rs,CMakeLists.txt,src/lib.rs,src/sink.rs}`；`engine/client/windows/native/{decoder_ffmpeg.cpp,decoder_ffmpeg.h,renderer_sdl.cpp,renderer_sdl.h,renderer_d3d11.cpp,renderer_d3d11.h,audio_opus.cpp,audio_opus.h,window_input.cpp,media_windows.cpp}`；`desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/{DesktopMediaView.kt,DesktopInputMapper.kt,DesktopMediaLifecycle.kt}`；`tests/media/windows-client/`。

不改common-c/配对（01）、系统对象registry/公共ABI/窗口主入口（00）、Sunshine（03）、顶层Cargo/CMake/Gradle/workflow（07）。

## 必须实现

1. 按00 VideoSink/AudioSink接口绑定到01回调。原生对象由Rust会话持有，禁止跨UCRT64与MSVC传C++对象或分配内存的释放责任。最终DLL与`oreach_engine.dll`一起加载，error code/string缓冲由调用方提供。
2. 先H.264软件解码：avcodec_find_decoder→alloc/open→send_packet/receive_frame，正确处理EAGAIN/多输出，按真实pixel format转SDL可用YUV/NV12/必要RGB。参考上游FFmpeg回调行为并保留复制来源版权；不要把整个Qt Session/UI层作为新UI依赖。
3. Annex-B SPS/PPS/IDR与时间戳来自01；按完整access unit入队。解码队列有界、追赶时丢弃过期帧并申请IDR，不能无界缓存导致延迟递增。解码失败向01返回DR_NEED_IDR；codec初始化失败明确返回decoder_unavailable。
4. 独立SDL事件/呈现线程：从00注册的HWND创建SDL_CreateWindowFrom包装，确保只销毁包装不提前销毁壳窗口；处理resize/DPI/letterbox/全屏/窗口重建。Compose通过SwingPanel/AWT Canvas托管视图；原生窗口是引擎受控资源，不启动外部Moonlight。
5. 第一帧报告在实际SDL_RenderPresent完成后或D3D11 swapchain Present成功且非occluded时发出，记录PTS/呈现数量；解码成功和connectionStarted不触发Streaming。截图验收使用呈现目标读回，不能只保存原始解码buffer冒充屏幕显示。
6. 原生窗口按焦点捕获鼠标/键盘/滚轮，将坐标按有效video rectangle映射；Key包含扩展键标志、modifier、up/down，UTF8走专用文本事件，避免双发字符。所有输入调用01 LiSend接口；失焦/停止释放已按键按钮。
7. 音频用Opus multistream参数初始化解码，PCM推SDL audio queue/回调，按协商通道数、采样率处理。缓存有界，停止清空，设备失效报告错误。统计实际播放帧，不把收到Opus包当已播放。
8. 软件链通过后接D3D11VA与D3D11 renderer，优先参考上游硬件枚举/像素格式逻辑。硬件失败可明确退软件，UI显示实际decoder名称；不能用“auto”掩盖最终选型。首轮H.264 SDR必通，其他codec/HDR必须独立验收后宣告。
9. 关闭顺序遵守报告：先01 stop/结束回调，再join decoder/audio/event线程，最后释放HWND引用。Surface销毁与会话stop可以并发触发但只释放一次。

## 云端与交付

07先在windows-2022用固定FFmpeg/SDL2/Opus进行样本解码、实际窗口呈现/读回、音频decode与关闭测试；然后在交互桌面runner与03随包Sunshine打通真实capture→encode→network→decode→present→input→OS窗口反馈。软件样本仅作局部回归。

提供 `tests/media/windows-client/renderer_smoke`和`input_roundtrip`，构建由07统一入口；要求30秒持续视频、首帧≤10秒、随机nonce可识别、button/text由真实输入改变，断开后无卡键/线程，第二次连接成功。随包资源重定位到中文空格目录后复测。

交付源文件、源自Qt文件的来源/许可证映射、C ABI符号清单、运行日志/截图及性能实测。报告现实缺陷，不为了理论边角重造渲染框架。
