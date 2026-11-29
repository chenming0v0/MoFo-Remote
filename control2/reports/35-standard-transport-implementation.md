# 35 — 标准 QUIC/TLS 传输实施报告

日期：2026-11-29。根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 交付状态与执行边界

**本轮独占范围的迁移源码、真实网络测试代码、CLI、协议文档和 CI 已落盘；本机静态验证通过。Rust 编译、Clippy、网络用例、UniFFI 双进程及平台运行尚待主代理在 GitHub Actions 执行。没有生成或声称通过本轮云端 lock/构建/运行结果。**

已完整读取 `control2/tasks/35-execution-scope.md`、`control2/tasks/35-standard-transport-implement.md`、`control2/reports/19-standard-transport.md`，按 execution-scope 优先确定权限。用户消息中的 `reports/19-standard-transport.md` 实际位于 control2 下。执行前 Ornova 无 diff；Oreach 已有并行 UI 改动，后续又有 TS owner 的改动，均保留。本轮待改文本为 LF，58份基线记录保存在 scratch。

写入范围：Chenova-Ornova 全仓内相关文件，Chenova-Oreach 的 engine/core、mini-backend、ffi/tests、ci 与 engine-control2.yml，以及本报告。没有修改 Onexus、KMP commonMain/commonTest、engine/tunnel、engine/native、Android/Desktop 壳、平台打包 workflow、根文档。任务32的 `ffi/src/lib.rs`、`ffi/uniffi-android.toml`、`ffi/uniffi-desktop.toml` 与基线 SHA256 一致，保留 detail 和 Java8 兼容配置。

所有 shell 使用 fastctx on hei1491。未运行 Cargo/Rust 编译或 Rust 测试、Gradle、Go、npm；未作 Git 写操作、派代理或联系运行代理。使用已有 rustfmt 可执行文件做源码格式/语法解析，使用 Python 做静态检查及生成公开固定种子 PKCS#8 fixture。

## 实现结果

### 标准证书和身份

- Ornova 精确依赖 Quinn 0.11.12、rustls 0.23.46、rcgen 0.14.10、Tokio 1.54.1、x509-parser 0.18.1、time 0.3.55；serde/json 统一为1.0.229/1.0.154。删除直接 chacha20poly1305/hkdf/hmac/x25519-dalek 依赖。
- `Identity` 保留长期 Ed25519 PKCS#8、公钥和 device_id 算法。Clone 共享长期 key 与运行期 TLS 材料；新配置在叶证书到期前一天续发叶，根 DER 和长期身份保持稳定。
- root→leaf 由 rcgen 创建：根 CA:pathLen=0、KeyCertSign/CrlSign、10年；叶独立随机 Ed25519 key、CA=false、DigitalSignature、ServerAuth+ClientAuth、30天；notBefore 回溯5分钟。
- 根 subject CN 固定为64hex device_id（长度64），避免将设备标签前缀塞进标准 CN 超长值。叶 CN 同设备 ID；SAN 严格使用 `d-<32hex>.<32hex>.devices.ornova.invalid`。认证依赖 SAN，不使用 CN 回退。
- `PeerTrust` 使用 x509-parser 校验有界 DER、根有效期、Ed25519 SPKI、预期长期公钥、subject、CA 与用途；metadata 入口同时核对 SHA256、profile 和派生名称。每次 TLS 的 RootCertStore 只加入已选对端根。
- 显式 ring provider、TLS1.3、rustls 内建 root/client verifier；服务端用标准 ParsedCertificate/verify_server_name 校验客户端 SAN。没有自写 ASN.1、证书 verifier 或证书路径构建器。
- Endpoint 显式只接受 QUIC v1；关闭0-RTT、client resumption 和 server tickets。

### 邀请、登记、授权

- URI `ornova://invite/v1#`，JSON schema `ornova.invite.v1`，profile `quic-v1-x509/1`；JSON≤16KiB、URI≤24KiB、root DER≤2048字节、候选≤8，严格字段解析。
- 旧 v0 URI/JSON 返回 unsupported_version；CLI 和 engine 提示重新生成邀请。
- 默认邀请使用 `enroll_then_mtls`：server-auth TLS 登记连接 ALPN `ornova-enroll/1`，验证 token/期限/根/可选 pin 后原子预留身份，再切换未来 incoming 为 mTLS。
- 同登记连接只允许完全相同请求幂等重取；预留不回滚、不延长。登记通道不能交出 session。客户端保持同 Endpoint/端口建立第二条 mTLS，再提交业务 Authorize。
- 正式 ALPN `ornova/0.2`；Authorized 完整收发后进入诊断。token/context/能力与 TLS 身份一起校验，统一 admission 状态原子消费；trusted 模式直接 mTLS→Authorize。消费后新 incoming 被拒绝，原监听对象再次 accept 返回 invitation_used。
- 允许的 grant 固定为 diagnostic_echo。未创建媒体、输入或额外密码协议。

### 同步接口、取消、同 socket

- 每个操作的专用 current-thread Tokio 线程持续 drive Quinn，Endpoint 是唯一 UDP 读取者；命令队列8、事件队列64，可靠回压。最多1个双向流、0个单向流、禁用 DATAGRAM，接收窗64/128KB、发送窗128KB、keepalive15秒、idle60秒、会话寿命1小时。
- 控制消息 u32 BE + JSON≤16KiB；授权后的诊断帧 u16 BE + payload≤512。原 engine 17字节 Probe/Reply 头和495字节文本保持。
- 后台 reader 持续保留半帧；accept/recv 外部超时只结束等待。write_all 预算3秒，部分写入超时关闭整个连接，不拼接下一帧。
- listener 将整个 runtime owner 交给 session；移交后销毁 mini/listener 不影响会话。cancel 先唤醒网络任务，Endpoint close 后只做150ms有限排空；Ornova owner 回收等待800ms、engine worker900ms，禁止无限 join/wait_idle。
- connect 的长网络等待在 worker 锁外；backend HTTPS 请求也释放 P2P worker 锁后等待，避免拖住取消。取消后的 worker 不重新发布 connected；disconnect 最后发布 idle，shutdown 幂等。
- 保留 STUN binding_request/success/decode/discover/binding_response 接口；通用 I/O 错误处理移到 io.rs。新增标准 Binding Indication 0x0011。
- STUN discover 必须在首次 accept 激活 Endpoint 前完成，之后返回 invalid_state。协调模式 clone 只发送：250ms轮转一个地址、最多4地址、最长8秒、每秒4包，不 recv/connect/改共享 socket 属性。成功/取消即丢弃 clone。
- 候选比赛先完成标准 TLS 验证，选中一条后关闭其他连接，再发送登记/授权凭据。手动邀请不发送 indication；已选路径/多候选协调超时返回 punch_timeout。

### 删除和文档

删除旧 crypto/handshake/handshake_tests/replay/wire/punch.rs、旧 vectors/v0.json 和 reference_vectors.py，以及工作流的 cryptography 向量步骤。lib.rs 无旧模块导出。保留 `ornova/device/v0\0` 仅作为既有设备 ID 算法；它不是旧传输回退。

新增 `spec/v0.2.md`，v0.md 标为历史禁止发布；README/CHANGELOG/NOTICE、CLI 帮助和产物 metadata 已更新。Moonlight/Sunshine 继续使用上游协议。

## 已写入的真实运行用例

以下是已实现、待云端执行的 Rust/CLI/FFI 用例，不是本机通过记录：

| 文件 | 验证内容 |
|---|---|
| Ornova impl/tests/protocol.rs + fixtures | 固定公开 PKCS#8 v1 fixture、旧 dalek 格式、身份往返、Clone 根共享、邀请字段/指纹/名称/期限/pin/旧版本 |
| impl/src/transport/tests/certificates.rs | 真实 QUIC：合法链、错根/SAN/有效期/EKU、缺客户端证书、旧 ALPN、证书私钥不符、同长期身份换叶、缓存自动续叶 |
| impl/src/transport/tests/lifecycle.rs | 半帧跨 recv timeout、recv取消、登记不是session、同连接幂等、错token/错root/登记阶段应用帧拒绝、授权后即断开仍消费、登记/授权阶段取消、部分写入超时关闭 |
| impl/tests/network.rs | 首次邀请echo、UTF8/空帧/512与513字节、队列回压80帧、listener drop、短accept、STUN→登记→mTLS端口相同、两种模式并发唯一胜者、取消释放端口、黑洞有限超时 |
| impl/tests/loss.rs | 按方向丢最初两次QUIC数据报、丢indication、篡改并复制授权后数据报，echo恢复且无重复应用交付；不依赖旧报文字节布局 |
| impl/tests/stun.rs | 保留原标准STUN编解码、事务/来源/有限预算用例 |
| scripts/pair_smoke.py | 两个独立CLI进程真实echo和关闭 |
| Oreach core/tests/coordination.rs | 已批准材料构造→同socket trusted mTLS→echo，context不能重新创建监听器 |
| ffi/tests/engine_lifecycle.rs | 原双Engine/双向probe/恢复/端口重开/detail回归；新增pin、已认证peer key、transport metadata、连接取消≤1秒 |
| engine/ci/ffi_smoke.py | 实际生成UniFFI双进程诊断，校验protocol/transport/peer key，UTF8和495字节文本 |

## 本机静态验证证据

- Ornova `scripts/check_transport.py` 实际通过：旧模块删除、旧安全调用/自写 verifier/0-RTT 禁用项扫描、直接依赖和 TLS 设置检查。
- Oreach `engine/ci/check_static.py` 实际通过；最后一次输出83文件（并行 TS owner 的新增文件会改变全引擎计数）。该脚本检查UTF8/LF、TOML、Python AST及Java8绑定配置。
- 本轮拥有的55个变更/新增/删除路径逐项做 UTF8/LF、BOM、末尾换行、尾随空白、Python AST/TOML 检查。Rust 文件由已有 rustfmt 做解析与格式化；没有类型检查结果。
- 两份 workflow YAML 及共44段 run Bash 语法检查通过；Ornova jobs 为 branch-policy/lock/linux/build，Oreach 为 branch-policy/linux/windows/android。Linux先于Windows/Android。
- 两仓本范围 `git diff --check` 通过；任务32的FFI源码和两个绑定配置哈希不变。
- 官方 API 使用报告19已下载的版本源码，补查 rcgen 的 PKCS#8 导入、rustls keys_match、Quinn socket运行期/stream取消语义/支持版本，未编造密码学接口。

scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-5c060012/scratch/`，包含 baseline.json、validation35.json；后者记录每个拥有路径的 SHA256 和 workflow 检查。静态检查不等同编译或实际网络通过。

## 准确后续集成接口

### KMP/配对 owner

UniFFI `Engine::new/request/shutdown` 与 EnginePort 方法签名不变。

| JSON 操作 | 新字段/返回 |
|---|---|
| listen | 可选 `expected_peer_public_key`：无padding base64url，严格32字节/43字符；其余 bind_addr/advertise_addr 保持 |
| connect | `{ "invite": "ornova://invite/v1#...", "expected_peer_public_key": "..." }`，pin可省略 |
| connect/status 成功 | `status="connected"`、session_id、peer_device_id、`peer_public_key`（mTLS认证的长期根key，base64url）、`protocol="ornova/0.2"`、`transport="quic-v1"` |
| info | 增加transport，protocol改ornova/0.2；能力仍取实际实现常量，没有以本迁移宣告媒体/STUN/UI协调已完成 |
| transport_identity | 请求 `{}`，返回下述公开DeviceTransportIdentity |
| export_identity | 继续返回pkcs8_pem；存储键identity-pkcs8不变 |

配对仓库由UI owner实现：从“当前已选设备记录”取得完整公钥注入expected_peer，按后端profile/手动命名空间+device_id存储；认证成功且用户允许记住后保存。identity_changed必须走重新配对，不能按新邀请自报device_id查空记录而绕过pin。新错误 cancelled/invitation_used/invalid_state/authorization_denied 已穿过mini/core映射；FFI仍为code/detail，status.error仍为code/message。

### Onexus Rust/CF owner

公开字段固定：

```text
DeviceTransportIdentity {
  profile: "quic-v1-x509/1",
  root_certificate_der: base64url(标准根DER，解码≤2048字节),
  root_certificate_sha256: 64位小写hex,
  server_name: d-<32hex>.<32hex>.devices.ornova.invalid
}
```

后端需将此对象加入 PublishCandidatesRequest 和 CandidateSet，与generation/候选原子更新，更新两实现、OpenAPI和新migration；wire_version改ornova/0.2，candidate.transport仍udp。保持参与者/已批准/期限/撤销/同generation幂等冲突检查。端侧必须用既有 SessionPeer.identity_key 作为expected key调用 `metadata.peer_trust(key)`；随请求一起提交的hash本身不是信任来源。

公开 Rust API 可直接使用：

```rust
Identity::transport_identity(&self) -> ornova::Result<DeviceTransportIdentity>
DeviceTransportIdentity::peer_trust(&self, expected_public_key: [u8;32]) -> ornova::Result<PeerTrust>
PeerTrust::from_root(expected_public_key: [u8;32], root_der: &[u8]) -> ornova::Result<PeerTrust>
DirectListener::from_socket_trusted(identity, socket, invitation, peer) -> ornova::Result<DirectListener>
DirectListener::set_punch_candidates(&mut self, Vec<SocketAddr>) -> ornova::Result<()>
DirectSession::connect_socket_cancellable(identity, invitation, socket, peer_addr,
    session: [u8;16], timeout, expected_peer: Option<[u8;32]>, cancel) -> ornova::Result<DirectSession>
DirectSession::connect_candidates_cancellable(identity, invitation, socket, Vec<SocketAddr>,
    session: [u8;16], timeout, expected_peer: Option<[u8;32]>, cancel) -> ornova::Result<DirectSession>
```

`oreach_core::coordination` 已提供可供集成测试调用的适配层：

- `ApprovedContext { context_id:[u8;16], admission_secret:[u8;32], expires_at:u64, session_id:[u8;16], responder_public_key:[u8;32], responder_transport_identity:DeviceTransportIdentity, responder_candidates:Vec<ornova::invite::Candidate> }`。
- `ApprovedContext::invitation()` 生成并严格校验 `auth_mode=mtls` v1 文档。
- target：`ContextRegistry::default()` 每控制面会话只建一次；`registry.listener(local_identity, socket, &approved, initiator_key, &initiator_transport, initiator_candidates)` 返回DirectListener，再accept；cancel_handle可在开始等待前取得。
- initiator：`coordination::connect(local_identity, socket, &approved, target_expected_key, timeout, cancel)` 返回DirectSession，最多比赛同地址族4候选。
- 各端先完成同socket STUN并发布自己的transport_identity，然后等待accepted且双方材料齐备。角色沿用initiator/target。ApprovedContext中responder始终是target。
- registry拒绝相同context再次启动；HTTP重取token不能建立新registry重新消费。进程重启关闭旧控制面session并申请新context。候选TTL、授权/撤销与参与者检查必须在调用本适配前完成。

当前协调测试输入是批准后的材料夹具；尚未连接真实Rust/CF HTTP后端。T6 owner须补控制面批准→候选交换→真实此适配→echo集成，不能用本测试代替后端契约验收。

### Android/Desktop/平台 owner

只读检查 `androidApp/src/androidTest/.../HeldUdpPeer.kt`：它动态保留原URI前缀、仅改candidates.port，65535字节UDP缓冲，适配v1不需源码改动。仍需重跑rotation/stop用例，验证完整两条QUIC连接。已只读定位两个必须由平台owner修改的协议断言：

- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/AndroidSmokeTest.kt:39`：`assertEquals("ornova/0.1", field(info, "protocol"))` 改为 `ornova/0.2`。
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopDiagnostics.kt:26`：protocol比较 `ornova/0.1` 改为 `ornova/0.2`。

这两个文件按独占边界保持未改；在平台owner同步断言前，平台自检会因旧期望失败。transport新值为quic-v1，禁止通过跳过认证规避断言。

本轮未改 engine/README.md/NOTICE.md，因execution-scope未独占这两个文件；主代理应按上述JSON接口与新协议更新并让stage产物携带新说明。根IMPLEMENTATION-CONTRACT/DECISIONS/PLAN/TODO/STATE和历史任务页的替代标记也由主代理处理。Android/Desktop打包、真实arm64运行和UI配对存储由对应owner交付。

## 主代理云端集成顺序

1. 审核并提交Ornova迁移；协议工作流先Linux，再Windows/Android。收集lock、metadata、features、测试日志、CLI日志、SHA256SUMS。当前没有现成新lock；CI仅在lock不存在时生成并精确固定quinn-proto0.11.19、quinn-udp0.5.16、rustls-webpki0.103.17、ring0.17.14，已有lock必须满足校验，不能继续用旧lock。
2. 将Oreach engine/Cargo.toml的Ornova dev2依赖固定到已验证提交rev；本轮无提交SHA可填，故保留原分支声明。主代理生成/审核引擎lock后提交，后续按--locked。Onexus的serde及lock由其owner同步。
3. Engine Linux运行现有HTTPS、诊断、协调适配和FFI测试；生成真实绑定做双进程smoke，再跑Windows与Android。任务32 detail/Java8/端口生命周期用例保持启用。
4. 对接T6后端与KMP信任存储，再完成真实控制面协调测试。TS/media能力根据各owner实际入口验收，不用诊断通道代替媒体完成状态。
5. 分别记录Linux/Windows实际运行、Android arm64构建、Android arm64设备与桌面互通。没有设备证据时明确保留设备验收待完成。
