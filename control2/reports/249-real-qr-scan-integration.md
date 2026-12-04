# 249：真实服务器二维码识别

## 实现

在独立UI工作树接入Android实际摄像头QRCode识别：JourneyApps ZXing Embedded固定4.3.0，BarcodeView嵌入原型236dp取景框。CAMERA运行时授权、后台pause/前台resume、离开页面stopDecoding与相机释放；取消/重扫和迟到回调由页面active/epoch隔离。Manifest摄像头为可选设备特性。

PhoneScanPage统一调用ScanScreen，结果由实际扫描文本驱动，删除1600ms假识别、样例电脑名/凭证、伪造状态栏时钟和随机绘制二维码。保留原型取景四角/扫描线/结果卡片；结果卡片与取景框拆到独立文件。

parseScanServerCode接受Onexus实际credentials两行输出（服务器 URL、证书 DER SHA-256）或相同url/fingerprint/name字段JSON，复用已有HTTPS origin及64位SHA256指纹校验。扫描只预览，点添加服务器才带真实值进入现有AddServer，从步骤1继续核对；不在识别时保存、信任或登录。

电脑码有typed ScanResult.Desktop预览能力；Onexus当前没有电脑码签发/授权契约，正式未知码不会自动登录。手电筒/相册为原型明确未展开项，点击说明未开放。平台无摄像头入口显示明确状态。

## 来源

官方上游 https://github.com/journeyapps/zxing-android-embedded/tree/v4.3.0 ，Apache-2.0；依赖原有ZXing core3.4.1（Apache-2.0），不另外更换其依赖。已读取v4.3.0 BarcodeView/CameraPreview/BarcodeCallback源码，核对decodeContinuous、StateListener、resume/pause/stopDecoding及TextureView接口。本机只下载源码；云端Gradle解析与构建。

## 验证

主代理scratch/249-static.py：8个Kotlin文件tree-sitter AST/LF通过；从真实Onexus cli.rs和domain正则抽取前缀/校验规则，两类有效凭证和8个无效输入夹具通过；确认前无业务动作、active/epoch迟到回调、相机生命周期静态检查通过。git diff --check通过。

新增ScanPayloadTest四项供云端运行，直接调用实际Kotlin解析函数，覆盖Onexus原输出、JSON/指纹规范化、未知/缺失码、HTTP/path/URL凭据和端口错误。尚需Android云端摄像头识别、拒绝权限/重试、后台恢复、重扫取消、真实AddServer信任及APK资源/依赖验收；本机没有运行应用或Kotlin构建。
