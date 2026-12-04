# 54：Windows 媒体客户端实现交付

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。实现根：`Chenova-Oreach`。

## 交付状态

已在授权目录交付 Windows 原生媒体 DLL 源码、Rust 包装、Kotlin托管模块、独立云端构建/验证入口和依赖/许可映射。默认链路为 FFmpeg H.264 SDR 8bit 软件解码 → SDL HWND呈现 → Opus/SDL音频 → 冻结输入合同。补充 D3D11VA copyback 与 D3D11 swapchain 路径，显式开启并允许真实失败转软件；尚未通过云端验收，不将硬件、HDR、HEVC/AV1 宣告为已验证能力。

本次实际完成文件级静态校验；没有在本机编译、安装、启动或调试 Sunshine/Moonlight/应用/媒体测试，没有执行 Git 写入，没有联系或派出其他代理。所有 shell 均通过 fastctx on hei1491。云端测试脚本已交付，未启动远端工作流；按任务书由主代理统一接入和执行。

## 先读与范围

完整读取54、CLOUD-ONLY、37-04、45冻结报告、`contracts/media-v1.md`、公共C头；补读37-00/01及报告36§4–7，核对当前任务51实际回调和Rust工厂接口。参考固定 Moonlight Qt 原源码已存在，无需安装上游。

写前 `git diff --check`通过；指定目录原先只有`engine/client/windows/.gitkeep`。合同与C头为LF且SHA-256与45报告一致。`media-api/src/backend.rs`已包含并行任务新增的IdrRequested，未修改该文件。实际任务51工厂已增加`options: &StreamOptions`，本次消费该最终签名以准确处理每会话静音选项。

写入仅在`engine/client/windows/**`、`desktopApp/.../media/client/**`、`tests/media/windows-client/**`，以及本报告。顶层Cargo/CMake/Gradle/workflow、公共media-api、任务51 media-client、52 host/windows均未写入。

## 已实现行为

- 解码：完整AU在submit返回前复制，FFmpeg send/receive正确处理EAGAIN和多输出；AV_CODEC_FLAG_COPY_OPAQUE将frame_index/PTS与输出逐帧关联。H.264初始化失败返回decoder_unavailable，解码损坏或压缩队列超龄请求IDR。最多3个AU、2个待呈现帧，压缩队列超过50ms清理并立即发IDR_REQUESTED。
- 呈现：独立SDL事件/呈现线程包装注册的本进程HWND；YUV420P/NV12真实纹理上传，必要格式和色彩空间由swscale转RGB。每次呈现重新算输出尺寸和letterbox，支持resize/DPI变化。SDL_RenderPresent后发FRAME_PRESENTED；D3D直接检查Present==S_OK，occluded不发事件。停止join全部工作线程，destroy只销毁SDL包装与子资源。
- 硬件：FFmpeg枚举D3D11VA配置并实际创建设备，失败退软；硬件帧copyback后由D3D11呈现，设备失败可改SDL软件呈现。统计明确写`ffmpeg-h264-software`或`ffmpeg-h264-d3d11va-copyback`，无auto占位。此路径包含CPU转换/上传，并非零拷贝优化。
- 截图：本机辅助readback入口接收UTF8绝对路径，读取同一呈现目标；SDL读backbuffer，D3D复制swapchain backbuffer到staging。不会将原解码buffer当屏幕截图。
- 音频：按协商参数创建Opus multistream解码器，支持1–8声道，保留mapping/采样率；PCM环缓冲50ms、压缩队列12包。AUDIO_PLAYED只在SDL设备回调消费媒体采样后增长，欠载补零不增长。设备停止/持续不消费发audio_unavailable。静音不打开设备且played保持0。
- 输入：原生SDL路径和AWT路径二选一。虚拟键、扩展标志、modifier、上下沿、相对/绝对鼠标、120单位滚轮、UTF8文本均按任务45合同转任务51。AWT去letterbox、焦点限制、相对鼠标边缘回中、独立IME文本模式；失焦/停止/拥塞发release_all。后台输入队列最多128事件、每批32；send回调需验证accepted_count。
- 生命周期：Rust持有DLL、回调、owner与registry pin；client stop/cleanup结束后destroy，再release pin。close失败保留资源重试。Kotlin Canvas通过JNA本机注册，视图/父窗口移除前await完整Closed；全屏原HWND切换样式，不销毁重建。
- 能力：真正解码固定720p AU、检测交互桌面和SDL输出资源、探测Opus/音频设备。能力默认仅公布软件H.264与muted/stereo。环绕声/硬件路径需独立云端验收后扩展能力公告。

## ABI 与装配

冻结导出：

1. `oreach_media_windows_sinks_capabilities_v1`
2. `oreach_media_windows_sinks_create_v1`
3. `oreach_media_windows_sinks_destroy_v1`

本模块私有本机辅助导出：`oreach_windows_sinks_options_v1`、`oreach_windows_sinks_readback_v1`，声明在`native/windows_control.h`；公共头未改。所有错误缓冲由调用方提供，错误字符串不跨运行库释放；函数和回调边界截断异常/panic传播。

Rust crate `oreach-windows-media`依赖冻结`oreach-media-api`与当前`oreach-media-client`，导出WindowsMediaLibrary、SurfaceRegistry、WindowsSinkFactory/WindowsSinks及VideoSink/AudioSink包装。NativeSinkFactory::create接收surface/context/options/events，静音直接取options.audio。NativeSinkOwner按值提供C表，并在close回收pin。库由绝对安装路径动态加载；无本机C/C++隐式构建。

主代理接线步骤：登记`engine/client/windows` workspace成员 → 云端构建并将`oreach_windows_media.dll`及实际PE依赖放在引擎同目录 → 将factory注入任务51 → 用最终registry/本机platform_token连接Kotlin模块 → 主页面和窗口退出路径await生命周期close。详细代码片段与依赖位于`tests/media/windows-client/README.md`，本次未越界改这些集成入口。

## 云端验证入口

- `run_cloud.py`：独立CMake构建、固定依赖prefix、递归PE依赖暂存、中文空格目录重定位；FFmpeg CLI生成30秒720p30样本；执行两轮renderer_smoke和C ABI loader。默认软件/静音，交互runner可加`--audio`，硬件单独加`--hardware`。脚本拒绝非GitHub或COMPUTERNAME=hei1491。
- `renderer_smoke`：真实FFmpeg→SDL/D3D窗口，首帧≤10秒、至少60个不同已呈现帧、30秒持续输入、resize、实际目标BMP读回、音频设备消费/静音、active destroy busy、正常cleanup、HWND保留、第二连接。
- `input_roundtrip`：原生OS测试窗口，每次随机nonce、递增帧号、按钮与文本框。只消费真实Win32消息，按键/按钮状态可在断开后核验。
- `run_live_cloud.py`+`live_sinks.py`：复用任务51配对harness与随包Sunshine，注入真实本任务sink，点击/文本通过协议client_input发送；OCR识别呈现目标nonce和随机文本；按住Shift后断开验证释放；两轮30秒。独立入口为loopback平台验证，正式QUIC/Tailnet由主代理接任务53后完成。
- `abi_loader.c`和`native_loading.rs`：真实DLL跨C ABI、调用方缓冲、错误码/版本/stale_handle；Rust test使用MSVC加载UCRT64模块。
- `kotlin/`：独立Gradle Kotlin/Compose编译入口，复用仓库版本，避免依赖未接线主UI。
- `verify_evidence.py`：校验样本渲染证据和正式路由往返证据字段/hash。没有实际产物时不生成通过记录。

云端命令（相对Chenova-Oreach；本机未执行）：

```bash
python -B tests/media/windows-client/run_cloud.py --build build/windows-client --prefix C:/cloud/media-prefix --runtime-bin C:/msys64/ucrt64/bin --ffmpeg C:/cloud/media-prefix/bin/ffmpeg.exe
# 有实际音频设备时追加 --audio；硬件验证追加 --hardware。
./gradlew -p tests/media/windows-client/kotlin compileKotlin
OREACH_WINDOWS_MEDIA_LIBRARY=C:/cloud/package/native/oreach_windows_media.dll cargo test --manifest-path engine/Cargo.toml -p oreach-windows-media --test native_loading
python -B tests/media/windows-client/run_live_cloud.py --protocol C:/cloud/package/native/oreach_media_client.dll --sinks C:/cloud/package/native/oreach_windows_media.dll --sunshine C:/cloud/package/media/sunshine/sunshine.exe --input-window C:/cloud/build/input_roundtrip.exe --tesseract C:/cloud/tools/tesseract.exe --output build/windows-live-evidence
```

完整依赖清单在`dependencies.json`：固定FFmpeg/SDL2/Opus revision/hash、UCRT64/CMake/Ninja/pkg-config/Python、Rust1.100.1/MSVC、JDK21、Kotlin2.4.21/Compose1.12.2及既有JNA/协程/JSON版本。真实单机闭环要求云端交互桌面≥2560×1440、主屏采集可用、系统音频设备；测试窗口与客户端窗口需同时可见。不会把本机注册为runner绕过限制。

## 本次实际静态验证

执行：

```bash
python -B tests/media/windows-client/check_static.py --dependency-path C:/Users/HEI/.fastctx/world/conversations/codex-8363d8d0/scratch/contract-validation-deps --dependency-path C:/Users/HEI/.fastctx/world/conversations/codex-ba0c9aad/scratch/syntax-deps
git diff --check -- engine/client/windows desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client tests/media/windows-client
```

结果通过：7个Rust、11个C++、11个头文件、1个C、7个Kotlin，共37个语法输入；Python AST、TOML、JSON解析；5个导出符号与manifest一致；冻结合同/C头哈希一致；全部目标文件UTF8/LF、无BOM、无尾空白。新文件用脚本逐个检查，避免git diff漏掉未跟踪文件。

C/C++语法检查仅归一化调用约定/导出宏，不是预处理器或编译器。Kotlin tree-sitter对DesktopInputMapper长类普通调用产生解析歧义，所有出错成员逐个独立解析通过，脚本会明确列出fallback；Kotlin真实类型编译交云端独立Gradle任务。没有进行本机CMake/Cargo/Gradle编译或媒体运行。

## 许可来源

`engine/client/windows/SOURCES.md`与`sources.json`映射到Moonlight Qt固定SHA逐文件来源/hash，原生适配保持GPL-3.0-only，原版LICENSE随模块交付；H264探测样本字节保持原样。Rust/Kotlin与独立测试工具AGPL-3.0-only。SDL2 Zlib、Opus BSD-3-Clause、FFmpeg按实际GPL构建；UCRT64实际runtime依赖及源码/许可由构建owner合入最终发行资产。没有引入Qt UI/runtime、重复common-c或自制协议/密码。

## 云端待验与实际前置

本次没有编译产物、运行日志、屏幕截图或性能实测。独立原生编译/链接、MSVC加载UCRT64、Kotlin类型编译、真实窗口首帧/缩放/全屏/DPI、IME、音频播放/设备丢失、并发Surface销毁、错误回收和第二连接均须按以上入口在云端验收。D3D11VA/D3D、环绕声、硬件失败回退需要独立设备证据；HEVC/AV1/HDR当前明确unsupported。

最终应用可用依赖集成owner完成registry/manager/UI/workspace与发行接线、主代理提供真正交互云端桌面，以及53正式传输接入。本次源码与入口交付完成，不能将文件静态检查计为端到端媒体已通过。协议统计与平台统计需按来源合并，不能让任务51接收侧STATISTICS中的零值覆盖平台presented/played。

## 精确修改文件

以下53个文件均在任务54允许目录；另写本报告。路径相对Chenova-Oreach：

- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopImeRequests.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputMapper.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputQueue.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopMediaFullscreen.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopMediaLifecycle.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopMediaRegistry.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopMediaView.kt`
- `engine/client/windows/build.rs`
- `engine/client/windows/Cargo.toml`
- `engine/client/windows/CMakeLists.txt`
- `engine/client/windows/LICENSE.GPL-3.0`
- `engine/client/windows/native/audio_opus.cpp`
- `engine/client/windows/native/audio_opus.h`
- `engine/client/windows/native/capabilities.cpp`
- `engine/client/windows/native/capabilities.h`
- `engine/client/windows/native/common.h`
- `engine/client/windows/native/decoder_ffmpeg.cpp`
- `engine/client/windows/native/decoder_ffmpeg.h`
- `engine/client/windows/native/h264_probe.h`
- `engine/client/windows/native/media_windows.cpp`
- `engine/client/windows/native/renderer_d3d11.cpp`
- `engine/client/windows/native/renderer_d3d11.h`
- `engine/client/windows/native/renderer_sdl.cpp`
- `engine/client/windows/native/renderer_sdl.h`
- `engine/client/windows/native/video_pipeline.cpp`
- `engine/client/windows/native/video_pipeline.h`
- `engine/client/windows/native/window_input.cpp`
- `engine/client/windows/native/window_input.h`
- `engine/client/windows/native/windows_control.h`
- `engine/client/windows/sources.json`
- `engine/client/windows/SOURCES.md`
- `engine/client/windows/src/lib.rs`
- `engine/client/windows/src/native.rs`
- `engine/client/windows/src/registry.rs`
- `engine/client/windows/src/sink.rs`
- `engine/client/windows/src/traits.rs`
- `tests/media/windows-client/abi_loader.c`
- `tests/media/windows-client/check_static.py`
- `tests/media/windows-client/CMakeLists.txt`
- `tests/media/windows-client/dependencies.json`
- `tests/media/windows-client/input_roundtrip.cpp`
- `tests/media/windows-client/kotlin/build.gradle.kts`
- `tests/media/windows-client/kotlin/settings.gradle.kts`
- `tests/media/windows-client/live_sinks.py`
- `tests/media/windows-client/native_loading.rs`
- `tests/media/windows-client/README.md`
- `tests/media/windows-client/renderer_smoke.cpp`
- `tests/media/windows-client/run_cloud.py`
- `tests/media/windows-client/run_live_cloud.py`
- `tests/media/windows-client/stage_runtime.py`
- `tests/media/windows-client/test_window.cpp`
- `tests/media/windows-client/test_window.h`
- `tests/media/windows-client/verify_evidence.py`
