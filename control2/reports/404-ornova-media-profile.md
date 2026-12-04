# 404：Ornova 媒体 ALPN profile 实现

## 实施前方案、owner、基线与写集

- 日期：2026-12-02；owner：本会话 `codex-5782f11f`。独立实现、审查和验证，不派生或联系其他代理。
- 已全文读取任务404、CLOUD-ONLY、394报告，以及设计 `stream-change-v2.md` §3.2。已核对固定源码的 TLS/connect/listener/session/media/relay、授权报文、现有证书和会话测试、携票 STUN、TURN fixture 及云端 CI 测试入口。
- 固定基线：`1c2c613f3a61eea277e22368598407875ee8a011`。源仓 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova`；初始工作区干净，HEAD 与基线相同。
- 独占工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/ornova-404-media-profile`；分支 `codex/ornova-media-profile`，从固定基线创建。
- 临时 Python 模型、源码约束、验证日志和提交正文仅写 `C:/Users/HEI/.fastctx/world/conversations/codex-5782f11f/scratch`。
- 正式实现写集：`impl/src/transport/{tls,connect,listener,session,media,mod}.rs`、`impl/src/transport/relay/session.rs`、新 `impl/src/transport/media_profile.rs`、`impl/src/lib.rs`。
- 测试写集：新 `impl/tests/media_profile.rs`；`impl/src/transport/tests/lifecycle.rs` 的两个 Established fixture 补协商字段；`impl/src/transport/tests/media_auth.rs` 复用证书/endpoint fixture 增加真实握手观察及拒绝、取消；`impl/tests/relay/{support,turn}.rs` 复用现有 hosted TURN 场景覆盖四向，保留旧 API 用例。
- 父仓仅写本报告，不提交。Oreach/Onexus/锁文件/工作流不在写集。
- 已检查源仓 `git diff --check` 和 `git ls-files --eol`：目标文件 index/worktree 均 LF；所有新增文件为 UTF-8/LF，无 BOM。
- CLOUD-ONLY：本机仅 Git、文件编辑/静态读取和 Python 静态/mock；不执行 Cargo/rustfmt/编译/网络服务/应用/浏览器/媒体，不 push/dispatch/cancel，不 clean/reset --hard/rm -rf。

实施顺序：

1. 新增公开 `MediaControlProfile::{Legacy, StreamV2}`，默认 Legacy。旧公开 API 转发到显式 profile API 并传 Legacy。诊断即使传 StreamV2 仍只提供原 ALPN；登记固定 `ornova-enroll/1`。
2. 正式媒体 TLS 仅显式 StreamV2 提供 `[oreach-media-control/2, ornova/0.2]`，双端从 Quinn rustls `Connection::handshake_data()` 的实际 selected protocol 判定。未知/缺少 ALPN 拒绝建会话；不从请求 profile 或邀请字段复制协商结果。
3. 真实协商结果沿 `Established → SessionParts → DirectSession` 保存，并在 `media()/into_media()` 后由共享 MediaSession 保留；只读 getter 返回结果。
4. manual 登记后的正式 mTLS、受信同 socket 候选/punch、TURN 统一传 profile；保留授权 grant/invite/审批/心跳/取消逻辑。实际中继类型是 `TurnAllocation`（源码没有 `RelayAllocation`），新 API 加在前者，不创建别名。
5. 编写云端真实 Rust QUIC/TLS 回归，四向协商、旧 API、诊断隔离、登记 ALPN、拒绝/取消及 getter 都有可执行入口。TURN 四向加入已有被云端 runner 调用的测试，避免新增必需服务测试破坏普通 CI 或修改工作流。
6. 编写并运行临时 Python 源码绑定模型与回归，验证旧入口默认、ALPN 选择、授权门槛、实际结果传递；检查 API 兼容、写集、LF 和 diff。Rust/格式/clippy/TURN 执行状态明确记为云端待验。
7. 审查最终 diff，精确 `git add`、`git commit --only` 提交授权写集；提交英文前缀与中文标题/详细正文。报告交完整 SHA、实际签名、调用 delta、测试入口、静态结果及云端待验。

## 实现结果

已完成 N0 实现及云端 Rust 回归源码，静态检查通过。真实 Rust 编译、rustfmt、clippy、TLS/QUIC/TURN 运行按 CLOUD-ONLY 留待云端。提交 SHA 见文末提交记录。

- `MediaControlProfile` 从 `ornova` crate 根和 `ornova::transport` 同时导出，`Default` 为 `Legacy`。
- 正式 `MediaSession` grant 显式选择 `StreamV2` 才配置 ALPN `[oreach-media-control/2, ornova/0.2]`；`Legacy` 仅配置 `[ornova/0.2]`。诊断 grant 即使调用 profile API 并传 `StreamV2`，也只配置原协议，得到 `Legacy`，没有媒体句柄。
- enrollment 固定 `[ornova-enroll/1]`，原 `EnrollAccepted.next_alpn` 仍是 `ornova/0.2`。登记完成后的新正式连接依据双方 ALPN 支持范围协商，登记字段不作为协商结果。
- `MediaControlProfile::negotiated` 只读 `quinn::Connection::handshake_data()` 下转型后的 `quinn::crypto::rustls::HandshakeData.protocol`；正式旧 ALPN 返回 `Legacy`，正式媒体 v2 ALPN 返回 `StreamV2`，缺失、未知、enrollment ALPN 或诊断 grant 搭配 v2 都返回 `Authentication`，无法构造成功会话。
- client 在发送 `Authorize` 前取得握手结果，在验证 `Authorized` 后构造 `Established`；host 在身份校验后取得结果，在授权消费和回执之后构造 `Established`。结果经 `SessionParts` 到 `DirectSession`，并保存在共享 `MediaSession`，`media()`、`into_media()`、clone 均不丢失结果。
- manual、协调候选、同 socket 携票探测/punch、TURN 均传递本端 profile 到真正 TLS 配置。已协商结果不会被本端请求值覆盖，也没有全局开关。
- 实际中继类型为 `ornova::transport::relay::TurnAllocation`；源码不存在 `RelayAllocation`。新方法加在 `TurnAllocation`，原 `connect/accept` 委托 `Legacy`。

四向预期（已写真实回归；执行状态为云端待验）：

| client 提供 | host 支持 | 双端 getter |
|---|---|---|
| Legacy | Legacy | Legacy |
| Legacy | StreamV2 | Legacy |
| StreamV2 | Legacy | Legacy |
| StreamV2 | StreamV2 | StreamV2 |

## 精确公开 API

以下为交付源码中的真实签名；每个新增入口在原参数最后追加 `profile`。类型路径使用原模块导入的 `Identity`、`Invitation`、`CancelHandle`、`PeerTrust`、`Grant`、标准网络/时长类型。

`DirectListener`：

```rust
pub fn bind_with_grant_profile(
    identity: Identity,
    bind_addr: SocketAddr,
    advertise_ip: Option<IpAddr>,
    expected_peer: Option<[u8; 32]>,
    grant: Grant,
    profile: MediaControlProfile,
) -> Result<Self>;

pub fn from_socket_trusted_profile(
    identity: Identity,
    socket: UdpSocket,
    invite: Invitation,
    peer: PeerTrust,
    profile: MediaControlProfile,
) -> Result<Self>;
```

`DirectSession`：

```rust
pub fn connect_with_grant_profile_cancellable(
    identity: Identity,
    invite: &str,
    timeout: Duration,
    expected_peer: Option<[u8; 32]>,
    cancel: CancelHandle,
    grant: Grant,
    profile: MediaControlProfile,
) -> Result<Self>;

pub fn connect_candidates_with_grant_profile_cancellable(
    identity: Identity,
    invite: Invitation,
    socket: UdpSocket,
    candidates: Vec<SocketAddr>,
    session: [u8; 16],
    timeout: Duration,
    expected_peer: Option<[u8; 32]>,
    cancel: CancelHandle,
    grant: Grant,
    profile: MediaControlProfile,
) -> Result<Self>;
```

`TurnAllocation`：

```rust
pub fn connect_with_profile(
    mut self,
    identity: Identity,
    invite: Invitation,
    peer: SocketAddr,
    session: [u8; 16],
    expected: [u8; 32],
    timeout: Duration,
    profile: MediaControlProfile,
) -> Result<DirectSession>;

pub fn accept_with_profile(
    mut self,
    identity: Identity,
    invite: Invitation,
    peer: PeerTrust,
    peer_address: SocketAddr,
    timeout: Duration,
    profile: MediaControlProfile,
) -> Result<DirectSession>;
```

只读 getter 在 `DirectSession` 与 `MediaSession` 上均为：

```rust
pub fn media_control_profile(&self) -> MediaControlProfile;
```

manual 媒体 client 调用示例（业务已装配 v2 reader 时）：

```rust
use ornova::{DirectSession, Grant, MediaControlProfile};

let direct = DirectSession::connect_with_grant_profile_cancellable(
    identity,
    &invite_uri,
    timeout,
    Some(expected_peer),
    cancel,
    Grant::MediaSession,
    MediaControlProfile::StreamV2,
)?;
let negotiated = direct.media_control_profile();
let media = direct.into_media()?;
assert_eq!(media.media_control_profile(), negotiated);
// 按 negotiated 选择对应控制消息解析器。
```

host 同样显式选择：

```rust
let mut listener = DirectListener::bind_with_grant_profile(
    identity,
    bind_address,
    advertise_ip,
    Some(expected_peer),
    Grant::MediaSession,
    MediaControlProfile::StreamV2,
)?;
let direct = listener.accept(timeout)?;
let negotiated = direct.media_control_profile();
```

## 父集成 / 395 的调用 delta

只读调用点核对时 Oreach HEAD：`09c4ea73cc7c7b92481d992887d3e75135aa7272`；以下路径均相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。本提交提供 Ornova API，产品 opt-in 由父集成 / 395 在其写集实现。

| 位置 | 需要接入的调用 |
|---|---|
| `engine/core/src/media_manager/authorization.rs:225`，`ManualMediaInvitation::create` | `DirectListener::bind_with_grant` → `bind_with_grant_profile`，原参数后加 `MediaControlProfile::StreamV2` |
| 同文件 `:261`，`ManualMediaInvitation::connect` | `DirectSession::connect_with_grant_cancellable` → `connect_with_grant_profile_cancellable`，原参数后加 `StreamV2` |
| `engine/core/src/coordination.rs:73,86`，`ContextRegistry::listener` | 新增接受 profile 的协调内部入口，再调用 `from_socket_trusted_profile(identity, socket, invite, peer, profile)`；现有公开入口保留 Legacy |
| 同文件 `:95,112`，`connect` | 新增接受 profile 的协调内部入口，调用 `connect_candidates_with_grant_profile_cancellable(identity, invite, socket, candidates, approved.session_id, timeout, Some(expected_peer), cancel, approved.grant, profile)` |
| `engine/core/src/control_plane/transport.rs:441` | allocation `.accept(...)` → `.accept_with_profile(..., profile)` |
| 同文件 `:449` | allocation `.connect(...)` → `.connect_with_profile(..., profile)` |
| 同文件协调 listener/connect 分支 | 仅已装配 v2 reader 的 `media_session` 业务传 StreamV2；诊断仍 Legacy，保留同 socket 与原取消句柄 |
| `ApprovedMedia::build` / `into_media()` 之前 | 读取 `direct.media_control_profile()`，传给 Auth/ControlWire/RouteTransport；Legacy 继续旧 parser，StreamV2 才启用扩展消息 |
| `engine/Cargo.toml` 与云端 lock | 父集成固定本报告的完整 Ornova SHA，再由云端更新依赖锁 |

Tailnet 的独立 46981 bootstrap 由父集成另行接入；本提交的 Ornova API 不改变 Tailnet/Onexus 字段或审批。

## 实际写集

| Ornova 相对路径 | 改动 |
|---|---|
| `impl/src/lib.rs` | crate 根导出 MediaControlProfile |
| `impl/src/transport/connect.rs` | 两个新 profile 入口、旧入口委托、协商结果生成 |
| `impl/src/transport/listener.rs` | 两个新 profile 入口、登记转正式配置、接受结果生成 |
| `impl/src/transport/media.rs` | 媒体共享句柄保留 profile 及 getter |
| `impl/src/transport/media_profile.rs` | 默认 Legacy 枚举与真实握手结果读取 |
| `impl/src/transport/mod.rs` | 模块注册和 transport 导出 |
| `impl/src/transport/relay/session.rs` | TurnAllocation 新入口、Legacy 委托及 profile 传递 |
| `impl/src/transport/session.rs` | Established/SessionParts 保存及 DirectSession getter |
| `impl/src/transport/tests/lifecycle.rs` | 两个原 Established fixture 从真实 handshake_data 补字段 |
| `impl/src/transport/tests/media_auth.rs` | 复用证书/endpoint fixture 的真实 ALPN、拒绝和取消回归 |
| `impl/src/transport/tls.rs` | 正式媒体 opt-in ALPN，登记/诊断原 ALPN |
| `impl/tests/media_profile.rs` | manual、候选、携票/punch、旧 API、诊断隔离与 getter |
| `impl/tests/relay/support.rs` | 旧与显式 profile API 共用的 TURN fixture |
| `impl/tests/relay/turn.rs` | 既有云端 TURN 场景加入四向及旧新混用回归 |

无写集扩展。父仓仅本报告不提交；临时模型与日志在本会话 scratch。

## 验证结果与可复现入口

| 验证 | 结果 |
|---|---|
| `python -B scripts/check_transport.py` | 通过，标准传输边界和 LF 校验通过 |
| 临时 Python unittest | 10 项通过，0 失败、0 错误，53 条连接状态轨迹 |
| 源码绑定 | 27 个函数锚点；检查从本端配置到真实 ALPN、授权完成到 getter 的路径 |
| 变异校验 | 8 组有实际影响的模拟错误均被约束拦截，含默认改 v2、握手来源替换、未知值伪装 v2、请求值冒充结果、登记升级/relay 漏传和 SessionParts 丢字段 |
| 既有 API | 49 个既有公开函数签名与固定基线一致；`self` 局部 `mut` 绑定不影响签名 |
| 授权及运行期 | 15 个关键文件与固定基线字节/hash 一致；另核对 27 个既有函数体不变，覆盖诊断收发、媒体驱动入口、取消/关闭、候选、MTU/TLS 身份校验 |
| 写集及文本 | 恰好 14 个 Ornova 文件；UTF-8/LF、无 BOM/尾空白，括号范围静态检查与 `git diff --check` 通过 |
| Rust/TLS/QUIC/TURN | 云端待验。本机未运行 Cargo、rustfmt、编译、网络服务或媒体 |

Python 复现（从任意目录）：

```text
python -B C:/Users/HEI/.fastctx/world/conversations/codex-5782f11f/scratch/test_media_profile_model.py
```

模型产物均明确 `proposed_model_only`，只验证静态绑定与内存状态回放。`T=C:/Users/HEI/.fastctx/world/conversations/codex-5782f11f/scratch`：

- `T/profile_source_contract.py`：源码锚点、兼容签名、写集、LF、关键字节对照。
- `T/media_profile_model.py`：协商/授权/取消与句柄传递模型。
- `T/test_media_profile_model.py`：四向、旧 API、诊断、拒绝/取消和变异回归。
- `T/404-model-results.json`：53 条 trace、函数锚点、14 文件 SHA256、关键文件未变 hash。
- `T/404-model-run.txt`：原始 unittest 日志。

真实 Rust 回归入口（以下命令只在真正云端使用，依赖现有云端 lock 流程）：

```bash
cargo test --locked -p ornova --test media_profile
cargo test --locked -p ornova --lib transport::tests::media_auth::media_profile
cargo test --locked -p ornova --lib transport::tests::lifecycle
cargo test --locked -p ornova --test media --test media_invitation --test stun_ticket
cargo fmt --all --check
cargo clippy --locked --workspace --all-targets -- -D warnings
```

新 integration target 有 5 个真实测试：manual 四向（含 enrollment 后正式 mTLS）、候选与携票/punch 的同 socket 四向、旧新 API 混用、诊断隔离、入口取消与 grant 拒绝。两个 getter、媒体句柄 clone/转移、host 开流/client 回包都参与断言。携票用例使用透明 USERNAME fixture 响应 STUN 后复用同 socket，覆盖 Ornova 的票据承载接缝；Onexus 票据签名校验仍由既有测试负责。

`media_auth` 新增 4 个真实测试：16 组媒体/诊断/登记 ALPN 组合、真实缺失/未知 ALPN 拒绝、host 已选 v2 后拒绝错误授权及取消 accept、client 已选 v2 后收到错误授权回执或本地取消不返回 Session。

TURN 四向及旧新混用嵌入原 `turn_two_mtls_identities_bidirectional_stream_and_1400_media`，原 Legacy 1400 媒体测试继续执行。现有 `.github/workflows/protocol-control2.yml` 的普通测试 skip 名单及 `impl/tests/relay/run_cloud.py` 的固定场景表均直接覆盖，无须工作流或 runner 改动。在现有 hosted coturn / 隔离网络命名空间环境，可定向执行：

```bash
cargo test --locked -p ornova --test relay_turn \
  turn_two_mtls_identities_bidirectional_stream_and_1400_media -- \
  --exact --nocapture --test-threads=1
```

本任务没有 push、dispatch 或 cancel 云端任务；父集成取得提交后执行现有 hosted 验证，再记录编译/格式/真实协商结果。

## 提交与最终交付核验

- 完整提交 SHA：`3bbbfe4f714d792042423c3ef99a2c33cf7c69d8`。
- 提交标题：`feat: 增加媒体控制协议协商`。
- 父提交恰好是固定基线：`1c2c613f3a61eea277e22368598407875ee8a011`；分支 `codex/ornova-media-profile`。
- 提交恰好包含上表 14 个文件；使用精确路径 `git add` 和 `git commit --only`。独占工作树提交后干净。
- 提交后逐个读取 Git blob 验证 SHA256，与已通过静态/模型验证的 14 份源码一致；27 个函数锚点一致。
- 本报告保留在父仓指定路径且未提交。没有修改 Oreach、Onexus、公共锁或工作流，没有 push/dispatch/cancel，没有派生或联系其他代理。
- 云端待验：上文列出的 Rust/TLS/QUIC/TURN 回归、rustfmt、clippy 和现有 hosted CI。当前交付结论为实现与静态验证完成。
- 最终核验记录：`T/404-delivery-check.json`；复现脚本 `T/verify_profile_delivery.py`。
