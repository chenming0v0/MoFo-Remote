# 385：连接前配置进入正式共享UI后的精确云端验收

用户授权继续与子代理。父仓R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、369/370/380报告和Shared UI验收源码；先在R/control2/reports/385-preconnect-shared-success-evidence.md写取证方案，另可写同名JSON。其余材料只在自己的scratch，不改源码或其他代理文件。

固定候选71dbb8f0887b1a86fa5605f520028d7176070e28的Shared UI push46749693379、PR46749708512均API success。目标是精确核本候选包含370新增三类14项（PreconnectStreamConfigurationTest7/CapabilityTest5/RuntimeTest2）及359的12+7共享配置，还有原有业务测试。预计总数可能48类294项，必须以实际XML/源码清单计算，不强填该数。保存每个方法、0fail/error/skip、class/source列表和全部产物hash。

先核API run/head/attempt/job/artifact ID/digest，再下载精确归档核CRC、源快照、脚本hash和实际JUnit；source从精确Git blob读取，PR需核该次merge/event与source head，不能用当前可变PR head替代。比较两次清单，主证据选push。确认Kotlin实际构建与执行，不能只有静态检查。真实UI截图/148交互由375/381负责，本任务不要重复它们或把Shared UI单测记作完整视觉通过。

编写临时Python文件/hash/归档/内存反例脚本复验准确名单，缺三类、错方法/重复/跳过/旧源/被篡改摘要等现实反例必须拒绝。保留原证据。本机禁止任何编译/应用/浏览器/媒体/Node/Java/Gradle/cargo/rustfmt/FFmpeg，仅只读GitHub/Git及Python文件静态/mock。不要伪造cloud环境绕过guard。

不派生或联系代理，不push/dispatch/cancel，不clean/reset--hard/rm-rf。完成报告精确run/job/artifact/ZIP摘要、真实计数/新增方法/日志阶段/临时复验路径、结论与仍需媒体和UI验收的事实；父仓不提交，由主代理全文读后收录。
