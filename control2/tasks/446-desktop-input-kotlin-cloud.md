# 446：桌面原生输入实际Kotlin编译与10项回归闭环

独立执行，不派生、不联系运行代理；压缩重读。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，W=R/.temp/agent-worktrees/oreach-446-kotlin-input，分支codex/desktop-input-kotlin-cloud，基线ac94767cf3ff850fbe13a6885c845d7493f07a4a。父已建树；P=MoFo-Remote(3)只读。先读CLOUD-ONLY、435/433报告与本任务及实际独立tests/media/windows-client/kotlin/build.gradle.kts，生产DesktopInputQueue/Mapper和对应test。

实际证据：08fc7ff媒体run46779059867/attempt1 kotlin job143113557147在插件解析时被Maven HTTP429限流（父scratch/446-kotlin-08fc.log全文264行），尚未编译源。另一个直接源码接缝：435新Queue/Mapper import domain.InputPauseToken/MediaInputBarrier/MediaTarget，而现独立kotlin模块只srcDir desktop/media/client，缺真实共享domain，下一次成功下载后必然未解析。不要把HTTP429说成类型错误。MediaTarget在domain/MediaPlatformPort.kt，InputPauseToken/MediaInputBarrier在CurrentStreamConfiguration.kt；不要造替身合同或复制类。可直接将依赖所需真实共享domain源码闭包加入独立模块（domain全部只依赖kotlinx和真实EnginePort.kt，SecretStore同该EnginePort文件），或以更小真实闭包接入；优先不重构生产合同来适配测试。

独占写集：tests/media/windows-client/kotlin/{build.gradle.kts,settings.gradle.kts}及必要专用证据脚本/小构建文件；新增.github/workflows/desktop-input-kotlin-control2.yml。生产desktop/media/client下DesktopInputQueue/Mapper和其真实两个test文件只有实际云端失败证明才必要最小修，默认只消费；不要改shared生产domain/controller/input桥或测试（442独占部分公共测试）、WindowsCurrentStreamCloud（443独占）、mode_probe/native/client协议（444独占）、父媒体workflow和source lock/catalog。

目标：独立模块继续编译完整实际desktop/media/client目录，增加必要实际共享源，并从正式desktopApp/src/test/.../client引用现DesktopInputQueueTest8方法与DesktopInputMapperTest2方法，不复制实现/测试、不skip/改断言强度。编译原窗口代码及输入共享controller真实语义；使用真Kotlin2.4.21/Compose1.12.2/JDK21/Gradle9.7.0，在真正GitHub-hosted Linux+Xvfb或Windows环境运行完整10方法，XML0fail/error/skip。若Mapper平台依赖需Windows，用真正Windows；不得本机运行。注意测试使用真实公共controller/barrier而非mock其实现；测试本来用明确传输fixture可保留，不能把JUnit当实际视频。

新workflow只允许dev/main以及精确codex/desktop-input-kotlin-cloud，同仓dev→main PR如设仍保留；固定Action SHA、只读权限，实际hosted。允许仅push该分支、运行该workflow并持续修复复验到10方法真正通过；先查push自动run避免重复，基础设施429可有界重试，保留每次原失败日志，不降版本/换未知镜像/削门禁。禁止推dev/main、合并/发布/部署/取消他人run/购买资源。本机仅Git/Python静态AST/文件/hash/内存模型/GitHub编排，不Java/Kotlin/Gradle/Node/Cargo/应用/媒体/浏览器/socket/OCR，不伪造CI。

证据必须bind精确source/run/attempt/实际所引production/test Git blob、源码清单、Gradle命令退出码/完整log、全部XML实际方法、artifactAPI大小digestCRC。新任务作为早期输入测试，原Windows完整95普通+1条件test仍在正式打包流程执行，不能替代。父media-control2当前kotlin命令compileKotlin可保持（新增专用workflow实际test），交父必要delta。真实编译失败若来自生产domain超写集，交最小复现delta；其余你的范围持续修复，不修单一问题就结束。

先报告方案/owner/完整基线/范围/原逻辑/LF再编辑，临时Python验证引用真源和日志拒绝条件，按务实原则不揪无关理论问题。精确add/commit --only、英文前缀专业中文详细正文、注释简中、小模块UTF8LF，不clean/reset--hard/rm-rf。最终R/control2/reports/446-desktop-input-kotlin-cloud.md+JSON（父只新增不提交），W干净、完整自身提交/路径、实际10方法清单/精确SHA/run/attempt/原artifact和logs、依赖与父接线delta，明确仅Kotlin/真实队列测试，实际平台media另验。
