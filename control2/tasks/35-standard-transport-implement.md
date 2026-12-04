# 35 — 用标准 QUIC/TLS 替换自定义安全传输

状态：**建议实施任务书，本轮仅规划；尚未实施或触发CI。**
日期：2026-11-29。根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。
前置依据：[任务19](19-standard-transport.md)、[报告19](../reports/19-standard-transport.md)、[D008](../DECISIONS.md)、根目录 `PLAN.md`。

## 目标与实施边界

使用Quinn 0.11.12 + rustls 0.23.46 / ring实现QUIC v1、TLS1.3、标准X.509双向认证。保留Ornova业务邀请、设备授权、寻址及Oreach同步公共接口。删除自有H1–H4、transcript、密钥派生、nonce、AEAD封装、重放窗口与PROBE_ACK状态机。用户禁止自研整套密码协议，不得换名为Noise后继续同一做法。

此任务接替任务31中旧协议修补。review21 F1依赖冲突在本任务解决；F2旧ACK缺陷改用标准握手丢包用例覆盖；F3/F4对应被删除的旧测试不再修补。最终全产品目标仍由PLAN M2–M4承接，不能把本任务的诊断通道验收写成远控媒体已完成。

实际实施另需进入用户授权的执行阶段。本任务书不要求本轮读报告的执行者立即改代码。进入实施后，所有shell使用 `fastctx on hei1491`；Rust/应用编译、测试及打包只在GitHub Actions。禁止子代理、另起握手协议、accept-all verifier、自动降级旧协议；遵守既有四仓dev2/main2隔离。执行者只准备修改和结果，由项目原有集成流程负责Git提交/推送和发布，不自动触发部署。

## 0. 开始实施前

1. 完整读报告19的证书profile、首次登记状态机和socket所有权；确认当前源码仍匹配，其他任务可能已更新依赖或引擎。
2. 记录相关文件当前内容和diff；检查CRLF，只处理本次待改文件的实际行尾问题，不整仓转换；保留用户已有修改。
3. 先写本次实施方案，按下面T1–T7顺序落实。某一步需要适配时写明确差异，不恢复旧协议。
4. 工作产物包括源码改动、云端锁文件、测试日志/产物以及 `control2/reports/35-standard-transport-implementation.md`；报告分清“源码完成”“云端构建通过”“目标平台运行通过”。

## T1. 锁定依赖与标准证书profile

**文件范围**

- `Chenova-Ornova/impl/Cargo.toml`、根workspace manifest；Oreach `engine/Cargo.toml`、各受影响member的manifest；Onexus共享serde版本如不一致同步处理。
- Ornova `impl/src/identity.rs`，新增 `impl/src/transport/tls.rs`、`impl/src/transport/peer.rs`（职责可等价拆分）。

**依赖锁定**

```toml
quinn = { version = "=0.11.12", default-features = false, features = ["runtime-tokio", "rustls-ring", "log", "bloom"] }
rustls = { version = "=0.23.46", default-features = false, features = ["std", "ring"] }
rcgen = { version = "=0.14.10", default-features = false, features = ["crypto", "ring", "pem"] }
tokio = { version = "=1.54.1", features = ["rt", "net", "time", "sync", "macros"] }
x509-parser = { version = "=0.18.1", default-features = false }
time = "=0.3.55"
serde = { version = "=1.0.229", features = ["derive"] }
serde_json = "=1.0.154"
```

这是按职责放入实际使用crate的依赖清单，不要求每个crate重复依赖所有条目。ring 0.17.14、quinn-proto 0.11.19、quinn-udp 0.5.16、rustls-webpki 0.103.17固定在云端生成的lock；不要误用quinn-udp0.6.x。已有base64/PKCS8/Ed25519/随机数/sha2/zeroize/STUN CRC依赖保留。移除Ornova直接使用的chacha20poly1305/hkdf/hmac/x25519-dalek。

官方依据：[Quinn manifest](https://docs.rs/crate/quinn/0.11.12/source/Cargo.toml)、[rustls](https://docs.rs/crate/rustls/0.23.46/source/Cargo.toml)、[rcgen](https://docs.rs/crate/rcgen/0.14.10/source/Cargo.toml)、[Tokio](https://crates.io/api/v1/crates/tokio/1.54.1)、[x509-parser](https://crates.io/api/v1/crates/x509-parser/0.18.1)、[time](https://crates.io/api/v1/crates/time/0.3.55)、[serde](https://crates.io/api/v1/crates/serde/1.0.229)、[serde_json](https://crates.io/api/v1/crates/serde_json/1.0.154)。

**实现要求**

- 长期PKCS#8和device_id算法不变；已有导入导出不替换密钥，不打印私钥。
- 根证书SPKI=Identity长期Ed25519公钥，CA:pathLen=0，KeyCertSign/CrlSign；固定设备专属subject。由rcgen `KeyPair::from_pkcs8_der_and_sign_algo(..., &PKCS_ED25519)`、`CertificateParams::self_signed`创建。
- 独立随机Ed25519叶key；`Issuer::new`、`CertificateParams::signed_by`签发叶，CA=false、DigitalSignature、ServerAuth+ClientAuth。叶SAN为 `d-<device_id前32hex>.<后32hex>.devices.ornova.invalid`。根10年、叶30天、notBefore回溯5分钟；不得依赖rcgen默认的超长有效期。
- `Identity`中共享运行期根/叶/叶key；根证书重建不改变长期身份。可通过内部缓存或Arc持有材料，公有Identity既有方法签名保留。
- 预先验证邀请/控制面root DER（≤2048字节）、SHA256、Ed25519 SPKI与已信任公钥、派生名称及root用途后，使用 `RootCertStore::empty().add(root_der)`。链验证和CertificateVerify由rustls执行；不编写自有证书路径构建器。
- client用 `with_root_certificates` + `with_client_auth_cert`；server用 `WebPkiClientVerifier::builder_with_provider(...).build()` + `with_client_cert_verifier` + `with_single_cert`；仅TLS13且显式ring provider。
- 根只含本连接预期设备，不混入系统或Web PKI roots。通过 `peer_identity`取TLS叶证书，额外用已有 `ParsedCertificate::try_from` + `verify_server_name`检查客户端设备SAN。设备ID来自选定根的长期key，不来自临时叶key或JSON自报字段。
- 完整链profile优先；不复制Quinn自签叶简例，不复制engine的HTTPS PinnedVerifier，不写ServerCertVerifier/ClientCertVerifier trait，不启用RPK自定义验证。

**退出条件**：云端真实连接验证合法root→leaf成功；错误root、错误SAN、过期/尚未生效叶、错误EKU、缺客户端证书均失败；旧PKCS#8 fixture导入/导出后公钥与device_id不变，成功生成标准证书并建立mTLS。同长期key新叶有效，不同长期key不得静默替换。

## T2. Quinn运行期与原API适配

**文件范围**：Ornova `impl/src/transport/{mod,connect,listener,session}.rs`，新增 `runtime.rs`、`framing.rs`、`cancel.rs`；`impl/src/error.rs`、`lib.rs`。

**已经核实的库API**

- `Endpoint::new(EndpointConfig, Option<ServerConfig>, std::net::UdpSocket, Arc<dyn Runtime>)`，runtime为 `TokioRuntime`。
- `Endpoint::connect_with(client_config, SocketAddr, &str)`；`Endpoint::accept`、`Incoming::accept_with(Arc<ServerConfig>)`、`Endpoint::set_server_config`。
- `QuicClientConfig::try_from(rustls::ClientConfig)`、`QuicServerConfig::try_from(rustls::ServerConfig)`，包装入quinn配置。
- `Connection::{open_bi,accept_bi,peer_identity,close,closed}`；`SendStream::{write_all,finish,stopped}`；`RecvStream::{read,read_exact}`。
- 以 `TransportConfig`设置keepalive15秒、idle60秒、最多1个双向stream/0个uni stream、有限接收窗口与发送窗口；初版诊断禁用DATAGRAM。业务队列容量64，命令队列8，写预算3秒。

官方依据：[Endpoint](https://docs.rs/quinn/0.11.12/quinn/struct.Endpoint.html)、[Incoming](https://docs.rs/quinn/0.11.12/quinn/struct.Incoming.html)、[Connection](https://docs.rs/quinn/0.11.12/quinn/struct.Connection.html)、[Quinn/rustls适配器源码](https://docs.rs/crate/quinn-proto/0.11.19/source/src/crypto/rustls.rs)。

**保持的API**

Identity既有方法；`DirectListener::{bind,bind_pinned,from_socket,invite,local_addr,discover,accept,close}`；`DirectSession::{connect,connect_pinned,connect_socket,send,recv,peer_device_id,session_id,local_addr,close}`。移除的内部/旧安全模块不承诺兼容；`connect_socket`原session参数继续作为业务session_id，禁止当QUIC连接ID或密钥上下文。

**新增最小API（建议确定为以下签名）**

```rust
#[derive(Clone)]
pub struct CancelHandle; // 内部watch信号，无公开秘密
impl CancelHandle {
    pub fn new() -> Self;
    pub fn cancel(&self);
}
pub struct DeviceTransportIdentity; // 可序列化的公开证书元数据，字段与T6一致
impl Identity {
    pub fn transport_identity(&self) -> Result<DeviceTransportIdentity>;
}
pub struct PeerTrust; // 私有字段：长期公钥、已校验根、派生设备名
impl PeerTrust {
    pub fn from_root(expected_public_key: [u8; 32], root_der: &[u8]) -> Result<Self>;
}
impl DirectListener {
    pub fn cancel_handle(&self) -> CancelHandle;
    pub fn bind_trusted(identity: Identity, bind_addr: SocketAddr,
        advertise_ip: Option<IpAddr>, peer: PeerTrust) -> Result<Self>;
    pub fn from_socket_trusted(identity: Identity, socket: UdpSocket,
        invite: Invitation, peer: PeerTrust) -> Result<Self>;
}
impl DirectSession {
    pub fn connect_cancellable(identity: Identity, invite: &str, timeout: Duration,
        expected_peer: Option<[u8; 32]>, cancel: CancelHandle) -> Result<Self>;
    pub fn connect_socket_cancellable(identity: Identity, invite: Invitation,
        socket: UdpSocket, peer: SocketAddr, session: [u8; 16], timeout: Duration,
        expected_peer: Option<[u8; 32]>, cancel: CancelHandle) -> Result<Self>;
    pub fn cancel_handle(&self) -> CancelHandle;
    pub fn peer_public_key(&self) -> [u8; 32];
}
```

类型路径按现有std导入统一。`DeviceTransportIdentity`按T6暴露profile/root DER/root指纹/server_name的公开字段，不包含叶私钥；`PeerTrust::from_root`固定从expected_public_key派生设备名，指纹核对在反序列化入口完成。原connect/connect_socket包装新接口并创建默认CancelHandle；已知双方根的direct-mTLS模式由邀请的 `auth_mode`告知客户端；无需另写TLS协议探测或不安全fallback。

协调器调用顺序固定为：各端 `Identity::transport_identity()`发布公开材料 → 获取已批准会话及双方CandidateSet → 用SessionPeer公钥构建对端PeerTrust → 按T3字段构造本次context/token/期限的v1文档并通过 `Invitation::from_json()`校验。监听侧文档responder字段来自自己，使用 `from_socket_trusted(local_identity, socket, invitation, initiator_trust)`；发起侧文档responder字段来自target，使用 `connect_socket_cancellable`。这条适配只生成业务邀请数据，不签新transcript，不派生密钥。endpoint角色由原会话initiator/target决定。

**运行期与生命周期**

- 专用线程持续drive Tokio current-thread runtime。同步API通过有界命令/事件队列调用，UI/FFI调用方不运行网络runtime。
- Endpoint是UDP唯一读者；读写、握手和授权均受总预算及取消信号约束。每次accept/recv超时只结束外部等待，不取消后台半条消息读取或握手任务。
- 不把 `.read_exact()` 放在会重复取消的短timeout里；保持后台帧解析状态。`write_all`若部分写入后超时，关闭对应连接，不把后续帧接到半帧后面。[取消语义](https://docs.rs/quinn/0.11.12/quinn/struct.RecvStream.html#method.read_exact)。
- listener → session移交包含runtime/Endpoint所有权；listener的Drop不能close已经授权的连接。close/cancel关闭本操作的Endpoint并唤醒等待者，所有线程join有界；不无限等 `wait_idle()`。
- 初始连接并发上限4，超过时用Quinn `Incoming::ignore/refuse`或成熟Retry，不自写token算法。取消目标≤500ms，CI上界1秒。
- `send/recv`维持512字节API上限，可靠stream后台回压，禁止照搬旧诊断UDP满队列静默丢包。send成功仅表示写入流，probe响应证明对端业务收到。
- 稳定错误保留原code，新增 `cancelled`、`invitation_used`、`invalid_state`、`authorization_denied`；映射到engine明确失败。旧套件/flight专用错误只保留必要的旧版本提示。

## T3. 邀请v1、首次登记、mTLS与业务一次授权

**文件范围**：Ornova `impl/src/invite.rs`，新增 `impl/src/transport/admission.rs`；T1/T2的tls/peer/connect/listener；CLI `impl/src/bin/ornova.rs`。

**邀请确定字段**

- `schema="ornova.invite.v1"`、`mode="direct"`、`transport_profile="quic-v1-x509/1"`。
- `auth_mode="enroll_then_mtls"|"mtls"`；默认bind/bind_pinned使用前者，trusted API使用后者。
- `context_id`16字节base64url、`responder_device_id`64hex、`ed25519_public_key`32字节base64url。
- `root_certificate_der`base64url（解码≤2048字节）、`root_certificate_sha256`64hex、`server_name`由公钥派生并严格比对。
- `admission_secret`随机32字节、`expires_at`Unix秒、`candidates`最多8个、`granted_features=["diagnostic_echo"]`。
- URI前缀 `ornova://invite/v1#`，文件JSON≤16KiB、URI≤24KiB；拒绝重复/未知字段、坏候选与到期。移除旧 `suites`/密码套件协商；profile和ALPN固定，不自己协商密码学。
- 旧v0 URI/JSON一律 `unsupported_version`，用户提示“请在对端重新生成邀请”；不能在TLS失败后回退。

**首次登记状态机**

1. client从邀请/已有pin验证服务端root，使用只认证server的标准QUIC连接，ALPN `ornova-enroll/1`；server配置 `with_no_client_auth()`。
2. 首个双向stream使用u32大端长度+JSON，消息≤16KiB。请求 `EnrollRequest { context_id, admission_secret, client_identity_key, client_root_der, request_id }`。request_id为随机16字节业务幂等ID，不参与签名或派生。
3. server核对token和期限、root profile/SPKI、公钥与expected_peer；原子 `Available → Reserved(peer_key, root_hash, request_id)`。同登记连接只允许完全相同请求重取 `EnrollAccepted { context_id, request_id, next_alpn:"ornova/0.2" }`，其他请求拒绝。未持有token不得创建可信设备记录。
4. 在发送EnrollAccepted前切换Endpoint未来incoming的server config到仅信任该peer根的mTLS；将reserved期限固定为原邀请期限，不能靠重试延长。老连接仍限于登记用途；不得因配置切换把旧连接升级成已认证业务连接。
5. client保留同Endpoint/UDP端口，建立第二条ALPN `ornova/0.2`的完整mTLS连接。正式连接通过后才释放登记连接；不在EnrollAccepted后立即server.close导致应答丢失。若登记连接断开且状态已Reserved，不能重新开放邀请或静默换客户端根；明确失败后重新生成邀请。
6. 正式stream发送 `Authorize { context_id, admission_secret, session_id, requested_features }`；server从TLS上下文取得peer身份，核对grant/过期/撤销和预留身份，原子 `Reserved → Consumed`（trusted模式为Available→Consumed），响应 `Authorized { session_id, peer_device_id, granted_features }`。
7. server仅把正式连接交给accept；client仅收到Authorized后返回DirectSession。授权前所有应用数据拒绝；未知能力不扩大授权。
8. 原始同session重复业务Authorize不得创建第二个session。消费后任何新QUIC连接/重播旧token拒绝；连接断开不恢复邀请；重新listen生成全新context/token。并发请求必须只有一个胜者。

所有阶段禁0-RTT，client禁止resumption，server tickets=0。`with_no_client_auth()`只出现在明确隔离的登记配置，正式配置不得allow_unauthenticated，不用自定义verifier。

**授权后帧格式**：同一双向stream切换到u16大端长度+≤512字节诊断payload；空payload可保留现有API语义。先完整消费Authorized再切换解析状态。原engine Probe/Reply应用nonce保留；不新增HMAC/签名transcript、TLS exporter派生、加密包号或加密层重放表。

**退出条件**：首次分享一份邀请即可完成登记→双向TLS→业务echo；登记阶段不会产生connected；错误token不占用邀请；正确token抢占后只能绑定一个身份；错误客户端TLS私钥、缺证书、根与公钥不符均失败；两条真实QUIC连接并发使用同邀请仅一个正式session成功。

## T4. 同socket STUN与有界打洞

**文件范围**：Ornova `impl/src/stun.rs`、删除或替换 `punch.rs`为不含密码协议的候选编排模块；`transport/connect.rs/listener.rs`、对应网络测试。Onexus `server/src/dataplane.rs`保持标准STUN接口。

- 保留 `stun::{encode_binding_request,encode_binding_success,decode_binding_success,discover,binding_response}`；把通用socket错误处理移到明确的I/O helper，解除对旧wire.rs依赖。
- 新增 `stun::encode_binding_indication(transaction_id:[u8;12])->Vec<u8>`，采用RFC8489 type=0x0011/header/cookie/可选fingerprint，无MAC、无secret、无ACK；这是映射保活，不作为身份或可达证明。
- 先原始socket STUN发现，再移交 `Endpoint::new`。同一个socket不能同时跑STUN recv和Quinn recv。`discover`仅在listener首次激活Endpoint前可用，之后返回invalid_state；写明API时序。
- 协调双方收到已授权候选与角色后启动Quinn，不等待旧探测确认。可保留一个只发送的socket clone，在Quinn握手期间按250ms周期轮转最多4个候选，总≤10包/秒，≤8秒；不收包、不connect、不改变共享socket属性，WouldBlock按下次发送机会处理。成功/取消/到期立即丢弃clone。
- 手动直连无需indication；协调模式只有真实TLS+授权成功才报告连接。受限NAT预算耗尽返回punch_timeout；不宣称具备ICE，不自动增加中继。
- 客户端有限候选连接比赛：先确认TLS身份，再选一个获胜路径发送凭据；其他Connecting/Connection关闭，禁止同时发送一张邀请给多个授权请求。
- Quinn承担重传、ACK、路径验证和NAT rebinding；删掉 `PunchContext`、`probe`、`reply_for_invitation`等旧HMAC API及调用。原 `connect_socket/from_socket`继续接收已选路径和socket，文档更正为“候选地址不构成认证”。

官方依据：[Endpoint socket所有权](https://docs.rs/quinn/0.11.12/quinn/struct.Endpoint.html#method.new)、[RFC8489](https://www.rfc-editor.org/rfc/rfc8489.html)、[RFC9000](https://www.rfc-editor.org/rfc/rfc9000.html)。

**退出条件**：真实本地socket在STUN、登记连接、正式QUIC连接三个阶段端口不变；整个过程一个接收owner；代理丢最初两次某方向握手发送和部分indication仍可由QUIC恢复；相反方向同样验证。受限/黑洞路径返回有限超时，取消释放端口。没有旧PROBE_ACK/H1字节进入链路。

## T5. 引擎与配对信任兼容

**文件范围**

- `Chenova-Oreach/engine/core/src/{lib,lifecycle,session,error}.rs`；`mini-backend/src/lib.rs`；`ffi/src/lib.rs`仅必要映射。
- `engine/ci/{ffi_smoke,stage,check_static}.py`、core/ffi相关集成测试；Ornova CLI与package_dist。
- KMP `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/{ConnectionStore,ConnectionState}.kt`、新增 `PeerTrustRepository.kt`；App/连接UI仅配对确认和注入所需变化，复用现有SecretStore。

**要求**

- UniFFI `Engine::new/request/shutdown`和EnginePort不变；listen/connect/probe/status/disconnect/export_identity/backend操作继续可用。
- `listen`和`connect` JSON可选增加 `expected_peer_public_key`，base64url解码严格32字节；传到Ornova pin接口。成功connect/status增加 `peer_public_key`，其值取mTLS已认证根身份，不回显未验证邀请字段。
- `protocol="ornova/0.2"`、`transport="quic-v1"`；能力仍如实反映当前引擎实际接入，安全迁移不能把stun/media/tailscale未接入能力改成true。
- mini-backend通过Ornova Invitation解析期限，删除自写v0前缀解析；`copy_identity`改为共享材料的Identity::clone，避免为了复制对象反复导出私钥和重建运行期证书。无身份格式迁移，`identity-pkcs8`存储键不变。
- Worker同时持有取消句柄；disconnect/shutdown在join前调用cancel；connecting、enrolling、authorizing阶段都能取消。保持当前对外connecting状态即可，内部阶段不冒充connected。不得持有core worker mutex执行长时间网络等待。
- `listen`→`accept`交出session后drop mini不影响session的runtime；端口关闭后可重新listen；重复shutdown幂等；取消后不会由迟到结果重新发布connected。
- 配对信任存SecretStore，按后端profile/手动直连命名空间+device_id隔离，保存完整长期公钥；仅在认证成功且用户允许记住设备时记录。连接一个已选配对设备时，从该已选记录取得expected_peer，不得只按新邀请自报的新device_id查找并当作新设备绕过校验。已有身份不匹配必须明确identity_changed并要求重新配对，不能因新邀请自动覆盖。单次邀请可不持久保存。
- 495字节诊断文本与真实echo保持；`recv`后台可靠stream不能因UI轮询超时丢半帧。

**退出条件**：两Engine及实际生成UniFFI的双进程listen/connect/probe/disconnect通过；连接中/登记中/等待授权时取消≤1秒；重复连接和端口重开通过；已保存设备key换成不同key时在发送授权token前拒绝。

## T6. OpenAPI及两后端协调材料

**文件范围**

- `Chenova-Onexus/openapi.yaml`为单一正式契约，`webui/openapi.yaml`及`control2/contracts/openapi.planned.yaml`同步版本/未来字段说明。
- Rust `server/src/api/{sessions,snapshot,input,meta}.rs`、`store.rs`及必要的新数据库迁移。
- CF `cf-edge/src/{types,candidates,session-store,sessions,meta,validation}.ts`、`contract.json`及必要的新迁移。
- `tests/control_plane.py`、`cf-edge/test/{sessions,shared-contract}.spec.ts`等与此改动直接相关用例。

**确定契约变更**

1. `WireVersion`从ornova/0.1替换为ornova/0.2，meta公布新值，两实现拒绝旧协议；不新增自定义crypto suite列表。
2. 定义 `DeviceTransportIdentity`：`profile="quic-v1-x509/1"`、`root_certificate_der`（base64url，解码≤2048字节）、`root_certificate_sha256`（64hex）、`server_name`（≤253 ASCII字符）。严格未知字段拒绝；示例与长度限制同步。
3. `PublishCandidatesRequest`新增必需 `transport_identity`；`CandidateSet`响应保存并返回同字段。它与candidate_generation构成同一原子更新/幂等正文；同generation不同证书返回冲突，较新generation可以续发同身份根材料。
4. 后端按设备token、会话参与者、accepted状态、期限与撤销状态校验，仅允许写自己的字段；后端保存有界公开证书字节。客户端构建PeerTrust时把root SPKI和既有SessionPeer.identity_key核对，这是建立信任的必需步骤，不能仅比较随请求一起提交的hash。
5. accepted但某一端尚未发布transport_identity时，客户端继续协调；双方材料齐备后 `auth_mode=mtls`，直接mTLS再Authorize。协调模式无需第一条登记连接。增加 `engine/core/src/coordination.rs`封装T2的材料适配/同socket流程，由控制面集成测试调用；现有公开listen/connect操作继续满足手动直连，不要求为了此次迁移一次实现完整账号会话UI。对外是否公布backend协调能力按实际入口完成程度判定。
6. Admission保留现字段，调整说明为TLS后的业务token；同token HTTP重取不产生新消费权。接收端按session/context+双方TLS身份+批准grant持久于该listener原子消费；已消费context不能由协调重试重建新的可用listener。若进程重启恢复协调，先关闭旧协调session并申请新context；不要仅凭HTTP重新拉到旧token重新放行。
7. 候选transport仍为udp。账号、设备注册challenge和Ed25519注册proof不改输入格式，不新增自有TLS证明，也不上传任何私钥。
8. 契约变更保持旧数据库可升级：为候选公开identity新增字段/JSON成员，通过新migration处理，不能改已部署的0001假装完成升级。meta能力和实际两实现保持一致。

**退出条件**：两实现使用同一正负用例，含参与者越权、未批准/撤销/过期、同generation证书冲突、公开证书往返、端侧root公钥不匹配拒绝。完成一次控制面批准/候选交换→真实两端QUIC业务授权→echo集成。不能只让OpenAPI lint通过就宣告协调链路可用。

## T7. 删除旧安全实现与文档替代

**删除运行时代码与旧测试资产**

- `Chenova-Ornova/impl/src/{crypto,handshake,handshake_tests,replay,wire}.rs`，旧punch自定义HMAC内容。
- 删除对应 `lib.rs`公开模块、CipherState/SessionKeys/FinishCache/flight/replay bitmap/加密包序号与旧握手专用错误引用。
- `spec/vectors/v0.json`、`scripts/reference_vectors.py`不再属于当前验收和发布。可从当前树删除，Git历史保存；工作流删除该参考向量步骤及仅为它安装的Python cryptography依赖。
- `impl/tests/protocol.rs/network.rs`按新标准传输真实双端场景重写，保留仍适用的身份/邀请/STUN逻辑用例。不把H1–H4测试改名后沿用。

**更新文档与元数据**

- `Chenova-Ornova/spec/v0.md`顶部加“历史草案，已由D008与v0.2标准传输替代，禁止用于发布”并指向新 `spec/v0.2.md`；新文档写X.509 profile、ALPN、业务消息和信任/授权时序，引用RFC9000/9001，不再复制TLS内部密码推导。
- Ornova README/CHANGELOG/NOTICE、CLI help、package_dist协议字段；Oreach engine README和相关产物元数据同步。
- `control2/IMPLEMENTATION-CONTRACT.md`的模块/API、protocol、transport、依赖和握手依据改为新路线；`DECISIONS.md`保留D004历史并显式指向D008及实施决定；PLAN相关条目写“复用TLS1.3/QUIC”。
- `control2/tasks/{11-protocol-implement,21-protocol-review,31-protocol-fix}.md`及reports/05、11、21在页首标明旧安全协议部分被替代；保留历史证据，不能改写旧运行结果为新协议通过。其他匹配到的旧发布表述按实际用途更新，不修改无关历史记录。
- 同步 `control2/TODO.md`、`STATE.md`中的实际阶段。无需修改其他任务未完成代码来让总表变绿。

**静态退出检查**：对自有运行时代码搜索 `ornova/h1`、`ornova/h2`、`ornova/transcript`、`CipherState`、`SessionKeys`、`ReplayWindow`、`FinishCache`、`PROBE_ACK`、旧密码派生常量，确认没有残余调用；检查没有 `ServerCertVerified::assertion()` / 自定义verifier / `into_0rtt`新用法。成熟依赖内部与明确历史文档不作为误报。

## 最小云端测试和交付门槛

修改现有工作流 `Chenova-Ornova/.github/workflows/protocol-control2.yml`、`Chenova-Oreach/.github/workflows/engine-control2.yml`及受影响后端CI，避免另造一套发布链。

| 云端job | 必须验证 | 留存证据 |
|---|---|---|
| Linux lock/集成 | resolve统一serde；保存三仓lock；fmt/clippy；真实UDP上的QUIC双端；CLI双进程；两Engine与UniFFI双进程；T1–T6针对性用例 | Cargo.lock、metadata、依赖features、测试名/结果、提交SHA、CLI/FFI运行日志 |
| Windows x64 MSVC | 同lock；真实证书握手/PKCS8兼容/取消；release CLI与DLL；CLI/FFI双进程运行 | Windows产物、运行记录与SHA256SUMS |
| Android arm64 | NDK28.2.13676358/API24/cargo-ndk4.1.2；release cdylib/CLI（按现有工作流）；符号、UniFFI及16KiB ELF检查 | 构建产物、ELF/绑定检查 |
| Android arm64运行 | 云端可用arm64设备上导入旧PKCS8，完成首次登记/mTLS/echo/disconnect并与桌面互通 | 设备架构/API、双方版本、实际运行日志；无设备则单独标待验收，不用交叉构建冒充 |
| 两后端契约 | 新transport_identity发布/读取/冲突/权限/撤销；同一契约；一次真实协调连接 | CF/Rust对应结果与OpenAPI校验 |

网络用例集中覆盖以下实际行为，不重新测试成熟库内部原语：

- 正常首次邀请和已预信任双端，两种方式均只有TLS+Authorize之后connected；错误pin/SAN/root/EKU/有效期/客户端证书拒绝。
- 正常UTF-8和512字节帧、513字节拒绝；同一帧拆成多次stream写并跨一次recv超时后仍正确接收。
- 短accept轮询不重置握手/登记状态；分两次标准TLS连接使用同一个UDP端口；listener drop后session仍可echo。
- 可控UDP代理丢最初两次单向握手发送、丢部分indication、复制/篡改单个数据包：合法echo恢复，篡改不被应用接受、重复传输包不导致重复业务交付。代理按方向/次数控制，不依赖旧H2/H4字节布局。
- 两个客户端并发相同token：仅一个被预留/消费；同context跨新连接再用失败；授权响应后立即断开也不能复用。错误token不消费；登记只有root材料、未完成mTLS不得进入业务。
- connect/enroll/Authorize/accept/recv各阶段取消，1秒内释放等待和资源；端口可重新绑定，迟到事件不会重置connected。
- 0-RTT配置确实禁用；一端只支持旧ALPN/邀请则明确不支持，无旧安全协议回退。

执行顺序先Linux再平台；只在新的修改或失败有必要时重跑相关检查。只读本轮没有执行这些构建或测试。实施完成后以相应commit的云端结果验收，旧review21通过的密码向量不抵用。

## 完成定义

源码中旧自制安全协议被移除；公共同步API通过新QUIC通道真实工作；设备root→leaf、名称与mTLS身份绑定成立；单向邀请体验保留且一次消费可复现；取消和同socket生命周期正确；两后端协调契约与实现一致；Windows实际运行、Android目标构建和设备运行状态分别有证据；旧草稿清楚标为历史。Sunshine/Moonlight协议继续复用上游，不在本任务重写媒体、输入或密码协议。
