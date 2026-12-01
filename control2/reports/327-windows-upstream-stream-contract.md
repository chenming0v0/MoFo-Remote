# 327：Windows 固定上游码流合同与回归修复

当前阶段：修复已提交，330独立复审已完成并补充ffprobe帧读取，已整合推送dev，真实新云端播放待验。任务见327-windows-upstream-stream-contract.md。

## 修改前确认

- Oreach基线4e87e8d8d58503378e53e4d22c9e65d9f629e328。独占工作树 `.temp/agent-worktrees/oreach-327-windows`，分支`codex/windows-upstream-stream-contract`；初始工作树干净，目标文件LF、diff检查通过。
- Windows真实run46718540953/attempt1/source16424e0，job142897671902失败。artifact15530655384的API SHA256与下载文件一致：`80514ca538bb069e7a47bfe91e5c313968e2bd4a0eda8c5b4df9d99d5de2d621`；38200543 bytes；ZIP CRC通过。
- 原始bridge.json：submitted48、decoded47、presented24、present_calls48、dropped_before_last_unref23、after24；输入来自真实ffprobe，包含31个B帧及可观测重排。完整sink在上游输出`Using H.264 SPS fixup`后于frame104报reference picture missing/decode_slice_header/Invalid data。
- 固定Moonlight ffmpeg.cpp:710–719、1756–1850对无AVC引用失效能力的H264 decoder使用SPS fixup，将参考帧数及DPB改成1。固定x264 b35605a encoder/set.c:147–153把有B帧的DPB至少设为2；原夹具默认3个参考帧。该完整sink回归码流超出此固定上游低延迟合同。

## 实施方案

保留原48帧真实B帧的生产bridge回归和所有身份/去重/最后引用门槛，完整DLL的present/hidden新增独立Sunshine合同码流（48帧、no-B、ref=1），各自保留ffprobe原始来源。完整DLL仍要求真实Windows呈现、隐藏回收、10秒清理、无晚回调和统计守恒。摘要与验证器明确区分B桥接和低延迟完整播放；生产decoder/vendor/ABI不变。原两轮音视频/resize烟测保留。本机只做文本、Python和归档验证，所有编码/解码/构建在云端。

## 当前提交与本机检查

提交59fec221554e09e01fc7ee6c9b28ab97b3b30a85，限定10个既有Windows测试文件。16项内存反例通过；固定Moonlight 36个vendor文件/5个shader来源静态检查通过，生产源码、ABI和vendor未变。用新验证器重读精确164产物的原B帧bridge，48/47/24与最后引用计数仍通过；两套完整新产物待云端。Python AST、UTF-8/LF、diff检查通过。

整合提交：327→`b0a83a9`、330→`8d37981237934442f3ea3eba269db1f49162ef2d`（完整SHA以Git对象为准）。新增17项Python回归通过；source 8d37981的media run46730362563排队，旧4e87/run46725919702继续运行。
