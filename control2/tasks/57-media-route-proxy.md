# 57：真实GameStream六通道媒体代理

完整读取 control2/CLOUD-ONLY.md、tasks/37-media-02-transport.md、reports/53-standard-media-transport.md、reports/49-control-plane-core.md、reports/42-tunnel-implementation.md、Chenova-Oreach/contracts/media-v1.md、engine/media-api/src/backend.rs及Ornova最新媒体API。工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)。任务53已实现媒体Session/stream/DATAGRAM API但未云端验证，主代理负责修编译；只读该API，使用实际签名。

唯一写 Chenova-Oreach/engine/media-transport/**、tests/media/transport/**。不得改Ornova、core、ffi、tsnet、media-api、顶层构建/CI。直接实现37-02六通道本地代理、QUIC和真实tsnet socket桥接；可以合理模块化新增文件。公共traits取45冻结合同，SessionLease/RouteLease先validate；diagnostic_echo不得升级为媒体授权。使用ornova::MediaSession，不创建第二套quinn/TLS。媒体管理器会传入合法session与lease。需要new adapter构造器在报告冻结。

真实TCP透明透传/半关闭，UDP独立会话源端口映射，DATAGRAM原始边界、MTU上限/队列/过期丢弃、端口保留和取消必须落实。默认GameStream六端口，管理端口绝不转发。tsnet走Node/Socket用户态接口，不能伪称系统100.x socket为内嵌TS。

先写方案和检查实际逻辑/CRLF。禁止本机编译或运行网络/媒体测试（用户明确仅云端），所有shell fastctx。禁止Git写、联系/派代理、其他组/main/dev。写真实云端双端测试与独立运行入口，不执行。交付 control2/reports/57-media-route-proxy.md 含具体签名、依赖、集成与测试命令、现实未完成项；不得mock成功。
