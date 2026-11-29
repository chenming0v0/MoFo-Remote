# 第二轮实现任务书

用户已授权实现与云端构建。先读取当前根目录 PLAN.md、control2/DECISIONS.md、control2/IMPLEMENTATION-CONTRACT.md（优先级最高的协作契约）和对应探索报告。根目录 C:/Users/HEI/Desktop/MoFo-Remote(2)，只在带 (2) 的目录工作。使用 fastctx shell on hei1491；fastctx view只接受绝对路径；functions.exec首行 // @exec: {"max_output_tokens": 60000}。

你负责直接创建和编辑授权范围内代码，不只是提建议。不要调用任何子代理，不要向其他代理发消息，不改main/dev，不执行git切换/提交/推送，不触碰其他owner文件。主代理负责commit/push/CI发起、Issues、发布。禁止本地cargo/gradle/npm构建和测试；可下载依赖源查API、静态检查Python脚本、git diff --check。Cloud workflows需严谨可执行，所有编译在GitHub。请先确认现有逻辑/行尾再写，代码注释简体中文、专业SPDX；不要几千行塞一个文件。仅报告现实会碰到并影响目标的问题。

本轮完成代码后把具体文件清单、实现接口/差异、需要主代理做的CI步骤、未完成能力写control2/reports/<编号>-implementation.md，并输出最终报告。不要在自己的任务未完成时等待他人实现（按固定合同编写）；交接不一致写报告让主代理协调。除你的报告外只能改所属源码文件。

对应探索报告：control2/reports/02-windows-explore.md

负责Windows桌面壳、JRE+DLL打包、DPAPI SecretStore、EnginePort真调用、Windows CI和安装EXE/portableZIP交付。根Gradle和app/build由UI代理负责，你只维护desktopApp、app/src/desktopMain、windows-control2.yml、scripts/windows-*。main入口io.github.chenming0v0.oreach.desktop.MainKt；UI函数OreachApp(engine,secrets)。通过绝对libraryOverride加载DLL，配置缺失即失败。实现 --self-test 输出真实引擎版本与诊断调用、--ui-smoke-test 首帧截图（如环境可用）；完整运行时压缩，安装器用jpackage/Compose。CI云端编译Rust、生成Kotlin，Gradle packageExe、createDistributable，写SHA256SUMS，上传dist。
