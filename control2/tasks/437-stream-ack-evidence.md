# 437：采集实际认证reader的原始result_ack并云端验证

独立执行，不再派生、不联系其他代理；压缩后重读。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，W=R/.temp/agent-worktrees/oreach-437-stream-ack，分支codex/stream-ack-cloud，基线b6646467d70076b002da774a97a99b7ef2e5a03d。P=R旁MoFo-Remote(3)只读。先全文读CLOUD-ONLY、396和430报告、设计stream-change-v2以及实际core控制reader/wire与Windows S1证据验证器。父已读实际control_reader确认唯一认证reader完成session/generation/role/wire_id检查后投递有界streams，目前未保存原始ACK；396 verify明确没有独立result_ack文件就失败，不能从Applied/status/host.finish伪造。

W已创建；先将396原三提交按58115978b44885176b460504c67b9017bc83acba、0b1f4bc17d9b59808a585b27bd7afa1cfa523582、0f7a69b3d2526b0388617755f104bf6a6711bd3d拣入作为只读类型/runner依赖，最终父仅收你自身提交，396由435正式整合。430已真实通过8合同+18manager/wire+4生命周期，保留全部。

你的任务是补齐实际ACK证据链：设计最小、默认关闭、显式本地/云端runner开启的诊断采集，在原唯一认证reader接收实际v2 result_ack，经过真实授权/角色/当前wire身份验证后保存来自接收路径的原始envelope（不能由状态机合成；如canonical序列化需明确原始字节与规范化关系并保留实际接收字节）。不能另开reader、重复批准/permit、修改wire字段/固定v2 schema或冻结C ABI、阻塞保活reader、让证据写失败改变媒体结果。采用有界队列及独立写入/真实flush/close，并使证据验证器对截断/失败/身份/顺序/缺回执明确拒绝；不得记录PIN/证书/认证key/其它控制流。回调/登记必须属于本次实际Auth及源SHA/run/attempt。先查已有诊断设施，优先复用，不新建泛化审计系统。若必须新增父FFI接线，交精确delta；不得抢engine/ffi（父433），尽量使既有云runner通过显式环境配置可启用，仅诊断且不改变授权。

独占写集：engine/core/src/media_manager/{control_reader,control,mod,state,stream_client}.rs中必要最小钩子及新的stream_ack_evidence.rs小模块；必要的新专用Rust测试及engine/core/Cargo.toml注册；tests/media/windows-host/{run_stream_change,stream_change_evidence,test_stream_change_evidence}.py；.github/workflows/stream-manager-control2.yml及tests/media/manager/cloud_stream_evidence.py的增量接线。不能改tests/media/manager/stream_wire.rs（434双tsnet独占）、stream_support/395状态机语义、FFI、平台、client/route、UI、来源锁/catalog/Cargo.lock、其它workflow。如果control_wire需要保存raw，最小类型调整精确限内部ControlMessage/Envelope关联，不改变公共合同。

验证：临时Python复现真实缺ACK、错tuple/同名状态伪造、队列饱和/flush失败等实际边界；新真实Rust测试覆盖实际认证QUIC收包、拒绝错误身份、记录原包、默认关闭、关闭回收/不阻塞。保留396原20Python证据回归与核心原8+18+4，不将证据collector单测当视频通过。可新增必要少量方法，不镜像实现凑数。允许仅推自己的codex/stream-ack-cloud并运行Current stream manager control2该精确分支；workflow branch guard只追加该精确分支，保留dev/main/430原分支。先查自动run避免重复。云端真实失败看原日志修；格式仅核云端rustfmt.diff后回填。禁止本机Cargo/rustfmt/Rust/Java/Kotlin/Node/媒体/socket/服务/应用/设备；本机仅Git/Python AST/静态/内存mock/文件/hash/归档/GitHub编排，不伪造CI、pushdev/main/合并/发布/取消他人运行/付费资源。

先报告方案/基线/写集/源码与LF，然后动代码。精确add/commit --only，英文前缀专业中文标题正文、注释简中，小模块UTF8/LF，不clean/reset--hard/rm-rf。交付R/control2/reports/437-stream-ack-evidence.md与JSON（父仅新增不提交），W干净，完整依赖/自身提交与路径，实际cloud SHA/run/attempt/日志/artifact API摘要CRC/source绑定、实际新增方法计数、原ACK采集启用命令/文件来源/flush退出语义以及父精确接线delta或无。本任务只补实际回执采集，平台最终双切媒体仍由父同SHA验收。
