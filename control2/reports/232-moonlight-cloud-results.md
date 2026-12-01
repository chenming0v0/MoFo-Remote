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

同run windows-native job142596126407已完成且success。C ABI、协议ABI、两轮真实renderer、MSVC Rust加载UCRT64 DLL、真实WASAPI初始静音后恢复、SDL/Opus音量/flush/cleanup及最终证据校验通过。

下载artifact `media-hosted-evidence-46634068043-1`（ID15484322103，37,884,877 bytes）到主代理scratch/244-windows-hosted。两份BUILD-INFO的source/run/attempt均匹配，53项构建脚本摘要逐项与该提交Git对象核对通过。renderer/smoke-1.json和smoke-2.json记录每轮presented_frames=782，first_frame_ms分别23和4，hwnd_preserved与cleanup_completed均true。此renderer用例静音；声音结果来自独立WASAPI/SDL步骤。renderer.log记录实际1280×720、30FPS输入/解码/渲染，月光SDL后端为direct3d；不能当120fps硬件验收结果。

同SHA来源run `46634067334` 完整成功，包含source-license、protocol-mtu、windows-sunshine构建/审计/完整打包；主媒体run的windows-sunshine也success。

## 尚未通过的完整链路

主媒体run46634068043最终failure：android-host-pair七轮失败，Windows interactive在准备阶段失败，最终windows-media-gate失败。

Android下载ID15483437308：保留下来的realThirtySecondCaptureAndInputThenRestart有声轮及另外三场景为找不到“开启两分钟协助窗口”；consentStopAndRotation和consumedApi34ConsentCannotCreateAnotherDisplay为真实注册30秒超时。旧目录会覆盖首场景静音轮，不能从留存文件独立确认被覆盖轮次。已分别由234滚动搜索、236分轮证据目录、237脱敏诊断修正，等待新SHA云端运行。

Windows interactive job142615103454在desktop.py从user32加载GetPixel时抛AttributeError，实际回环被跳过。244修正desktop_snapshot与read_desktop_pixel的DLL归属为gdi32，保留所有门槛与释放逻辑；真实回环待下一次云端运行。

## 后续run46641935931

SHA60e95cc的Windows native、Android client/ABI、Kotlin、Sunshine来源构建、WASAPI全部成功。Android host-pair仍失败，交253读取本次分轮证据及注册诊断。Windows interactive已越过GetPixel错误，真实desktop-preflight记录Session2及1024×768可读桌面、签名音频准备成功；当前固定OCR安装器退出0后请求目录没有程序，完整回环仍未启动。251改为固定归档解包并保留版本/模型/来源校验，6569c34已推，结果待云端。
