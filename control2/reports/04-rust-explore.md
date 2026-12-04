# 04 · Rust 引擎、UniFFI、Onexus 与隧道探索报告

探索日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。建议发布标识：`v0.1.0-control2.1`。

## 1. 结论与实际交付边界

当前三子仓是目录骨架，尚无 Rust crate、FFI、HTTP 服务、协议实现或构建工作流。可落地的首个闭环是：Windows/Android UI 经 UniFFI 调用同一 Rust 引擎；两端在局域网通过 mini-backend 的 HTTPS、证书指纹确认和一次性邀请建立真实连接，交换诊断消息，显示往返时间并正确断开；再接 Onexus 的账号、设备与会话协调。该版本可以证明原生库加载、跨语言调用、证书信任、双端通信与生命周期成立，应标为 **M0 + 部分 M1 的连接预览版**。

完整 M1 还需要 Ornova 的认证握手、STUN、复用 UDP socket 的打洞、受限 NAT 超时，以及自建中继的真实实现。媒体采集、编解码、画面渲染、输入注入与虚拟屏属于 M2–M4，不以“连上了”代替完成。若协议方向本轮已提供这些能力，可按下述接口扩展首版；否则明确报告所通过的通路。

Tailscale 不宜成为 Android 首版的强制依赖：官方 `tailscale = 0.7.1` 支持 Windows x86_64，但明确不支持 Android；libtailscale 需要 Go/cgo 与 POSIX socket 接口，不能假定可无改动回退到 Windows MSVC。Windows 可增加单独实验 feature；Android 返回明确的不可用能力和原因。

本报告只包含静态源码、官方发布元数据和接口核查。本轮未运行本地编译或云端构建，以下构建命令及测试名称是第二轮实现后的验收合同。

## 2. 当前事实与本地依据

| 事实 | 具体依据 |
|---|---|
| Rust 指 Oreach 引擎/UniFFI、Onexus 服务端，不是把 Compose UI 重写为 Rust | `C:/Users/HEI/Desktop/MoFo-Remote(2)/PLAN.md:24`、`:30`、`:42`、`:50` |
| 三仓均无 `Cargo.toml`、`Cargo.lock`、`.rs`、`.udl` 或 YAML 工作流 | 静态枚举 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova`；README 也声明骨架阶段 |
| Oreach 已有 `ffi`、`tunnel`、`mini-backend`、`client/windows`、`client/android`、`host/windows`、`host/android` 空目录 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/` 中 `.gitkeep`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/README.md:18` |
| Onexus 的 `server`、`tui` 为空；协议 `impl`、`spec` 也为空 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/README.md:10`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/README.md:10`，结合目录枚举 |
| 首版必须区分 M0/M1 与未实现媒体功能 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/DECISIONS.md:9` |
| 所有编译、打包及需编译的测试必须在 GitHub Actions | `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/DECISIONS.md:6` |
| 本地 Moonlight Embedded 是面向嵌入式 Linux 的 2.7.1 工程 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/README.md:5`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/CMakeLists.txt:2`、`:13`、`:32`，直接依赖 evdev/udev |
| Moonlight 的公共协议子模块目录存在，但当前含 0 个文件 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/.gitmodules:1`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/third_party/moonlight-common-c/` |
| Sunshine 是大型 C++ 可执行程序，非可直接链接的 Rust/C 稳定 SDK | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/cmake/targets/common.cmake:5`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/CMakeLists.txt:25` 要求 C++23；`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/src/main.h:15` 只有应用入口 |
| Sunshine 当前没有 Android 平台实现 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/src/platform/` 为 windows/linux/macos 等实现；`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/README.md:64` 起的平台表无 Android |
| 源码应按 LF 提交，当前部分文档/参考源码实际是 CRLF | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.gitattributes:1`；读取工具显示任务书等为 CRLF。本轮只新建报告，不做全仓换行转换 |

### PLAN 中须在实现前统一的两处语义

1. `C:/Users/HEI/Desktop/MoFo-Remote(2)/PLAN.md:106`–`:107` 规定两套后端分别拥有账号；`:113` 又写“账号 API 完全跑在 cf-edge、Rust 数据面永不接触账号”。建议锁定为：**edge 配套的 Rust 数据面不持有账号；self-hosted all-in-one 自己持有账号与数据库**。二者使用同一二进制的显式运行模式，不把公益账号密码转发给数据面。
2. `C:/Users/HEI/Desktop/MoFo-Remote(2)/PLAN.md:104` 写 CF 故障后数据面能独立跑。首版可实现的精确定义是：现有直连会话不依赖 CF 心跳；数据面继续处理未过期、可离线验签的票据。新增公益登录/寻址仍依赖 CF。完整离线注册需另设接口，不能由“进程仍在运行”推导得到。

以上为待主代理合并的建议，本轮不改 DECISIONS 或 Issues。

## 3. 首版分层与最小闭环

### P0：必须先通过的局域网真实通路

1. 两个应用各持有一个 Rust `Engine` 对象，状态目录由平台壳传入绝对路径，长期凭据通过平台安全存储接口交接。
2. 被连接端显式开启 mini-backend，生成并持久保存私钥和自签名叶证书；证书 SAN 包含实际发布的 IP/DNS。监听指定 LAN 地址或用户选择的网卡，向 UI 返回实际地址、端口、证书 SHA-256、一次性随机邀请令牌。
3. 控制端输入/扫码 `https://IP:port`、证书指纹和邀请令牌。首次探测仅用于取得证书资料，不发送账号、令牌或业务数据；用户确认指纹后才创建可信连接。令牌使用至少 128 bit 随机值、短时有效、单次消费；不要直接用六位数字做长期密钥。
4. 调用 mini `POST /v1/pair` 消费令牌，建立双方可识别的会话；随后 `POST /v1/diagnostics/echo` 发随机挑战并校验回包，显示真实 RTT、连接地址和实际传输种类。这里是两端之间的 TLS 加密诊断链路，不经过 Onexus 转发。
5. 点击断开、取消连接、关闭 mini 或切换后端，必须终止旧任务和监听器。再次启动使用持久证书；新进程重启后旧的临时邀请/会话令牌失效。

这种通路可在没有 CF、VPS、Tailscale 账号的局域网完成；它验证加密直连，但不代表 Ornova UDP 打洞已实现。第一版 LAN 发现可先用手动地址/二维码，mDNS 留给协议方向统一，避免新增一套私有发现格式。

### P1：接入 Onexus 与 Ornova 后的互联网通路

1. Rust HTTPS 客户端注册/登录指定服务器，取得访问令牌；账号以服务器配置档为命名空间。
2. 设备注册携带协议版本、公钥、角色能力；服务端验证设备归属，返回设备 ID。候选地址不是身份凭据。
3. 发起会话，目标端明确接受；双方交换经授权的候选地址、公钥和短效票据。
4. Ornova 在**同一个 UDP socket** 上完成 STUN 探测、候选打洞和后续传输。只获得公网地址或成功发出 UDP 包不能进入 Connected。
5. 完成双方身份绑定的握手，并交换加密随机挑战/响应后才进入 Connected；具体 wire format、Noise/其他握手原语及重放窗口由协议方向统一。服务端分发的公钥需与已配对设备身份或用户核对的指纹绑定，不能仅凭服务端给出的新公钥宣称抵抗服务端替换。
6. 公益路径超时返回 `TraversalFailed`，不暗中切到 Onexus 中继；自建模式仅在中继能力已实现且票据授权后使用 `Relay`。

建议等待预算以配置项实现：HTTPS 请求 10 秒、打洞总预算 8 秒、诊断回包 3 秒；期限内允许有限重试，取消优先。这些是首版产品默认值建议，不是网络成功率承诺。

### P2：独立验收的自建中继与 Tailscale

自建中继若纳入本次发布，应实现最小“两个已授权端点之间转发不透明数据报”，而非任意地址代理：票据绑定会话、双方身份、到期时间和配额；两端各证明票据/会话秘密并完成源地址可达性挑战后才建立映射；限制报文长度、每会话速率、总带宽与空闲期限。仅转发 Ornova 密文，检查禁用模式实际不监听中继端口。

如果本轮无法完成中继，首版必须 `capabilities.relay=false`，不接受会造成“已启用”假象的配置，并在 Release 中标明未完成 PLAN 的“自建默认中继”。不要仅添加 `relay_enabled=true` 或空函数就勾选该项。

## 4. 可固定的版本与已核实接口

以下版本在本轮通过官方 Rust 发布清单、crates.io 发布元数据、源码包或 Maven Central 验证存在。它们是候选基线，尚未组合编译；首个云端任务负责生成并提交各仓 `Cargo.lock`，后续全部 `--locked`。

| 组件 | 建议固定版本/配置 | 用途与选择理由 |
|---|---|---|
| Rust | `1.100.1`，edition `2024` | 官方 stable 清单日期 2026-11-27；三仓工具链保持一致 |
| UniFFI | `=0.33.0` | 引擎、bindgen 必须完全同版本；proc-macro + `setup_scaffolding!()`，不再另维护一份 UDL |
| Tokio | `=1.54.1` | `rt-multi-thread, macros, net, time, sync, io-util`，按 crate 补 fs；统一引擎异步运行环境 |
| Axum | `=0.8.9` | Onexus 和 mini HTTP 路由；0.8 参数路径使用 `/v1/devices/{device_id}` |
| axum-server | `=0.9.2`，`tls-rustls-ring` | `RustlsConfig::from_pem_file`、`bind_rustls`/`from_tcp_rustls`；配合 Axum 0.8 |
| Reqwest | `=0.12.28`，关闭默认 feature，启用 `json,rustls-tls-webpki-roots` | 首版避免额外 Android TLS JNI 初始化；`https_only(true)`、`redirect(Policy::none())`、`use_preconfigured_tls` 可用 |
| rustls | `=0.23.46`，关闭默认 feature，启用 `std,ring,tls12` | 明确唯一 crypto provider，避免一边 ring、一边默认 aws-lc 导致配置歧义 |
| rcgen | `=0.14.10` | `generate_simple_self_signed` 返回 `CertifiedKey { cert, signing_key }`；证书用 `cert.der()`/`cert.pem()`，私钥 `signing_key.serialize_pem()` |
| SQLx | `=0.8.6`，关闭默认 feature，启用 `runtime-tokio,sqlite` | 仅 Onexus self-hosted 使用内置 SQLite；用动态 `query`/`query_as` 避免首版编译时在线数据库；迁移直接执行版本化 SQL |
| Argon2 | `=0.5.3` | Onexus 密码哈希，限并发 `spawn_blocking`；与 CF 方向统一密码编码/测试向量 |
| serde / serde_json | `=1.0.229` / `=1.0.154` | 公共 DTO 和 HTTP JSON |
| thiserror / tracing | `=2.0.21` / `=0.1.44` | 类型化错误与脱敏日志 |
| sha2 | `=0.10.9` | 证书 DER SHA-256；使用成熟 API 系列，避免无必要迁移 |
| cargo-ndk | `4.1.2` | 云端 Android 交叉编译与 `jniLibs` 输出 |
| Android NDK | `28.2.13676358`（r28c） | Google SDK 仓库中存在；与 Android 方向统一 minSdk，建议本例 API 26 |
| JNA | `5.19.1` | Android 使用 AAR，desktop 使用 JAR；其发布历史包含 Android 16 KB 页大小修复，不能只照抄 UniFFI 文档最低 5.12.0 |
| Tailscale（可选） | `=0.7.1`，仅 Windows/Linux 支持目标的可选依赖 | 官方 README 的实际 MSRV 为 1.97，Cargo 的 1.92.0 只是较低语法门槛，不能据此选 1.92 工具链 |

Reqwest 0.13.5 当前存在，但 `rustls` 默认路径使用 `rustls-platform-verifier`；Android 必须打包其平台组件并通过 JNI 初始化 JVM/context，缺失会造成运行时失败。首版选 0.12.28 与静态 WebPKI 根证书有明确代价：不会自动信任 Android 用户安装的 CA。自建服务器采用专用指纹档，不通过全局导入根证书处理。[官方初始化说明](https://github.com/rustls/rustls-platform-verifier#android)、[Reqwest 0.12.28 源码](https://docs.rs/crate/reqwest/0.12.28/source/Cargo.toml.orig)。

Tailscale 的 README 示例使用 `ipv4()`，但 **0.7.1 实际公开源码是 `ipv4_addr()`**。适配器应以固定版本源码为准：

- `Config::default_with_key_file(path).await` 创建或加载状态。
- `Device::new(&config, Option<String>).await` 启动。
- `Device::is_authorized().await` 返回 `AuthState::Authorized` 或 `NotAuthorized(url)`；网络不可达会等待，外围必须设置超时和取消。
- `Device::ipv4_addr().await`、`udp_bind(SocketAddr).await`、`tcp_connect(SocketAddr).await`、`tcp_listen(SocketAddr).await` 提供用户态端点。

依据：[固定版本源码](https://github.com/tailscale/tailscale-rs/blob/v0.7.1/src/lib.rs)、[配置源码](https://github.com/tailscale/tailscale-rs/blob/v0.7.1/src/config.rs)。

## 5. Oreach 引擎和 UniFFI 契约

### crate 与绑定方式

建议在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/Cargo.toml` 建独立 workspace，成员为 `core`、`ffi`、`mini-backend`、`tunnel`、`bindings`。包名分别约定 `oreach-core`、`oreach-ffi`、`oreach-mini-backend`、`oreach-tunnel`、`oreach-bindgen`。

`ffi` 唯一导出库名为 `oreach_engine`，`crate-type = ["cdylib", "rlib"]`；发布产物是 Windows `oreach_engine.dll` 和 Android `liboreach_engine.so`。`bindings` 仅是宿主工具，依赖 `uniffi = { version = "=0.33.0", features = ["cli"] }`，调用 `uniffi::uniffi_bindgen_main()`；不要让 Android 库构建顺带编译 CLI。

UniFFI 标准 Kotlin 模板依赖 `com.sun.jna` 和 `java.*`，应生成到平台 JVM 可用 source set，再用 `commonMain` 的 `EnginePort` 接口与平台实现隔离。Windows JVM 与 Android 均可复用生成结果；不要把这些 Java import 直接塞进 commonMain。`EnginePort` 只定义 DTO/操作/状态，不调用网络库。

Android 壳把 `.so` 放在 `jniLibs/arm64-v8a` 并打包 JNA AAR；Windows 壳将 DLL 放到固定应用私有原生目录，在首次调用前配置受控搜索路径。加载失败必须显示 NativeLibraryUnavailable，不能切到返回成功的 mock。

### 建议的外部接口（设计合同，当前尚无代码）

| 调用 | 输入/输出及含义 |
|---|---|
| `Engine::new(config)` | `EngineConfig { state_dir, protocol_version }` → `Arc<Engine>`；创建一次运行时/调度器 |
| `capabilities()` | 返回 `lan_tls, ornova_udp, self_hosted_relay, tailscale, media_host, media_client` 及不可用原因；平台一致的 ABI，运行时报告差异 |
| `inspect_server(url)` | → URL、证书 DER/指纹、SAN、有效期与信任状态；仅用于未信任证书探测，无业务请求 |
| `configure_server(profile, trust)` | `Trust = PublicCa / PinnedLeaf { sha256, certificate_der }`；绑定规范化 origin |
| `login(credentials)` / `register_device(request)` | 类型化响应；账号凭据不写普通配置和日志 |
| `start_mini(config)` / `stop_mini()` | → `MiniOffer { https_url, fingerprint, invitation, expires_at }`；配对后失效邀请 |
| `pair_mini(offer)` | → `SessionInfo`；完成 pin 验证和一次性令牌消费才成功 |
| `connect_peer(request)` | → `SessionInfo { id, transport, peer_identity }`；Ornova 未启用时返回 UnsupportedCapability |
| `probe_session(id, challenge)` | → 校验过的响应及 RTT；挑战有界，诊断不支持任意文件数据 |
| `snapshot()` / `next_event()` | 状态快照与有限队列事件，协程消费后转成 UI StateFlow；同一 Engine 只保留一个事件消费者 |
| `cancel(operation_id)` / `disconnect(id)` / `shutdown()` | 取消任务、关闭 socket、停止监听；重复调用安全，完成后不再推送旧会话 Connected |

使用 `uniffi::Record`、`Enum`、`Error` 与对象句柄，避免暴露裸指针和系统 socket。建议错误码：InvalidUrl、TlsUntrusted、FingerprintMismatch、AuthenticationFailed、InvitationExpired、PeerUnavailable、TraversalFailed、UnsupportedCapability、Cancelled、Timeout。

状态顺序：Idle → Connecting → AwaitingTrust/AwaitingPeer → Connected → Closing → Closed，失败进入带具体原因的 Failed。TLS 建连、设备在线、打洞探测成功和媒体就绪应是独立事实；诊断版 Connected 的说明直接显示“诊断通道已连接”。

### 异步与生命周期

核心层由 Engine 持有 Tokio runtime/worker，网络与 mini 服务任务经该 runtime 的 handle 调度。导出 async API 由外语侧驱动 Future，不能假设 Kotlin `suspend` 自动提供 Tokio reactor；如直接运行 Tokio Future，使用 UniFFI `tokio` feature 与 `#[uniffi::export(async_runtime = "tokio")]`，并明确它与核心 runtime 的关系。

采用协程读取 `next_event` 可以减少 Rust 线程主动回调 JVM 的要求。若后续需要高频回调，要处理线程附着和退订。UniFFI 不提供完整的自动取消语义，Kotlin Job 取消后仍需调用显式 `cancel`/`shutdown`；会话任务通过取消信号退出并等待收尾。媒体帧不能逐帧转成大 `ByteArray` 经过 UniFFI，后续应走平台纹理/缓冲句柄。

依据：[UniFFI 0.33.0 模板](https://github.com/mozilla/uniffi-rs/blob/v0.33.0/uniffi_bindgen/src/bindings/kotlin/templates/wrapper.kt)、[异步说明](https://mozilla.github.io/uniffi-rs/latest/futures.html)、[Gradle/JNA 说明](https://mozilla.github.io/uniffi-rs/latest/kotlin/gradle.html)。

## 6. Onexus Rust 服务、mini 与协议边界

### 两种服务模式

`onexus-server serve --mode self-hosted`：TLS API + SQLite 账号/设备/会话，逐项开启打洞和已实现的中继。账号密码使用 Argon2id PHC 字符串；会话 token 存摘要、过期与撤销状态。首版同一账号的设备互连足够，跨账号分享随后增加明确授权。

`onexus-server serve --mode edge-dataplane`：仅 UDP 探测、打洞协调及必需健康接口；无账号库、无密码 API、无公益中继。信任经配置固定的 CF 票据签发公钥，票据含 issuer、audience、session_id、双方设备、公钥摘要、expiry、配额；不能让客户端自报“已登录”。Rust 与 TypeScript 票据格式/验签向量由 CF 和协议方向统一。

配置至少包含 `mode`、`https_bind`、`udp_bind`、`data_dir`、`tls_cert`、`tls_key`、`issuer_keys`、`limits`、`relay_policy`。self-hosted 模式初始化时只生成一次证书与数据库，重启保持身份；edge-dataplane 不因缺少 SQLite 自动退回另一模式。

### 建议的 HTTP v1 契约

以下为与 CF 方向合并的候选接口；应在第二轮开始前选定一份 OpenAPI/JSON 测试向量，而非两组各自改字段。

| 方法与路由 | 权限/行为 |
|---|---|
| `GET /healthz` | 存活状态、build/version；不输出密钥或设备列表 |
| `GET /v1/capabilities` | `api_version, protocol_versions, modes, transports, relay, media`；明示运行时能力 |
| `POST /v1/auth/register` | 注册政策允许时创建账号；同 IP/账号频率限制、长度限制；不作默认管理员入口 |
| `POST /v1/auth/login` | 账号密码换有过期时间的访问令牌；错误不泄漏密码/哈希 |
| `POST /v1/auth/logout` | 撤销当前令牌 |
| `POST /v1/devices` | 登录后注册本账号设备、公钥、平台、能力，返回服务端分配 ID |
| `PUT /v1/devices/{device_id}/presence` | 仅设备所属账号可更新，设 TTL；旧状态不能永久显示在线 |
| `GET /v1/devices` | 只返回当前账号可用设备 |
| `POST /v1/sessions` | 发起会话，验证双方归属/授权；返回 pending 及 session_id |
| `GET /v1/sessions?cursor=...` | 首版短轮询取得与本设备相关的邀请/状态；不直接枚举其他账号会话 |
| `POST /v1/sessions/{session_id}/accept` | 目标端授权；在此之后发放双方短效数据面票据 |
| `POST /v1/sessions/{session_id}/candidates` | 交换有界候选集合，不允许替换已绑定对端身份 |
| `DELETE /v1/sessions/{session_id}` | 任一参与端可关闭，撤销后续数据面许可 |
| mini `POST /v1/pair` | 指纹确认后的 TLS 上消费一次性邀请；无全局账号 |
| mini `POST /v1/diagnostics/echo` | 仅已配对会话，有界随机挑战回显 |

设备注册后另发绑定账号、设备和服务器配置档的设备凭据，presence、候选上报与 accept 校验该凭据或设备私钥签名，不能仅凭请求体的 device_id 认定目标设备已接受。

建议 JSON 公共字段使用 snake_case，ID/公钥为字符串，时间用明确的 Unix 秒整数；统一 `error.code`、`error.message`、`request_id`。错误状态固定 400/401/403/404/409/429，协议不匹配用明确 code。若 CF 采用另一套命名，以统一契约为准，Rust 不另做“兼容猜测”。

### HTTPS 与指纹实现

客户端 URL 解析时拒绝 `http://`、URL 内账号密码和非预期 scheme；HTTP 库再次设置 `https_only(true)`，禁止登录请求随重定向离开服务器 origin。

PublicCa 档使用 WebPKI 正常验证。PinnedLeaf 档每次握手先比较**叶证书 DER 的 SHA-256**，再验证该固定证书的名称/有效期及 TLS 签名，不允许 CA 成功就绕过现有 pin。证书变更返回 FingerprintMismatch，回到显式确认。不能用 `danger_accept_invalid_certs(true)` 完成业务连接。

首次探测需要专用无凭据 TLS 路径：收集远端证书，验签逻辑仍校验握手签名，不发送 HTTP 业务数据；用户确认后以匹配的 DER 创建按配置档隔离的 verifier。单纯 `add_root_certificate` 不等价于严格叶证书 pin，避免同一 CA 下换叶证书仍被放行。私钥与 token 不打印到 tracing；init 正常输出 URL + 证书指纹，管理员密码单独从 TTY/stdin 输入。

首版 `onexus-server init` 用 rcgen 自签名即可落实无域名部署；已有 CA PEM 可直接导入。ACME 自动签发与部署 TUI是后续部署工作，不能因为 TLS listener 可用就声称 TUI/ACME 完成。TUI 后续只封装同一 init/serve 配置逻辑。

### mini 与 Ornova 依赖规则

mini 是轻量库，包含监听、邀请、内存会话和诊断 API；不引用 Onexus 的账号 SQLite、TUI 或完整二进制。P1 的报文解析、身份校验、票据结构、STUN 与加密会话由 Ornova 提供，Oreach 和 Onexus 均依赖它，避免两份协议实现。

建议向协议方向索取：协议版本/错误类型、身份公钥编码、SessionTicket、候选地址 DTO、同 socket 的 STUN/打洞接口、认证握手与数据报 seal/open、ReplayWindow、加密挑战往返样例。具体 Rust 名称由协议实现统一；本报告不另定义 wire format。若协议选择 Noise，官方发布的 `snow 0.10.0` 可作为候选，但低熵 PIN 不能直接当 Noise PSK，身份绑定和配对流程需一起验收。

## 7. Tailscale 与媒体接入的真实限制

### Tailscale

- `tailscale 0.7.1` 为 pre-1.0，官方仍不承诺强兼容；直连已有实现，但 NAT traversal 仍在完善，实际可能回落公共 DERP。不要照早期发布博客写成“所有流量只能 DERP”，也不要把分配 Tailnet IP 等同于 P2P 成功。[官方固定版本 README](https://github.com/tailscale/tailscale-rs/blob/v0.7.1/README.md)
- `udp_bind`/`tcp_connect` 返回用户态 netstack 对象。普通 `std::net`、Moonlight 或 Sunshine 的系统 socket 不会因拿到 Tailnet IP 自动走进它。未来需要传输注入或明确的本地 TCP/UDP 转发层，并保留目标端口、数据报边界、MTU、取消与拥塞语义。
- Windows 先验证两个进程登录、UDP echo、断线/取消、持久身份。功能 `tailscale` 只在受支持目标声明依赖；Android 默认构建不解析/链接此平台实现，ABI 保留方法并返回 UnsupportedCapability。
- libtailscale 提供 `tailscale_new/set_authkey/up/getips/dial/listen/accept/close`，但连接是 POSIX fd，头文件描述 pipe/socketpair，`tailscale.c` 引用 `sys/socket.h` 与 `unistd.h`。目前读取的 `go.mod` 要求 Go 1.27.1、Tailscale 1.104.1。Windows 的 MSVC 不能直接消费这些实现；Android 也还需 NDK+cgo、Go runtime、包体和生命周期验证。源码依据：[header](https://github.com/tailscale/libtailscale/blob/main/tailscale.h)、[C 实现](https://github.com/tailscale/libtailscale/blob/main/tailscale.c)、[go.mod](https://github.com/tailscale/libtailscale/blob/main/go.mod)。这些 main 分支资料仅描述本轮状态，选用时应固定 commit。
- 用户态嵌入不占系统 VPN 槽位的目标可保留，但不要求用户安装 Tailscale Android VPN 客户端作为伪“内嵌回退”。

### Moonlight 与 Sunshine

`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/src/main.c:102` 先做 `gs_start_app`，`:146` 才调用 `LiStartConnection` 并传视频、音频与连接回调；`:160` 调用 `LiStopConnection`。配对入口是 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/libgamestream/client.h:49` 的 `gs_pair`。这说明设备发现、PIN 配对、启动应用、协议流、解码渲染是不同层。

后续控制端建议固定 `moonlight-common-c` 的版本，新增小型 C ABI 适配层由 Rust 管理会话和平台解码器；Windows/Android 解码、音频、渲染分别落实。当前公共 C 子模块没有源码，不能宣称已核对其全部内部接口或可编译。云端应从已固定的上游版本递归获取依赖，不从本机 `.temp` 复制空目录。

Sunshine 的启动涉及输入、编码器探测、HTTP 与 RTSP 线程：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/src/main.cpp:459`、`:465`、`:495`。RTSP 的 session 配置又包含密钥、分辨率、音频、客户端证书等，见 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/src/rtsp.h:84`。裁成嵌入式库需要明确 init/start/stop、线程/全局状态和 C ABI，不能把 `main()` 当库调用。

Windows Sunshine 参考工程使用 MSYS2/UCRT64；Rust 主引擎目标是 MSVC。跨编译器必须只通过受控 C ABI/DLL 边界或统一构建工具链，不能直接跨边界传 C++ STL 类型。Android 主机端没有可直接复用的 Sunshine 平台目录，需要独立实现权限、MediaProjection/MediaCodec 与受限输入桥；按 Android 方向报告推进。

## 8. 建议文件边界与协作交接

以下均为第二轮建议新增文件，不是本轮已创建内容。每个模块独立文件，`lib.rs`/`main.rs` 只做装配；功能增长时按职责拆分。

| 绝对路径 | 职责/负责边界 |
|---|---|
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/Cargo.toml` | Rust 引擎 workspace 与统一依赖 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/lib.rs` | 核心组装与 Engine |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/session.rs` | 会话状态与生命周期 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/runtime.rs` | Tokio worker、任务登记、取消 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/backend.rs` | Onexus/CF HTTPS 客户端与 DTO 转换 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/trust.rs` | URL 约束、指纹确认、pin verifier |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/transport.rs` | LAN/Ornova/Tailnet 调度与明确失败 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/lib.rs` | UniFFI scaffolding 与导出入口 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/api.rs` | 稳定外部方法；不写 HTTP/协议细节 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/types.rs` | Record/Enum/Error 与能力字段 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/uniffi.toml` | 包名 `cn.chenova.oreach.engine`、库名 `oreach_engine` |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/bindings/src/main.rs` | 宿主 bindgen CLI |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/mini-backend/src/lib.rs` | mini 启停与配置 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/mini-backend/src/pairing.rs` | 单次邀请、限流、内存会话 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/mini-backend/src/routes.rs` | mini HTTPS 配对/诊断端点 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/tunnel/src/lib.rs` | 能力与统一隧道接口 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/tunnel/src/tailscale.rs` | 支持目标的可选适配器，固定上游 API |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/tests/engine_lifecycle.rs` | 真实 mini/socket/FFI 生命周期测试 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/Cargo.toml` | 后端独立 workspace，首个成员 `server` |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/main.rs` | `onexus-server init/serve` CLI 组装 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/config.rs` | 模式、监听、证书和配额配置 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/tls.rs` | 初始化证书、读取 PEM、输出指纹 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/api/mod.rs` | 路由装配；auth/devices/sessions 各独立文件 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/store.rs` | SQLite 连接与事务 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/migrations/0001_init.sql` | 账号、token、设备、会话结构 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/dataplane.rs` | Ornova UDP 调度，不重复编解码/密码原语 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/relay.rs` | 仅自建的受限中继，实现后才开放 capability |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/tests/control_plane.rs` | HTTPS、鉴权、归属、持久化验收 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/tests/data_plane.rs` | 票据、UDP、模式隔离及中继验收 |

Rust 方向拥有上述引擎和 Rust 服务文件；不修改 `app` 的 Gradle/UI、`cf-edge`、Ornova `impl/spec`。UI 方向拥有 common `EnginePort`；Android/Windows 方向分别接原生库和安全存储；协议方向拥有 wire format 和加密；CF 方向与 Rust 共同确认 HTTP/票据合同后分别实现。

三个子仓保持独立 workspace，不把大仓变成跨子仓 Cargo workspace。Ornova 实现可编译后以完整 commit `rev` 固定 Git 依赖，release 不追踪浮动 dev2/main2。不要在子仓默认 CI 中使用仅本机存在的兄弟目录 path 依赖。Ornova 先通过 CI并提供固定 revision，再生成 Oreach/Onexus lockfile；本轮基线 commit 尚无 Cargo，不能拿它作为可用协议依赖。

工作流归属提前划清：Oreach 的原生构建由 Rust 方向提供步骤，Android/Windows 打包方向消费产物；共享 workflow 或根 Gradle 文件由主代理集中修改。建议 Rust workflow 路径分别为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/rust-engine.yml` 与 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/.github/workflows/rust-server.yml`。

## 9. 云端首版验收命令与通过标准

以下命令**只在 GitHub Actions 执行**。命令假设已创建第 8 节包名和测试目标、Ornova 依赖已固定、各仓 Cargo.lock 已由一次云端 bootstrap 生成并交由主代理审查提交。首个 bootstrap 可执行 `cargo generate-lockfile`；从第二次开始必须 `--locked`。本轮没有执行任何下面的命令。

### 9.1 Oreach：Linux 功能测试与生成 Kotlin

在 Ubuntu runner，working-directory 为 `Chenova-Oreach/engine`：

```bash
rustup toolchain install 1.100.1 --profile minimal --component rustfmt --component clippy
cargo +1.100.1 fmt --all -- --check
cargo +1.100.1 test --locked --workspace
cargo +1.100.1 clippy --locked --workspace --all-targets -- -D warnings
cargo +1.100.1 build --locked --release -p oreach-ffi --lib
cargo +1.100.1 run --locked --release -p oreach-bindgen -- \
  generate target/release/liboreach_engine.so --language kotlin \
  --out-dir ../build/generated/uniffi
```

UniFFI 0.33.0 的 CLI 直接接受库路径，`--library` 已是兼容旧参数；生成时读取当前 workspace metadata。平台 ABI 方法集合保持一致，另在 Windows DLL 上生成并比较绑定，防止 cfg 漏掉方法。[固定版本 CLI](https://github.com/mozilla/uniffi-rs/blob/v0.33.0/uniffi/src/cli/uniffi_bindgen.rs)

`engine_lifecycle` 必须真实启动 mini 并使用随机端口完成：正确 pin 配对、错误 pin 阻断、邀请过期/二次使用拒绝、加密 echo、取消等待、shutdown 后端口释放、重开引擎成功。对已经登录的 profile 切换服务器，验证旧 token 和会话不会进入新 origin。测试只检查本次闭环。

### 9.2 Windows 原生库与 JVM 接入

在 Windows runner 的 Bash，working-directory 同上：

```bash
rustup target add --toolchain 1.100.1 x86_64-pc-windows-msvc
cargo +1.100.1 test --locked -p oreach-ffi --test engine_lifecycle
cargo +1.100.1 build --locked --release -p oreach-ffi --lib \
  --target x86_64-pc-windows-msvc
cargo +1.100.1 run --locked --release -p oreach-bindgen -- \
  generate target/x86_64-pc-windows-msvc/release/oreach_engine.dll \
  --language kotlin --out-dir ../build/generated/uniffi-windows
```

验收除了 DLL 文件存在，还要由 Windows 方向新增 JVM 测试真正加载 DLL，调用 capabilities → start_mini → pair/probe → shutdown；最终 EXE 包中同时有 DLL、JNA 和运行时所需文件。Release 资产及原生库 SHA-256 写入构建清单，由主代理统一归档。

### 9.3 Android 原生库与 APK 运行

Ubuntu runner，working-directory 同上，示例假设 Android minSdk 26，Gradle 保持同值：

```bash
sdkmanager "ndk;28.2.13676358"
rustup target add --toolchain 1.100.1 aarch64-linux-android x86_64-linux-android
cargo +1.100.1 install cargo-ndk --version 4.1.2 --locked
export ANDROID_NDK_HOME="$ANDROID_SDK_ROOT/ndk/28.2.13676358"
export CARGO_TARGET_AARCH64_LINUX_ANDROID_RUSTFLAGS='-C link-arg=-Wl,-z,max-page-size=16384 -C link-arg=-Wl,-z,common-page-size=16384'
export CARGO_TARGET_X86_64_LINUX_ANDROID_RUSTFLAGS='-C link-arg=-Wl,-z,max-page-size=16384 -C link-arg=-Wl,-z,common-page-size=16384'
cargo +1.100.1 ndk -t arm64-v8a -t x86_64 --platform 26 \
  -o ../build/native/jniLibs build --locked --release -p oreach-ffi --lib
```

arm64-v8a 为交付 ABI，x86_64 供云端 emulator 测试。Android 方向将 `build/native/jniLibs` 接入真实 source set，打包 JNA 5.19.1 AAR；用 NDK `llvm-readelf -lW` 检查引擎和 JNA 所有 LOAD 段对齐，不能只验证 Rust 库。云端 instrumentation 必须实际加载 `.so` 并做 mini 配对/echo/shutdown；单纯 `cargo build` 不等于 APK 能运行。16 KB emulator/真机结果另记录设备型号/API 与页大小。

完整 APK、桌面 EXE 的 Gradle task 名称由对应平台方向初始化后锁定，本报告不编造尚不存在的任务名。

### 9.4 Onexus 服务端

Ubuntu runner，working-directory 为 `Chenova-Onexus`，包名约定 `onexus-server`：

```bash
cargo +1.100.1 fmt --all -- --check
cargo +1.100.1 test --locked --workspace
cargo +1.100.1 clippy --locked --workspace --all-targets -- -D warnings

cargo +1.100.1 build --locked --release -p onexus-server \
  --target x86_64-unknown-linux-gnu
```

`control_plane` 用临时数据库和真实 TLS listener 验证注册/登录、错密码、设备归属、双方授权、429、错误指纹、HTTP 拒绝、重启后证书与账号仍有效。HTTP 成功不能只靠 Router 内存 `oneshot` 测试；至少一条通过真实 TLS socket。

`data_plane` 在 P1 实现后验证：票据无效/过期拒绝、不同会话隔离、源地址挑战、真实 UDP 挑战往返；公益模式无中继、禁用中继不监听；自建中继确实只在两端间传递密文、停会话后停止转发。尚未实现时对应 capability 为 false，不能写恒成功测试。

附加一个单独的双端 GitHub Actions/VPS 集成任务验证跨机器 UDP：记录探测出的公网坐标、最终路径（Direct/Relay）、双方握手身份摘要、RTT、超时与失败码。loopback 只能证明协议/代码闭环，不能证明公网 NAT 打洞。使用受控 VPS/两台实际网络设备验证时由主代理提供已有环境，本轮不创建资源。

Onexus 的首个可下载服务产物建议为 Linux x86_64；说明最低 glibc 基线，或另建固定容器构建。避免把 Ubuntu 24.04 runner 产物直接描述成“任意 Linux VPS 通用”。Windows 服务端包可选增量，不影响 Windows Oreach 客户端。

### 9.5 可选 Tailscale 验收

在受支持的 Windows/Linux runner 单独编译 `tailscale` feature，基础 Android job 禁用该 feature。需要交互/认证的集成测试只在受信任 workflow 中用短效测试 auth key，建立两个独立状态目录的节点，完成 `is_authorized`、`ipv4_addr`、UDP echo 与取消/退出测试，并清理测试节点。凭据缺失时标记“集成测试未执行”；编译通过不写成 Tailnet 已验证。

首版交付记录至少列出：三仓 SHA、Rust/UniFFI/NDK 版本、Cargo.lock 哈希、绑定文件哈希、原生库哈希、运行的测试及真实结果、每个 transport/media capability。主代理以此决定哪些 M1 复选项可以勾选。

## 10. 真实风险与处理顺序

| 优先级 | 现实触发与影响 | 处理 |
|---|---|---|
| 首要 | 目前没有实现，只做 UI + 返回成功会形成假闭环 | 首先通过真实双端 TLS 配对/echo 与原生加载；能力基于实际实现 |
| 首要 | 公钥由服务端任意替换、pin 未真正比较或把 `accept_invalid_certs` 用于登录 | TLS 信任与设备身份绑定先写清；错指纹/错对端的测试必须真实失败 |
| 首要 | Kotlin Future 被取消，Rust 后台 listener/任务仍在，切换服务器后旧会话继续 | 显式 cancel/shutdown，任务登记和生命周期验收 |
| 首要 | 自建中继默认开启却无票据或源地址约束，会成为开放流量转发器 | 有认证/配额/两端映射后才启用；未实现 capability=false |
| 交付阻碍 | UniFFI/JNA 版本不一致、JNI 库遗漏或页对齐错误，APK/EXE 安装后加载失败 | 绑定与库同版本；Windows JVM 与 Android instrumentation 实际调用 |
| 交付阻碍 | tailscale-rs Android 不支持，libtailscale 回退额外需要 Go/cgo/平台适配 | 从 Android 必需依赖移出；Windows 独立 feature/云端实验 |
| 交付阻碍 | Moonlight common 子模块为空，Sunshine 是 C++ 应用且没有 Android host | 媒体另立里程碑；固定上游与 C ABI，按平台实施 |
| 运行错误 | 新建 socket 做 STUN 后用另一 socket 打洞，映射变化；只在 localhost 测试 | 复用同一 UDP socket；增加受控公网双端验收 |
| 运行错误 | self-hosted 与 edge 模式边界不明，CF 故障后新登录被误宣称可用 | 显式模式，离线只承认已有会话/未过期票据 |
| 构建错误 | 独立子仓引用本机相邻协议目录或浮动 Git branch | Ornova 先构建，固定完整 rev 与每仓 Cargo.lock |

建议执行顺序：统一 HTTP/FFI/协议交接合同 → Ornova 最小依赖可编译 → 引擎/mini/FFI 与双平台原生加载 → Onexus TLS/账号/寻址 → Ornova UDP 与受限 NAT 失败 → 自建中继 → Windows Tailscale 实验 → 媒体链。P0 与 Onexus 控制面可并行，但每个阶段均以已验收能力描述发布状态。

## 11. 官方来源索引

- [Rust stable 发布清单](https://static.rust-lang.org/dist/channel-rust-stable.toml)：读取到 Rust 1.100.1，2026-11-27。
- [UniFFI 0.33.0](https://crates.io/crates/uniffi/0.33.0)、[proc-macro 说明](https://github.com/mozilla/uniffi-rs/blob/v0.33.0/docs/manual/src/proc_macro/index.md)、[生成绑定](https://github.com/mozilla/uniffi-rs/blob/v0.33.0/docs/manual/src/tutorial/foreign_language_bindings.md)。
- [Axum 0.8.9](https://crates.io/crates/axum/0.8.9)、[axum-server 0.9.2 TLS 源码](https://docs.rs/crate/axum-server/0.9.2/source/src/tls_rustls/mod.rs)。
- [Reqwest 0.12.28](https://crates.io/crates/reqwest/0.12.28)、[rustls 0.23.46](https://crates.io/crates/rustls/0.23.46)、[rcgen 0.14.10](https://crates.io/crates/rcgen/0.14.10)。
- [Tokio 1.54.1](https://crates.io/crates/tokio/1.54.1)、[SQLx 0.8.6](https://crates.io/crates/sqlx/0.8.6)、[Argon2 0.5.3](https://crates.io/crates/argon2/0.5.3)。其余表内 Rust 版本均查 `https://crates.io/api/v1/crates/<name>` 并核对未撤回版本。
- [JNA Maven 元数据](https://repo.maven.apache.org/maven2/net/java/dev/jna/jna/maven-metadata.xml)、[JNA 变更记录](https://github.com/java-native-access/jna/blob/master/CHANGES.md)。
- [cargo-ndk 4.1.2](https://github.com/bbqsrc/cargo-ndk/tree/v4.1.2)、[Google Android SDK 仓库元数据](https://dl.google.com/android/repository/repository2-3.xml)：包含 `ndk;28.2.13676358`。
- [Tailscale 0.7.1 固定版本](https://github.com/tailscale/tailscale-rs/tree/v0.7.1)、[libtailscale](https://github.com/tailscale/libtailscale)。

本轮唯一写入文件：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/04-rust-explore.md`。探索未修改应用源码或其他任务文件，未执行 Git 写操作，未调用子代理，未进行本地编译。
