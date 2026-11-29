# 93：接手87标准TURN客户端并完成集成准备

先读`93-98-handoff-common.md`、task87及report87全文、D008/D012-D014。前任实现仍未提交，不能删除。独占 `Chenova-Ornova/impl/src/transport/**`、`impl/tests/relay/**`；`Chenova-Oreach/engine/core/src/control_plane/**`和`engine/core/tests/relay/**`，但`Chenova-Onexus-integration.patch`仅只读（98正在消费）。不改其他仓/manifest/lock/workflow/共享UI/FFI。

核对已有标准turn0.17.3与Quinn AsyncUdpSocket适配，完成真实Allocate/Permission/ChannelBind/Refresh/撤销/取消、零字节数据报、GRO/GSO/PMTU封装正确性。TURN转发原端到端TLS加密QUIC，不新造密码学。双边120秒媒体续租与TURN600秒allocation独立。保持直连/诊断隔离。前任report87是继承审查，所有实际新源码还没有云端编译；重点查真实类型、生命周期、并发读者和错误清理。公开relay DTO不含凭据，1400媒体+10应用封套需1452 QUIC UDP，不能静默压成1400。

给主代理精确Cargo/模块/依赖rev和新真实网络测试入口补丁，检查现有relay测试是否确实用成熟真实TURN服务和双QUIC身份，补足可在GitHub执行的根因验证源码。98负责Onexus合同与DF/1452补丁，不碰其生产文件。产出完整`control2/reports/93-turn-client-takeover.md`，不要仅做只读然后停在授权。
