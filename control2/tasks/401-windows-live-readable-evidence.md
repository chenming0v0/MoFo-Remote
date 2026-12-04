# 401：Windows 真实返回画面的 OCR 可读性修复

辰林已授权继续、temp工作树和子代理。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、reports/388、383、365和当前run_live_cloud/live_sinks/input_roundtrip/test_window/hosted_desktop实际源码。先写R/control2/reports/401-windows-live-readable-evidence.md方案、owner、基线、写集、LF，再修改。独占树R/.temp/agent-worktrees/oreach-401-live-readable，分支codex/windows-live-readable-evidence，从36ef872da9da655c0e5195670a6e2f0d42a6d76d创建。

最新真正云端对照已完成failure：候选b4554d992c4d399736ee16eedf9a795c875abaa5/run46755017949/attempt1/artifact15543792986，172685字节，SHA4c38d1003711c711f6a4c88e1534180f7572985deb690bde6c415666c12c0a92，ZIP在C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/399-ocr-15543792986.zip。原图仍SHA5adfe104168265f0976de25326ce556e06cb50c476593a58b26b1622a337d624；默认PSM3 rc0 stdout空；PSM11 rc0 stdout为零碎错误字符，两者均未识别nonce/input_text。工具/模型hash与旧图完全相同，原图未修改。PSM布局单独修复假设不成立，禁止继续猜参循环。

原失败来源71a4df2/run46735646567/artifact15541757614，原ZIP在同scratch/386-interactive-15541757614.zip；展开证据同scratch/386-interactive/media-interactive-evidence。可用view_image看live-1.bmp，784x353，画面有远端实际nonce和输入文字以及递归桌面/黑边，字体很小。需先核原source/manifest/hash及Win32观察坐标和实际sink截图实现，再确定客户端窗口、桌面捕获/1280x720编码、viewport缩放与字体像素的具体关系。不要把“文字很小”当无需验证的全部原因。

目标：修复测试夹具和真实显示尺寸，使远端真实随机nonce与原完整键入文本经过捕获→Sunshine编码→协议→Moonlight解码→实际呈现进入原始截图后可读。只改有证据支持的尺寸/字体/布局和对应实际坐标采样，不修改上游算法，不在客户端叠文字、合成截图、裁剪加工旧图、用OS元数据替代OCR或放宽严格完整字符串匹配。OS输入按钮点击/键盘/释放/焦点、随机挑战每轮变化、两轮独立会话、AUTO、零音量到100、完整来源和cleanup门槛保持。旧388诊断完整保留；本次不能把旧图识别假装通过。

授权写集：tests/media/windows-client/run_live_cloud.py、input_roundtrip.cpp、必要live专用小模块及相关纯Python/mock；若确需test_window.cpp/.h，仅增加明确live专用可选窗口尺寸接口且原renderer/reorder/mode_probe调用默认行为逐字不变；必要live_sinks.py仅显式真实窗口尺寸控制，383 AUTO/64位回调/关闭证据不得弱化；现有CMake仅新增必要fixture小文件。不得写mode_probe、native vendor/ABI/正式生产解码器、Android、engine、共享UI、workflow、cloud_interactive及固定OCR来源。需要改其他文件则在报告交精确片段给父集成，勿越界。

必须临时Python验证实际缩放/坐标/像素几何，mock调用真实编排函数，覆盖原失败的具体尺寸、缩放后完整字符串最小可读像素/区域、输入坐标随窗口变化、原32/两轮门槛及source hash集合。纯文件验证BMP但不要编辑或运行OCR。需要云端才可证明的字体/Win32/呈现实效明确待验。不为猜想或无关边角造测试。源码按模块分文件。

本机只允许Git/GitHub读取、Python文件/归档/hash/静态/mock，临时文件放你的fastctx scratch。禁C/C++编译/Cargo/rustfmt/Node/Java/Gradle/FFmpeg/Tesseract/浏览器/应用/服务/媒体/ADB；禁fake GITHUB_ACTIONS，不push/dispatch/cancel，不派生或联系代理，不clean/reset--hard/rm-rf。父仓只指定报告不提交；精确git add/commit --only、专业英文前缀中文正文/注释、LF。最终交完整SHA、精确文件、具体根因/修复/临时复现与同SHA云端待验。压缩后重读。
