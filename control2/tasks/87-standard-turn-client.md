# 87：正式QUIC媒体线路消费自建标准TURN

工作根C:/Users/HEI/Desktop/MoFo-Remote(2)，只dev2，不动main/dev/另一目录。先完整读CLOUD-ONLY、DECISIONS D008/D010/D012/D013/D014、报告73/76、Onexus正式openapi.yaml中relay与session/candidates合同及现有Ornova transport和Oreach control_plane。用户已授权，不询问。先方案/源码/diff/CRLF；不Git写入、不联系/派遣代理；禁止任何本机编译/运行网络/媒体测试，全部GitHub云端。

76自建服务标准TURN已提交Onexus1239141并开始云端编译：客户端还没消费。目标是实际自建profile批准media_session后取设备凭据，通过成熟TURN客户端Allocate/Permission/ChannelBind/Refresh，将同一端到端QUIC/TLS1.3握手和媒体传输走relay；不能伪造安全协议，不做媒体明文中继。保持既有直连路径与诊断隔离。注册表仅候选，要登录/验证目标实例后才使用其凭据。撤销/到期/退出立即停止并关闭allocation，循环刷新只续TURN分配不替双方媒体续租。真实路线DTO需显式relay/来源/实际RTT，不把直连显示为中继；共享端85在做TS，可在报告交接relay DTO无需碰UI。

独占Ornova新增relay/turn transport适配及必要transport模块与新测试（不修改标准密码学）；Oreach engine/core/src/control_plane/**、新relay/**、coordination中必要候选接口、新relay tests；报告87。不改core/media_manager/lib/routes/tailnet_media（主代理处理79编译）、FFI/两平台src（86）、shared UI（85）、scripts/workflows/manifest/lock（补丁交主代理）、Onexus任何源码（主代理76编译）。如public API需其他文件接线，给精确补丁；尽量新增模块防冲突。主代理18beb5b的control_plane/renewal.rs撤销终态修复已真实9场景通过，保留。

核心约束：复用精确成熟turn crate，核实Quinn AsyncUdpSocket适配的send/recv、Poller、segment_size/GRO/ECN、local_addr、PMTU含TURN封装及取消；不能自研协议或把channel frame错当QUIC。76目前relay policy最大负载1400，73真实QUIC需承载1400媒体+封装；需准确算出两层开销并明确必要Onexus/OpenAPI调整，不能默默把1400减掉导致无声/卡顿。候选窗口固定120s，媒体滚动续租；所有新增凭据保密、不进入日志/URL/公开DTO。若当前后端candidate schema不支持relay，按标准候选字段给主代理精确兼容合同补丁。

云端测试入口可新增在各自新tests relay目录，主代理接workflow：独立成熟TURN服务/客户端、两实际QUIC身份/双向流DATAGRAM/1400上游包、拒绝未批准凭据、到期/撤销、错误peer、掉线/关闭清理、直连回归；禁止mock成功替代真实转发。本机仅静态/文件/hash。最终报告精确依赖和接口补丁、实际源码完成与未跑云端分开，合理分模块，无rm-rf或套娃。
