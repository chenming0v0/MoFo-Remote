# 249：真实二维码识别与服务器凭证确认

主代理执行，遵守CLOUD-ONLY。本任务写UI工作树的ui/scan/**、PhoneScanPage.kt、PhoneShell.kt、Android MainActivity、androidApp/build.gradle.kts、AndroidManifest.xml与新android/scan/**、独立commonTest/ui/scan/**，不改245手机业务/模型和246桌面。已读当前两个扫码实现与Onexus server/src/cli.rs，原型只读MoFo-Remote(3)。先任务后改，文件保持LF。

方案：保留原型取景/结果卡片并统一ScanScreen，去除定时样例识别和伪造时钟。PhoneScanPage接真实扫描文本和解析结果。服务器扫码接受Onexus实际credentials输出（服务器 URL、证书 DER SHA-256），或等价公开JSON字段url/fingerprint/name；只接受normalizeOrigin/normalizeFingerprint校验通过的HTTPS和完整SHA256。识别后只预览，确认才转AddServer填写值并由现有信任/登录流程继续；取消/重扫不授权。

Android使用固定JourneyApps ZXing Embedded4.3.0的BarcodeView（上游官方README/API已核对）提供实际摄像头二维码识别；适配运行时CAMERA权限、Activity前后台pause/resume和退出清理。沿原型布局嵌入取景区域，不启动第三方全屏扫描UI。本机仅下载/查看源码与AST/hash，应用构建、摄像头真实识别由云端执行。新增依赖来源/许可在报告注明。

电脑二维码登录目前Onexus无对应签发/授权API，不创造成功；typed preview可明确展示现有ScanResult.Desktop，正式未知码给出错误。原型明确未展开的手电筒/相册不以假操作冒充完成。

验证：Kotlin AST、Python真实CLI文本与JSON解析夹具、非法URL/短指纹/未知码/取消和迟到回调检查；云端commonTest覆盖实际解析函数；Android二维码识别/权限/生命周期需要真实云端运行。显式提交自己的文件并报告249。
