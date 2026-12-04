# 398：Android 冷启动与退出封存独立复审及修正

辰林已授权持续推进、temp 工作树、子代理；不需另行确认。主代理本地正在复审整合387/388 Windows配置探测及OCR，与你写集互斥。你不得派生或联系任何其他代理，不push/dispatch/cancel。完成后提交并报告，主代理全文复审后集成。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读R/control2/CLOUD-ONLY.md、tasks/389-android-readiness-seal-fix.md、reports/389-android-readiness-seal-fix.md和reports/382-android-pair-forensic-evidence.md（若名称有差异，用rg定位382实际报告）；读实际源码和diff。先在R/control2/reports/398-android-readiness-independent-review.md写方案、精确基线、owner、写集、LF检查，再编辑。

从O的56cbaae80a43895fd6259bc86fea5be226d44dd7创建独占树R/.temp/agent-worktrees/oreach-398-readiness-review，分支codex/android-readiness-independent-review，拣选4469876c2a53890561974b479c743dad36cfdec5。该提交原owner已完成关闭。只写该389的六文件；workflow仅android-host-pair的冷启动/退出/seal及关联纯Python步骤。Windows、scan、产品/JNI、59项名单、原13+配置3系统场景、最终gate不得改。主代理尚未集成389，交付拣选及后续SHA；若无现实问题不要造改动，仅报告通过。

检查重点：1. 原360秒总预算、精确本次路径/null-root匹配和前后故障优先，旧XML不造成ready，不吞任意错误，原HOME→Settings→HOME保留；2. Linux /proc stat字段、PID start_ticks/session/descendant/可写日志句柄辨识是否与真实内核输出一致；setsid→记录→exec后PID是否可靠，早退/父进程先退/会话后出现子进程是否有现实漏洞；3. shell EXIT trap保留业务rc，TERM10秒必要KILL5秒，有界wait，仅本任务子进程，不误杀；4. 端口与log hash/退出确认是否会无条件失败或seal后再追加，Onexus清理与always审核/上传顺序；5. 新独立helper是否破坏原13+3场景或59名单。务实原则：只修真实运行会碰到且有实际影响的问题，不围绕不相关边角造测试。

必须编写临时Python验证脚本，使用固定原始响应/真实/proc样例的文件模型及mock复现具体逻辑，不只查字符串。原ZIP/73响应位于C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382；389临时重放和最终记录位于C:/Users/HEI/.fastctx/world/conversations/codex-bfa45a4d/scratch/389，均只读。原证据SHA/来源与失败不能改。运行原42+新16+17相关纯Python回归，实际子进程、signal/kill/setsid/exec必须mock；不用本机/proc进程做试验。只报有依据的发现和是否修正。

CLOUD-ONLY：本机禁止ADB/模拟器/应用/服务/媒体/浏览器、Cargo/rustfmt、C/C++、Java/Gradle、Node/npm、FFmpeg、Tesseract或任何编译。仅Git/GitHub读取、Python文件/归档/hash/静态/mock。临时脚本放你的fastctx scratch。不得clean/reset--hard/rm-rf，保留所有WIP和原型。父仓只写指定报告，不提交父仓。源提交精确git add与git commit --only，英文前缀/专业中文标题正文及中文注释，UTF-8/LF，先看diff/CRLF。最终交完整SHA、文件列表、真实问题和复现结果、受保护范围、云端待验。压缩后重读此文件。
