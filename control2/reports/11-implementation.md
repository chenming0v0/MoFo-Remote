# 11 — Ornova 第二轮实现报告

日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 实际结果

完成 Chenova-Ornova 源码、协议规范、诊断 CLI、测试代码、GitHub Actions 与分发脚本。保留锁定的公共 Rust API，线协议为 `ornova/0.1`，发行版本 `0.1.0-control2.1`。

本轮已执行静态检查和独立 Python 密码向量计算。未执行本地 Cargo/Rust 编译、Rust 测试、Gradle/npm 构建；未发起 GitHub Actions，因此当前没有可报告的编译通过、真实 UDP 测试通过或平台二进制产物。18个 Rust 测试和两进程 CLI 验收已接入云端工作流，等待主代理推送后执行。

所有 shell 均经 fastctx `on hei1491`。未调用子代理，未向其他代理发送消息，未执行 Git 切换/暂存/提交/推送等变更操作。只修改 Chenova-Ornova 授权范围和本报告，未修改主代理 `.gitattributes`。开始时只有 README/CHANGELOG/LICENSE 等骨架，无既有协议实现；读取文件均为 LF。

## 文件清单

以下源码路径均相对于 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/`。

| 文件 | 实现内容 |
|---|---|
| `spec/v0.md` | 首先创建的冻结线协议、握手、邀请、STUN、探测、生命周期及公共接口说明 |
| `spec/vectors/v0.json` | 独立 Python cryptography 生成的公开固定测试向量 |
| `Cargo.toml` | workspace、版本、edition、许可证、release设置 |
| `rust-toolchain.toml` | 固定 Rust 1.100.1、rustfmt、clippy |
| `impl/Cargo.toml` | ornova package，rlib/staticlib/CLI，精确固定直接依赖 |
| `impl/src/lib.rs` | 模块及跨仓公共导出、协议/版本/消息上限 |
| `impl/src/error.rs` | 稳定错误枚举、code()、IO映射 |
| `impl/src/identity.rs` | Ed25519身份、PKCS#8 PEM/DER、SPKI、公钥ID、严格签名验证 |
| `impl/src/wire.rs` | 40字节报头、严格边界编码、Windows未认证数据报接收错误处理 |
| `impl/src/replay.rs` | 64包重放窗口 |
| `impl/src/crypto.rs` | HKDF、HMAC、方向独立AEAD、nonce、包计数上限及单元测试 |
| `impl/src/invite.rs` | 严格URI/JSON邀请、重复键拒绝、候选与期限验证、secret清理 |
| `impl/src/handshake.rs` | H1/H2签名与admission MAC、临时DH、transcript、H3/H4 |
| `impl/src/handshake_tests.rs` | 独立向量互操作、签名错误、全零DH、协商字段拒绝 |
| `impl/src/stun.rs` | RFC8489 Binding子集、IPv4/IPv6 XOR地址、FINGERPRINT、错误响应、同socket请求重试 |
| `impl/src/punch.rs` | HMAC探测、双向ACK、限速/抖动、有界候选、同socket探测 |
| `impl/src/transport/mod.rs` | 超时、收发与重试公共辅助 |
| `impl/src/transport/listener.rs` | listener、邀请、STUN、pending缓存、session墓碑、一次性消费 |
| `impl/src/transport/connect.rs` | 直连/公钥pin/复用socket连接，flight缓存重试 |
| `impl/src/transport/session.rs` | 后台接收、真实DATA、保活、H4重传、有界队列、关闭和密钥销毁 |
| `impl/src/bin/ornova.rs` | identity/listen/connect/stun/version诊断CLI |
| `impl/tests/protocol.rs` | 身份/邀请/报头/AEAD/乱序/重放/身份pin/边界测试 |
| `impl/tests/network.rs` | 双端真实UDP、同socket STUN→探测→握手、代理丢包改包重放、短accept重试、失败时限 |
| `impl/tests/stun.rs` | IPv4/IPv6、事务/来源、FINGERPRINT、重复属性、420、重试与预算 |
| `scripts/reference_vectors.py` | 独立参考向量生成和复算入口 |
| `scripts/pair_smoke.py` | 云端两个独立CLI进程、真实echo与关闭验收 |
| `scripts/package_dist.py` | 真实库/CLI、源码+vendor、许可证、lock、元信息、SHA256SUMS归档 |
| `.github/workflows/protocol-control2.yml` | 分支策略、云端lock、Linux/Windows测试、Android交叉编译与上传 |
| `.gitignore` | 忽略target/dist/vendor、Python缓存、诊断身份与邀请 |
| `NOTICE` | 自有许可、依赖许可与随分发提供源码说明 |
| `README.md` | 实际能力、公共接口、CLI、云端步骤与未实现能力 |
| `CHANGELOG.md` | 本版实现项及待验收状态 |

共32个新增或修改文件，加本报告；原 `LICENSE` 保留不变。19个Rust文件，最大文件约302行，协议/网络/测试分模块。

## 接口与交接

锁定接口保持：

- `Identity::generate() -> Result<Self>`、`from_pkcs8_pem`、`to_pkcs8_pem`、`public_key()->[u8;32]`、`device_id()->String`，支持显式 Clone，不实现 Debug。
- `DirectListener::bind(identity, bind_addr, advertise_ip)`、`invite`、`local_addr`、`accept(timeout)`。
- `DirectSession::connect(identity, invite, timeout)`、`send`、`recv(timeout)`、`peer_device_id`、`session_id`。
- STUN `encode_binding_request([u8;12])->Vec<u8>`、`encode_binding_success([u8;12],SocketAddr)->Vec<u8>`、`decode_binding_success(&[u8],[u8;12])->Result<SocketAddr>`，未更名。

补充接口：PKCS#8 DER与SPKI导入，`Invitation::from_uri/from_json/to_uri/to_json`，listener `bind_pinned/from_socket/discover/close`，session `connect_pinned/connect_socket/local_addr/close`，`PunchContext::from_invitation/for_responder/new`、`punch::probe`、`stun::discover/binding_response`。

跨仓使用事项：

1. 默认 `0.0.0.0:0` 监听通过本机默认路由选择可分享IP；多网卡或无默认路由应传 `advertise_ip`。路由选择只做UDP connect、不发送数据；STUN始终使用会话socket。
2. `accept` 超时可重调，pending握手不会因此重新生成密钥。每邀请最多4个pending、256个已认证session尝试，过期/消费后必须新建listener。首次有效H3消费邀请，H4缓存由接收线程维护60秒。
3. mini backend直接复用 DirectListener。引擎 worker可用短timeout轮询取消；session close释放socket、停止接收线程并清除密钥。
4. `send` 上限512字节；`recv` 返回真实数据/错误。`Error::code()` 含 `invalid_input/identity_changed/invitation_expired/timeout/unavailable/unsupported/io` 以及 `handshake_timeout/punch_timeout/discovery_deadline/stun_timeout/...`。引擎如需仅七类UI错误，应将具体阶段timeout归一为timeout，同时保留诊断阶段。
5. 长期身份导出返回String，平台收到后应仅放入安全存储。CLI的PEM文件是本地开发诊断入口，文件创建不覆盖，Unix权限0600；不会把私钥或完整邀请写到stdout。
6. Onexus服务端调用 `binding_response` 前须实现来源IP和实例总限流；Ornova提供编解码器，不拥有后端监听/账号状态。客户端STUN为单事务同步接口，上层决定端点列表；当前无跨事务RTT缓存。
7. Windows和Android库包含rlib/staticlib；未提供独立C ABI或JNI。Oreach继续将Rust crate链接进自己的UniFFI引擎。
8. 手动connect选择首候选的地址族，每socket最多4个活跃目标。跨地址族切换/更多候选轮换需上层新尝试；协调模式需上层提供同一session/context、双方身份、secret和同步候选。HTTP控制面仍由Onexus/OpenAPI负责。

## 静态验证实际记录

- 完整读取任务书、PLAN、DECISIONS、IMPLEMENTATION-CONTRACT和434行探索报告。
- 从官方crate源码核对ed25519-dalek/x25519-dalek/ed25519/pkcs8/zeroize关键API，修正 `pkcs8::LineEnding` 的导入路径；固定Rust1.100.1清单可下载。
- 实际运行固定Rust1.100.1发行包配套 `rustfmt 1.11.0-stable (20ddd01716 2026-11-25)` 的解析/格式化/`--check`，成功。下载的formatter最初缺配套DLL，发现退出码后补齐runtime，再通过subprocess check=True确认成功；没有运行rustc编译。
- `actionlint 1.7.7 -shellcheck= -pyflakes=` 成功；shellcheck/pyflakes未启用，Python脚本另用AST解析成功。
- TOML解析、工作流触发分支/PR约束/read-only permissions/upload缺失失败策略静态断言成功。
- `python scripts/reference_vectors.py --check` 成功：独立计算H1/H2/T/共享密钥/方向key与nonce/H3/H4/DATA。此结果是参考向量校验，Rust对照测试待云端执行。
- UTF-8/LF/BOM/行尾空白检查成功；修正Windows Python生成JSON的CRLF后重新检查。`git diff --check` 成功，额外扫描覆盖未跟踪新文件。
- 本地没有target目录或Cargo.lock。未调用cargo test/check/build/clippy，不把静态检查称为类型检查/链接或联网成功。

## 主代理需要执行的CI步骤

1. 审查并提交本仓dev2修改；主代理统一推送。工作流自动触发dev2/main2 push，或在允许分支手动dispatch。向main2的PR须为同仓dev2。
2. `lock` job用固定Rust1.100.1：无lock则 `cargo generate-lockfile`；已有lock则 `cargo metadata --locked`。下载 `ornova-control2-cargo-lock`，审查并提交Cargo.lock。工作流不自动推送。
3. 三个build job共享同一lock：Linux x86_64、Windows x86_64 MSVC、Android arm64。Linux/Windows执行18个Rust测试与两进程真实CLI回环；全部目标执行Clippy及release lib/bin构建。Android使用NDK28.2.13676358、API24 linker。
4. Linux还执行独立Python向量复算。`cargo vendor --locked`提供依赖源码和许可证；package_dist缺任何库/CLI/lock/vendor时失败。上传 `dist/`，if-no-files-found=error。
5. 检查三份 `Chenova-Ornova-<target>` artifact：rlib、静态库、CLI、SHA256SUMS、build-info.json、Cargo.lock、LICENSE/NOTICE及完整源码tar.gz。核对build-info commit/run/target。Android CLI不能作为APK交付；Windows CLI不是远程桌面主应用。
6. CI全部成功后，主代理将Oreach/Onexus的ornova依赖从branch=dev2改为审核commit rev，并在对应云端流程更新lock，运行跨仓集成。发布 `v0.1.0-control2.1` prerelease由主代理负责。

## 未完成能力与验收边界

- 本轮没有云端运行记录、编译结果、Rust测试结果或可下载平台产物；需要先执行上述CI。编译与Clippy诊断仍可能要求修正，不能以rustfmt替代类型检查。
- 已编写真实socket的回环/丢包/改包/重放测试；受控namespace NAT拓扑、Android真机、Windows异网设备与公网协调后的穿透尚未验收。
- HTTPS注册/寻址/协调客户端、服务端IP限流部署与持续在线事件不在本协议仓实现；上层完成协调后复用已有同socket接口。
- 无媒体、输入控制、可靠流、拥塞/FEC、TURN/中继、mDNS、Tailscale。README/CHANGELOG均按手动直连加密诊断预览说明。
