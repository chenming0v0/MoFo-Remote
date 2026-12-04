# 19 — 标准安全传输迁移评估

日期：2026-11-29。工作目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

**建议采用 Quinn 0.11.12 + rustls 0.23.46（ring）实现 QUIC v1 / TLS 1.3。Ornova 负责邀请、设备授权、候选地址、连接编排和应用消息；全部安全握手、传输密钥、包保护、重传、拥塞控制及传输层重复包处理交给成熟库。停止扩展旧 H1–H4，禁止回退旧协议。**

本报告按任务19及 D008 编写。已完整读取任务19、Ornova `spec/v0.md`、根目录 `PLAN.md`、D008，核对 Ornova 身份/邀请/握手/密码/重放/探测/传输实现、Oreach core/FFI/mini-backend 实际调用和 Onexus 契约。`PLAN.md` 位于根目录，不在 control2 下。本轮只写本报告及任务35；没有业务源码修改、编译、工作流触发、Git 写操作或子代理。

## 1. 现状与替换边界

| 现状证据（仓库相对路径） | 迁移决定 |
|---|---|
| `Chenova-Ornova/impl/src/handshake.rs` 自定义四报文、签名 transcript 和临时 X25519；`crypto.rs` 自定义 HKDF、nonce、AEAD；`replay.rs` 自定义64包窗口 | 整体删除运行时代码和公开导出；不能只把原语换成 ring 后保留组合 |
| `transport/connect.rs:43` 先等自定义 PROBE_ACK，再运行 H1；`listener.rs` 与 `session.rs` 维护 pending/FINISH缓存 | 替换成 Quinn Connecting/Connection；删除 flight 重传、FINISH缓存及自定义加密 PING/PONG |
| `punch.rs` 使用邀请 secret 做自定义 HMAC 探测，review21 F2 已复现阶段切换死锁 | 删除 PROBE/ACK 协议；持续 QUIC 握手承担路径成功判断；不执行任务31旧握手修补 |
| `identity.rs` 的 PKCS#8、Ed25519公钥与 device_id 已被引擎和 OpenAPI 使用 | 保留长期身份与 device_id 算法；标准 X.509 设备根证书使用该身份签发 |
| `stun.rs` 实现 RFC8489 Binding 子集；Onexus dataplane 直接复用 | 保留标准 STUN 编解码和已有接口；它不提供设备认证。移走对待删除 `wire::discard_receive_error` 的依赖 |
| Oreach `core/src/lifecycle.rs:22,66` 分别调用10秒 accept、8秒 connect；`Worker::stop` 先置取消标记再 join | 保留同步外观，新增可克隆取消句柄，使连接、认证和等待立即可取消 |
| `mini-backend/src/lib.rs:51` 硬编码邀请 v0；core/info、session及ffi_smoke硬编码 ornova/0.1 / ornova-udp | 一并迁移到新邀请和协议标识，不能只改协议 crate |
| Ornova serde=1.0.219/json=1.0.140 与 engine 1.0.229/1.0.154 冲突 | 统一到 serde=1.0.229、serde_json=1.0.154；review21 的云端依赖失败仍是必修项 |

D004中安全线协议部分已被D008撤销。后续修改文档时显式标记替代关系；旧审查中的 H2/H4 重传、短 accept 向量和 Clippy 结论只属于旧实现，不能继续当作新协议验收。

## 2. 为什么选 Quinn + rustls

| 方案 | 对当前工程的适配 | 决定 |
|---|---|---|
| Quinn + rustls TLS1.3 QUIC | Rust内部接入；已有UDP socket可移交；双向可靠stream和可选标准DATAGRAM；已有engine使用同版本rustls/rcgen/Tokio | 主路线 |
| 完整 WebRTC DataChannel，例如 libdatachannel | 成熟的 ICE/STUN/TURN + DTLS/SCTP，Windows/Android均有目标支持；需引入C/C++构建和SDP/ICE控制面，改变现有API更多 | 若未来需要浏览器互通或完整ICE，再独立引入整套成熟实现 |
| TCP + TLS1.3 | 成熟且便于控制流；不能直接承接现有UDP映射和打洞路径 | 不作为此次UDP迁移主线 |
| 单独DTLS，再自行补可靠传输和拥塞控制 | 仍会扩大自有网络协议实现 | 不采用 |
| 自定义Noise组合、另写TLS外密钥派生或“安全UDP” | 不满足用户禁止自研整套密码协议的要求 | 禁止 |

这是基于现有代码边界的工程选择。Quinn不自动提供ICE/TURN，也不能保证任意NAT可穿透；PLAN要求的受限NAT明确失败保持不变。[Quinn官方实现](https://github.com/quinn-rs/quinn)、[libdatachannel官方协议栈与平台说明](https://github.com/paullouisageneau/libdatachannel)。

## 3. 版本与官方源码核实

以下版本在2026-11-29通过 crates.io API核实存在且未撤回；核心crate源码归档已下载到本轮scratch核对API，未调用Cargo。各仓云端生成并提交锁文件后使用 `--locked`。

| 依赖 | 确定版本 / features | 官方来源 |
|---|---|---|
| quinn | `=0.11.12`，`default-features=false`，`runtime-tokio,rustls-ring,log,bloom` | [版本元数据](https://crates.io/api/v1/crates/quinn/0.11.12)、[Endpoint API](https://docs.rs/quinn/0.11.12/quinn/struct.Endpoint.html) |
| rustls | `=0.23.46`，`default-features=false`，`std,ring` | [版本](https://crates.io/api/v1/crates/rustls/0.23.46)、[源码](https://docs.rs/crate/rustls/0.23.46/source/) |
| rcgen | `=0.14.10`，`default-features=false`，`crypto,ring,pem` | [版本](https://crates.io/api/v1/crates/rcgen/0.14.10)、[证书签发示例](https://docs.rs/crate/rcgen/0.14.10/source/examples/sign-leaf-with-ca.rs) |
| tokio | `=1.54.1`，`rt,net,time,sync,macros` | [版本](https://crates.io/api/v1/crates/tokio/1.54.1) |
| x509-parser | `=0.18.1`，`default-features=false`，只解析标准证书与SPKI | [版本](https://crates.io/api/v1/crates/x509-parser/0.18.1) |
| time | `=0.3.55`，用于证书有效期 | [版本](https://crates.io/api/v1/crates/time/0.3.55) |
| serde / serde_json | `=1.0.229`（derive）/ `=1.0.154` | [serde](https://crates.io/api/v1/crates/serde/1.0.229)、[json](https://crates.io/api/v1/crates/serde_json/1.0.154) |
| 关键传递依赖，固定于云端lock | quinn-proto `0.11.19`、quinn-udp `0.5.16`、rustls-webpki `0.103.17`、ring `0.17.14` | [proto](https://crates.io/api/v1/crates/quinn-proto/0.11.19)、[udp](https://crates.io/api/v1/crates/quinn-udp/0.5.16)、[webpki](https://crates.io/api/v1/crates/rustls-webpki/0.103.17)、[ring](https://crates.io/api/v1/crates/ring/0.17.14) |

Quinn 0.11.12的manifest要求quinn-udp **0.5系列**，不能因0.6.3是注册表最新版就混用。本次proto/webpki版本满足Quinn/rustls的semver要求。最高已核对MSRV为1.88，低于工程既定Rust1.100.1；整图解析和平台链接仍以云端为准。仅为使用取消功能不需要新增tokio-util。

engine的HTTPS依赖可能通过feature合并启用TLS1.2；Ornova创建配置时必须显式 `.with_protocol_versions(&[&rustls::version::TLS13])`，不能依赖Cargo feature间接限制。显式传入 `Arc::new(rustls::crypto::ring::default_provider())`，不依赖进程级默认provider猜测。

删除Ornova直接依赖 `chacha20poly1305/hkdf/hmac/x25519-dalek`。保留 `ed25519-dalek/pkcs8/sha2/rand_core/zeroize/base64/crc32fast` 的身份、随机凭据、指纹、STUN用途；TLS内部同名算法依赖正常存在，不能用全局字符串扫描误删成熟库依赖。

## 4. 设备身份与证书：使用标准验证链

### 4.1 证书配置

采用两层X.509链：**每设备自签根证书 + 独立TLS叶证书**。

1. 长期Ed25519 PKCS#8继续存平台SecretStore，`device_id = SHA256("ornova/device/v0\0" || raw_public_key)`不变。根证书SPKI必须等于该32字节公钥，算法为RFC8410 Ed25519。它是设备自己的信任锚，不是全网CA。
2. 用rcgen从长期PKCS#8导入签名key，生成 `IsCa::Ca(BasicConstraints::Constrained(0))`、KeyCertSign/CrlSign的根证书；根subject按设备ID固定。设备身份存活期间不因TLS叶证书轮换更换device_id。
3. 为TLS叶证书生成**独立**Ed25519密钥，用设备根签发，`IsCa::ExplicitNoCa`、DigitalSignature、ServerAuth和ClientAuth；用标准证书链证明叶key属于该设备。叶密钥在当前Identity/Endpoint生命周期内持有，关闭后清理；无须新增长期私钥文件。
4. 设备名称由已有device_id本地计算：`d-<前32位hex>.<后32位hex>.devices.ornova.invalid`。64位hex不能放同一个DNS label（超过63字符）。叶证书SAN包含且只包含这个设备DNS名，不使用CN兜底。此名称只作TLS身份，不进行公网DNS解析，连接仍拨候选IP:port。
5. 根和叶的有效期分别建议10年与30天，签发起点回溯5分钟；持有者重启或接近叶到期时续发。已建立连接不因换证自动获得新授权。根证书时间作为本地导入策略检查；webpki不会把根证书有效期当作叶链验证的一部分。
6. `Identity::Clone`共享同一运行期证书材料；已有PEM导入导出格式和device_id保持稳定。根DER可在启动时重建，身份连续性以长期公钥为准；根DER指纹只用于核对某次邀请携带的具体证书，不能把根重签误报为长期身份换钥。

rcgen 0.14.10提供 `KeyPair::from_pkcs8_der_and_sign_algo(&PrivatePkcs8KeyDer, &PKCS_ED25519)`、`CertificateParams::self_signed`、`Issuer::new`、`CertificateParams::signed_by`。rcgen和rustls的ring签名实现均调用ring的PKCS#8解析，支持现有Ed25519材料；云端需用现有格式的实际fixture验证往返，禁止自己拼ASN.1。[rcgen KeyPair](https://docs.rs/rcgen/0.14.10/rcgen/struct.KeyPair.html)、[rustls ring签名源码](https://docs.rs/crate/rustls/0.23.46/source/src/crypto/ring/sign.rs)。

### 4.2 为什么不采用自签叶直接pin

Quinn示例展示过将自签证书加入roots的便捷写法；本次所核对的webpki文档明确不将“把同一end-entity重新作为anchor”作为受支持的自签链验证方式。故不照抄该示例构建设备信任，采用真正的root→leaf链；这也便于叶密钥轮换。[webpki信任锚文档](https://docs.rs/rustls-webpki/0.103.17/webpki/fn.anchor_from_trusted_cert.html)。

`RootCertStore::add`只提取信任锚，不意味着“这个网络发来的根已经可信”。必须先从用户交换的新邀请、已保存设备公钥或已认证协调记录取得预期身份，核对root SPKI/指纹/本地派生名称后再加入仅包含该设备根的roots。不能从连接失败时收到的任意证书自动补roots。

### 4.3 标准验证器与名称绑定

- 控制端：`ClientConfig::builder_with_provider(...).with_protocol_versions(TLS13).with_root_certificates(peer_roots)`，随后 `with_client_auth_cert(local_leaf_chain, local_leaf_key)`。`Endpoint::connect_with(config, peer_addr, expected_device_dns)`完成标准链、有效期、ServerAuth、名称和TLS CertificateVerify验证。
- 被控端：`WebPkiClientVerifier::builder_with_provider(peer_roots.into(), provider).build()`，`ServerConfig::with_client_cert_verifier(...).with_single_cert(...)`。不调用 `allow_unauthenticated()`。
- 客户端证书验证本身不检查“客户端DNS名”。TLS成功后取 `Connection::peer_identity()` 的 `Vec<CertificateDer<'static>>`，调用 `rustls::server::ParsedCertificate::try_from` 和 `rustls::client::verify_server_name` 校验该叶SAN为预期设备名，再执行设备授权。不是自行实现验证trait。
- mTLS配置一次只信任此会话已选定的设备根；`peer_device_id()`来自该已验证根的长期公钥，不能对临时叶SPKI计算device_id。
- pin和名称验证是同时成立的条件，不能相互替代。HTTPS后端URL名称、后端证书pin与P2P设备信任分开保存；不把 `engine/core/src/trust.rs` 的自定义HTTPS verifier复制进Ornova。

[WebPkiServerVerifier](https://docs.rs/rustls/0.23.46/rustls/client/struct.WebPkiServerVerifier.html)、[WebPkiClientVerifier](https://docs.rs/rustls/0.23.46/rustls/server/struct.WebPkiClientVerifier.html)、[名称检查API](https://docs.rs/rustls/0.23.46/rustls/client/fn.verify_server_name.html)。

### 4.4 首次邀请尚不知道客户端证书，怎样保持现有单向邀请体验

保留 `listen → 分享邀请 → connect`；首次连接内部经历**登记连接、正式连接**两个独立标准QUIC/TLS连接。无需用户交换第二份文件，也不新增密码握手flight。

1. 邀请v1携带被控端长期公钥、根DER及根SHA256、context、随机32字节admission_secret、到期、候选、profile。客户端先验证邀请内部一致性及已保存公钥pin，再用默认验证器认证服务端。
2. 首次登记ALPN为 `ornova-enroll/1`。服务端用明确的 `with_no_client_auth()`，仅接受受TLS保护的 `EnrollRequest { context_id, admission_secret, client_identity_key, client_root_der, request_id }`。这是凭邀请token登记业务。此连接没有已认证的客户端设备身份，禁止提供probe、输入、媒体或返回connected。
3. 检查token、期限、root SPKI与申报公钥/可选expected_peer一致，原子将邀请状态 `Available → Reserved(client_key, root_digest, request_id)`。已预留后只允许同一登记请求幂等返回；不能换公钥重占，不能超时恢复成Available。登记失败后用户可新开listen。
4. 将该listener的新入站配置切换为mTLS的 `ornova/0.2`；服务端root集合只含所登记设备根，再返回 `EnrollAccepted`。旧登记连接有独立配置，已有连接不会因 `set_server_config` 自动变为mTLS；它仍只允许同请求重取结果。
5. 客户端保留Endpoint和同一UDP端口，发起第二条 `ornova/0.2` QUIC连接；使用自己的leaf证书。服务端通过标准mTLS和SAN校验确认叶key由登记的长期身份签发。
6. 在正式连接首个双向stream交换 `Authorize { context_id, admission_secret, session_id, requested_features }`。服务端核对状态、双方身份、期限与授权范围后，原子 `Reserved → Consumed`，响应 `Authorized { session_id, peer_device_id, granted_features }`。客户端收到该响应后，`connect()`才返回；服务端只把这个正式连接交给 `accept()`。

`EnrollAccepted`等待超时不恢复邀请；`Authorized`发出后连接中断也不重新发行。可靠stream负责连接内响应重传，应用无需复制旧H4缓存。一次邀请只准产生一个正式业务会话。预留和消费存listener统一状态，不属于任何一次 `accept(timeout)`局部变量。进程重启后旧listener/context失效，不恢复旧邀请。

已通过协调器获得双方根证书，或调用新 `bind_trusted/from_socket_trusted` 时，可直接mTLS后Authorize，省掉登记连接。现有 `bind_pinned` 只有公钥，没有证书；仍走受限登记收取匹配该公钥的root。首连用户主动导入邀请即明确接受其身份材料；后续连接必须传保存的公钥，不静默覆盖。单向邀请仍是bearer授权，拿到邀请的人可尝试占用它，与现有产品语义一致。

### 4.5 为什么不选RFC7250原始公钥

rustls 0.23.46确实实现TLS1.3原始公钥，并导出 `AlwaysResolvesClientRawPublicKeys` / `AlwaysResolvesServerRawPublicKeys`。但核对该版本导出与测试后，没有可直接承担设备pin策略的内置RPK受信列表验证器；需要实现danger验证trait及原始公钥签名校验路径。故本次采用X.509默认验证器，避免为了少一张证书又引入自定义验证器。[rustls功能说明](https://docs.rs/crate/rustls/0.23.46/source/src/manual/features.rs)、[原始公钥resolver](https://docs.rs/rustls/0.23.46/rustls/server/struct.AlwaysResolvesServerRawPublicKeys.html)。

## 5. 同socket、STUN和打洞

已核实的签名：

```rust
quinn::Endpoint::new(
    quinn::EndpointConfig,
    Option<quinn::ServerConfig>,
    std::net::UdpSocket,
    Arc<dyn quinn::Runtime>,
) -> std::io::Result<quinn::Endpoint>
```

调用使用 `Arc::new(quinn::TokioRuntime)`，在持续运行的Tokio运行期内创建。`new_with_abstract_socket(..., Arc<dyn AsyncUdpSocket>, ...)`也存在，但此次最小迁移不需要自写UDP复用器。[准确版本源码](https://docs.rs/crate/quinn/0.11.12/source/src/endpoint.rs)。

确定流程：

1. 原始UDP socket绑定一次，保持未connect状态；在Quinn接管前串行做STUN Binding，校验响应来源和事务ID，发布host/srflx候选。
2. 手动LAN/公网直连直接移交Quinn并connect，不再先要求PROBE_ACK。协调打洞由HTTPS交换两端候选和角色后，监听侧就绪；两端向已授权候选有界发送标准STUN Binding Indication（0x0011，仅保持/打开NAT映射，无secret、无ACK、无可信判断）。
3. 首次发送后立即把原socket移交Endpoint。为在握手期间持续打开反向映射，可在移交前保留一个**只发送**的socket clone（同一个OS socket），每250ms向最多4个已授权候选轮转发送indication、总计最多10包/秒、最长8秒。Quinn是唯一接收者；clone禁止recv、connect或修改超时/阻塞属性。收到indication无需应用应答；它丢失不阻止QUIC进展。
4. 客户端对有限候选启动正常QUIC连接，首个TLS验证通过的路径获选，关闭其余连接后才发送登记/授权凭据。服务端持续accept；只有标准握手加业务授权完成才确认路径成功。不能先等双方探测成功再进入QUIC，也不能依赖固定300ms排空时间。
5. STUN收包与Quinn收包不能通过两个clone并发竞争。`DirectListener::discover`保留签名，但必须在首次accept激活Endpoint前调用，启动后返回明确 `invalid_state`。STUN映射如已过候选有效期，在接管前重新发现；运行期动态STUN/ICE不在此次实现内。
6. 默认启用Quinn经过验证的NAT rebinding/路径迁移；不再用旧固定source tuple丢包规则。主动跨地址切换及ICE需要后续明确功能，不自行补路径认证。

标准STUN不是ICE，也不证明设备身份；这里的indication仅服务有界NAT映射操作。无法穿透按既定预算返回 `punch_timeout`；无静默中继。[RFC8489](https://www.rfc-editor.org/rfc/rfc8489.html)、[Quinn迁移配置](https://docs.rs/quinn/0.11.12/quinn/struct.ServerConfig.html#method.migration)。

review21 F2验收应改为：双端始终在QUIC就绪状态，代理丢掉最初两次单向服务器握手发送及若干indication，最终应通过标准重传完成连接和echo；不保留或修复旧ACK格式。

## 6. 应用消息与同步API

- 新协议标识/正式ALPN：`ornova/0.2`；邀请 `ornova://invite/v1#...` / `ornova.invite.v1`；新transport值 `quic-v1`。旧邀请返回 `unsupported_version` 并提示重新生成，不能探测失败回退H1–H4。
- Quinn crypto适配器使用 `quinn::crypto::rustls::{QuicClientConfig, QuicServerConfig}::try_from`，保留ring默认安全套件，确保QUIC Initial所需AES128-GCM可用，不自行设置key schedule。
- 两个ALPN均禁0-RTT：client `enable_early_data=false`、`resumption=Resumption::disabled()`；server `max_early_data_size=0`、`send_tls13_tickets=0`。不调用 `into_0rtt`，不读取TLS exporter另派生密钥。业务授权仅在TLS握手完成后。[RFC9001 §9.2](https://www.rfc-editor.org/rfc/rfc9001.html#section-9.2)。
- 登记/授权使用首个双向stream：u32大端长度 + UTF-8 JSON，单消息最多16KiB；字段严格校验。正式授权后同一stream转入u16大端长度 + 原诊断字节，payload仍≤512，原有17字节kind/nonce和495字节文本不变。该nonce仅用于匹配应用响应，不参与加密。
- `send/recv`签名保持，内部变为可靠有序stream。暂不启用DATAGRAM；未来媒体数据可使用RFC9221 DATAGRAM保留丢包语义，禁止把所有实时媒体强塞进同一可靠stream。[RFC9221](https://www.rfc-editor.org/rfc/rfc9221.html)。
- 运行期保留一个专用线程持续drive current-thread Tokio runtime，命令/事件有界；endpoint/连接引用的生命周期由runtime owner共享管理，listener drop不得关掉已移交session。`send`的成功表示帧已被流写入接受，远端业务完成仍看probe响应；写入预算超时关闭该流/连接，不能截断帧后继续发送下一帧。
- `recv(timeout)`超时只停止等事件，不中断后台读帧；`accept(timeout)`同理。Quinn `read_exact`不是cancel-safe，不能每200ms取消后从帧头重读，否则半帧会错位。runtime后台保持解析状态。[RecvStream](https://docs.rs/quinn/0.11.12/quinn/struct.RecvStream.html#method.read_exact)。
- keepalive=15秒、idle=60秒；总会话1小时可保留为业务政策。删除自定义2^32包计数/nonce寿命逻辑。初版单连接最多1个双向应用stream、0个uni stream，有界窗口/队列；预授权最多4条连接、每次最多16KiB消息，期限受总connect预算限制。
- 新增 `CancelHandle::cancel()`、listener/session `cancel_handle()` 和 `connect_cancellable(..., cancel)`；通过watch通知唤醒运行期，关闭本操作的Connection/Endpoint并回收任务。停止目标≤500ms（CI允许≤1秒）；保留旧connect便利接口。取消、授权拒绝、超时要归一为现有稳定错误或明确新增 `cancelled/invitation_used/invalid_state`，FFI不能变成成功。

## 7. OpenAPI与应用的最小协作改动

### 保持

账号/设备Bearer、Ed25519公钥、device_id、注册challenge及现有签名输入、挑战一次消费、同账号会话批准、候选generation/TTL、邮箱事件、HTTPS部署模式全部保留。注册proof是TLS内应用层的设备所有权证明，不是P2P密钥交换；无需因为删除H1–H4重做注册系统。Onexus不接收设备私钥、TLS叶私钥或传输会话密钥。

### 具体增补

1. `WireVersion` / meta / 两端实现改成 `ornova/0.2`，不再宣告支持0.1；candidate.transport仍为udp，不能混写成QUIC的ALPN。
2. 新增 `DeviceTransportIdentity { profile: "quic-v1-x509/1", root_certificate_der: base64url, root_certificate_sha256: hex64, server_name: string }`。DER≤2048字节；后端只保管有界公开证书，不执行TLS验证。**端侧必须**核对DER hash、root SPKI=既有SessionPeer.identity_key、公钥派生device_id、派生server_name及证书profile后才受信。
3. 最小增量放在现有 `PublishCandidatesRequest.transport_identity` 和响应 `CandidateSet.transport_identity`；由设备token限制只能更新自己那一端，与本次candidate_generation一起原子保存。accepted刚发生但双方尚未发布identity时保持coordinating；两边材料齐备才构建mTLS。无需给账号注册新增证书字段或改变注册challenge原文。
4. `Admission`保留context_id/admission_secret/expires_at，描述改为“标准TLS建立后发送的业务授权凭据”；后端重取同一token不重新授予一次性使用权。接收端按session/context/双方已认证身份/已批准grant原子消费。旧描述中的X25519和“双方自有签名”删除。
5. CF与Rust同时更新严格字段白名单、候选存储快照、shared-contract数据、OpenAPI示例、webui契约副本。设备公钥仍为不可原地更新；证书轮换同公钥可更新候选identity，不覆盖已保存不同公钥pin。
6. Oreach `listen/connect`请求新增可选 `expected_peer_public_key`（32字节base64url），传入 `bind_pinned/connect_pinned`；成功状态增加已认证 `peer_public_key` 供配对存储。新增本地 `PeerTrustRepository`复用SecretStore，按服务器profile+device_id隔离，独立于HTTPS后端证书pin。新设备按用户导入邀请信任；已有设备换钥必须重新确认，不能自动覆盖。
7. UniFFI方法签名和EnginePort操作名不变；mini-backend使用 `Invitation::from_uri(...).expires_at()`，删除自己拆v0 URI的解析，复制Identity改用共享证书材料的Clone。info/protocol、connected/transport、CLI/打包元数据及ffi_smoke期望同步更新。
8. 新增 `Identity::transport_identity()`导出公开证书元数据；协调适配器从已批准SessionPeer公钥和CandidateSet根证书构造PeerTrust，再用已有 `Invitation::from_json`验证本次业务context/token/候选。target调用 `from_socket_trusted`、initiator调用 `connect_socket_cancellable`，明确固定角色。当前手动直连入口保持；协调适配器先通过控制面集成测试，完整账号会话UI按原路线接入。

## 8. Sunshine / Moonlight保持上游协议

继续使用GameStream配对、HTTPS/RTSP控制、媒体流、输入消息及现有协商加密。外层只提供授权后的网络隧道：TCP通道映射到独立QUIC stream，UDP通道按后续独立设计映射标准QUIC DATAGRAM，或者走已选Tailnet路径。保留上游PIN配对和加密，不从Ornova身份密钥推导GameStream密钥，不重写编解码/输入协议。

媒体接入时必须尊重 `max_datagram_size()` 和上游实际包尺寸；此次512字节诊断上限不是媒体MTU。需要分片时优先使用现成隧道协议或调整上游已支持的包尺寸，不在任务35顺手造媒体分片与重传。当前 `media_host/media_client/tailscale=false`保持真实，任务35完成只表示安全传输替换，不表示PLAN M2–M4已完成。[Moonlight RTSP实现](https://github.com/moonlight-stream/moonlight-common-c/blob/master/src/RtspConnection.c)、[上游加密能力协商](https://github.com/moonlight-stream/moonlight-common-c/blob/master/src/SdpGenerator.c)。

## 9. Windows / Android与云端最小验收

ring含C/汇编，不是纯Rust无工具链依赖；其0.17.14 crates.io归档带预生成汇编/Windows对象，现有Windows MSVC runner及Android NDK clang可沿用。quinn-udp 0.5.16源码具有Windows专用收发及Android unix分支。使用原生windows-2022构建x86_64-pc-windows-msvc；Android在ubuntu使用NDK28.2.13676358、API24、aarch64-linux-android、cargo-ndk4.1.2及现有16KiB ELF检查；不新增本地构建。[ring build.rs](https://docs.rs/crate/ring/0.17.14/source/build.rs)、[quinn-udp平台实现](https://docs.rs/crate/quinn-udp/0.5.16/source/src/)。

最小云端验证分三组：

1. **Linux真实双端+集成**：统一依赖、保存lock与metadata；真实QUIC双端与两个独立CLI进程；真实双Engine和生成UniFFI后的双进程；保留STUN IPv4/IPv6及同socket本地端口断言。一次运行覆盖丢包代理、登记→mTLS→授权、错误root/SAN/过期叶、缺客户端证书、错误pin、未授权流量、并发双消费、短accept/recv半帧及取消。
2. **Windows native**：同一lock，实际握手/身份PKCS#8导入与CLI/FFI双进程，release DLL/CLI运行；避免只编译不运行遗漏ring目标集成问题。
3. **Android arm64**：同一lock，NDK release链接、符号/UniFFI/ELF16KiB检查；运行验收在云端可用arm64设备上导入旧PKCS#8并与桌面QUIC端echo。若只有交叉构建记录，交付状态明确写“已构建，设备互通待验收”，不能写Android已运行通过。可用x86_64模拟器作补充，不替代arm64目标运行记录。

后端仅重跑修改涉及的契约和候选发布/读取/鉴权/一次授权用例。无需重测成熟库内部HKDF/AEAD向量，也不对旧H1–H4继续投入验证。云端失败必须定位新迁移事实；不得为通过测试禁用证书验证。

## 10. 后续实施顺序及验收结论

依序执行：依赖与证书profile → Quinn runtime和直连 → 受限登记/mTLS/一次授权 → 同socket与取消 → engine/配对存储/OpenAPI → 删除旧模块与文档替代 → 云端目标测试。详细文件范围、建议API与退出条件见 [任务35](../tasks/35-standard-transport-implement.md)。

本轮证据足以确定迁移路线、实际存在的版本/API及必要兼容改动。尚待实施阶段云端证明的是新完整链路的编译和运行，尤其首次登记后配置切换、取消资源回收、Android真实互通。**当前仍运行旧源码；此次报告不能作为安全传输已迁移或可以发布的证明。**

复核材料：`C:/Users/HEI/.fastctx/world/conversations/codex-60d5e1f8/scratch/` 下 `*-registry.json`、`upstream/`、`upstream-api-evidence.json`、`source-before.json`。其中API静态断言覆盖6份上游文件；证书名称检查确认DNS各label长度均≤63。正式依据采用上列版本化官方链接，scratch只是本轮可复核副本。68个基线文件复核时仅DECISIONS.md出现并行追加D009，D008未变；本轮未写该文件，已保留其变更。
