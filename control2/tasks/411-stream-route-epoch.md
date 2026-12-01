# 411：同批准流切换的route epoch实际复用（395 M2拆出独占任务）

用户已授权持续实现、temp工作树和子代理。394最终572行设计已复审，父集成接受route内部epoch复建及18字节v2封套；403 Rust C0已实际云端编译测试全过（09c4ea7/run46761200839，11项），可消费已固定公共类型。父集成仍做整合，406做Kotlin、407/408做native输出、410修Sunshine；你只实现route层，395后续任务将明确排除你的写集，不派发395。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、design/stream-change-v2.md第4/5/8/9节、reports/394/403/409、实际media-transport和Rust C0 stream_backend/stream_primitives/stream_v2；先在R/control2/reports/411-stream-route-epoch.md写方案/owner/固定基线/写集/LF。独占树R/.temp/agent-worktrees/oreach-411-route-epoch，分支codex/stream-route-epoch，从09c4ea73cc7c7b92481d992887d3e75135aa7272创建（完整固定Rust C0）。

只写engine/media-transport/src/{lib,route,control,limits,tcp_proxy,udp_proxy,quic,tailnet,ports}.rs及必要职责清楚stream_epoch小模块；tests/media/transport/stream_epoch.rs和必要测试辅助/该目录Cargo.toml注册。不得写core manager、tailnet bootstrap、media-client、Rust公共media-api、平台、Ornova或根/工作流/锁。若现媒体输送需要profile入参，新增源兼容的显式v2构造/配置入口，原API默认Legacy与原10字节封套保持。不可仅加trait假实现。C0 StreamControlProfile与Ornova同名不同crate由父组装转换；本层不依赖尚未更新的Ornova profile API。

要求按设计§5落实：保留同RouteLease/RouteState、固定listener/本地端口和QUIC唯一reader；旧epoch具有独立不可复位取消源、jobs、UDP映射/队列、TCP活动连接集合。实现RouteStreamControl.supported/quiesce/activate和实际一次性RouteQuiescent（C0已提供after_join/consume_for绑定Arc）。quiesce必须真实停止并join旧转发、释放旧TCP、排空loopback残包，才能重学新native源端口；不能活读线程旁直接mapping=None。activate消费绑定该route/from的新key证明、核授权/route有效；会话完整close/墓碑不能被activate复活。

v2头严格[2,channel,wire_media_id:u64BE,stream_revision:u64BE,payload]18字节；旧v1保持10。v2 TCP独立严格header含schema_version2/media_id/generation/stream_revision/channel；旧header解析不放宽。旧epoch包/队列必须携原revision，不可出队按最新revision重新贴标。Tailnet peer映射只在认证peer和正确epoch之后更新。host本地UDP临时socket在旧session已join的交易阶段更换，旧socket保持到新端口绑定后再关以避免误复用；本route只能根据manager提供真实quiesce时序实施，不自行调用host.stop。

MTU所有路径按profile统一18/10预算，固定packet1024仍需真实path接受；prepare不足由调用方拒绝，不暗改packet_size。正常旧连接结束/取消带epoch隔离，真正transport/session错误保持全停，不能吞所有I/O错。新增construction/context/event API如确需，必须自有模块保持原构造源兼容并在报告提供父manager/assembly精确调用示例。生产默认不得在协商前选v2。

必须先写临时Python源码绑定模型复现固定旧UDP源端口阻断、同wire墓碑、旧队列重新贴标风险，再实现实际Rust并编写真正socket回归供云端：同lease两次切换新native端口成功、迟到旧epoch丢弃、唯一QUIC reader不重复take、Tailnet映射更新/MTU18、quiesce/activate竞态停止优先、旧proof/其他route拒绝、普通close后不可重建，原quic_routes/quic_faults/tailnet_routes/tailnet_limits/mtu保留。不能只mock trait宣称传输成功。务实只报现实影响，不增加通用框架。

CLOUD-ONLY：本机仅Git/GitHub读取、Python文件/hash/静态/mock；禁Cargo/rustfmt/编译、socket服务/应用/媒体/浏览器/Node/Java。临时放自己的fastctx scratch；不push/dispatch/cancel，不派生或联系代理，不clean/reset--hard/rm-rf。精确git add/commit --only，专业英文前缀中文标题正文/注释、UTF-8/LF。父仓只指定报告不提交。按route所有权→v2编解码/dispatch→实际回归小提交；交完整SHA/文件/真实接口delta/模型与源码绑定/云端待验。压缩后重读。
