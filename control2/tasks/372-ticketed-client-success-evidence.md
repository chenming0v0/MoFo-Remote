# 372：核验修复后真实客户端携票直连成功

辰林授权持续完成四仓与真实协议链，允许子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，CLOUD-ONLY，本任务只读生产源码与GitHub/归档，不需要源码工作树；父仓仅写control2/reports/372-ticketed-client-success-evidence.md及同名JSON。所有临时脚本和下载到自己的fastctx scratch。

先全文读329/337/342/356最终报告与356任务、当前ticketed_punch_*及Rust场景。修复后的实际结果已成功：Oreach835d2dca3b2854508043f9711eb36f6aee3704eb，Engine push run46743573371/job142989246156，PR run46743591612/job142990162634的ticketed-punch均success；整轮Engine其它jobs仍执行，不能声称整个引擎已通过。Onexus固定012538b12decc6b16ce09b2f1e9fbf7b61c7edfe，Ornova1c2c613f3a61eea277e22368598407875ee8a011。

下载push精确artifact engine-ticketed-client-46743573371-1，先API查id/digest/大小/source/run/attempt，核ZIP CRC及来源hash/实际构建日志。复核完整8个checkpoint、4会话/3批准、两次正向双方真实票据STUN同socket→QUIC/TLS和双向数据、取消/关闭/目标设备撤销后旧租约/引用/transport拒绝、仍有效跨会话原响应被拒绝并合法host回退、capture零丢包、清理零残留进程组。对照356已修关闭等待，读取engine_diagnostics并核engine_exit_code0及真实单项测试执行，无skip/假成功。不要输出票据原文/凭据，保持去敏证据。

编写临时Python纯文件/内存验证脚本：重新执行已阅读的校验器与来源摘要检查，逐项关联报文事务、会话、设备、时间、端口和回执；加入错误撤销、错会话、重放时间/新票使用、缺checkpoint/非零退出的明确拒绝反例，不执行网络或二进制。务实只检此次实际门槛，不扩到公网NAT或硬件媒体。线上feature仍false、临时Worker opt-in true，不能记成上线部署。

输出报告必须给精确run/job/artifact URL、source/run/attempt/SHA256、实际阶段与计数、原始证据和脚本路径、成功覆盖与尚未运行的公网/媒体范围。可快速核PR的对应阶段摘要，但不要用PR替换push来源。仅核本任务，不重复351/360媒体。

本机仅Git/GitHub只读及Python文件/归档/hash/静态/mock；禁止Cargo/rustfmt/Node/Java/Gradle/FFmpeg/EXE/服务/网络E2E/媒体/浏览器/ADB。不得派生或联系代理，不推送/dispatch/取消、不提交、不clean/reset--hard/rm-rf。完成直接交最终报告。
