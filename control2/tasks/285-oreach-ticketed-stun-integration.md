# 285：Oreach 媒体批准后接入短效 PunchGrant 与携票 STUN

## 现状与依赖

- Oreach 当前 `dev` 基线：读取本任务时的 `origin/dev`；创建隔离 worktree 后把精确SHA记录进报告。
- Ornova 新客户端接口 `discover_cancellable_with_username(socket, endpoint, ticket, budget, cancel)` 已在 `Chenova-Ornova` `dev` 提交 `1c2c613f3a61eea277e22368598407875ee8a011`，GitHub-hosted push/PR云端 Rust 格式、tests、Clippy、Linux/Windows/Android构建和真实TURN门禁已通过。Oreach Cargo仍固定旧 revision `b48125bf327183d352675bf034823ddd6eb9312f`。
- Onexus签票 endpoint 是 `POST /v0/sessions/{session_id}/punch_grants`，body `{probe_public_key:<规范32字节base64url>}`，需要该设备 bearer token；响应有session_id/device_id/ticket/expires_at/udp_endpoints/relay_allowed。服务端只接受标准STUN USERNAME票据，核HMAC/过期/公开端点/576字节；后续仍必须现有 QUIC/TLS 完成认证。D022/D023要求普通`stun_endpoints`与独立`punch_endpoints`完全分开，`features.punch`尚为false。
- Oreach媒体协调已先显式批准，双方对同一accepted媒体会话分别生成host/普通STUN候选并交付UDP socket给Ornova；在此socket上加入携票STUN必须发生在同一 QUIC endpoint接管前。只为 `SessionGrant::MediaSession` 工作；诊断Echo、TURN、Tailnet路径不受影响。

## 工作区和写入范围

在主Oreach `dev` 精确基线后创建唯一隔离worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-285-punch-client`，分支`codex/oreach-ticketed-stun`。不在主checkout或其他worktree改文件。

预期独占路径（开始前核实际所有权；若需要增加路径，先把完整路径与理由写入报告方案）：
- `engine/Cargo.toml`：将 workspace `ornova` git rev pin 更新到已云端通过的`1c2c613f3a61eea277e22368598407875ee8a011`。
- `engine/core/src/control_plane/candidates.rs`
- `engine/core/src/control_plane/transport.rs`
- 新增或扩展`engine/core`针对性测试/测试support中能真实重现PunchGrant HTTP响应、携票STUN UDP、socket复用与TLS/授权回退的最少文件。
- 父仓报告 `control2/reports/285-oreach-ticketed-stun-integration.md`。

不得改Ornova、Onexus、根UI、Windows/Android媒体解码器、ABI、`engine/media-client`、`third_party`或`Cargo.lock`。Cargo.lock只能由主代理在更新后的dev上通过现有GitHub-hosted `Refresh engine lock control2` artifact生成、审核并提交；不得本机运行cargo或手改lock。

## 方案和行为合同

编辑前先把方案及实际路径owner、HEAD/diff/LF写入报告，再读D022/D023、任务275与当前源码。

1. 只有当前已批准control-plane媒体会话(`SessionGrant::MediaSession`)且服务端`capabilities.features.punch == true`时，才请求票据；普通`stun_endpoints`原路径继续运行，诊断连接不得请求票据。能力false时完全不请求并维持旧行为。
2. 每个参与设备独立用自己的session_id/device token调用PunchGrant API。创建有效Ed25519 probe key公钥并采用规范base64url；私钥不得写文件、snapshot或日志。校验响应session/device身份与当前profile/session相符、`relay_allowed=false`、过期不超过原准入/会话截止，端点1–4个、UDP、地址与端口有效；ticket作为不透明字符串传STUN，不解析或记录。
3. 对公开端点做有界DNS解析并优先匹配socket IP family。通过新增Ornova接口在**同一个**已收集candidate socket上发送ticket作为USERNAME、标准padding和FINGERPRINT，验证同一UDP端点、事务ID/XOR-MAPPED-ADDRESS。探测预算必须有界且受票据过期/现有媒体协调deadline限制；多个端点分配可预测的总预算，失败切下个端点或保留现有candidate，不能无限延长建立流程。
4. 成功映射才增加`srflx`候选，候选expires_at不得晚于PunchGrant expires_at和原accepted会话截止。QUIC/TLS认证仍是最终身份/权限边界。携票STUN失败不冒称成功；若只是UDP路径不可达，应能沿既有host/普通STUN候选继续，除非现有逻辑已决定不可用。`features.punch=false`或无配置维持兼容。
5. ticket/probe秘密不得进入JSON snapshot、失败文本、日志、artifact；不把Ornova QUIC认证的`grant`、session ID或候选审核放宽。现有media session revoke/取消必须中止HTTP和UDP等待，继续保证socket timeout恢复。

## 验证和交付

- 新增有价值的Rust测试，但不得本机cargo/rustfmt/Gradle/Java/设备/媒体。可运行 Python源码/JSON/文本/报文/内存夹具；不能把它宣称为Rust运行结果。
- 临时Python夹具应从源码/合同重现：只在批准media session取票；能力false/diagnostic不取票；session/device/relay/expiry错误拒绝；ticket用户名逐字节到达同socket STUN；探测取消/超时恢复原socket timeout；一个端点失败后按预算继续/保留旧路径；统计/日志不泄露票据。
- 审查原有control-plane host/listener、普通STUN、QUIC/TLS peer pin、媒体批准、撤销、Tailnet和TURN功能，没有削弱旧用例。复核LF、`git diff --check`、允许路径、精确提交路径。
- 在隔离分支用`git commit --only -- <完整授权清单>`提交，不推送/dispatch。报告写父仓指定路径，列明源码SHA、实现/测试路径、临时验证、Ornova pin、锁文件云端回填步骤和真正媒体/打洞端到端云端证据待办。
- 不开嵌套代理，不向其他运行代理发消息。务实原则：只处理这次实接入所需和能在云端复现的问题；不增加理论性防御与无关重构。
