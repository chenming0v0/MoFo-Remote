# 395：同批准流切换 manager、route 与公共client实施草案（未派发）

状态：DRAFT。不得据此自行启动代理、派发/联系代理。父集成复审394设计并提交公共合同后才执行。本草案不是执行授权或已实现结果。

## 前置基线与执行边界

- `R=C:/Users/HEI/Desktop/MoFo-Remote(2)`；`O=R/Chenova-Oreach`；参考原型`P=C:/Users/HEI/Desktop/MoFo-Remote(3)`只读；Ornova参考`N=R/Chenova-Ornova`。394取证基线为`56cbaae80a43895fd6259bc86fea5be226d44dd7`。
- `CONTRACT_SHA=待父集成填入完整40位SHA`；`ORNOVA_PROFILE_SHA=待父集成填入`。不得用浮动dev代替或自行声称这些前置已经完成。执行树从父集成固定合同SHA创建；记录实际基线/diff/CRLF，再先写方案。
- 先全文读`R/control2/design/stream-change-v2.md`、394报告、CLOUD-ONLY、350第5–8节、359/360/374/379报告及任务384。压缩后重读本草案和设计合同。
- 本机只源码/Git/Python文件静态mock；不编译/Cargo/rustfmt/Java/Gradle/Node/FFmpeg/应用/浏览器/服务/媒体。编译和实际Rust/媒体验收仅真正云端。提交/推送/云端编排由父集成在执行任务时另定；本草案不授权dispatch/cancel。
- 独立执行，不再派生或联系其他代理，不改父集成/396/397互斥路径，不clean/reset --hard/rm -rf。

## 目标与必须核对的现实阻断

实现新v2 change/status和认证prepare/ready/commit/committed/receipt/result交易。成功保留同批准、Running、RouteLease、Surface/Capture与平台hold；普通Stop完整撤销不变。

先重读实际源码：manager `operations.rs:163/235`、`worker.rs:217/352`、`control_reader.rs:10`；client `session.rs:138/269/480`；route `route.rs:218/283`、`udp_proxy.rs:80/161`；公共client native `client_bridge.c:15/46/130`。旧消息解析会cancel，重复pair attempt拒绝，新native UDP端口被旧映射拒绝，同wire ID重开被墓碑拒绝；这些均必须有实际实现及负例，不能只增加trait。

## 精确写集

相对O，仅设计§8的395 M1/M2/M3/M4：

- `engine/core/src/media_manager/{mod,state,requests,operations,worker,control,control_reader,events,dependencies,cancellation,authorization}.rs`；新增`stream_change.rs,stream_events.rs,stream_wire.rs`。
- `engine/core/src/{coordination.rs,control_plane/transport.rs}`仅传递协议profile到真实TLS创建点；manual对应调用在authorization.rs。
- `engine/core/src/tailnet_media/{mod,protocol,handshake,session,service,control}.rs`；新增`bootstrap.rs`。
- `engine/media-transport/src/{lib,route,control,limits,tcp_proxy,udp_proxy,quic,tailnet,ports}.rs`；新增`stream_epoch.rs`。
- `engine/media-client/src/{lib,session,ffi}.rs`；新增`stream_restart.rs`；`engine/media-client/native/client_bridge.c`及新`client_stream_control.h`。
- 新`tests/media/manager/{stream_change,stream_wire,stream_support}.rs`、新`tests/media/transport/stream_epoch.rs`、新`tests/media/protocol/test_stream_restart.py`；现manager `lifecycle.rs,pairing.rs,check_static.py`仅回归必需更改；`engine/core/Cargo.toml`、`engine/media-client/Cargo.toml`和`tests/media/transport/Cargo.toml`仅测试注册。

公共media-api/schema/生成器、共享app、FFI装配、Ornova、两平台native/host、公共锁/工作流不在本任务写集；需要合同修正向父集成报告具体差异，由父集成固定新版SHA。不能改冻结v1 Snapshot/Statistics/Event/C sink或vendor。

## 实施顺序与验收行为

1. 消费父集成v2类型与四个扩展trait，新增Auth的协商profile与独立邮箱；协议已选v2才解析新envelope。Legacy change零试探消息、明确Unsupported，当前帧继续。QUIC profile来自真实ALPN；Tailnet新端口server-first，原46980握手逐字段保留。无新协议时不模拟feature为true。
2. manager单worker管理最多一个stream_job；session_signal与每流新stream_signal分离。第一次start也用不可变RevisionEvents，旧回调含Error/terminal均按origin判定；全局route/auth/hold错误仍全停。Stop在state短锁内先锁存，不等待ACK；长job不得持锁/阻塞唯一reader。
3. pause旧输入队列→ReleaseAll→旧client interrupt/stop/join→client route.quiesce→commit→等host实际joined+route activate ACK→client activate→新signal/observer ticket→restart。成功不调用request_stop、route.close/open、close_transport、take_route或authorize。
4. route保留外层lease/固定监听端口与单QUIC读者，旧epoch停止/join后重建UDP映射/队列和TCP流资源；新封套18字节与MTU同步，旧revision包不得重新打标，新native换端口可用。原close墓碑保持。
5. 最小公共client扩展按设计§6.1实现可选revalidate_pairing_v2，不自动重新配对；从真实HTTPS缓存身份核验后复用list/launch/resume/LiStart。默认v1 start与清理链保留，缺私有符号在drain前Unsupported。
6. Applied仅由当前key下host实际参数+真实decoder尺寸+匹配新帧+host最终ACK共同形成。准备失败保持旧流；drain后失败/缺回执超时走完整Stop，保留cleanup_pending直到真实join完成。新revision统计用累计offset，实测FPS重置窗口。

按M1/M2/M3/M4小提交，每个提交专业中文正文，前缀英文。回执数据不能取请求入参或setup补值。

## 必需验证与交付

先在自己的scratch编写临时验证脚本复现基线四个阻断与新时序；静态/mock明确标记proposed或mock，不充当Rust通过。只报现实会发生且影响本改动的问题。

核心反例：每阶段Stop/Surface/Capture/Tailnet撤销；stale revision、同ID重复/冲突、跨session；prepare拒绝/超时；先drain后失败；host窗口超时/非预期断开；缺任一回执；旧高帧号callback；已撤销lease不能重建；8000→14000→8000两次切换；最后普通Stop回收；默认30/8000与原配对/普通新批准不回归。

云端实际入口：现`media_manager_lifecycle/media_manager_pairing/media_registry`，注册新`media_stream_change/media_stream_wire`，transport实际socket stream_epoch与原QUIC/Tailnet/MTU测试，公共client native_loading及新cached-restart测试。平台未装配时应明确Unsupported；395单独通过不能宣布媒体S1完成。

交付完整提交SHA、相对CONTRACT_SHA精确文件清单、source hash/临时复现结果、云端实际执行与未执行分别记录、RUNTIME_SHA候选，以及父集成FFI/公共UI/锁/测试注册必须应用的精确delta。不得自行派发396/397。
