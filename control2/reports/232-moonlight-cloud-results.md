# 232：月光首次云端解码运行证据

## Android 已通过

GitHub Media Native Control2 run `46634068043`，attempt `1`，Oreach源码 `6a9db6da5e24bb4b289f57901190b2ba160a7726`；android-client job `142601822951` 成功，instrumentation 为3项通过。

精确下载 artifact `media-android-client-46634068043-1`（ID15482666048，57,453,074 bytes），保存在主代理scratch/240-android-client。其 BUILD-INFO 的source_sha/run/attempt完全匹配；collection-manifest的20项文件size/SHA256均复核通过。已查看pass-0-after.png，实际呈现1280×720彩条与变化图形。

| 轮次 | 引擎frames_decoded | 引擎frames_presented | audio_frames_played | decoder |
| --- | ---: | ---: | ---: | --- |
| 0 | 143 | 143 | 191040 | c2.android.avc.decoder |
| 1 | 141 | 141 | 191040 | c2.android.avc.decoder |

sink最终直接计数为146/146与147/147，JSON中的引擎统计为前一采样时刻，两者字段不可混称。同轮idr_requests=1、video_packets_dropped=1，测试包含主动丢帧和恢复；新月光路径已满足真实解码与呈现>0，不再是旧自研路径的0呈现。

这些结果来自API34 x86_64云端模拟器，不能作硬件120fps性能证据。双端host-pair、release/R8及正式新UI入口仍分别验收。

## Windows 与 Sunshine

同run windows-native job142596126407已完成固定依赖、原生月光客户端编译和完整来源包，进入C ABI/协议ABI与双轮真实renderer测试；尚未在本文记录运行通过。

同SHA来源run `46634067334` 完整成功，包含source-license、protocol-mtu、windows-sunshine构建/审计/完整打包。主媒体run内独立Sunshine job仍需按本run完成状态核对。
