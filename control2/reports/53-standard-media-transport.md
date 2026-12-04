<!-- SPDX-License-Identifier: AGPL-3.0-only -->
# 53 — 标准传输修复与媒体会话接口

## 实施方案（实施前记录）

1. 已读任务53、CLOUD-ONLY、报告48/35、任务37-02及Oreach media-v1合同。Ornova处于dev2，初始工作区干净；源码与文档为LF，先记录哈希并检查diff/CRLF。
2. F1记录每个incoming任务的登记/正式阶段与邀请所有权。仅邀请所属路径失败且没有仍可完成的正式任务时终止监听；Consumed回应写失败直接报告。保持一次预留/消费，未授权探测不终结邀请。
3. F2增加可取消STUN helper，原API保留；同socket单reader、短等待检查取消、所有返回路径恢复read_timeout。
4. 新增严格、单一的media_session grant，邀请、登记、Authorize、Authorized一致；旧诊断入口默认diagnostic_echo。使用独立显式媒体连接/监听入口与既有X509/mTLS。
5. 在原current-thread runtime内驱动有限媒体stream/DATAGRAM任务；公开可克隆同步媒体会话句柄、独占入站reader、双向流的独立读写/FIN/取消。队列、并发流、数据块、窗口、MTU均有界，关停可打断回压。
6. 写真实双端QUIC回归源（F1/F2三项、探测与登记正常关闭、授权隔离、多流/半关闭/取消/DATAGRAM边界/一次邀请），补公共签名、Oreach示例和云端命令。

本机仅编辑与静态解析；不编译、不运行媒体/网络测试、不Git写、不联系或派代理。写范围为Ornova impl/**、spec/v0.2.md、README接口说明及本报告。云端执行由主代理负责。

## 结果

源码、公共接口、真实双端测试源和接线示例已完成。已执行本机允许的Rust格式/语法解析、静态安全边界与lock核对、UTF-8/LF/SPDX及diff检查；本轮未执行Rust编译、Clippy或网络测试。已有dbc2145云端通过记录属于修改前基线，本轮运行结果等待主代理在真正云端执行。

### F1/F2

- listener每条incoming持有Probe/Reserved/Consumed阶段标记，并计数正式任务。未授权探测失败被忽略；原登记任务终结但仍有正式mTLS任务时保留完成路径。无正式路径时返回invitation_used，预留不回滚。消费后Authorized写失败直接传给ready；内部写Timeout映射handshake_timeout，避免上层把它当普通accept短轮询超时。Endpoint随runtime退出关闭。
- stun::discover_cancellable增加CancelHandle；原discover包装兼容。阻塞recv最多25ms，循环及收包后检查取消，恢复原read_timeout。仍由原socket的唯一reader发现，Quinn激活后禁止discover。

### 授权与资源

- 新增Grant::{DiagnosticEcho, MediaSession}；wire分别为diagnostic_echo/media_session，邀请只允许恰好一个grant。默认所有原connect入口固定诊断，显式媒体入口才能请求媒体邀请。
- 邀请、EnrollRequest/EnrollAccepted、Authorize/Authorized严格核对相同grant。旧诊断登记字段省略并默认diagnostic_echo，保留严格旧端兼容；媒体必须显式带requested_features/granted_features。未引入新ALPN、密码算法或证书类型。
- 正式mTLS按grant设置额度；登记连接保持1双向流、无DATAGRAM。只有完成正式业务Authorize才启动媒体driver。诊断连接无媒体API且DATAGRAM禁用。
- 原current-thread运行期持续驱动；可克隆MediaSession和流/reader共享Arc<SessionOwner>，最后一个持有者drop回收。MediaSession.close可并发唤醒全部操作并使用原800ms线程回收预算；同步队列通过标准Waker/thread::unpark即时唤醒，最多2ms复查取消（无每包固定2ms延迟），runtime内部watch取消唤醒网络任务。媒体和诊断API可共存，into_media释放诊断包装不会终结媒体。
- driver最多16个入/出媒体stream（含等待open），远端双向流QUIC额度17、单向0。媒体命令队列32、accept队列8、每stream读/写队列各4、块大小16KiB；连接收/发窗口各1MiB、stream接收窗64,000字节。读事件有界回压；write预算3秒，失败仅取消该媒体stream。finish是FIN，反向继续读；read超时保留后台字节。
- QUIC MTU固定1200，无自制分片/重传。max_datagram_size实时查询Quinn并限制1200；超限返回DatagramTooLarge。Quinn DATAGRAM收/发各76,800字节，应用队列64个整包；应用队列满丢新包并统计dropped_datagrams，Quinn发送拥塞可丢旧包。Oreach独占reader后按业务通道执行64包/50ms视频及音频/控制独立预算。

## 具体公共签名

以下返回值均为ornova::Result，Grant为Copy，MediaSession可Clone；Acceptor、Datagrams和流读半均不可Clone。

```rust
Invitation::create_with_grant(&Identity, SocketAddr, lifetime: u64, Grant) -> Result<Invitation>
Invitation::grant(&self) -> Grant
DirectListener::bind_with_grant(Identity, SocketAddr, Option<IpAddr>, Option<[u8;32]>, Grant) -> Result<DirectListener>
DirectListener::bind_trusted_with_grant(Identity, SocketAddr, Option<IpAddr>, PeerTrust, Grant) -> Result<DirectListener>
DirectSession::connect_with_grant_cancellable(Identity, &str, Duration, Option<[u8;32]>, CancelHandle, Grant) -> Result<DirectSession>
DirectSession::connect_candidates_with_grant_cancellable(Identity, Invitation, UdpSocket, Vec<SocketAddr>, [u8;16], Duration, Option<[u8;32]>, CancelHandle, Grant) -> Result<DirectSession>
DirectSession::grant(&self) -> Grant
DirectSession::media(&self) -> Result<MediaSession>
DirectSession::into_media(self) -> Result<MediaSession>
MediaSession::open_bi(&self, Duration) -> Result<MediaStream>
MediaSession::take_acceptor(&self) -> Result<MediaAcceptor>
MediaSession::take_datagrams(&self) -> Result<MediaDatagrams>
MediaSession::send_datagram(&self, &[u8]) -> Result<()>
MediaSession::max_datagram_size(&self) -> Result<usize>
MediaSession::dropped_datagrams(&self) -> u64
MediaSession::is_closed(&self) -> bool
MediaSession::cancel_handle(&self) -> CancelHandle
MediaSession::close(&self) -> Result<()>
MediaAcceptor::accept_bi(&mut self, Duration) -> Result<MediaStream>
MediaDatagrams::read_datagram(&mut self, Duration) -> Result<Vec<u8>>
MediaStream::split(self) -> (MediaSendStream, MediaRecvStream)
MediaStream::write(&mut self, &[u8]) -> Result<()>
MediaStream::read(&mut self, Duration) -> Result<Option<Vec<u8>>>
MediaStream::finish(&mut self) -> Result<()>
MediaStream::cancel(&self)
MediaStream::cancel_handle(&self) -> CancelHandle
MediaSendStream::write(&mut self, &[u8]) -> Result<()>
MediaSendStream::finish(&mut self) -> Result<()>
MediaSendStream::cancel_handle(&self) -> CancelHandle
MediaRecvStream::read(&mut self, Duration) -> Result<Option<Vec<u8>>>
MediaRecvStream::stop(&self)
MediaRecvStream::cancel_handle(&self) -> CancelHandle
stun::discover_cancellable(&UdpSocket, SocketAddr, Duration, &CancelHandle) -> Result<SocketAddr>
```

take_acceptor/take_datagrams第二次调用返回InvalidState。媒体句柄申请于诊断会话返回AuthorizationDenied。read返回字节块不保证write边界；None是FIN；open成功后必须write/finish，QUIC远端才看得到该流。队列/流槽满返回Unavailable；取消返回Cancelled，远端终结可返回Closed。close是终止操作，不承诺最后的应用包交付；业务需要确认时先完成自身应答。

## Oreach接线示例

```rust
// 业务已明确批准media_session，expected_key来自当前已选设备记录。
let direct = DirectSession::connect_with_grant_cancellable(
    identity, &invite_uri, budget, Some(expected_key), cancel.clone(), Grant::MediaSession)?;
let peer_key = direct.peer_public_key();
let session_id = direct.session_id();
let media = direct.into_media()?;
let mut incoming = media.take_acceptor()?;
let mut packets = media.take_datagrams()?;
// 管理器据已验证peer、业务session/generation登记SessionLease。
// 在专用工作线程中运行；媒体租约撤销调用media.cancel_handle().cancel()。
let stream = incoming.accept_bi(budget)?;
let (send_half, recv_half) = stream.split();
let packet = packets.read_datagram(budget)?;
// dispatcher核对10字节头的wire_media_id/channel并转到固定loopback通道。
media.close()?;
```

完整函数示例：`Chenova-Ornova/impl/examples/media_route.rs`。connect_tcp写合同u32大端长度+JSON头，再拆分双向复制；本机TCP EOF调用finish，QUIC FIN调用TCP Shutdown::Write，错误/取消打断反向等待。send_udp构造固定10字节封套并检查MTU。入站业务头最大1024字节、旧generation拒绝、端口白名单、SessionLease及RouteLease撤销由Oreach管理器/02接入。产品异步trait中使用专用线程或spawn_blocking，不在单线程runtime里直接执行阻塞接口。

实际控制面阻塞：已只读确认`Chenova-Onexus/openapi.yaml:2179`的SessionCreateRequest.requested_grant以及服务器sessions.rs仍仅允许diagnostic_echo。对应owner须在OpenAPI/后端/端侧批准材料中加入media_session及独立业务同意，再用from_socket_trusted和connect_candidates_with_grant_cancellable接协调路径；严禁将既有diagnostic_echo批准材料升级。按本任务边界未写Onexus/Oreach。传输新增入口可用于明确批准的手动媒体会话。

## 测试源及云端命令

- `transport/tests/review48.rs`：报告48的3个真实回归（Reserved断开、Consumed回应写失败、STUN开始后取消并释放端口），原scratch只读。
- `transport/tests/media_auth.rs`：诊断邀请拒绝媒体登记且不消费、mTLS拒绝媒体Authorize/额外stream/DATAGRAM、登记关闭及未授权探测不误杀在途正式连接、STUN恢复原timeout、旧登记JSON只默认诊断。
- `impl/tests/media.rs`：首次登记和trusted两种模式的媒体mTLS、现有send/recv兼容、8条并行流及FIN后反向响应、服务端主动open、独占reader、DATAGRAM的0/1/10/1024/最大长度及超MTU、流取消不影响其他流、回压下close、流槽上限、accept取消、入站队列满后恢复、远端close唤醒、最后owner释放端口、listener一次消费。
- `impl/tests/media_invitation.rs`：两种grant URI往返、组合/重复/未知grant拒绝。

主代理在真正云端检出本轮代码和原lock后执行（本机未执行）：

```bash
cargo +1.100.1 fmt --all --check
python scripts/check_transport.py --lock
cargo +1.100.1 test --locked -p ornova --lib transport::tests::review48:: -- --nocapture --test-threads=1
cargo +1.100.1 test --locked -p ornova --lib transport::tests::media_auth:: -- --nocapture --test-threads=1
cargo +1.100.1 test --locked -p ornova --test media --test media_invitation -- --nocapture --test-threads=1
cargo +1.100.1 test --locked --workspace --all-targets
cargo +1.100.1 clippy --locked --workspace --all-targets -- -D warnings
```

Linux先运行；Windows运行同套原生测试；Android仍按既有云端target构建。本轮未改CI、顶层Cargo、impl依赖或Cargo.lock。all-targets会纳入新增example和测试，无需改workspace/CI。之后由主代理更新Oreach依赖rev并跑原FFI/协调生命周期回归，再接37-02媒体六通道验收。

## 静态检查及证据

本机已运行rustfmt 1.9.0的源码解析/格式检查（不是Rust类型检查）；原scripts/check_transport.py --lock通过，固定Quinn/rustls版本及标准安全设置保持；git diff --check通过。已逐文件检查UTF-8、LF、BOM、尾随空白、新文件SPDX、路径白名单；Cargo.toml/Cargo.lock及原无关源码基线SHA256不变。详细哈希与检查结果位于本会话scratch的validation53.json，基线baseline53.json。

正式Rust编译、Clippy、网络/性能、Windows/Android运行均待主代理云端执行，未借用本机媒体环境或自托管runner。真实GameStream画面、输入、封套分发及控制面媒体批准仍由Oreach/对应owner完成。


## 完整修改路径清单

以下路径均相对工作根`C:/Users/HEI/Desktop/MoFo-Remote(2)`：

- `Chenova-Ornova/README.md`
- `Chenova-Ornova/impl/examples/media_route.rs`
- `Chenova-Ornova/impl/src/invite.rs`
- `Chenova-Ornova/impl/src/lib.rs`
- `Chenova-Ornova/impl/src/stun.rs`
- `Chenova-Ornova/impl/src/transport/admission.rs`
- `Chenova-Ornova/impl/src/transport/connect.rs`
- `Chenova-Ornova/impl/src/transport/grant.rs`
- `Chenova-Ornova/impl/src/transport/listener.rs`
- `Chenova-Ornova/impl/src/transport/media.rs`
- `Chenova-Ornova/impl/src/transport/media_driver.rs`
- `Chenova-Ornova/impl/src/transport/media_stream.rs`
- `Chenova-Ornova/impl/src/transport/mod.rs`
- `Chenova-Ornova/impl/src/transport/runtime.rs`
- `Chenova-Ornova/impl/src/transport/session.rs`
- `Chenova-Ornova/impl/src/transport/tests/lifecycle.rs`
- `Chenova-Ornova/impl/src/transport/tests/media_auth.rs`
- `Chenova-Ornova/impl/src/transport/tests/mod.rs`
- `Chenova-Ornova/impl/src/transport/tests/review48.rs`
- `Chenova-Ornova/impl/src/transport/tls.rs`
- `Chenova-Ornova/impl/tests/media.rs`
- `Chenova-Ornova/impl/tests/media_invitation.rs`
- `Chenova-Ornova/spec/v0.2.md`
- `control2/reports/53-standard-media-transport.md`

收尾时并发集成把HEAD从dbc2145推进至77c1fcc6c7d5b81eb79e64174089620180e2ced8，改动仅为protocol-control2.yml和archive_files/package_dist/package_source脚本；这些文件不属于本轮写入。本轮未执行任何Git写操作。
