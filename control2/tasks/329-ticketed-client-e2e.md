# 329：补齐携票 STUN 客户端真实端到端验收

辰林已授权继续实现、temp工作树和子代理，任务背景必须从文件读取。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，先读control2/CLOUD-ONLY.md、285/303/316报告、D022/D023及Oreach现有engine测试和workflow。从Chenova-Oreach当前dev建立 .temp/agent-worktrees/oreach-329-ticketed-e2e，分支codex/oreach-ticketed-e2e；原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。

已知：Onexus e17a398c04ed538367dda65026a3f7c054254f2a真实CF签票→Rust UDP验票19阶段已通过；Ornova 1c2c613f3a61eea277e22368598407875ee8a011与Oreach携票客户端代码已整合，但完整Oreach双方会话批准→各自签票→同socket携票STUN→已有QUIC/TLS媒体授权→取消撤销的E2E证据还缺。features.punch继续false，不开生产能力。不重复实现签票服务或303的裸UDP probe。

你的独立任务：基于现有Oreach真实云端engine/relay/QUIC测试设施，直接实现可在GitHub-hosted运行的客户端携票E2E集成入口，复用真实Onexus固定构建和现有实际客户端/Ornova路径，覆盖双方设备批准与票据绑定、真实socket/观察地址来源、后续QUIC/TLS授权成功、撤销/取消不可继续、跨会话错误票据拒绝。缺少公网NAT/硬件时把loopback真实协议链与公网NAT能力准确区分。测试脚本必须失败即失败，不能用fake响应或任意放宽断言实现绿灯，不把服务票据测试冒充客户端调用链。

先在父仓control2/reports/329-ticketed-client-e2e.md写实施方案、HEAD、现有调用链、独占owner与LF/diff检查，再编辑。独占写集：Oreach engine/core/tests 下新ticketed_punch集成模块及必要现有测试注册，tests/transport 下独立ticketed-punch编排/校验/对应Python回归，.github/workflows/engine-control2.yml中仅相应接线。可根据真实接口选择较小的等价现有目录，先在报告列精确路径。生产engine/core/src、vendor、锁文件、所有media与UI目录、media-control2.yml、根仓preview均只读；若生产存在实际阻断，报告精确路径和复现交主代理，不私自跨写集。与主代理Windows327、PiP328、preview310独立。

本机只允许Git/GitHub只读、编辑、Python文件/hash/内存/mock/静态解析；禁止本机Cargo/rustfmt/Gradle/Java/Node/FFmpeg/ADB/应用或媒体。不得推送或dispatch，由主代理统一云端编译与运行。编写临时Python验证脚本复现编排和校验逻辑，不拿模型结果当真实端到端成功。务实审查，只修实际会发生且影响本任务的问题。不派生、不联系其他代理，不clean/reset--hard/rm-rf，保留所有现有WIP。

完成后精确路径commit --only（英文前缀、中文专业标题与详细正文），报告全部SHA/文件、执行入口、环境/来源要求、临时验证结果、真实云端待验项。不能凭实现就把features.punch或公网NAT标为可用。
