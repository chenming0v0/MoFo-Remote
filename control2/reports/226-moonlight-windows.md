# 226 Windows Moonlight 上游解码替换交付报告

## 提交与状态

- 分支：`moonlight-decoder-windows`。
- 独占工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win`。
- 基线：`419a9416c8fc5420a78eb85eb3a96e105a06c89d`。
- 提交：`a2830f076903829a4c088d3a2107ab72c850e1b7`，`feat: 接入 Windows Moonlight 上游解码`。
- 提交包含 91 个文件变更；提交后工作树干净，未推送。
- 本报告在提交之后写入主仓任务指定位置，不属于该分支提交。

## 实施结果

Windows 视频构建已接入原始 Moonlight FFmpegVideoDecoder、pacer、D3D11VA、DXVA2、SDL renderer、SwFrameMapper、GenericHwAccelRenderer、带宽统计、上游测试样本与 h264bitstream。旧 decoder_ffmpeg、video_pipeline、renderer_d3d11、renderer_sdl 及 h264_probe 共 9 个文件已删除并退出构建。固定 120 fps、4096×2160 限制已移除；能力探测使用上游 test-only decoder，未知尺寸/FPS 上限按底层 int 表达范围返回，实际格式由初始化验证。

完整 AU 复制到桥后交给上游 pull API，借用上游 find_nal_unit 恢复参数集条目；ABI submit 等到 LiCompleteVideoFrame 后才释放输入。DR_NEED_IDR 转为冻结 ABI 返回值，异步 LiRequestIdrFrame 发 IDR_REQUESTED，沿已有 media-client 处理器请求网络关键帧。停止先唤醒，再销毁并 join 上游 decoder/pacer，随后完成未消费输入，最后释放桥。窗口事件和上游设备重置事件驱动重建。

局部 wrapper include 原始源码，观察实际 FFmpeg send/receive 和 SDL/D3D Present 的结果。AVFrame::opaque_ref 携带完整 64 位 frame_index/PTS，解码成功发 FRAME_DECODED；窗口可见且实际提交成功发 FRAME_PRESENTED。pacer 释放未呈现帧时计丢帧；读回来自真实 render target。shader 构建时按原字节嵌入 DLL，Path::readDataFile 无需运行时外部文件。

Qt 实际调用子集由独立 compat 头实现，包括条件变量锁所有权、唤醒、容器及字节存储。Limelight 九个接口内部重命名，只有声明和许可来自 common-c，不另链接网络实例。MinGW 的 D3D11 AV1 GUID 名称与 fence 位运算在 compat 层适配。

冻结的 engine/native/include/oreach_media_v1.h、engine/media-client、audio_opus.cpp/h 以及工作流均无变更。window_input.cpp/h 仅替换几何依赖，保留输入和焦点释放逻辑。正式能力仍为 H.264 SDR 8-bit；硬件选项使用上游 AUTO，可能回退软件。冻结 sink ABI 未提供 RTT 与带外 HDR mastering metadata，相应查询返回不可用；位图 overlay 当前禁用，统计走 ABI 事件。

## 上游字节与来源

| 来源 | 固定 revision | 原始归档 SHA-256 |
|---|---|---|
| Moonlight Qt | `a85f933ed0bcdefd47e70719a3b8d2f98b840897` | `71a912104daf4c9a35ec85dfb40f0af215051d9c229f4cb0d3d45fc35a405cc7` |
| Moonlight common-c | `b618ef257573b49d779ed8bf47ff1f46deca7154` | `fc32098cbffec8a5c8b01c13a434692ef563d177c647e8ca2dd02de39b833ca4` |

共 36 个 vendor 文件、5 个原始 fxc shader；逐文件 SHA-256 清单在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/sources.json`。Moonlight Qt GPL、common-c GPL、h264bitstream LGPL 正文及版权头随源码保留。模块 .gitattributes 禁止 vendor 文本转换，并只豁免上游自带的文件尾空行检查，未修改 vendor 字节。

冻结 ABI SHA-256：`9c8756f1ac35ad92ec86fe9a4f8ddbd4b61fecc7c774e5ab150ff4ed33e30885`。合同 SHA-256：`8e2fd9c68c70576ffe6b7ae3fa99f59a6b525702db1432df73e3a2834dc2a3a7`。原有六个导出符号集合保持一致。

## 静态验证证据

本机仅进行了文件编辑、Python 静态解析/夹具/hash/归档校验和 Git 操作；未执行任何编译器、构建工具、应用、媒体或驱动。`compiled=false`、`media_executed=false`。

| 检查 | 结果 |
|---|---|
| `python -B tests/media/windows-client/check_static.py` | 通过：自有 UTF-8/LF/BOM/尾空白、Python AST、JSON/TOML、冻结 ABI/合同、六个导出及上游接线 |
| `check_moonlight.py --archive <固定 moonlight-qt.tar.gz>` | 通过：36 vendor 文件、5 shader、9 Li 接口；归档 SHA 与原文件字节核对通过 |
| 临时 Python 损坏夹具 | baseline 通过，12 个破坏接线的夹具全部被拦截；common-c 归档与两文件字节一致 |
| tree-sitter 静态语法 | 43 个自有/测试 C++ 及 compat 文件，错误 0；沿用检查器对宏/默认初始化的解析消歧 |
| D3D 呈现宏静态展开 | 两个宏保持 Present 返回值赋给 hr，再调用 after_present；展开片段语法通过 |
| shader 静态转换 | 五个 HEX→字节数组转换回算一致，生成的 C++ 片段可解析 |
| `git diff --cached --check` | 提交前通过；vendor 原始 EOF 空行按属性豁免 |
| 修改范围与工作树 | 91 个变更全部位于授权两目录；提交后干净 |

12 个损坏夹具：vendor-byte, pacer-unlinked, decoder-unlinked, old-decoder, no-complete-wait, empty-wake, no-decoded-event, no-present-observation, wait-lock-ownership, shader-unlinked, qt-runtime, legacy-fps-cap。

临时证据与脚本（会话 scratch，不属于提交）：

- `C:/Users/HEI/.fastctx/world/conversations/codex-5cd5d263/scratch/verify_226_fixtures.py`
- `C:/Users/HEI/.fastctx/world/conversations/codex-5cd5d263/scratch/226-static-fixtures.json`
- `C:/Users/HEI/.fastctx/world/conversations/codex-5cd5d263/scratch/parse_226.py`
- `C:/Users/HEI/.fastctx/world/conversations/codex-5cd5d263/scratch/226-syntax.json`
- `C:/Users/HEI/.fastctx/world/conversations/codex-5cd5d263/scratch/verify_macro_resources.py`

这些检查证明源码和构建入口接线、字节来源及静态语法符合约束；C++ 类型/链接和实际播放结果由下面的云端流程验收。

## 主代理云端接入要求

1. 在整合分支 cherry-pick `a2830f076903829a4c088d3a2107ab72c850e1b7`。本任务未推送，也未修改主代理工作流。按主代理发布流程触发真正 GitHub `media-control2`，路径过滤需覆盖 `engine/client/windows/**` 与 `tests/media/windows-client/**`。
2. **处理通用静态检查器兼容性。** 当前 `engine/ci/check_static.py:12-17` 将 engine 下所有文件按 UTF-8/LF 检查，会在新增二进制 fxc 上失败；已用原始 shader 文件的 Python UTF-8 解码确认。该文件超出本任务范围。主代理需为 vendor 原字节与二进制资源分流到 manifest/hash 校验，继续对自有源码检查 UTF-8/LF；不能格式化或转码 vendor。
3. 使用现有固定 media prefix 和 pkg-config：libavcodec≥60、libavutil≥58、libswscale≥7、SDL2≥2.32.10、Opus≥1.6.1。精确 pin 继续取 tests/media/windows-client/dependencies.json。新增系统链接库 d3d9、dxva2、dwmapi、gdi32、ole32，原有 d3d11/dxgi/user32 保留。Windows SDK/MinGW 头需提供 ID3D11Device5、ID3D11DeviceContext4、IDXGISwapChain4。
4. 五个原始 shader 由 CMake 转换成数组嵌入 DLL，无需 fxc 编译器或额外 shader 部署。上游 h264bitstream 两个 C 源已纳入目标。不加入 Qt、SDL_ttf 或第二份网络 common-c。stage_runtime.py 会拒绝 Qt5/Qt6 DLL imports。
5. 云端先运行模块 check_static.py 和可选 archive 核对，再编译 Windows DLL、renderer_smoke、input_roundtrip、abi_loader；核对所有 PE imports，在中文及空格路径、隔离 PATH 下运行。按既有流程验证 MSVC C/Rust 动态加载同一 DLL。
6. 运行 run_cloud.py 软件/静音回归；有音频设备的云端交互 runner 再加 --audio；真实 GPU runner 单独加 --hardware。硬件日志必须证明实际选择 D3D11VA/DXVA2，AUTO 回退软件应记录为软件结果。
7. smoke 夹具已改为 30 秒 720p30、GOP=60、无 B 帧，按 parser 实际关键帧标志提交，强制同时包含 IDR 和 P 帧。检查 frames_decoded/frames_presented>0、首帧时延、连续帧、无恢复风暴；现有脚本断言两轮呈现/读回、resize、音频消费/静音和回收。
8. Sunshine live harness 验证真实网络、render-target OCR、输入点击/文本、按键断开释放、停止期间 pending submit 完成与二次连接；主代理将源码 SHA、lock hash、日志/截图 hash 纳入证据。若云端缺交互桌面或真实 GPU，明确记录对应待验项。
9. 在云端增加 144/165/240 fps 协商检查，确认旧 120 fps 限制消失；实际呈现率以 runner、显示器和统计证据为准。未知尺寸上限同样由真实初始化及设备能力验证。
10. 打包完整 vendor、SOURCES.md、sources.json、GPL/LGPL 正文与原始版权头，更新源码归档/SBOM；继续保留 FFmpeg/SDL2/Opus 的许可和固定来源。

当前待验项：UCRT64/MSVC 实际编译与链接、真实软件/硬件解码呈现、音频、输入、窗口变化和退出/重连。上述运行验收均留给主代理 Actions；本次没有云端结果。

## 全部变更绝对路径与 Git blob SHA

下表从提交 `a2830f076903829a4c088d3a2107ab72c850e1b7` 的 diff-tree 自动生成，共 91 项。A=新增、M=修改、D=删除；A/M 的 SHA 是提交后 Git blob SHA-1，D 的 SHA 是删除前 blob SHA-1。上游文件的 SHA-256 另见 sources.json。

| 状态 | 绝对路径 | Git blob SHA-1 |
|---|---|---|
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/.gitattributes` | `d9927b1e59ba9d86cd1688ff4df6d80edc94d1c6` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/CMakeLists.txt` | `b8e57806f99e80af48e67245e248b7ddc01ff59c` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/SOURCES.md` | `a64dddbf92a0891e032f073ae65fa8e7696c5b68` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/cmake/embed_shaders.cmake` | `0029b833790614d2b1e5eb0cca3af90349855d49` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/Limelight.h` | `2a93446df8b0271fe3c383b602197cfda1f3e95c` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/QByteArray` | `1c11ce9d8fc7aa49e805f17e9972d00b50e4ad57` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/QMap` | `1c11ce9d8fc7aa49e805f17e9972d00b50e4ad57` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/QMutex` | `1c11ce9d8fc7aa49e805f17e9972d00b50e4ad57` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/QMutexLocker` | `1c11ce9d8fc7aa49e805f17e9972d00b50e4ad57` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/QQueue` | `1c11ce9d8fc7aa49e805f17e9972d00b50e4ad57` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/QSet` | `1c11ce9d8fc7aa49e805f17e9972d00b50e4ad57` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/QSize` | `1c11ce9d8fc7aa49e805f17e9972d00b50e4ad57` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/QString` | `1c11ce9d8fc7aa49e805f17e9972d00b50e4ad57` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/QWaitCondition` | `1c11ce9d8fc7aa49e805f17e9972d00b50e4ad57` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/d3d_guids.h` | `2f66ead2c2ecddec1a24fc13118d1277b7aef975` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/path.h` | `80db1ad56e744c61f820a209f0487e89e3427f45` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/qt_types.h` | `78de0d903574722cf2dcea094cd3097d8590222e` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/settings/streamingpreferences.h` | `16798c6126192d58ea860a983bdabc58bfc11256` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/streaming/session.h` | `c7be8729f391e56f7db843229259e3b1c5691697` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/streaming/streamutils.h` | `00a1276121f8ccd0f78c1d1f562fd65237596b56` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/streaming/video/overlaymanager.h` | `5621bc1316aa4a87ba218b804d3e85b38d13ce59` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/compat/utils.h` | `25bc8bd5449e9fac8d4aabd47c805270444f4f58` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/capabilities.cpp` | `9329c26109491d2c6dcd21dfdae8f167de1fe2fd` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/decoder_ffmpeg.cpp` | `67e4ae4283ff0a18d220c62dda0ed688e7929913` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/decoder_ffmpeg.h` | `ca00ffcb6ee3145f510d4ba1367d2a1a5cb28e1a` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/h264_probe.h` | `1760a5c71d19361084f5a0cd9bb5b4262b75445c` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/media_windows.cpp` | `86ce48052bf700b20b6307314bc613af86ec04a1` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/moonlight_bridge.cpp` | `49c1a8db5c233b6a9f23bdb86e068f9428ef2253` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/moonlight_bridge.h` | `4ee008897a11d1ff0b37412ba98d0bfe18f83db1` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/moonlight_observer.cpp` | `7e327f19f860696aa05478a9a63383fc533bc64a` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/moonlight_observer.h` | `3ec2a63a692c0cc36db061d97bb697b1150c67ad` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/moonlight_video.cpp` | `06323676fdacf7a2aed5c8d8f97e481962213a00` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/moonlight_video.h` | `8561240c823ba65b2a5257da352aa7ec3b125ccf` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/renderer_d3d11.cpp` | `8d02cf7e004a211f147763cb1041802a2a6f7b03` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/renderer_d3d11.h` | `5d5d4f8309756380128aa81083002707294e8d1d` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/renderer_sdl.cpp` | `b64fc190f778f5e8ae19e72997f714c5348c188b` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/renderer_sdl.h` | `179e29e551eb3965938ca0f5d9142805102feeb5` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/upstream_d3d11.cpp` | `4070df743599e1bba9d410d74963e0aadb1154ac` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/upstream_dxva2.cpp` | `e57af1adf62431cde4edf541658ccad50bfbee9d` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/upstream_ffmpeg.cpp` | `d553ef027a01f827848de592f335cdc0b4b429d0` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/upstream_sdl.cpp` | `591b072fcd340f13b13f4e736e69829d4a047fa1` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/video_pipeline.cpp` | `e77e4dac92e438d52cf775bd41ebf056fe5654b6` |
| D | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/video_pipeline.h` | `965f527a1ee3b53a079fb803108a54ea1f9a204c` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/window_input.cpp` | `e388a2b4a447c193b23992f7a1c0391f73ee3f6b` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/window_input.h` | `4d6e15a4d6f75c5fd9095ee1fcd9a5ec3d8d996e` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/window_surface.cpp` | `021b6658e95031c26ebdd7c84a57a0a5afce6824` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/native/window_surface.h` | `2a5c98e847285b3a50442f76ce7f85fb55f04657` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/sources.json` | `6ef69a830f6ca2fdf0426a62903b8c3e8b0cf03b` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-common-c/LICENSE.txt` | `03dfa3ef8f18c254968ccccd2df010f74d6344eb` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-common-c/src/Limelight.h` | `e47139051719d3a8c6222aca1464ef1aba4004cd` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/LICENSE` | `9cecc1d4669ee8af2ca727a5d8cde10cd8b2d7cc` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/SDL_compat.h` | `2bef3a63677162327cd187faf5ac769448ed2759` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/shaders/d3d11_ayuv_pixel.fxc` | `991e777aeb3640edc73ea542fa6e72d1260561ab` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/shaders/d3d11_overlay_pixel.fxc` | `a76b7d375001460550a342eecf1cd892d234f4e8` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/shaders/d3d11_vertex.fxc` | `a4bb65e9cb87fe4053b6e605eb34046a0bb4aa30` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/shaders/d3d11_y410_pixel.fxc` | `13c350cdcbf3d061388817e7ba150960a15f9af9` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/shaders/d3d11_yuv420_pixel.fxc` | `483a7214b25e5630ebd3aa1fb336c7b50b833092` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/bandwidth.cpp` | `a5608dbc9f358250be7add1d0f7a4ffb5480e31e` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/bandwidth.h` | `b1baf87e6db2717f14c638c8bba6158cf10fc96b` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/decoder.h` | `2214850abf0b546e4751d9dbc72492a156ca5e54` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/d3d11va.cpp` | `54f094be458f399b46362328070f55a951f32f19` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/d3d11va.h` | `aeab680e55c0721750dd53cfdf5ed66c37e93607` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/dxutil.h` | `086695156da4b1ec2ba1e9948e7aa27c4094c6b8` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/dxva2.cpp` | `064e5af2880ab1b0aa1da2dfb72021293558d98c` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/dxva2.h` | `14ffc0e020ab56a34a63305b42e729367441d5fa` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/genhwaccel.cpp` | `08c84839bac9802148d18698ca98b7cd9f4845b1` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/genhwaccel.h` | `c801bddd40d45d31951411cf8be71603c91ae439` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/pacer/dxvsyncsource.cpp` | `dbfb0a398a7bdda3e6e86619e59b8b461758dabc` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/pacer/dxvsyncsource.h` | `836b8da9bb984ef1b41295dd4e3971f37ea12517` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/pacer/pacer.cpp` | `5fa82f7f91b04fd11e73631710af779587714136` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/pacer/pacer.h` | `9831ad5fcc174d6452ad06640fe6beea07e8f308` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/renderer.h` | `129c2ebec30fac58604b031c4070c8c45980bc9d` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/sdlvid.cpp` | `1faf3c45e75048aef39e59704f2ca734f3566dcb` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/sdlvid.h` | `9add3ac8f9c30db43dfb17010f889467f1707357` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/swframemapper.cpp` | `9d39c3ff58962a4f882a45078a116e4efe8556f6` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/swframemapper.h` | `5bb063f5fbdfdef650cec956796da6f32c122e33` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg.cpp` | `2dba1bbb17d7d9a73067a930d12e11d944889f14` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg.h` | `1e9e9d185106f3ade32b331ad30c817c11fe1078` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/app/streaming/video/ffmpeg_videosamples.cpp` | `d255239693681841a86650b1973b9bf22dc3727a` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/h264bitstream/LICENSE` | `28f18896982452a636c971c9ff67c287164ab5d1` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/h264bitstream/bs.h` | `6929575614349abe4a59796fcaa715cc62c0e6cc` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/h264bitstream/h264_nal.c` | `383ece1c6cdca18ec2ced823c726aea0f74be483` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/h264bitstream/h264_stream.c` | `936cda04ac456f7bcf60146bde4cad2a044432a9` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/engine/client/windows/vendor/moonlight-qt/h264bitstream/h264_stream.h` | `f7be43481813f250a73b60d3026b02e88ac2ee6e` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/tests/media/windows-client/README.md` | `5d8d95f59fd03299d513e87119c7ee210f4baa09` |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/tests/media/windows-client/check_moonlight.py` | `326cc6a112752e3ccbf40ab0b23595b8615d781b` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/tests/media/windows-client/check_static.py` | `7ae466b53b98bb06835f7816ad55b1833c8beffd` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/tests/media/windows-client/dependencies.json` | `0b4be50b6cfc17d1e7aa0a9fcf62ae97dadf3292` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/tests/media/windows-client/renderer_smoke.cpp` | `391c4078391763a53504654ce29b3b3bbb60acd9` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/tests/media/windows-client/run_cloud.py` | `f7fd69be8edc5cfb89c25db878c9b14c5dd17d31` |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win/tests/media/windows-client/stage_runtime.py` | `a694ecf0df3ec7ce581823d7f1dd5f5ecaaaf334` |

报告文件：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/226-moonlight-windows.md`（本次新增，位于主仓任务目录，未加入独占分支提交）。
