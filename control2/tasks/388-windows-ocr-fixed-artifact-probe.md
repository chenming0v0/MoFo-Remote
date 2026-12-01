# 388：固定失败图片的云端OCR对照入口

用户授权继续、temp工作树与子代理。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读CLOUD-ONLY、292报告、当前run_live_cloud.run_ocr与hosted_desktop/ocr.py/prepare.py/ocr-sources.json；先在R/control2/reports/388-windows-ocr-fixed-artifact-probe.md写方案/基线/写集/LF。

从f0e76a14ca2ba02813cda5e985ea3d4d840595e2建立R/.temp/agent-worktrees/oreach-388-ocr-probe，分支codex/windows-ocr-fixture-probe。仅新增独立tests/media/windows-client/ocr_fixture_probe.py及必要对应test文件、.github/workflows/ocr-fixture-control2.yml，必要新小辅助模块；禁止写run_live_cloud.py、live_sinks.py、cloud_interactive.py（383仍独占）、Windows probe/renderer（387独占）、Android或其他源码。不可直接修改图像来当成功证据。

已精确取得Windows旧候选71a4df2/run46735646567/attempt1的interactive artifact15541757614，21221028 bytes，ZIP SHA61eec952833657973c0999c6a4ef4a360afad281b85c98b47eb234a11ad23c5c。父代理已下载原包到C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/386-interactive-15541757614.zip。内部media-interactive-evidence/live-evidence.json为failed，首轮按钮/真实文本/松键均观察成功，OCR返回0但stdout为空；图片live-1.bmp SHA5adfe104168265f0976de25326ce556e06cb50c476593a58b26b1622a337d624。父代理目视原图可见nonce和输入文本，图含黑边和递归桌面，字很小。defaultPSM3布局分割问题是待验证假设，不能写为已实证根因。当前BMP已BI_RGB，旧292的压缩格式问题不是本次失败。

创建最小真实云端诊断：windows-2022，原固定Tesseract5.5.0和固定eng模型来源，复用已有download hash/extract/probe代码，工具与公开产物分离。仅下载同repo已指定artifact，核API head/run/attempt/id/digest和ZIP CRC/图片SHA，公开产物保留原BMP字节、原失败摘要及新的命令/版本/模型/sha/source/run/attempt/结果。使用actions:read权限；不打印token、私有host/票据。新workflow在dev推送本workflow/新脚本时触发，允许手动，但不执行全媒体构建。不要安装音频/改驱动，只提取固定OCR工具/模型和许可证；本机不能运行Tesseract。

固定对照只执行原默认PSM3与预先指定稀疏文本PSM11，对同一原始图片每种一次，保存两者returncode/stdout/stderr；必须检验随机nonce和完整输入文本都匹配，空/错/非零仍失败。不循环猜参数、不修改预期字符串/大小写和去空白以外容错、不用OS观察填OCR结果。诊断成功只表示旧图片该配置识别成功，不是媒体闭环通过。若PSM11仍失败，完整保留证据交主代理决定后续，不自行修改正在运行383文件。

用临时Python文件/归档/AST/mock验证下载来源/防路径逃逸、命令/失败保留、精确文字检查和cloud guard。只报现实问题，避免泛化框架。禁止本机cargo/rustfmt/Node/Java/Gradle/FFmpeg/应用/浏览器/媒体/EXE/DLL/Tesseract。不得派生或联系代理，不push/dispatch/cancel，不clean/reset--hard/rm-rf。独立树精确路径commit --only，专业英文前缀中文详细正文/中文注释。最终交SHA/文件/云端入口、静态验证和需父代理立即推送执行的步骤；父仓只指定报告。
