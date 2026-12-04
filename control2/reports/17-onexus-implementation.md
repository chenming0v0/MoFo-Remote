# 17 — Onexus Rust 控制面与部署实现

日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。版本：`0.1.0-control2.1`。

## 交付状态

已在任务独占范围内实现 Rust HTTPS 控制面、部署 CLI、独立 STUN 协调器、CI 与交付脚本。路由集合与共享草案、当前正式 OpenAPI 的 21 个操作一致。本轮执行的是源码阅读、Rust 格式/语法解析、Python 静态检查和 SQLite 逻辑复现；未执行 Rust 本地编译、应用运行测试或云端流水线，不能将当前状态写成构建/运行验收已通过。

完整读取任务 17、PLAN.md、DECISIONS.md、IMPLEMENTATION-CONTRACT.md、04 Rust 探索报告、07 OpenAPI 规划报告、3617 行 OpenAPI 草案和任务 16。所有 shell 通过 `fastctx on hei1491`；无 Git 写操作、无子代理、无其他代理消息。未修改 `cf-edge/**`、`webui/**` 或 `openapi.yaml`；构建脚本仅读取并内嵌共享资源。

## 文件与实现

以下相对路径均以 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus` 为根。

| 文件 | 实现 |
|---|---|
| `Cargo.toml`、`rust-toolchain.toml`、`.gitignore` | server/tui workspace，Rust 1.100.1，固定直接依赖与运行状态忽略规则 |
| `server/Cargo.toml`、`server/src/main.rs`、`server/src/lib.rs` | onexus-server 单二进制入口与复用库 |
| `tui/Cargo.toml`、`tui/src/main.rs` | onexus-setup CLI，复用同一部署实现 |
| `server/src/cli.rs`、`config.rs`、`tls.rs` | help/version/init/serve/credentials；自签名、CA PEM 导入、SAN/有效期/链/私钥匹配校验；TLS 直接绑定 |
| `server/src/crypto.rs` | Argon2id 64 MiB/3 轮/并行度 1；随机 opaque token、SHA-256 摘要、Ed25519 严格验签和注册签名原文 |
| `server/migrations/0001_init.sql`、`server/src/store.rs` | SQLite WAL、版本迁移、单连接事务、到期清理、事件水位、撤销和限频 |
| `server/src/api/mod.rs`、`input.rs`、`auth.rs`、`cursor.rs` | 21 操作路由、严格 JSON 与 16 KiB 读取限制、分角色鉴权、HMAC 不透明游标、错误格式与 CORS |
| `server/src/api/devices.rs` | 公钥派生设备 ID、60 秒一次性挑战、登记/恢复、列表/详情/改名/撤销、90 秒租约和监听窗口 |
| `server/src/api/sessions.rs`、`snapshot.rs`、`mailbox.rs`、`meta.rs` | 同账号双设备授权、批准/拒绝/关闭、候选代数、幂等重试、有限邮箱/分页及能力响应 |
| `server/src/dataplane.rs` | coordinator 模式，复用 Ornova STUN 解析与编码，无账号存储、无任意转发 |
| `server/build.rs`、`server/src/web.rs` | 构建期 include_bytes 内嵌 Web UI 资产与正式 OpenAPI |
| `tests/harness.py`、`control_plane.py`、`security_cases.py`、`certificate_cases.py`、`udp_cases.py`、`requirements.txt` | 真实 TLS/UDP 云端测试、OpenAPI 响应校验、CA/错误/过期证书及权限/TTL/重试/持久化场景 |
| `scripts/verify_server.py` | --static、--runtime、--package；后两者仅在 CI=true 时运行 |
| `.github/workflows/rust-control2.yml` | 分支政策、云端锁文件生成、Linux/Windows 编译测试与发布包组装 |
| `README.md`、`CHANGELOG.md`、`LICENSES/README.md` | 部署操作、真实能力和许可/对应源码交付说明 |

## 控制面行为

- 公开入口仅健康、能力、注册、登录。账号 `a1_` 凭据 24 小时、设备 `d1_` 凭据 30 天，数据库仅存 token 摘要，逐次检查账号状态和设备撤销；设备侧操作拒绝账号令牌，同账号第三设备不可读取其他双端会话。
- 注册默认由部署工具生成一次性邀请码，明文只写私有 `registration-invite.txt`；配置只保存摘要，消费状态持久化。已有配置不会覆盖，重复启动不会恢复已消费邀请码。显式 `--registration open/closed` 支持不同部署政策。
- 设备挑战绑定实例、规范化 HTTPS origin、账号、公钥和 device_id；与草案签名原文逐字节一致。登记成功原子消费挑战、替换设备凭据、清除租约、关闭未完成会话。保留设备归属 tombstone，不跨账号转移。
- 账号最多 10 个有效设备、3 个未消费挑战；额外限制 100 个历史设备身份、32 个账号登录令牌、全实例 10000 个账号。公共和主体操作限频按合同初值；IP 总量另限 120/分钟，限频表最多 20000 项。
- pending 60 秒；批准协调 120 秒、准入 60 秒；候选最多 8 个、60 秒且不超会话寿命。终态/过期快照省略准入及候选。同代同正文重试保留原结果，旧代/同代异正文 409。
- 每设备最多 10 个 pending、200 个保留会话、128 个邮箱事件；轮询窗口有界、最短 2 秒；游标绑定主体和资源、300 秒到期，缺口返回 410。幂等记录 600 秒，只存引用与正文摘要，返回时重建当前安全快照。
- SQL 事务内先鉴权和限频，再使用业务保存点：业务失败回滚，限频与清理仍提交。单实例数据库文件锁阻止第二服务进程，避免跨进程破坏串行事务假设。
- 所有 API 响应 no-store，401 有 WWW-Authenticate，429 有整数 Retry-After；重复键、未知字段、无效公钥、DNS/URL 候选、过大正文和压缩正文被拒绝。CORS 默认同源，可显式配置 HTTPS origin 白名单。

## 部署与 UDP

`onexus-setup init` 生成私有目录、证书、配置、数据库与邀请码；正常输出 URL、DER SHA-256 指纹和文件位置，不输出私钥、令牌或邀请码内容。Unix 目录 700/文件 600；Windows 设置当前账户私有 ACL。提供完整 CA PEM 链与匹配私钥时先检查证书身份和有效期，不覆盖源证书或已有部署。

`onexus-server serve` 直接 TLS 绑定，没有 HTTP fallback；请求正文读取 10 秒超时、64 个并发请求上限，TLS 默认握手 10 秒、HTTP 首请求与读头 10 秒，并限制 HTTP/2 并发流。SQLite 单连接使 Argon2 工作最多一个同时执行。Ctrl+C 最多五秒优雅关闭。

`onexus-server serve --mode coordinator --udp-bind ...` 仅启动 UDP；不读取配置/SQLite。数据报最多 1200 字节、每 IP 60/分钟、全局 1000/秒、来源表最多 4096 项。复用 `ornova::stun::binding_response`；拒绝非 Binding 与格式错误报文，响应最多请求 3 倍（最小请求 IPv6 回包为 2.6 倍），不实现任何任意目的地址转发。

`features.relay/punch/admin/e2ee_handshake/media=false`；accounts/devices/signaling_mailbox=true，协调版本 ornova/0.1。真实 E2E 和公网 NAT 打洞由协议与客户端方向验收；首版没有认证中继、ACME 自动签发或交互式全屏 TUI。部署 CLI 已提供具体可执行入口，未将未实现功能伪装成功。

## 已执行验证

1. 本地直接运行已安装 rustfmt（1.9.0-stable，8bab26f4f6，2026-07-14；来自本机 stable 工具链），edition 2024、LF：格式化及 `--check` 通过；只做源码解析与格式，不运行 Cargo/rustc 编译。
2. `python scripts/verify_server.py --static`：当前正式 OpenAPI 的 21 操作对照通过；27 个源码/验证文件的 UTF-8/LF、SPDX、Python AST、四个 TOML 与 workflow 解析通过；迁移 user_version=1；72 条源码 SQL 经 SQLite EXPLAIN 通过。
3. 同命令加 `--spec ../control2/contracts/openapi.planned.yaml`：草案 21 操作对照通过。
4. Python 临时 SQLite 复现源码 SQL：140 次事件写入后保留 128 条且 mailbox_floor=12；业务保存点回滚保留限频计数；邀请码消费后重新 INSERT OR IGNORE 不复活；均通过。
5. 按草案示例复算设备挑战 signing_input，与草案 base64url 字节串完全一致。
6. `git diff --check` 通过，新增源码检查无 CRLF。所有 Git 命令只读。
7. 仅读官方缓存/源码包核对 Axum、axum-server、SQLx、Argon2、Ed25519、rcgen/rustls 的实际 API；没有本地依赖构建。

临时逻辑复现结果：`C:/Users/HEI/.fastctx/world/conversations/codex-989ba743/scratch/static-sql-validation.json`。

## 云端验收与产物

workflow 分支为 push dev2/main2、PR main2，branch-policy 要求同仓 dev2→main2；workflow_dispatch 也限制 dev2/main2。一个 Linux lockfile job 首次生成 Cargo.lock 并上传 `onexus-Cargo-lock`，后续已有锁文件只以 --locked 验证。两个构建 job 下载同一锁文件，运行：

```sh
cargo +1.100.1 fmt --all -- --check
python scripts/verify_server.py --static
cargo +1.100.1 test --locked --workspace
cargo +1.100.1 clippy --locked --workspace --all-targets
cargo +1.100.1 build --locked --release --workspace
python scripts/verify_server.py --runtime --binaries target/release
python scripts/verify_server.py --package --binaries target/release --target <目标三元组>
```

运行用例覆盖全部 21 个操作的真实 HTTPS 请求与正式 schema；错误 CA/指纹/域名/过期证书/私钥不匹配；明文拒绝；错密码、跨账号/第三设备、设备恢复与撤销、挑战过期、准入和候选到期、监听/游标缺口、并发 accept 幂等、重启持久化、邀请码单次消费与关闭注册；UDP 使用真实 socket 验证 XOR-MAPPED-ADDRESS、无效报文和限频。

CI 成功后生成 Linux tar.gz、Windows zip、每平台对应源 tar.gz、内含服务/部署工具、OpenAPI、Web UI、完整许可、依赖许可清单、verification.json、build-info.json、SHA256SUMS。对应源码使用 cargo vendor 和相对路径 .cargo/config.toml，云端执行 offline/locked metadata 核对依赖可解析。Linux 基线为 Ubuntu 24.04/glibc 2.39。upload-artifact 均设置 if-no-files-found:error。工作流不推送分支、不自动发布 Release。

## 主代理集成项

- 将临时 Ornova git `branch=dev2` 替换为审核通过的完整 `rev`，该 revision 需包含 `ornova::stun::binding_response`。首次云端生成 Cargo.lock 后下载提交，再跑完整矩阵；本轮未触发 CI，因此尚无编译/真实运行结果或二进制产物。
- 04 报告建议 serde 1.0.229 / serde_json 1.0.154；目前 Ornova 精确锁定 1.0.219 / 1.0.140，因此 Onexus 使用同版本。Axum 0.8.9 JSON 适配器使用 serde_core 新 trait，本实现关闭未用 JSON/form/query feature，并用严格自有 JSON 输入与 serde_json 字符串响应避免 trait 分裂。未来统一升级时应三仓一起调整锁文件。
- 运行固定 Rust 1.100.1 云端格式检查；本机已有 rustfmt 为 1.9.0-stable（2026-07-14），格式语法检查通过但不代替目标版本验证。
- 正式契约与 Web UI 由 CF owner 维护，当前 21 操作对齐。两个后端的公共正负场景对齐，Rust 用例直接验证共享 schema；本轮没有运行 CF 实例或跨后端差分测试。
- 本轮仅实现受限 STUN，不发布 punch_grants/relay/admin/password 路由；后续能力需独立定义与验收。
