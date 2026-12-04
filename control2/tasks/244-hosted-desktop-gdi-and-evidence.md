# 244：修正云端桌面像素 API 并复核媒体证据

## 背景与授权

用户已授权持续实施和云端验收。Oreach dev 的 Media Native Control2 run46634068043 / attempt1 / SHA6a9db6da5e24bb4b289f57901190b2ba160a7726，Android client与Windows native成功；interactive在desktop_snapshot初始化时报AttributeError: function 'GetPixel' not found，实际回环未启动。

## 方案与范围

主代理执行。修改Chenova-Oreach/scripts/media/hosted_desktop/desktop.py：GetDC/ReleaseDC仍由user32提供，GetPixel由gdi32提供；同时修复desktop_snapshot和read_desktop_pixel。依据Microsoft GetPixel官方文档：https://learn.microsoft.com/en-us/windows/win32/api/wingdi/nf-wingdi-getpixel 。不改变云端限制、会话/尺寸门槛、错误判断和资源释放。

先读当前源码和diff/CRLF，再编辑。临时Python仅解析源码AST，验证两条路径API归属、签名、释放和错误判断；本机不调用Windows API、不伪造hosted环境。真实桌面与回环只由GitHub-hosted media-control2验证。

复核已下载artifact的源码/run身份和文件摘要，记录Windows真实计数及Android双端失败原因。更新control2/reports/232-moonlight-cloud-results.md和244报告，显式提交本任务文件。已审阅的51b9806、7d7339c、aed8308、f572cb8与此修复一起推Oreach dev；不暂存既有43个UI WIP。

## 验收

本地AST/文件验证、git diff --check通过；云端Windows interactive必须越过原GetPixel初始化失败后执行实际媒体用例，不能降低验收门槛。保存精确run/attempt/SHA及未完成项。
