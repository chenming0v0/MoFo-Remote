# 357：独立复审扫码实现并接入真实云端验收

辰林授权temp工作树和子代理，要求原型未完成功能真正接通。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读，Oreach主仓Chenova-Oreach。先完整读control2/CLOUD-ONLY.md、348任务与120行最终报告，以及348提交全部14文件、当前PhoneScanPage/ScanPayload/MainActivity/PiP接线和固定JourneyApps库API。先在父仓control2/reports/357-scan-tools-review-and-cloud.md记方案、来源、独占路径与LF/diff检查，再修改。

348已最终交付并关闭，提交ddaa169e98781aabb404bbfa10e26d2fe6fd02e0，父71a4df200c0598da40a419c9f1cc0418111d10b6；其工作树干净。你从ddaa169建立父仓.temp/agent-worktrees/oreach-357-scan-review，分支codex/scan-tools-cloud-review。主代理尚未把348合入dev。已有76项Python模型/静态及Kotlin语法解析不是类型/Android验证；需要你独立审查真实库API、生产调用时序及21项Android测试，然后完成云端接线。

独占写集：348的14文件及同scan包必要测试、小型模块；tests/media/android-client下与扫描instrumentation/结果验收相关脚本；.github/workflows/media-control2.yml只允许android-client设备配置或新增独立scan job及直接依赖/产物接线。确需不与媒体用例串扰，优先复用现有云端构建APK产物建立隔离scan设备job，不重复长原生编译。不可改原有媒体测试门槛/数量/内容、13轮双端、PiP/音量/解码/ABI、后端pin/锁/vendor，不能动344的phone/desktop/theme/preview，也不能动356的engine-control2.yml和ticketed-punch。若确实需要写集外小修，记录路径/原因交主代理，不越界。

请做具体代码修复与CI接线，不止给建议：
1. 审查生产session/相机实例和回调代次，后台选择/解码/回前台/重扫/确认/取消/权限撤销；实际手电筒setTorch串行回读与超时不能假成功，Android API34生命周期保持。仅修现实会触发的缺陷。
2. 逐一核21个新增用例：AndroidScanToolsTest10、ScanImageDecoderTest7、AndroidScanCameraTest3、ScanToolsUserPathTest1。选图测试必须操作正式MainActivity、实际系统Picker、测试自建MediaStore图、预览和明确确认；不得变为直接调用onResult。判断API34 AOSP已有runner/摄像头模拟配置是否能跑不带闪光灯的实际相机生命周期。真实flash需独立scanRequireTorch=true云端硬件，当前无该设备应明确待验，不能让skip冒充通过。
3. 给云端隔离扫码测试接安装/设备就绪、必需类与准确用例计数、非零退出/失败/skip拒绝、source SHA与APK/日志/XML产物hash、always保留失败证据。复用已有设备就绪helper，不能关所有ANR或吞掉系统故障。保留媒体既有测试及正式扫码ScanPayload回归。所有测试只在GitHub真正云端执行。
4. 编写临时Python文件/内存/mock脚本复现发现的具体问题和修复前后差异；验证CI类名与计数来自实际源码，缺失/失败/skip/错误来源均拒绝，未知真实camera/Picker结果不能预先写成功。尽量复用现有脚本而非大框架。

本机只编辑/Git/远端GitHub读取/Python文件/归档/hash/静态/mock，不运行Cargo/rustfmt/Gradle/Java/Node/npm/FFmpeg/ADB/模拟器/应用/相机/浏览器/生产网络链路。不得派生或联系子代理，不推送/dispatch，不取消运行，不clean/reset--hard/rm-rf。准确路径git add和commit --only，中文专业内容、英文commit前缀、中文注释。提交后交完整最终报告和SHA/修改文件、实际库API依据、临时验证证据、云端测试入口和尚缺硬件项。父代理复审整合后推送并跟完真实云端；你不自行等待云端。
