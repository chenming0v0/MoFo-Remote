# 444：修复真实云端Windows原生模式探测与测试日志失败

独立执行，不派生、不联系其他代理；压缩重读。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，W=R/.temp/agent-worktrees/oreach-444-native-failures，分支codex/windows-native-failures，基线00498b39754addb1933ace1de36fd514077295e4。父已建树，P=MoFo-Remote(3)只读。先全文读CLOUD-ONLY、379/387/407/422/424、433/440报告和实际模式probe/renderer生命周期源。

父已读旧固定015d5da/run46771411940/attempt1完整失败日志，保存在父scratch/444-media-015-failures.log：
- windows-native job143089094214：原生构建成功，但Same-source ABI/config/renderer及stereo-zero均被mode_probe_validation.exe非零阻止，日志decoder-mode-probe.log及mode-probe实际诊断在media-hosted-evidence artifact，必须下载原artifact核run/SHA/attempt/API大小digestCRC，读实际内部失败，不能只看包装CalledProcessError。
- run_restart_cloud.py已实际运行native-client成功，native-windows日志被test_summary拒绝逐方法计数（原Rust进程返回0），需核原native-windows.log及解析器，不能直接弱化计数。
- 同旧run Android编译CurrentStreamControls同名已父修，属已解决旧故障；不要碰Android。
- b664646/run46773842654当前可能仍在跑，你可只读取其更新结果，源变化与015关键路径需要逐字核。父最新大候选c2e50e4/run46778309833排队，父后续会再推完整变更。你的任务不是等待旧run结束而什么都不做。

具体交付：先复现真实失败逻辑/原日志，确认固定Moonlight非testOnly decoder/renderer/pacer的配置probe与正式播放关系，仅修现实原因。保留AUTO优先硬件再软件、codec候选、720p30/60/90/120/144连续完整接受、活动播放隔离、合法bridge等待、180秒deadline和真实join/所有权，不能降低模式门槛或从请求值造成功。如果失败来自验证器选项/故障注入生命周期，修验证器保持负例与生产路径一致；如果生产bug最小修对应模块。native-windows日志解析修实际精确格式（Rust多个目标/log额外输出等），不接受缺方法/重复/失败/skip/计数错，保留424两native_loading+12restart真实执行。

独占写集：engine/client/windows/native/mode_probe.cpp、mode_probe.h及其相关小模块、moonlight_bridge.cpp/.h或moonlight_video.cpp/.h仅真实bug需要；tests/media/windows-client/mode_probe目录与相关test_mode_probe.py、test_stream_observation.py必要定位；scripts/media/cloud_checks.py；tests/media/protocol/run_restart_cloud.py/test_restart_cloud.py及必要独立解析小模块。公共tests/media/transport/cloud_evidence.py只读（438依赖），复制小职责专属解析或给父精确delta，不修改它；engine/core/FFI/host/platform/shared、来源锁/catalog/NOTICE/workflow只读。443独占run_stream_change.py与WindowsCurrentStreamCloud，禁止写。407观察算法和JSON/恢复/帧身份不得无实证改变，若改其文件给来源/注册精确delta。

本机仅Git、Python AST/源码/内存mock/文件/hash/归档/GitHub只读，禁止编译/rustfmt/C++/Java/Kotlin/Node/应用/媒体/设备/浏览器/OCR/socket。禁止push/dispatch/cancel，父统一推同候选media-control2；代码/临时验证不伪造CI。相关artifact可下载不运行二进制。先报告方案/owner/基线/写集/LF再动；临时Python重放原始失败与真实逻辑，不揪无关理论问题。

精确add/commit --only，英文前缀专业中文标题/正文、注释简中、小模块UTF8LF，不clean/reset--hard/rm-rf。最终R/control2/reports/444-windows-native-failures.md+JSON（父只新增不提交），W干净，自身提交/路径/hash、原失败来源/实际根因/修复/针对性回归/云端待验。完整可review实现，不只建议；若某失败当前源已修则以精确diff证实，别重复重做。
