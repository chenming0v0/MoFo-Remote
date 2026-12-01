# 244：云端桌面像素 API 修复与证据复核

## 结果

Media Native Control2 run46634068043 / attempt1 / SHA6a9db6da5e24bb4b289f57901190b2ba160a7726的interactive失败已定位：desktop_snapshot从user32加载GetPixel，报AttributeError，导致完整回环未启动。

按Microsoft官方API文档将desktop_snapshot、read_desktop_pixel两处GetPixel绑定改为gdi32。GetDC/ReleaseDC仍归user32，函数签名、CLR_INVALID判断、finally释放及真实hosted环境限制全部保留。文件保持LF，git diff --check通过。

临时脚本主代理scratch/244-gdi-static.py通过：AST核对两条调用路径API归属、签名、错误处理和释放；其他函数AST不变。本机没有调用Windows桌面API。云端实际修复效果需要下一次media-control2确认。

## 实测证据

Windows artifact15484322103的两份BUILD-INFO身份精确匹配，53项构建脚本SHA256与该源码Git对象一致。两轮renderer各782帧，首帧23/4ms；实际30FPS H264输入解码与呈现，SDL direct3d后端；详细记录于232报告。

Android artifact15483437308仍为旧SHA。五个保留场景中四个找不到共享UI按钮，另两个注册30秒超时；七轮中首场景静音证据被旧目录覆盖，不能混为已独立验收。对应新修复234/236/237尚未包含在这次run中。

## 后续

将本修复与已审阅的234/236/237/239提交推送dev，等待新云端媒体、Transport、Engine结果。完整Sunshine回环、Android双端与release/R8通过前，不宣称端到端全部完成或120fps硬件性能达标。
