# 65：真实控制面媒体批准接入管理器

## 实施前方案

2026-11-29，根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，Oreach `dev2`。完整读取任务65、CLOUD-ONLY、报告49/53/57/58/59和冻结media-v1合同，核对core控制面、routes、coordination及58管理器/FFI实际源码。既有逻辑仅传diagnostic_echo，本地approved仅缓存公钥，成功DirectSession进入诊断serve；58管理器源码已落地，入口和manifest尚未接线。

1. 按58 integration.patch合入core入口与core/ffi manifest，并保留49注册/租约/邮箱/选线/诊断/TS真实能力。运输层patch由主代理待63完成后处理，本任务不应用也不修改media-transport。
2. 建立明确业务grant，routes与connect旧JSON默认diagnostic_echo，媒体必须显式请求并确认；route绑定profile/epoch/target/peer/grant。批准缓存绑定session、pending revision、accepted revision、peer、grant，accept发送expected_grant，拒绝从远端快照自动形成同意。
3. 准入材料、邀请与Ornova显式grant拨号统一校验；真实media_session在转媒体前核对session/peer/grant，进入ApprovedMedia与可撤销SessionLease。Engine共享平台MediaManager并保留一次性RouteTransport交接；控制流先分离，再把唯一acceptor/datagrams交57装配。
4. 关闭、拒绝、期限、设备注销与profile退出撤销授权并取消真实MediaSession；manager保留停止资源直到完成回收。遵守当前120秒期限，不暗自续期。TS只提供可信runtime/Node/peer引用，不制造媒体批准。
5. 补真实云端HTTPS双Engine媒体批准、grant拒绝升级、offer/控制帧与撤销测试，保留49原用例；本机只静态解析、rustfmt与Python文件合同检查。最终记录路径、公共签名、云端命令与确切缺口。

改动前限定范围 `git diff --check` 通过；目标文件UTF-8、LF、无BOM，未发现CRLF问题。基线：`C:/Users/HEI/.fastctx/world/conversations/codex-f43c829e/scratch/baseline65.json`。全程不本机编译/运行媒体或网络测试、不Git写入、不联系或派发代理。

## 交付状态与依赖

65限定范围的源码实现、接线、云端测试源与静态验收已完成。58 integration.patch的三个目标已经合入并按当前逻辑调整；原patch留作历史材料，不能再重复应用。没有应用transport-integration.patch，也没有改media-transport或联系63。

调用标准传输前，core依次核对本机明确grant、会话ID、双方设备公钥/派生设备ID、候选公开证书与期限；responder证书进入Invitation并由Ornova TLS校验，initiator证书通过PeerTrust进入from_socket_trusted。返回DirectSession再校验session_id、peer_public_key、grant。当前Ornova DirectSession没有公开返回证书getter，证书匹配由上述mTLS verifier保证，未虚构额外证书比较API。

依据任务提供的状态，59后端6a323b1已推送，Ornova f1ba4df三平台已绿；本轮没有重新查询这两个云端结果。只读确认Oreach根manifest及lock均固定Ornova完整rev `f1ba4df5caabde818794a88899133957f4062f0b`。

本次没有调整任何已有依赖版本。按58方案新增core/ffi的本地path依赖、继承已精确固定的workspace依赖与Tokio sync/macros功能；Android新增直接依赖 `jni = "=0.21.1"`。Windows FFI测试新增host/windows、media-transport的path依赖及Ornova/Tokio测试依赖。根workspace与lock未由65修改；当前lock的oreach-core/oreach-ffi依赖列表还未包含本轮新增依赖，主代理需在真正云端重新解析并提交更新后的lock，再运行--locked。

## 已实现语义

- `routes.requested_grant`、`connect.requested_grant`及批准的`expected_grant`省略时为diagnostic_echo；枚举仅允许diagnostic_echo/media_session。媒体connect还需`user_confirmed=true`。相同route_id不能跨grant使用。
- 控制面route绑定profile对象、epoch、target、peer key、grant和30秒选线期限；每次connect新建/v0/sessions请求，不复用旧diagnostic admission或认证引用。已有诊断邀请和TS JSON调用保持原用途。
- 本地批准缓存持有session ID、pending revision、accepted revision、peer key、grant与一次消费标记。重复同幂等批准保留消费标记；远端快照不能自动生成本机同意。后续candidate更新可增加revision，但不能倒退到批准之前。
- create显式发送requested_grant；accept显式发送expected_grant。邮箱事件、当前快照和缓存grant必须一致。请求无效grant、诊断route升级、旧批准省略grant、错误peer/revision均拒绝。
- 已获批候选交换/握手与正式连接都响应终态取消；pending拒绝仍由建立循环返回既有authorization_denied。原49诊断调用链继续通过transport::serve_diagnostic进入唯一session::serve，诊断文件未修改。
- media_session成功先转换ApprovedMedia，再进入与FFI共享的MediaManager。控制面分支不传虚构user_confirmed=true，使用内部from_control_plane消费已经核对的认证引用；其SessionLease每次validate直接检查profile存活、取消与固定期限。
- Engine保存一次性RouteTransport。host先open控制流；client先从唯一acceptor分离host控制流，再交57的路由读者。DATAGRAM只交RouteTransport持有者。平台必须使用new_quic_readers，不能再从session申请第二套读者。
- 连接结果为`status=media_authorized, grant=media_session, media_ready=false, role=client|host, generation=1`；还包含route_id、profile_id、control_session_id、session_id、peer身份及Unix秒expires_at。此状态表示真实媒体授权连接已建立。
- 关闭、断开、到期、设备注销、profile退出/重新登记撤销本地标记与真实MediaSession.cancel_handle。媒体stop同时立即撤销guard。活动资源由manager stop/join；尚未prepare/start的授权也异步关闭控制读者和close_transport dispatcher。回收失败保留原auth/adapters，configure/authorize不能覆盖；可信平台可再次revoke_session或shutdown重试。
- 当前Onexus接受后的期限最多120秒；候选交换不能修改已确认的expiry，租约心跳不会延长媒体授权。超时立即使SessionLease.validate失效，25ms监视循环取消底层连接。
- TS媒体route明确unsupported；保留真实Node拨号和transport_socket诊断路径，新增可信runtime/Node/peer快照接口。它没有SessionLease、ApprovedMedia或user_confirmed含义。

## 精确公共签名

以下为已落地的core Rust入口，阻塞握手、incoming.take与平台装配应在后台线程调用：

```rust
// oreach_core::Engine
pub fn attach_media(&self, manager: media::MediaManager) -> oreach_core::Result<()>;
pub fn media_manager(&self) -> oreach_core::Result<media::MediaManager>;
pub fn take_media_transport(&self, route_id: &str) -> oreach_core::Result<media::RouteTransport>;
pub fn authenticated_session(&self) -> oreach_core::Result<control_plane::AuthenticatedSessionRef>;
pub fn tailscale_peer(&self, peer_id: &str) -> oreach_core::Result<TailnetPeerRef>;

// oreach_core::control_plane
pub enum SessionGrant { DiagnosticEcho, MediaSession }
impl SessionGrant {
    pub fn transport(self) -> ornova::Grant;
    pub fn as_str(self) -> &'static str;
}
// AuthenticatedSessionRef既有validate/session_id/peer_device_id/peer_public_key/route_id保持。
// grant()现在返回实际认证用途，而非写死diagnostic_echo。
pub fn grant(&self) -> &str;

// oreach_core::media
pub struct RouteTransport {
    pub session: ornova::MediaSession,
    pub incoming: MediaRouteAcceptor,
    pub datagrams: ornova::MediaDatagrams,
    pub lease: std::sync::Arc<oreach_media_api::SessionLease>,
}
impl MediaManager {
    pub fn new(platform: std::sync::Arc<dyn PlatformAccess>) -> Self;
    pub fn configure(&self, adapters: MediaAdapters) -> oreach_media_api::MediaResult<()>;
    pub fn authorize(&self, approved: ApprovedMedia) -> oreach_media_api::MediaResult<RouteTransport>;
    pub fn received_offer(&self) -> oreach_media_api::MediaResult<oreach_media_api::MediaOffer>;
    pub fn pairing_control(&self) -> std::sync::Arc<dyn oreach_media_api::PairingControl>;
    pub fn revoke_session(&self, session_id: &str);
    pub fn shutdown(&self) -> oreach_media_api::MediaResult<()>;
}
impl MediaRouteAcceptor {
    pub fn take(&self, timeout: std::time::Duration,
        cancellation: &dyn oreach_media_api::Cancellation)
        -> oreach_media_api::MediaResult<ornova::MediaAcceptor>;
}

// coordination::ApprovedContext新增必填字段，构造诊断上下文也须显式填DiagnosticEcho。
pub grant: ornova::Grant;
// 其余coordination::connect/ContextRegistry::listener公共参数不变。
```

内部可信接线为 `ApprovedMedia::from_control_plane(DirectSession, AuthenticatedSessionRef, initiator: bool) -> MediaResult<ApprovedMedia>`，可见性pub(crate)。原手动邀请与from_authenticated接口保留，其独立确认要求不变。

FFI新增的入口均位于trusted.rs的普通Rust impl，不通过通用JSON或UniFFI传递原生对象：

```rust
// oreach_engine::Engine
pub fn media_manager(&self) -> oreach_core::media::MediaManager;
pub fn take_media_transport(&self, route_id: &str)
    -> Result<oreach_core::media::RouteTransport, EngineError>;
pub fn authenticated_session(&self)
    -> Result<oreach_core::control_plane::AuthenticatedSessionRef, EngineError>;
pub fn tailscale_peer(&self, peer_id: &str)
    -> Result<oreach_core::TailnetPeerRef, EngineError>;

// oreach_core
impl TailnetPeerRef {
    pub fn snapshot(&self) -> oreach_core::Result<TailnetPeerSnapshot>;
}
pub struct TailnetPeerSnapshot {
    pub runtime: oreach_tunnel::TunnelEngine,
    pub node: oreach_tunnel::Node,
    pub peer: oreach_tunnel::Peer,
    pub local_addresses: Vec<String>,
}
```

TailnetPeerRef保留真实runtime，并在snapshot前后验证generation、停止状态、登录状态与在线peer。平台应保留引用、每次消费前刷新快照；这些材料只用于后续标准TS装配，不构成媒体批准。

## 平台装配顺序及JSON

1. FFI构造时已有PlatformRegistry→MediaManager→core.attach_media；纯core使用者先attach_media。
2. `routes`传`requested_grant="media_session"`，保留引擎返回route_id；`connect`同时传此grant、target_device_id、route_id和明确`user_confirmed=true`，每次发起新的媒体申请。
3. host展示会话的session_id/revision/peer/grant，用户同意后调用control_plane accept，显式传`expected_grant="media_session"`、expected_revision、expected_peer_public_key、user_confirmed和幂等键。旧UI省略grant继续只批准诊断。
4. 两端各自等status=media_authorized，再用各自的route_id调用take_media_transport；第二次领取失败。media_manager()返回与控制面/FFI相同的管理器所有者。
5. host立即incoming.take后将session、lease、acceptor、datagrams传给57待接入的new_quic_readers；安装host/backend/route/HostHooks/close_transport，再media.host.prepare。
6. client先等manager.received_offer或FFI.media_offer，才incoming.take并装配真实client/sinks/route，然后media.client.start。offer必须完整匹配可信控制流结果。
7. Cancellation参数需要平台实现oreach_media_api::Cancellation，转发真实MediaSession.cancel_handle；Ornova CancelHandle本身没有实现外部trait，不能直接传给incoming.take。测试已提供正确适配。
8. close_transport必须绑定GameStreamProxy::shutdown；停止失败保留对象，平台按media.stop或shutdown_media重试，成功后才释放原生窗口/Surface。

媒体创建示例：

```json
{"target_device_id":"<目标设备ID>","sources":[{"profile_id":"home","url":"https://server.example","fingerprint":"<已确认pin>"}],"requested_grant":"media_session"}
```

```json
{"route_id":"<引擎返回ID>","target_device_id":"<同一目标>","requested_grant":"media_session","user_confirmed":true}
```

```json
{"op":"accept","profile_id":"home","session_id":"<待批准会话>","expected_revision":1,"expected_peer_public_key":"<已确认公钥>","expected_grant":"media_session","user_confirmed":true,"idempotency_key":"<非零16字节小写hex>"}
```

## 测试源与验收

本轮实际执行的是静态验收：rustfmt 1.11.0-stable / edition2021 / skip_children=true进行语法和格式检查；Python AST、TOML、正式OpenAPI派生grant合同、UTF-8/LF/BOM/末尾换行/空白检查，以及限定范围git diff --check。没有运行cargo check/build/test/clippy、网络、媒体程序或本机runner。

- `engine/ci/control_plane_static.py`通过：25个文件，原注册签名向量与49调用链保持。
- `tests/media/manager/check_static.py`通过：检查58九个media操作、七个ABI符号、授权/offer边界、实际manifest与入口；transport patch明确标为deferred-to-main-after-63。
- `tests/media/manager/check_connection_static.py`通过：62个文件，显式grant贯通、批准绑定、诊断/媒体分流、撤销与可信出口、云端入口门禁检查。
- 原49 `control_plane_e2e.rs`、`control_plane_tailscale.rs`、session.rs、lifecycle.rs与58两份patch的SHA256和开工基线一致。
- 新增Rust用例和修改过的测试目前只完成语法/格式检查，尚无类型检查或运行通过证据。

新增 `engine/core/tests/control_plane_media.rs` 四个ignored云端场景：

1. 真实HTTPS双Engine创建媒体申请、旧默认批准拒绝、错grant/peer/revision拒绝、批准重试、真实mTLS、可信控制帧offer、唯一读者、双向流/FIN后反向数据、双向DATAGRAM、关闭撤销和manager Closed回收。
2. 诊断申请拒绝升级为媒体，媒体拒绝，重新显式申请后的正确grant与设备注销撤销。
3. profile logout立即撤销已取出的真实transport租约，远端同样关闭。
4. 等待真实120秒合同期限，验证未发生授权续期、保留句柄的租约失效。

offer/host/route采用58受控测试后端，不启动媒体窗口；HTTPS、设备登记、批准、候选、mTLS、控制帧与QUIC字节均为真实链路。证据报告明确media_presented=false、input_feedback_verified=false。

另补LocalApproval一次消费与绑定字段单元测试、material grant/邀请/期限测试、FFI共享manager与无虚构连接测试，以及空闲授权dispatcher首次关闭失败后保留对象并重试回收测试。原49全部用例及58原生命周期/配对用例保留。

## 主代理云端命令

前置：整合完整58源码和本轮65改动；待63完成后核对并合入transport-integration.patch；根workspace按平台装配注册media-transport等成员；在GitHub托管runner更新lock。不要在本机执行以下编译/测试命令。

```bash
cargo test --locked --manifest-path engine/Cargo.toml -p oreach-core --lib
cargo test --locked --manifest-path engine/Cargo.toml -p oreach-core --test coordination --test routes --test media_manager_lifecycle --test media_manager_pairing -- --test-threads=1
cargo test --locked --manifest-path engine/Cargo.toml -p oreach-ffi --test control_plane --test media_registry -- --test-threads=1
cargo clippy --locked --manifest-path engine/Cargo.toml -p oreach-core -p oreach-ffi --all-targets -- -D warnings
```

真实HTTPS编排沿49入口，新增test target并把预算增为600秒（含真实到期等待）：

```bash
python -B "$GITHUB_WORKSPACE/Chenova-Oreach/engine/ci/control_plane_e2e.py"   --onexus-bin "$GITHUB_WORKSPACE/Chenova-Onexus/target/release/onexus-server"   --engine "$GITHUB_WORKSPACE/Chenova-Oreach/engine"   --output "$RUNNER_TEMP/control-plane65-evidence"
```

脚本强制CI=true、GITHUB_ACTIONS=true、RUNNER_ENVIRONMENT=github-hosted，创建两个真实HTTPS实例并验证证书。内部同时运行原control_plane_e2e与新增control_plane_media，全部成功后才写control-plane-results.json；归档control-plane-test.log。原TS真实集成仍使用49的云端原生库/testcontrol环境运行control_plane_tailscale。本轮未dispatch，由主代理统一提交推送与编排。

## 确切缺口

1. **transport读者构造器**：65没有应用 `tests/media/manager/transport-integration.patch`，63仍拥有media-transport。主代理须待63结束后审核合入 `GameStreamProxy::new_quic_readers(session, lease, requirements, accept, packets)` / `Quic::from_owned_session`，再跑57与Windows真实host测试。
2. **workspace/lock与编译**：当前根workspace尚未注册media-transport/media-client及所需平台client成员；core/ffi新增依赖尚未进入lock依赖列表。主代理负责整合并在云端类型检查、链接、Clippy、Rust测试及Android构建；本轮静态解析不能替代这些结果。
3. **平台assembly/UI**：真实Windows/Android host/client/sinks、JNI/Compose生命周期、visible媒体批准UI及后台装配仍由平台owner调用本报告接口；旧诊断UI保持兼容。纯core若未attach媒体管理器，显式媒体connect返回unsupported。
4. **TS媒体合同**：现有ApprovedMedia/控制流只接受Ornova DirectSession。还需要明确的TS双方业务批准及角色/会话/generation绑定、stable peer与可撤销租约构造、可信控制流offer/配对分发，以及manager的TS RouteKind支持；现有transport_socket或Node快照不能补足这些授权。本轮没有伪造QUIC、ApprovedMedia或user_confirmed。
5. **长期会话**：OpenAPI媒体授权仍遵守120秒期限。持续远控需要后端、端侧和用户同意语义明确的续期合同；当前没有自动续期实现。
6. **真实媒体四方向**：尚无本轮Windows→Windows、Windows→Android、Android→Windows、Android→Android的实际呈现、音频、输入反馈及丢包恢复证据。授权/控制帧/字节测试通过后也不能认领四方向远控完成。
7. **空闲回收重试**：若平台dispatcher关闭失败，保留管理器与原适配器；可信平台使用revoke_session(session_id)或shutdown_media重试。此时不会提供新授权覆盖旧资源。

## 完整改动路径

以下列表按开工SHA256基线比较，含既有58文件上的实际修改；只列本轮65改动。另有本报告路径 `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/65-core-approved-media-connection.md`。

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ci/control_plane_e2e.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/Cargo.toml`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/established.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/grant.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/material.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/material_tests.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/mod.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/polling.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/profile.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/reference.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/signaling.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/transport.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/coordination.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/devices.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/lib.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/media.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/media_connection.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/media_manager/authorization.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/media_manager/mod.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/media_manager/operations.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/media_manager/retirement.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/media_manager/state.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/media_manager/worker.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/routes.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/tailnet_reference.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/tunnel.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/tests/control_plane_media.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/tests/coordination.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/tests/support/control_media.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/Cargo.toml`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/trusted.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/tests/media_registry.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/manager/README.md`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/manager/check_connection_static.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/manager/check_static.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/manager/lifecycle.rs`

本轮共36个Oreach文件及1份报告。源码/测试基线与验收证据分别为 `C:/Users/HEI/.fastctx/world/conversations/codex-f43c829e/scratch/baseline65.json`、`C:/Users/HEI/.fastctx/world/conversations/codex-f43c829e/scratch/changed65.json`、`C:/Users/HEI/.fastctx/world/conversations/codex-f43c829e/scratch/validation65.json`。

签名：小辰 / 任务65 core装配执行，2026-11-29；实现与静态验收完成，云端编译及运行验收待主代理统一执行。
