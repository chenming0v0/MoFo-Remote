# 389：Android冷启动UI采样及退出封存竞态修复

用户授权继续、temp工作树及子代理。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、382最终报告、335报告及实际readiness/diagnostics/host-pair workflow；先在R/control2/reports/389-android-readiness-seal-fix.md写方案/基线/owner/写集/LF。

从f0e76a14ca2ba02813cda5e985ea3d4d840595e2建立R/.temp/agent-worktrees/oreach-389-readiness，分支codex/android-readiness-seal-fix。该基线已经包含374的59项/原13+配置3场景，不能用旧源码覆盖。写集仅scripts/media/android_device_readiness.py、android_device_readiness_diagnostics.py及相关现有/新增纯Python回归；.github/workflows/media-control2.yml仅android-host-pair冷启动/cleanup/seal顺序和必要独立cleanup helper。不能写Windows任何job、scan、业务媒体/JNI/59名单/16系统场景/总gate。387持有Windowsprobe workflow段，范围互斥。

精确实证见382：source71a4df2/run46735646567/attempt1/artifact15542551010（149061 bytes，SHA888bc5e960ffac71961cc1131a78fe8f37193039f5281467efbd41678ccc218c），原件与73条响应在C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382。uiautomator dump rc0但stderr=null root node；后续cat rc0但stdout=No such file，helper错误当XML解析，44.425秒提前失败而总预算360秒；13轮未开始。另一日志emulator-host.log在seal后追加246字节退出内容，唯一内部摘要失配。

修复实际故障：在原总截止内只对明确冷启动null-root/本次XML未生成做有界重采样，防止用旧XML/旧结果。仍先拒绝产品/系统ANR、crash、未知授权窗口；无有效hierarchy绝不能ready，不能吞所有ParseError、延长总预算或绕HOME→Settings→HOME。保留每次原始window/process/logcat/PNG/状态证据。临时脚本重放原73条响应，附末尾合法新快照则可进入原gate，始终缺失到预算尽仍失败；产品/系统故障优先拒绝。

退出：既有trap对本任务启动PID有界TERM/wait，必要定向强杀并wait，记录退出/端口检查。先停止所有会写证据日志的emulator及关联本任务子进程再seal，保留原业务退出码；cleanup失败不得假成功。禁止广泛pkill影响其他任务，不能删除WIP。Python/mock检验append-before-seal/稳定hash、失败清理保留原错误等现实场景，原始证据只读。

本机禁ADB/模拟器/服务/应用/媒体/浏览器/编译/Cargo/rustfmt/Node/Java/Gradle/FFmpeg，只有Git/GitHub读取/Python文件归档hash静态mock。不派生或联系代理，不push/dispatch/cancel，不clean/reset--hard/rm-rf。精确路径git add/commit --only，专业英文前缀中文详细正文/中文注释。交完整SHA/文件/原始失败与复现/修后验证/同SHA云端13+3场景待验；父仓只指定报告。
