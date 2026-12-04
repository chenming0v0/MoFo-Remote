# 226：以固定 Moonlight 上游替换 Windows 自研解码

## 位置和目标
独占工作树 C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/wt/win，分支 moonlight-decoder-windows，已从旧 1c697a8 快进到改名后 dev 419a941。主仓与 UI 工作树不修改。
先读主仓 control2/HANDOFF-20261201.md 第6节、CLOUD-ONLY.md 和本任务，确认源码并先写实施计划。主代理并行改后端 pin/workflow，随后整合你的独立提交。

真实接入 Moonlight ffmpeg 解码、pacer 和 Windows renderer。替换自研 decoder_ffmpeg.{h,cpp}、video_pipeline.{h,cpp}、renderer_d3d11.{h,cpp}、renderer_sdl.{h,cpp}、h264_probe.h，移除自写丢帧/epoch/IDR 策略以及任意 fps<=120/4096x2160 上限。保持 window_input、audio_opus 功能，media_windows/capabilities 作为薄接线可适配。

## 上游与范围
上游 C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/media-plan36/moonlight-qt-a85f933ed0bcdefd47e70719a3b8d2f98b840897；同目录 tar.gz、moonlight-qt.lock.json。先校验 SHA256=71a912104daf4c9a35ec85dfb40f0af215051d9c229f4cb0d3d45fc35a405cc7。vendored 原文件字节不改，保留 GPL 与完整 SOURCES/hash 清单。
独占修改本工作树 engine/client/windows/** 与 tests/media/windows-client/**。不能改 Android/UI/.github/workflows/engine/media-client；engine/native/include/oreach_media_v1.h 冻结。

移植上游 ffmpeg.cpp/h、decoder.h、d3d11va、dxva2、sdlvid、swframemapper、pacer/、d3d11_*.fxc shader，按真实依赖选齐。不得引入 Qt 运行时，单独 compat 头实现实际使用到的 QString/QQueue/QByteArray/QMutexLocker/QSize/QSet/QWaitCondition 等；Session overlay、Limelight、WMUtils、Path 等用薄适配。
Limelight 子集包括 LiGetMicroseconds/LiCompleteVideoFrame/LiWaitForNextVideoFrame/LiPollNextVideoFrame/LiWakeWaitForVideoFrame/LiRequestIdrFrame/LiGetHdrMetadata/LiGetEstimatedRttInfo/LiGetCurrentHostDisplayHdrMode。保留真实生命周期、线程退出、帧完成和 IDR 语义，不能仅空 stub 伪造功能。

## 验证与交付
CLOUD-ONLY：严禁本机 gradle/cmake/ninja/cargo/javac/adb/编译器以及任何应用/媒体/驱动运行或本机 runner。只编辑、静态解析、Python 文件/hash/归档校验。必须写临时静态验证脚本检查上游字节一致、旧实现不在构建、compat 使用签名/线程和统计链路等现实风险；真正编译和运行由主代理 GitHub media-control2 验证。
先查 diff/LF，所有自有文件 UTF-8/LF；禁止 rm -rf、git clean/reset --hard，不改他人范围。不再叫子代理、不向其他代理发消息。务实，只修真实能发生且影响此次目标的问题。
完成后提交独占分支（英文前缀+中文简洁标题、详细正文），不要推送；报告改动绝对路径、commit SHA、静态验证结果、主代理需要调整的 workflow/依赖和已知问题。写主仓 control2/reports/226-moonlight-windows.md。
