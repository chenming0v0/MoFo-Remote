# 48 — 标准传输独立审查

日期：2026-11-29。审查根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

结论：**发现两个 P2 生命周期问题，建议修复后验收；本轮源码审查未发现长期身份认证绕过、登记连接获得业务权限或邀请重复消费路径。** 已执行源码约束下的 Python 复现和现有静态检查；真实 Rust/QUIC 复现已提供，待主代理在云端执行。

## 读取版本与工作区

- 完整阅读任务48、任务35实施书、35执行范围、35实施报告、19标准传输报告及 Ornova `spec/v0.2.md`；逐文件阅读当前 transport、identity、invite、candidates、STUN，以及 Oreach core/mini-backend/ffi 相关实现、变更和测试。
- 起始 Ornova：`e64dd0bf803bb4d15bf40ad767e3a19cbd60e66e`；审查中推进到 `dbc214508386fbac07ca700ad0ad2f8ccc8cddbe`。已完整核对增量：新增 Cargo.lock，listener.rs:282 增加 `Result<Established>` 类型标注，行为未变。报告中的 Ornova 行号对应 dbc2145，工作区干净。
- 起始 Oreach：`d3b5e4aceb7e1f801dd7858acc4499f05f579588`；收尾读取为 `82d515b311cefd4a5aa6423ca0612703a963796a`。其 engine 已固定 Ornova dbc2145。任务49并行修改 core/Cargo.toml、backend.rs、coordination.rs 并新增 control_plane；已复读这三份文件的增量，coordination 从内联 HashSet 插入改为 `claim()`，保留同一 mutex 的一次领取语义。正在编写的控制面与 UI 全量验收属于各自任务，本报告不将其计入任务35通过项。
- 根仓读取 HEAD：`31b7d1b5f24e330379421ddd00131e4f73c29666`；存在控制文档、design-preview 和子仓并行改动。Oreach 存在 UI/控制面改动和媒体文件。详细状态保存于 scratch 的 `review_final_state.json`，时间 `2026-11-29T07:12:39Z`。报告落盘后最终核验时 Oreach HEAD 未变，owner又修改 core/src/lib.rs 并新增 devices.rs、routes.rs、tunnel.rs；这些进行中的集成不是本报告的验收快照。两项发现对应的 Ornova 文件哈希均未变化，相关 lifecycle/session/mini/ffi 仍与已读取版本一致。
- 本轮仅写本报告及当前会话 scratch。所有 shell 均由 fastctx 执行；没有业务源码修改、Git 写入、本地编译、Rust 测试、联系或派出代理。

scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-20372f8b/scratch/`。

## 问题（按严重度）

### F1 [P2] 预留/消费后的连接失败被吞掉，监听端继续显示可等待

**主位置：** [listener.rs:258](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/listener.rs:258>)。

相关路径：

- [admission.rs:104](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/admission.rs:104>)：登记成功原子转为 Reserved，其他登记请求不能重新占用。
- [listener.rs:287](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/listener.rs:287>)：先 consume，再写 Authorized；写入失败关闭该连接。
- [listener.rs:307](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/listener.rs:307>)：登记循环遇到连接关闭返回错误。
- [Oreach lifecycle.rs:22](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/lifecycle.rs:22>)：反复 accept；Timeout 不更新 listening 状态。

**实际触发：** 分享邀请后，客户端已经收到 EnrollAccepted，但在第二条 mTLS 完成前按取消或退出。登记已经绑定该身份，客户端重新调用默认 connect 仍尝试登记 ALPN，而监听器已切成正式 mTLS。接收端的原登记任务返回错误，`listen()` 只处理 `Some(Ok(Ok(established)))`，其余结果全部忽略。没有正在完成的正式连接时，接收端继续短轮询到原邀请期限（默认最长600秒），无法及时提示重新生成邀请。

另一个相同根因的确定分支：mTLS Authorize 已被消费，随后 Authorized 写失败。状态已经是 Consumed，后续 incoming 全部 refuse，但 ready 队列仍没有终止错误，accept 继续等待。真实网络中的中途断开可触发写失败；云端复现用1字节接收窗口稳定制造部分写超时。

**影响：** 不会重新授予消费权，但用户看到 listening，手里的邀请已经无法通过正常首连流程再次使用。Oreach 无法据此及时进入 failed 并要求重新监听。

**复现证据：** `reproduce_static.py` 校验实际源码分支后执行状态模型，得到 Reserved/Consumed 仍保留、失败没有 ready 事件、外层 accept 继续 Timeout。它是控制流模型，不是运行 Rust 的网络结果。`review48.rs` 提供两个真实 QUIC 回归用例：

1. `reserved_invitation_disconnect_must_be_reported_to_accept`：完成登记后关闭连接；基线预期2秒 accept 返回 Timeout，测试要求及时失败。
2. `consumed_invitation_failed_authorized_write_must_be_reported`：trusted mTLS 接收窗口仅1字节，发送合法 Authorize 后不读取响应；写预算3秒结束，基线仍等满5秒 accept；测试要求在4.5秒内收到终止错误。

**建议：** 保持 Reserved/Consumed 不回滚，区分可忽略的未授权探测失败与已经拥有邀请的终止失败。记录登记任务身份及是否仍有正式授权任务可完成；确认无完成路径时将错误交给 ready，结束监听并释放 Endpoint。Consumed 后 Authorized 写失败可直接结束。不要把任意失败连接都当作终止条件，也不要在仍进行 mTLS 时因旧登记连接关闭而误杀成功路径。

### F2 [P2] CancelHandle 无法取消已开始的 STUN discover

**主位置：** [listener.rs:153](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/listener.rs:153>)。

相关路径：[stun.rs:187](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/stun.rs:187>)、[stun.rs:193](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/stun.rs:193>)。

**实际触发：** 使用同 socket STUN API，服务器无响应，另一个线程调用 listener.cancel_handle().cancel()。discover 仅在进入前检查一次取消；`stun::discover` 和其循环没有取消信号，阻塞 recv 会持续执行重传与剩余预算。默认预算39.5秒，最后返回 StunTimeout，而不是 Cancelled。持有 listener 的调用线程和 UDP socket 要等 discover 返回后才能由调用方关闭/销毁。

**影响范围：** 同 socket 发现公共 API 与后续协调调用。当前手动 Engine listen/connect 没有调用 discover，其取消路径不受此问题影响。不是资源永久泄漏，是可复现的长时间取消失效。

**复现证据：** `reproduce_static.py` 从源码提取发送时刻和默认预算，确认没有循环内取消检查；虚拟时间给出第50ms取消后还等待39,450ms。另按相同循环执行 Python 本地 UDP 黑洞复现，1.8秒预算在取消后实测约1,813ms才返回 DiscoveryDeadline。该结果验证 Python 同构控制流，不作为 Rust 实测时延。云端 `discover_cancellation_must_return_within_one_second_and_release_socket` 直接调用当前 Rust API，在第一包已发出后取消，要求1秒内返回 Cancelled并可重绑端口。

**建议：** 给 listener 使用的发现路径增加取消参数/内部可取消 helper，保留既有 `stun::discover` 包装兼容；短而有界的 socket 等待间隔检查取消，退出仍恢复原 read_timeout。取消后的成功收包也应在返回前检查信号。不要并发启动 Quinn 与 STUN 接收来绕过等待。

## 源码审查通过项

以下表示源码与官方 API 语义吻合，网络运行仍由云端证据确认。

| 项目 | 已核对的实现与结论 |
|---|---|
| 密码边界 | `impl/src/transport/tls.rs:99–162` 显式 ring、TLS13、正式 WebPkiClientVerifier，登记使用独立 no-client-auth 配置；客户端 resumption/early-data 和服务端 tickets/early-data 均关闭。旧 H1–H4、AEAD 封装、派生与重放模块已删除，无恢复旧协议的调用。 |
| 长期身份绑定 | `identity.rs:57–79` 保持长期 key/device_id，Clone共享 TLS 缓存；`tls.rs:23–70` 由长期 Ed25519根签独立随机叶；`peer.rs:24–91` 核对元数据 hash、派生名、SPKI、CA用途和有效期后加入单一根。成功 peer key 来自该已选根，不取 JSON 的未验证叶身份。 |
| 双向名称/私钥证明 | 客户端默认服务端校验器检查链与SAN；服务端在 mTLS 后 `tls.rs:164–173` 用 ParsedCertificate/verify_server_name 校验客户端SAN。rustls CertifiedKey::from_der 检查证书与私钥一致，TLS CertificateVerify仍由标准栈执行。 |
| PKCS#8与换叶 | rcgen0.14.10调用 ring0.17.14的 `from_pkcs8_maybe_unchecked`，接受PKCS#8 v1/v2，v2核对公私钥一致。恢复同长期身份时新根DER可不同，根subject/SPKI及叶签发者仍一致；本地换叶保留缓存根。十年根轮换没有作为本轮现实故障上报。 |
| 一次授权 | `admission.rs:76–138` 校验token、期限、root、pin与严格grant；reserve/consume受同一 mutex保护。幂等条件含相同请求与登记connection id；错误token不修改状态；正式consume检查既有peer/root并不可回退。F1涉及失败可见性，不否定一次消费。 |
| 登记隔离 | `listener.rs:275–314` 每条 incoming 固定验证配置；无peer分支只能读 EnrollRequest，不返回 Established。默认客户端第二次连接仍使用同Endpoint，正式 Authorized读取完整后才返回session。 |
| 候选同socket | `connect.rs:206–235` 首个TLS成功后abort并join剩余候选，完成的其他Connection显式close，尚未完成的Connecting drop由Quinn关闭。授权凭据只发给获胜连接。`candidates.rs:8–23` clone只send_to，250ms轮转，最多4候选/32包；Quinn是接管后的唯一UDP读者。 |
| 半帧/回压 | `session.rs:123–151` reader/writer长寿命future，外层recv超时只轮询events；read_exact不会因短recv超时重新从头开始。64条事件队列用await回压；512字节上限和16KiB控制帧在分配前检查。write_all超时导致退出serve/关闭连接，不接着写下一帧。 |
| runtime与所有权 | `runtime.rs:61–90` 操作与serve都能被watch取消，endpoint关闭排空150ms，owner等完成800ms；listener成功移交owner后drop不取消session。Engine connect与backend长等待不持worker mutex，Worker先取消再等线程，完成后disconnect最终发布idle。恶意/系统调度停顿下硬实时上界仍需运行证据，未以理论调度问题列缺陷。 |
| 同步兼容 | mini用Invitation解析期限和Identity::clone，FFI new/request/shutdown签名及code/detail保持。connect/status新增认证后的peer_public_key、protocol、transport；495字节诊断payload仍由应用nonce关联。 |
| 协调上下文 | 起始实现的ContextRegistry在同mutex下插入context；收尾未提交改动改用claim，仍保持同实例重复拒绝。每控制面会话维持同registry、撤销与参与者检查属于调用方契约，需要任务49集成验证。 |

## 官方版本源码核对

已直接读取任务19下载的官方 crates 源码：

`C:/Users/HEI/.fastctx/world/conversations/codex-60d5e1f8/scratch/upstream/`

| 官方源码 | 本次核对位置和含义 |
|---|---|
| quinn0.11.12 | `src/endpoint.rs:119,208,275,299`：接管std UDP、显式client config、切server config、关闭；`incoming.rs:35`：每连接accept_with；`runtime/tokio.rs:30`：Tokio从同socket接管。 |
| quinn0.11.12 | `recv_stream.rs:86`：read_exact非cancel-safe；`send_stream.rs:63–77`：write_all可能已写前缀；`connection.rs:404–430`：close立即终止，不保证最后应用字节交付；`connection.rs:946–960`：最后ConnectionRef drop触发隐式关闭。 |
| quinn-proto0.11.19 | `src/crypto/rustls.rs:384,492`：两个TryFrom支持现有配置；转换查Initial所需套件，保留调用方配置。`config/transport.rs`：stream窗口、send_window、禁DATAGRAM的API有效。 |
| rustls0.23.46 | `src/client/builder.rs:146`、`server/builder.rs:65`、`crypto/signer.rs:159–198`：证书配置和keys_match；`webpki/server_verifier.rs:263–276`、`client_verifier.rs:385–396`：标准链、用途、名称；`webpki/verify.rs:47,138`：额外客户端名校验API。 |
| rcgen0.14.10 | `src/key_pair.rs:232–240`：导入Ed25519 PKCS#8；`certificate.rs:140,154`：标准signed_by/self_signed；`lib.rs:205`：Issuer::new。 |
| ring0.17.14 / webpki0.103.17 | `ring/src/ec/curve25519/ed25519/signing.rs:111–123`支持v1/v2；`rustls-webpki/src/trust_anchor.rs:9–45`提取已信任根，根自签不是额外信任来源。未把“不另验根自签”误报为可伪造长期身份。 |

Tokio1.54.1另核对本机已缓存官方源码 `C:/Users/HEI/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/tokio-1.54.1/src/task/join_set.rs:459–465`：abort_all不移除任务，connect实现随后join排空与此契合。

版本化官方入口：[Quinn](https://docs.rs/crate/quinn/0.11.12/source/)、[rustls](https://docs.rs/crate/rustls/0.23.46/source/)、[rcgen](https://docs.rs/crate/rcgen/0.14.10/source/)。本轮依据为已下载的对应源码，没有重写证书解析器或密码原语。

## 验证与交接

本轮已执行：

- `reproduce_static.py`：F1源码约束状态模型、F2源码约束预算及Python UDP循环、锁内一次消费正向模型，输出 `static-results.json`。
- `Chenova-Ornova/scripts/check_transport.py --lock`：通过；已检查dbc2145新lock中的准确版本及旧密码实现删除边界。
- `Chenova-Oreach/engine/ci/check_static.py`：当时92份文件通过UTF-8/LF、TOML、Python AST和绑定配置检查；后续owner新增文件未算进该次结果。
- 51份范围内源码/配置/规范记录SHA256，无CRLF；两个相关仓的只读diff --check通过。Python脚本AST和云端shell `bash -n`通过。

证据文件：

- [静态复现脚本](<C:/Users/HEI/.fastctx/world/conversations/codex-20372f8b/scratch/reproduce_static.py>)
- [静态复现结果](<C:/Users/HEI/.fastctx/world/conversations/codex-20372f8b/scratch/static-results.json>)
- [Rust真实网络复现](<C:/Users/HEI/.fastctx/world/conversations/codex-20372f8b/scratch/review48.rs>)
- [云端执行脚本](<C:/Users/HEI/.fastctx/world/conversations/codex-20372f8b/scratch/cloud-review48.sh>)
- [源码哈希快照](<C:/Users/HEI/.fastctx/world/conversations/codex-20372f8b/scratch/review_snapshot.json>)、[收尾工作区状态](<C:/Users/HEI/.fastctx/world/conversations/codex-20372f8b/scratch/review_final_state.json>)。

静态复现可直接运行：

```bash
python reproduce_static.py --root 'C:/Users/HEI/Desktop/MoFo-Remote(2)'
```

将 `review48.rs` 和 `cloud-review48.sh` 上传到主代理已有云端验收任务；在已检出Ornova dbc2145及其验证lock的Linux runner执行：

```bash
ORNOVA_REPO="$GITHUB_WORKSPACE/Chenova-Ornova" \
REVIEW48_RS="$RUNNER_TEMP/review48.rs" \
bash "$RUNNER_TEMP/cloud-review48.sh"
```

脚本只在RUNNER_TEMP的源码副本追加测试模块，然后执行：

```bash
cargo +1.100.1 test --locked -p ornova --lib transport::tests::review48:: -- --nocapture --test-threads=1
```

这三个用例以修复后的行为断言，预期基线失败；本轮没有编译或运行它们。F1的Consumed用例通过3秒write预算与5秒accept预算区分内部错误和外部等待超时。通过后继续跑已有 `lifecycle`、`network`、`certificates`、Oreach FFI生命周期回归，确认错误token仍不消费、正常登记→mTLS不被误杀、listener移交与短超时保持。

已有测试覆盖PKCS#8、证书负例、半帧、部分写超时、两种模式竞争、同端口、取消、丢包和FFI；`network.rs:109`只保证每模式一个成功者，未覆盖“邀请已锁定后的失败如何传给监听端”，这是F1新用例补充点。真实四候选比赛、默认发现取消与平台时延仍需对应云端测试，不能从静态扫描推定通过。

## 后续媒体接口位置

禁用媒体DATAGRAM是任务35明确的诊断范围，本报告不列为安全缺陷。后续任务需扩展的准确入口：

1. `impl/src/transport/tls.rs:85–97`：TransportConfig当前只有一个远端发起双向stream、零单向stream，datagram_receive_buffer_size(None)。需要按媒体会话协议配置有限DATAGRAM队列及独立可靠stream额度。
2. `impl/src/transport/session.rs:21–35,96–156`：Command/SessionParts目前只承载单诊断流Vec<u8>。新增独立的stream打开/接收和DATAGRAM发送/接收命令、事件及生命周期，复用现有runtime/取消，不暴露一个没有runtime驱动的Connection。
3. 对应Quinn API为 `Connection::{open_bi,accept_bi,send_datagram,read_datagram,max_datagram_size}`（需要发送背压时另评估send_datagram_wait）；不能把512字节诊断MAX_MESSAGE直接作为媒体MTU。
4. `invite.rs:128`、`admission.rs:126`、`connect.rs:293,301`及`listener.rs:294`当前严格只允许diagnostic_echo；媒体能力必须跟随邀请grant、Authorize、Authorized同时接入。TCP控制通道映射独立可靠stream，UDP媒体按已批准的接口映射标准DATAGRAM；继续复用Sunshine/Moonlight协议。
