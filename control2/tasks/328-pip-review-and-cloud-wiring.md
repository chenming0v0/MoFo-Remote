# 328：复审系统 PiP 并接通真实云端测试

用户已授权继续实现、temp隔离工作树和子代理；父仓 C:/Users/HEI/Desktop/MoFo-Remote(2)，原型 C:/Users/HEI/Desktop/MoFo-Remote(3) 只读。先完整读取本文件、control2/CLOUD-ONLY.md、321任务和报告。321已完成并退出，其提交97bed0b7a7b7d25d0bd274d71492167559d8d85e尚未整合到Oreach dev。

本任务先从父仓Chenova-Oreach当前dev建立 .temp/agent-worktrees/oreach-328-pip-review，分支codex/oreach-pip-review，再cherry-pick上述321提交。不要改旧321工作树或主checkout。先在父仓control2/reports/328-pip-review-and-cloud-wiring.md记录HEAD、方案、当前逻辑、owner、LF/CRLF和diff检查，再改代码。

立即要做的独立工作：审阅321的18文件与原有Android生命周期/输入/音量调用链，结合真实运行环境定位会导致入PiP停流、重建Surface、错误恢复输入、关闭旧会话误伤新会话的实际问题；允许在本工作树直接修复并写有意义的回归。必须写临时Python脚本复现关键状态时序及静态解析，不能只读diff就声称验证；Python验证不能冒充真实Android运行。只报实际可触发且影响本改动的问题，忽略无关边角和纯理论防御。

同时落实321报告第90行之后的CI接线：将AndroidPipOwnerTest、AndroidPipAvailabilityTest纳入现有独立instrumentation明确名单；为SystemPipHostTest和SystemPipUserPathTest在tests/media/app/android/cloud_pair.py及必要助手/测试中新增control/watch两轮真实双端PiP验收。保留现有8+3音量轮次、所有成功门槛与证据来源。必须真实MainActivity、真实系统回调、同Surface/native owner/session、真实返回帧与输入释放，不能用旧debug Activity、假授权或手工onPictureInPictureModeChanged替代。准确处理正式入口自动选择的网络bind地址，在现有云端双设备上建立真实可达路线；先确认实际网络逻辑再实施，不能靠放松媒体/授权边界绕过。如果现有runner确实无法提供所需可达性，交付能执行的独立测试接线及具体网络证据与最小剩余阻断，不能把配对测试标通过。

独占写集：321的18文件、tests/media/android-client/cloud_instrumentation.sh、tests/media/app/android/cloud_pair.py及此目录必要新增/已有Python编排和对应Python回归、.github/workflows/media-control2.yml中仅PiP接线需要的部分。可读取所有源码；不改MediaCoordinator、decoder/ABI/vendor/锁/音量JNI或Java、根preview、engine/tailnet workflow。根shared-ui-contract.json只给需要新增的类名，由主代理改。媒体concurrency必须保留cancel-in-progress:false。

本机CLOUD-ONLY：只编辑、Git、Python文件/hash/归档/内存/mock/静态解析；禁止Cargo/rustfmt、Gradle/Java、Node/npm、FFmpeg、ADB/模拟器、任何应用或媒体运行，不下载运行器绕过。云端运行由主代理统一推dev/dispatch；你不推送、不dispatch、不合PR。不派生、不联系任何代理。禁git clean/reset --hard/rm-rf，保留其他工作树及WIP。

实施后按精确路径commit --only，英文前缀中文专业标题/详细正文。报告列基线、321拣选SHA、后续修复SHA、改变路径、临时脚本与结果、接线测试类/轮次数和待云端验证，提交后工作树干净；不能把源码/模型通过写成运行成功。主代理处理Windows真实解码失败及云端终态，与你写集不重叠。
