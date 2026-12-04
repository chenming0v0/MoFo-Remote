# 449：当前Android真实云验与实际失败修复

首先全文阅读本文件，压缩后重读。用户已授权持续实现、提交/推dev、临时工作树及子代理；本任务只在指定树提交，不推送或dispatch，不派生、不联系其他代理。父继续Windows S1和整合，不会改你的Android写集。只在最终回复报告。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)
W=R/.temp/agent-worktrees/oreach-449-android-cloud
分支codex/android-current-cloud，固定基线91f382479f1686ee037034e2a64adbc6d8a19af3。
P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读；O=R/Chenova-Oreach只读。
必须读R/control2/CLOUD-ONLY.md、429及439完整交付、441媒体门禁报告/任务、最新INTEGRATION-20261202-433.md。必要文件名用rg定位。

CLOUD-ONLY：本机只能Git、Python AST/文件/归档/hash/内存模型和GitHub API编排。严禁本机Cargo/rustfmt/C++/Java/Kotlin/Gradle/Node/FFmpeg/ADB/模拟器/应用/媒体/socket服务/浏览器/OCR。本机不能启动任何下载EXE/APK或伪装hosted。云端结果必须绑定实际SHA/run/attempt、API大小/digest、ZIP CRC和真实源码；不拿模型或旧SHA冒充新候选通过。

背景与即时工作：
- 原08fc7ffb3643e3ffbc1120e6a273dde0402476d3完整media run46779059867，attempt1。arm64-v8a及x86_64 NDK依赖均已成功；android-abi job143123589019已执行，android-client job143123589003当前安装工具链。后续android-scan、android-host-pair会依赖实际结果。
- 父91f3824已推，完整media run46782029815目前pending；此候选相比08fc无Android生产改动，主要是Windows SDL/源门禁/桌面输入/打洞pin/ACK单测入口。最终父还有443+448 Windows S1增量，不改Android。
- 已接入生产enabled=true、完整18类84方法、原13场景+3初次配置+新增4轮同批准S1、真正Moonlight/host lifecycle。439用明确目录外720p@240做S0拒绝保流负例；不能再改回“合法参数也Unsupported”，不能冒认真实legacy对端。

任务：
1. 在W干净状态、LF和既有diff核验后，先于任何源码编辑在自己的报告写方案/owner/基线/精确写集。
2. 读取并跟踪上述实际Android jobs，下载原始artifact和完整失败日志，按精确源/attempt核对NDK/ABI/APK/注册测试与实际逐方法、原13+3+4双端证据。以任务的Android依赖为界，不等待无关WindowsSunshine；不要频繁轮询未改变状态，不取消父run。
3. 若实际编译、原84项、双端用例或证据汇总失败，沿真实失败追调用链，复现并最小修复。优先代码变更worker，不只写泛泛建议；但无新真实失败不做猜测性修改、不重复已解决问题。保留所有原断言和名单，失败/超时/重跑各自保留日志。
4. 可写集：androidApp/src、app/src/androidMain、tests/media/android-client、tests/media/android-host（先核实际路径），与失败直接相关的engine/client/android/java或Android私有接口最小改动。公共commonMain/domain/UI、Windows、core worker、来源锁/catalog、父media-control2 workflow均只读。若本次需要超范围真实修复，提供精确可应用patch和来源验证，不自行扩大。不得借修改测试把失败算通过。
5. 编写临时验证脚本做完整相关逻辑复现/源绑定检查，执行允许的纯文件/mock回归；只报现实会发生且影响任务的问题，不做理论防御或无关重构。不运行任何本机编译/设备。实际云端复验由父在最终候选触发。
6. 若有改动，精确add/commit --only，专业中文标题正文和注释，UTF-8/LF，不clean/reset/rm-rf。父只收精确自身提交；不合并整个分支。R仅新增control2/reports/449-android-current-cloud.md/.json，列完整source/run/attempt/artifact、真实执行/未完成范围、测试计数、变更文件/hash与下一步，父报告不提交。

完成条件：当前Android原始云端证据已逐项核验；任何已发生的允许范围内真实失败已提供复现和修复提交；最终报告明确哪些是实际设备/模拟器、哪些只是NDK/元数据/文件验证。持续120FPS真机能力没有对应硬件，不能把AVD软件解码当硬件性能。
