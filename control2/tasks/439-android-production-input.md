# 439：Android生产输入最终复审与S0场景前提迁移

独立执行，不派生、不联系其他代理；压缩重读。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，W=R/.temp/agent-worktrees/oreach-439-android-input，分支codex/android-production-input，基线e0249d0（创建时核完整SHA）。父已建树。P=MoFo-Remote(3)只读。先全文读CLOUD-ONLY、429报告、420/433任务与共享controller/barrier真实源码，再读MediaCoordinator/AndroidMediaPort/AndroidCurrentStreamConfiguration、ClientPlaybackVolume/NativeBridge StreamAudioBinding及原AndroidStreamConfigurationTest/stream_evidence/stream_suite。

背景：429已整合，父433完成两平台FFI同owner/profile与1320/900预算，待独立云端真实编译；公共65fc916已经修复初流barrier按submitted attempt+target管理。Windows原生队列由435独占。Android enqueue已有捕获token，worker同barrier发送；enableInput(false)内部ReleaseAll直接native，与当前流controller ReleaseAll/Stop/PiP并发需要结合真实调用链复审。所有操作均同一个controller.inputBarrier，不能新造第二个gate owner。普通输入必须在入队捕获、发送前再核；内部ReleaseAll在暂停/Stop仍需可执行但不能发旧普通键，避免嵌套同Mutex死锁；cancel最早退休、Surface/PiP/音量重绑不复活旧owner。只修实际能复现的缺陷，旧好代码保留。

独占写集：androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/{MediaCoordinator,AndroidMediaPort,AndroidCurrentStreamConfiguration,ClientPlaybackVolume}.kt，必要对应Android test文件及新的小职责输入helper/纯协程test；androidApp/src/androidTest/.../AndroidStreamConfigurationTest.kt与CurrentStreamConfigurationTest.kt；tests/media/app/android/{stream_evidence,test_stream_configuration,stream_change_evidence,test_stream_change_evidence}.py；tests/media/android-client/instrumentation_contract.py仅新增精确测试注册；必要既有静态锚点迁移。禁止公共app/shared domain/UI、engine/ffi/core/native/source lock/catalog、Windows、workflow。429本轮owner已完成关闭，父后续只消费你的最终结果；父不再同时改上述写集。

S0前提迁移须明确，不能伪造legacy：旧realConfiguredClient/realFormalConfiguredClient在实际可达合法selected上期待Unsupported，是此前platform未启用的前提。如今S1同候选将实际支持，该否定前提已失效。保留原普通新批准/初次requested、saveNext不改当前、Surface/frames继续、音频/Stop/回收全部断言；把当前流否定请求绑定到明确不在有限目录的配置（例如720p@240，固定目录30/60/90/120/144），记录完整rejected_preference和实际Unsupported reason，由证据验证器按固定目录严格核真实不支持、并证明当前submitted/target/Surface与帧增长仍原值。这是“不支持配置保流”场景，不得写成真实Legacy对端已验。旧peer/v1协商保流由现core/transport实际Legacy测试和父最终矩阵覆盖，单独在报告待验列明。保留原S0 case名称及方法不删；S1真正8000→14000→8000继续严格Applied/actual/same-frame/ACK。

AndroidCurrentStreamConfiguration可加构造参数enabled默认false，MediaCoordinator生产调用显式enabled=true，但请作为最后独立提交，父在FFI和最终输入核完才应用；单机旧默认Unsupported测试可以明确传enabled=false，不能拿它当已启用生产通过。生产启用提交之外的复审和S0迁移先独立提交，便于父按顺序集成。查询initial status异常仍保旧engine播放，不能因可选v2不存在打断旧引擎。新增真实协程回归覆盖旧排队输入、在途发送/暂停、PiP禁用输入、retire/late状态与音量重绑必要边界，保留原17类73方法，新增按实际计数注册，不凑重复数量。

先写报告方案/owner/完整基线/写集，核源码和UTF8LF/diff再编辑；scratch临时脚本复现实际时序/源码绑定和证据负例，不将模型计作设备结果。本机仅Git/Python静态/AST/内存mock/hash/归档，不Cargo/rustfmt/Kotlin/Java/Gradle/Node/ADB/应用/设备/媒体/服务/socket/浏览器，不伪造CI。禁止push/dispatch/cancel，父统一云验。精确add/commit --only，英文前缀专业中文标题正文、注释简中、小模块，不clean/reset--hard/rm-rf。

交付R/control2/reports/439-android-production-input.md与必要JSON（父仅新增不提交）；W干净、完整自身提交/精确路径/最后独立enable提交，实际source/mock计数与真实设备待验分列；方法注册delta、S0语义变化与原13+3/新4保留、父workflow准确命令/名单delta或无。不提前宣告已启用/120FPS/实际媒体成功。
