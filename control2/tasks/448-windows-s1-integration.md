# 448：Windows双进程S1端口隔离与最终工作流接线

必须首先全文读取本文件，压缩后重读。不要派生或联系其他代理，不向父/其它会话发消息。最终报告返回即由父读取；运行期间父不会修改你的写集。

用户已授权继续实现、提交dev、临时工作树、云端验证与草稿PR，但本任务只在下述独占树提交，不推送/dispatch/cancel，不改父工作树。遵守C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/CLOUD-ONLY.md：本机严禁Rust/C++/Kotlin/Gradle/Node/FFmpeg/ADB/应用/媒体/网络socket/浏览器/格式器/本机编译。仅Git、Python AST/文件/hash/内存模型、API读日志。参考高保真原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。

根R=C:/Users/HEI/Desktop/MoFo-Remote(2)
O=R/Chenova-Oreach（只读）
W=R/.temp/agent-worktrees/oreach-448-s1-integration
分支codex/windows-s1-integration，基线ac94767cf3ff850fbe13a6885c845d7493f07a4a。

必须全文阅读R/control2/reports/443-windows-s1-hosted-pair.md、同JSON、433/435/437最终报告及control2/tasks/443-windows-s1-hosted-pair.md（若实际文件名不同先rg定位）。443已完成并关闭，提交5b7e89591cbe067cd2dcdc032dd7a70366000dea（包含11文件）。先核对干净状态、LF及既有逻辑，在报告写方案，再cherry-pick这个唯一提交到W作为依赖；最终给父依赖+自身提交链，不能把整个分支merge。

具体任务：
1. 复审443源码接线和实际core/FFI/route/host/native client endpoint；确认同机Sunshine与client代理固定127.0.0.1相同六通道端口冲突。JSON附worker.rs最小提案：仅Windows client使用127.0.0.2，保留host127.0.0.1、offer.base_port和六偏移/QUIC/TLS/唯一reader/原批准。
2. 独立读实际WinSock/协议地址检查、route epoch、cached RTSP restart的endpoint消费逻辑后实施最小生产修复。不能引入测试专用直连、绕过真实transport、随意改offer端口或旧路由回退。增加有价值的Rust测试（只写不本机运行），覆盖同机地址隔离及原非Windows行为，保持已有S1/旧生命周期断言；检查运行器source-based topology gate随真实逻辑正确识别。
3. 应用443 JSON内完整workflow_delta到W/.github/workflows/media-control2.yml并审核：同SHA producer artifacts、Windows完整Engine/UniFFI/JVM/真实共享源码、单次Gradle、双独立JVM和身份、原始ACK、声音/帧/真实输入/同批准两次切换/Stop、失败finally与原门禁。必要最小修443新文件的真实问题。保留全部原jobs及原13+3+4 Android、original native/full-live/host/client/restart测试。不得用纯模型或旧SHA通过替代正式云验。
4. 编写临时Python源码绑定模型与mock/文件回归，复现实际地址冲突、确认生产修复和workflow消费者/产物目录契合，运行443原27+新20+5 Python（只文件/mock）以及与改动直接相关已有静态检查。不能为过测试删门槛。务实只修现实可达问题，不泛化理论输入或做无关重构。
5. 精确add、commit --only、中文专业说明，保持LF无无关变化。新增R/control2/reports/448-windows-s1-integration.md/.json（父不提交）；列完整SHA、基线、全部更改文件/hash、依赖443提交、临时验证脚本/输出、云端待跑入口和真实范围。最终提供准确diff与结果，真实编译和S1尚未运行需明示。父负责同候选推dev与云端编排。

独占写集：engine/core/src/media_manager/worker.rs及与其直接对应的最小现有/新增Rust测试；.github/workflows/media-control2.yml；443提交11文件内必要增量。shared生产domain、Android、desktop生产Queue/Mapper及其独立Kotlin模块、来源锁与MTU证据、mode_probe和restart parser不可动（父或442/446负责）。若新的真实阻断超写集，提供精确patch建议，不动其它路径。不要停在泛泛review，完成上述可实施改动。
