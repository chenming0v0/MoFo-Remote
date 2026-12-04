# 348：补齐原型扫码页的真实手电筒与相册识别

辰林要求高保真原型100%对应并补齐未完成功能，允许temp隔离工作树和子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先完整读CLOUD-ONLY、288扫码缺口、原型js/scan.js与相关样式、当前AndroidQrCamera、ScanPayload、ScanScreen、PhoneScanPage和MainActivity。先在父仓control2/reports/348-android-scan-tools.md写方案/HEAD/写集/owner/LF与diff，再改。

从Oreach当前dev建父仓.temp/agent-worktrees/oreach-348-scan-tools，分支codex/android-scan-tools。当前实际缺口：ScanScreen两按钮仅调用onUnavailableTool；PhoneScanPage保持真实服务器码解析→预览→确认，没有桌面登录challenge协议。任务只接真实Android手电筒与从用户选定照片识别现有服务器QR，不实现桌面扫码授权，也不自动登录/添加服务器。

可写：androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/scan/**、MainActivity.kt中仅scanner能力提供所需接线；app/commonMain/ui/scan/** 的小型平台能力合同及ScanScreen按钮接线；必要androidTest/commonTest独立回归。保持现有ScanCameraContent三参合同及LocalScanCamera用法，优先新增独立ScanTools组合局部/能力owner由MainActivity在正式根外提供；不可修改PhoneScanPage/PhoneShell/phone/**/desktop/**/theme/**，344正在独占这些视觉范围。MainActivity的PiP/媒体生命周期与原内容挂载必须保留，不改权限/媒体owner/Decoder/ABI/vendor/锁/workflow。确需新增Android依赖先核现有ZXing/JourneyApps/ActivityResult可复用，避免引入新依赖；若无法在写集内安全接线，报告具体接口原因交主代理，不越界。

手电筒：只在当前有效扫码相机/设备支持且前台时可用，操作真实相机驱动；状态回填须依据实际库API完成/错误行为，拒绝把UI布尔toggle当硬件成功。暂停、关闭、权限撤销、重扫时关闭并释放旧owner，不能全局打开与本页相机无关的灯。准确处理无flash/相机权限拒绝/相机启动失败。

相册：使用系统Photo Picker或系统选择单图合同，只读用户明确选择的URI，不遍历相册或申请全库权限；在后台有界解码所选图片并用已有ZXing读取二维码，再通过同一onResult交现有parse/预览确认。图片读取/大图缩放/EXIF方向、空码/无效码/取消要有明确结果；不得把识别直接写成登录成功。页面关闭/重扫/切换、迟到解码回调不能影响新扫描目标，后台选图期间正确暂停相机，回到本页才恢复。图片和QR凭据不写日志/报告/截图，不上传外部服务。

保持原型按钮位置、样式与现有server QR流程。不可用平台继续准确反馈；云端预览的无相机行为保留，不伪装成功。只报现实可触发的问题，避免通用大框架。

按用户要求编写临时Python文件/内存/静态脚本验证owner代次、取消/迟到回调、按钮能力与现有确认流程保持，增加真实Android instrumentation所需明确类/用例（图像夹具可在云端生成或用测试内QR编码）。本机禁止Android/ADB/相机/浏览器/应用/任何编译或Node；只能Git/Python文件/hash/静态/mock。主代理负责最终CI接线与云端验证，代码和静态完成不得写成真机通过。

不派生或联系其他代理，不推送/dispatch、不clean/reset--hard/rm-rf。在独占工作树直接实现并精确路径commit --only，英文前缀中文专业标题/详细正文、中文注释。交干净worktree、SHA/文件、库API依据、临时验证与真实云端测试类/所需环境及未完成项。
