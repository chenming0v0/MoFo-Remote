# 411：同批准 route epoch 实际复用

## 实施前方案与所有权

- owner：本会话 `codex-fc23e489`，独立实施；不派生或联系其他代理。
- 固定 Rust C0：`09c4ea73cc7c7b92481d992887d3e75135aa7272`，已有云端合同证据 `run46761200839`，来源见 403/409 报告。
- 源码仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`；独占树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-411-route-epoch`；分支：`codex/stream-route-epoch`，从上述 SHA 创建。
- 已全文读取任务411、CLOUD-ONLY、394/403/409报告、设计§4/5/8/9及父集成决定；已核对实际media-transport全部源码、C0 stream_backend/stream_primitives/stream_v2及现有socket回归。
- 父仓仅写本报告，不提交。源码写集限定 `engine/media-transport/src/{lib,route,control,limits,tcp_proxy,udp_proxy,quic,tailnet,ports}.rs`、必要的 `stream_epoch` 职责模块，以及 `tests/media/transport/stream_epoch.rs`、该目录必要测试辅助/Cargo.toml注册。
- 编辑前父仓与源码仓 `git diff --check` 通过；媒体输送及现有测试全部 index/worktree LF。全部新改文件保持 UTF-8/LF。
- 本机只做 Git、Python 文件/hash/静态/内存模型；不执行 Cargo、rustfmt、编译、socket 服务、应用、媒体、浏览器、Node/Java；不 push/dispatch/cancel，不 clean/reset --hard/rm -rf。

## 实现方案

1. 先在本会话 scratch 编写绑定固定 Git blob 的 Python 模型，复现首次 UDP 源端口锁定、同 wire 墓碑、出队按最新 revision 重贴标三项旧行为，并验证拟定回收顺序。
2. 拆分会话与流所有权：RouteState 保留同 RouteLease、固定 PortBindings、会话取消和单 QUIC reader；StreamRouteEpoch 独占不可复位 Stop、jobs、UDP 映射/队列和 TCP 活动连接。通过串行生命周期闸门完成 quiesce/join/排空与 activate；普通 close 保留墓碑且不可复活。
3. 新增显式 profile 构造入口，原构造默认 Legacy。消费固定 C0 RouteStreamControl/RouteQuiescent；核对实际 route 身份、from revision、授权和停止状态后才激活。host 临时 UDP socket 在旧 session 已 join 的 manager 调用阶段更换，先绑定新端口再释放旧端口。
4. 独立 v2 TCP 严格头和 18 字节 DATAGRAM 编解码/dispatch；每个队列和工作线程捕获原 revision。Tailnet 先验证认证 peer、wire/channel/profile/revision，再建立 peer 映射。MTU 使用 profile 的 10/18 字节预算，v2 拒绝不足的固定视频包预算，并提供 prepare 可调用的真实当前路径检查。
5. 编写并注册真正云端 socket 回归：同 lease 双切、固定端口、新 native 源、迟到包、TCP 回收、唯一 QUIC reader、Tailnet 映射/MTU、停止竞争、错误证明与 close 墓碑。保留现有 quic_routes/quic_faults/tailnet_routes/tailnet_limits/mtu 测试。
6. 按所有权、v2 编解码/dispatch、实际回归分小提交；仅精确 add/commit --only。报告完整 SHA、精确接口/父装配示例、静态模型证据与云端待验命令。

## 当前状态

实现与回归源码已交付，完整提交和验证结果见下文；Rust编译、格式及真实socket执行待云端。

## 实际交付与提交

独占工作树已完成实现及小提交，最终 HEAD：`bc8a6403feaa020734be6212cb661512a086e605`；分支 `codex/stream-route-epoch`。工作区干净，父源码仓未修改。

按顺序集成以下四个提交：

1. `fb32136a8a8d187b9c2679e4ad360954ab11baf4` — `refactor: 分离媒体路由固定端口与流资源`
2. `482c3902763d5dea031cc24b691a2797ac7b2fc3` — `feat: 实现同路由流代次回收与激活`
3. `0a7c689eae23fd9ceacbf32e7b137295ff326faa` — `fix: 固定排队包代次并收紧流端口释放`
4. `bc8a6403feaa020734be6212cb661512a086e605` — `test: 增加流路由双切与停止隔离回归`

相对固定基线精确修改15份文件：

- `engine/media-transport/src/lib.rs`
- `engine/media-transport/src/route.rs`
- `engine/media-transport/src/control.rs`
- `engine/media-transport/src/limits.rs`
- `engine/media-transport/src/ports.rs`
- `engine/media-transport/src/quic.rs`
- `engine/media-transport/src/tailnet.rs`
- `engine/media-transport/src/tcp_proxy.rs`
- `engine/media-transport/src/udp_proxy.rs`
- `engine/media-transport/src/stream_epoch.rs`（新）
- `tests/media/transport/Cargo.toml`
- `tests/media/transport/stream_epoch.rs`（新）
- `tests/media/transport/stream_epoch_support.rs`（新）
- `tests/media/transport/stream_epoch_tailnet.rs`（新）
- `tests/media/transport/stream_epoch_codec.rs`（新）

## 生产实现的行为

`RouteState`保留原`RouteLease`、描述符、固定本地TCP listener/UDP socket、Tailnet外层监听器与socket，以及会话级取消和健康监视。`StreamRouteEpoch`独占不可复位Stop、Jobs、UDP源与peer映射、三路双向队列和TCP活动计数/连接取消钩子集合。TCP双向复制的scoped线程由所属job等待退出；QUIC acceptor和DATAGRAM reader仍仅在构造时各take一次。

`quiesce`在生命周期闸门内核对活动代次，取消整个旧epoch，关闭并清空其队列，真正join所有本轮job，然后把固定loopback UDP读到WouldBlock并拒绝已排队的旧本地TCP连接。完成后才记录quiescent代次并调用C0 `RouteQuiescent::after_join`。固定端口仍归route所有。调用者须先完成旧client native或旧host session的停止与join；本层不调用host.stop。

`activate`消费C0 `consume_for`证明，并核对登记的实际RouteLease地址、from/current代次、非空request_id、上下文、授权、完整关闭标志和当前MTU。它再次排空交易间隙的loopback残包，再分配新epoch。host三个新临时UDP端口全部绑定后才释放旧socket，避免立即复用。新epoch挂接同会话取消源；close先同步锁存Stop，随后与activate/quiesce串行join。registry关闭、普通close、授权撤销均不能通过activate复活。旧epoch被QUIC dispatcher短暂引用时，显式release_local仍保证已join后释放socket。

v2 DATAGRAM严格为`[2,channel,wire_media_id:u64BE,stream_revision:u64BE,payload]`，头18字节；v1保持原10字节。TCP v2独立核五字段、schema=2、非零revision及重复/未知字段，旧v1仍交冻结类型严格解析。QUIC先按profile/revision选固定epoch；Tailnet先核认证peer地址及wire/channel/profile/revision，随后才建立本轮peer映射。每个PacketQueue和Packet保存入队revision，出队编码使用packet.revision，不读取最新route代次。

MTU构造、prepare检查、发送检查、接收检查及诊断都使用profile对应的18/10字节。原Legacy的可协商packet_size行为保留；v2要求指定packet_size完整装入真实路径，拒绝静默缩小。例如packet_size=1024、video_overhead=64至少需要1106字节DATAGRAM；若音频/控制上界仍为1400，则v2至少需要1418，实际路径上限1414时会明确返回MtuUnsupported。父装配不得用修改上界或缩包伪造通过。

## 精确公共接口增量与父组装调用

C0公共media-api文件没有变化。media-transport新增以下公开接口：

```rust
pub trait RouteEpochEvents: Send + Sync {
    fn connection_closed(&self, key: &StreamKey, channel: MediaChannel, error: MediaError);
}

#[derive(Clone, Default)]
pub struct RouteStreamConfig { /* 字段私有 */ }
impl RouteStreamConfig {
    pub fn negotiated(
        profile: oreach_media_api::StreamControlProfile,
        events: Arc<dyn RouteEpochEvents>,
    ) -> Self;
}

impl GameStreamProxy {
    pub fn new_quic_with_stream_control(
        session: ornova::MediaSession,
        lease: Arc<SessionLease>,
        requirements: DatagramRequirements,
        stream: RouteStreamConfig,
    ) -> MediaResult<Self>;
    pub fn new_quic_readers_with_stream_control(
        session: ornova::MediaSession,
        lease: Arc<SessionLease>,
        requirements: DatagramRequirements,
        accept: ornova::MediaAcceptor,
        packets: ornova::MediaDatagrams,
        stream: RouteStreamConfig,
    ) -> MediaResult<Self>;
    pub fn new_tailnet_with_stream_control(
        binding: TailnetBinding,
        lease: Arc<SessionLease>,
        requirements: DatagramRequirements,
        stream: RouteStreamConfig,
    ) -> MediaResult<Self>;
    pub fn check_stream_mtu(&self, route: &RouteLease) -> MediaResult<MtuPlan>;
}
impl DatagramRequirements {
    pub fn negotiate_for(
        self, max_datagram_size: usize, profile: StreamControlProfile,
    ) -> MediaResult<MtuPlan>;
}
// GameStreamProxy现在实际实现C0 RouteStreamControl三个方法。
```

原`new_quic/new_quic_readers/new_tailnet`签名和`DatagramRequirements::negotiate`均保留并默认Legacy。`RouteStreamConfig::default()`也是Legacy。父组装在批准建立时将Ornova/控制bootstrap的实际协商值显式转换成**oreach_media_api**的StreamControlProfile；本实现没有依赖Ornova尚未固定的新profile方法。活动v1 route不能中途升级。

父组装已分离控制流后的精确调用示例（这些类型均来自当前固定C0及本提交）：

```rust
use oreach_media_api::{GameStreamRoute, RouteStreamControl, StreamAdaptersV2,
    SessionLease, StreamControlProfile, MediaResult};
use oreach_media_transport::{GameStreamProxy, DatagramRequirements,
    RouteEpochEvents, RouteStreamConfig};
use std::sync::Arc;

fn assemble_quic_route(
    session: ornova::MediaSession,
    lease: Arc<SessionLease>,
    requirements: DatagramRequirements,
    accept: ornova::MediaAcceptor,
    packets: ornova::MediaDatagrams,
    negotiated: StreamControlProfile,
    events: Arc<dyn RouteEpochEvents>,
    adapters: &mut StreamAdaptersV2,
) -> MediaResult<(Arc<GameStreamProxy>, Arc<dyn GameStreamRoute>)> {
    let proxy = Arc::new(GameStreamProxy::new_quic_readers_with_stream_control(
        session, lease, requirements, accept, packets,
        RouteStreamConfig::negotiated(negotiated, events),
    )?);
    let base: Arc<dyn GameStreamRoute> = proxy.clone();
    if negotiated == StreamControlProfile::StreamV2 {
        adapters.route = Some(proxy.clone());
    }
    Ok((proxy, base))
}
```

route.open的`OperationContext`必须绑定会话级取消源和SessionEvents，保留同proxy/route Arc。prepare阶段调用`proxy.check_stream_mtu(route.as_ref())?`，失败时维持旧流并拒绝prepare。进入交易后由manager先完成本端旧native/session join，再执行：

```rust
let proof = proxy.quiesce(route.clone(), current_key.revision).await?;
// host：旧host session也已join，再activate并回复committed。
// client：等待host committed，再执行本端activate，随后创建新native。
proxy.activate(route.clone(), proof, next_key).await?;
```

`RouteEpochEvents`用于连接级结束：QUIC会话仍存活时的stream reset/cancel，以及明确的本地TCP连接关闭，携带创建时的完整StreamKey投递。manager只允许已登记retiring_revision窗口内的预期旧连接结束；当前流的意外连接结束继续走完整Stop。回调只入队，不阻塞或重入route。真实I/O故障、MTU错误、认证/会话断线仍通过原SessionEvents全停；QUIC会话dispatcher错误不经过流过滤器。Legacy保持原BackendEvents路径及原连接错误码。

## 本机模型、静态检查与真实测试状态

本机执行结果：

- 源码绑定Python内存模型12项全部通过，零失败/错误；固定Git blob六个锚点复现旧源端口阻断、wire墓碑、旧队列重贴标，并验证双切/旧包/证明/停止顺序。结果类型明确`source_bound_memory_model_only`。
- Python tree-sitter解析16份Rust文件通过；13份固定公共合同、原回归、锁及未获写权源码与09c4ea73逐字节一致。
- 最终源码15个锚点、精确15文件写集、Cargo测试注册、Python AST、UTF-8/LF、无BOM、无尾空白和`git diff --check`通过。
- 原`tests/media/transport/static_check.py`通过，保留原FIN/锁/云端来源门禁。
- 新增15项Rust测试已编写并注册：3项库编解码/队列测试，1项MTU预算测试，8项QUIC真实socket测试，3项Tailnet真实Node/socket测试。**本任务没有执行Rust编译、rustfmt或这些Rust测试；真实结果均待云端。**

本会话scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-fc23e489/scratch`。

| 文件 | 用途 |
|---|---|
| `route_epoch_model.py` / `411-model-results.json` | 12项固定源码模型、原blob SHA256与行号 |
| `static_411.py` / `411-static-results.json` | Rust语法、LF、冻结文件摘要与关键约束 |
| `verify_delivery_411.py` / `411-delivery-results.json` | 最终写集、源码15锚点、SHA256、15项云端测试名称 |

上述三个Python脚本可用`python -B <绝对路径>`复核。静态Rust解析器从既有只读Python依赖复制到本scratch使用，未安装或执行编译器。

## 父集成云端待验入口

现`tests/media/transport/run_cloud.py`创建真正hosted的独立workspace并编译已注册的`stream_epoch` target，但其执行分支尚未显式运行新target。此文件/工作流归父集成，未改动。父集成需在原独立workspace、原固定工具链/Ornova/锁来源下追加以下命令，并保留原quic_routes、quic_faults、tailnet_routes、tailnet_limits、mtu及FIN门禁：

```text
cargo +1.100.1 test --locked -p oreach-media-transport --lib -- --test-threads=1
cargo +1.100.1 test --locked -p media-route-cloud-tests --test stream_epoch v2_fixed_packet_ -- --test-threads=1
cargo +1.100.1 test --locked -p media-route-cloud-tests --test stream_epoch quic_ -- --include-ignored --show-output --test-threads=1
cargo +1.100.1 test --locked -p media-route-cloud-tests --test stream_epoch stream_epoch_tailnet:: -- --include-ignored --show-output --test-threads=1
```

第一条应执行旧unit一项加新codec三项，共4项。预算、QUIC、Tailnet三条分别执行1/8/3项，要求零失败/忽略。Tailnet命令必须在原真实testcontrol、动态库和两个登录Node的环境仍存活时执行，沿用`OREACH_TSNET_TEST_LIBRARY/CONTROL/AUTH_KEY`及原hosted门禁；不能在launcher停止testcontrol之后单独补跑。具体必测名称保存在`411-delivery-results.json`。云端格式结果也待父集成审阅，不以本机语法通过代替Rust类型检查。

本任务没有push、dispatch、cancel、代理派生/联系、编译、socket服务、应用或媒体执行。最终报告仅留父仓指定路径，未纳入任何提交。实现完成状态限定为本route所有权与v2传输层交付；manager/平台装配及完整S1真实媒体证据由父集成继续。
