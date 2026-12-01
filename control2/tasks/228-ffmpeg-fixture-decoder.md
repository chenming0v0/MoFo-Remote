# 228：补齐云端 FFmpeg 视频夹具依赖

主代理执行。源文件 Chenova-Oreach/scripts/media/native_dependencies.py，与任务226的 engine/client/windows/** 和 tests/media/windows-client/** 不重叠。

证据：Oreach media run 46567086711 的 windows-native 在 cloud_checks.py 生成 testsrc2 → libx264 视频时失败：`Decoding requested, but no decoder found for: wrapped_avframe`。既有 FFmpeg 配置使用 --disable-everything，但仅启用 h264,pcm_s16le decoder。Sunshine 构建成功，失败发生在客户端 renderer 测试视频生成前。

方案：仅在 windows_video 的固定 FFmpeg 配置中补 wrapped_avframe decoder；保持现有编码/解码/硬件加速和测试门槛。编辑前检查源逻辑和 LF/diff；用临时 Python AST 从真实源码抽取 configure 选项，确认原 decoder 和 lavfi/testsrc2/libx264 均保留。不得本机执行 FFmpeg/构建/媒体测试，真实回归由后续 GitHub-hosted media-control2 完成。
