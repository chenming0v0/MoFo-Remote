# 285：Oreach 媒体批准后接入短效 PunchGrant 与携票 STUN

## 初始方案与工作区核验

实现限定在 `Chenova-Oreach` 独立 worktree；交付报告按任务书写入父仓 `control2/reports/285-oreach-ticketed-stun-integration.md`。目标行为是：仅已批准 `SessionGrant::MediaSession` 且 `features.punch=true` 的参与设备各自申请短效 PunchGrant；验证响应身份、权限、30秒票据期限和 UDP 端点后，在现有候选 socket 上以票据作为 STUN USERNAME 做有界探测。成功时加入受 session/grant 截止时间约束的 `srflx` 候选；能力关闭或临时 HTTP/UDP 探测失败时保留现有候选；显式取消及会话/身份终态错误按现有生命周期中止。普通 STUN、诊断 Echo、TURN、Tailnet、QUIC/TLS 最终认证、候选审核、冻结 ABI 与 `Cargo.lock` 保持原契约。

工作区为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-285-punch-client`，分支 `codex/oreach-ticketed-stun`，基线及当前 HEAD 均为 `93d54089ed48891df6c08448c60d780b04923979`。worktree 创建前已存在；当前 `git status` 干净，基线到 HEAD 无提交差异。代码路径由本任务限定并归属 `Chenova-Oreach` 子仓：`engine/Cargo.toml` 是 engine workspace 依赖清单，`engine/core/src/control_plane/candidates.rs` 是 core 控制面候选及 socket 探测实现，`engine/core/src/control_plane/transport.rs` 是批准后会话协调实现；目标 checkout 未发现根级 `AGENTS.md` 或 `CODEOWNERS`。针对性单测新增 `engine/core/src/control_plane/candidates_tests.rs`，由 `candidates.rs` 的 `#[cfg(test)]` 子模块加载：测试与生产探测实现分文件，覆盖能力门控、响应身份/期限/端点校验、ticket USERNAME 与 socket 复用、映射成功、失败保留旧候选、取消及 socket timeout 恢复。该文件属于任务书允许的 engine/core 测试路径。父仓报告仅在其指定路径写入。

编辑前目标源码的 Git blob 与工作树行尾已核对：三个既有目标文件均为 `i/lf w/lf`，属性为 `text=auto eol=lf`；初始 diff 为空。新增单测和父仓报告均按 LF 创建。

执行顺序：已完整读取 D022/D023、任务275及其报告、任务180/181与适用政策（`CLOUD-ONLY.md`、`IMPLEMENTATION-CONTRACT.md`、`FEATURE-ACCEPTANCE.md`、`BRANCH-PROTECTION.json`），并核对控制面会话、候选、撤销、HTTP取消、socket timeout恢复及 Ornova QUIC/TLS 认证源码。接入限定在当前会话 fresh capabilities 的 `features.punch`、非 relay 的 `MediaSession` 分支：以本设备 token 调用 PunchGrant，验证身份/期限/端点，再对每端点最多150ms、总UDP预算最多600ms的探测受grant和媒体截止双重限制；有界DNS也受该截止约束。HTTP/响应/UDP增强失败保留host与普通STUN候选；会话取消、profile撤销及当前会话终态错误继续终止连接。Ornova pin 更新到已通过的精确 SHA，不生成或改写 `Cargo.lock`。完成后以临时Python内存/静态夹具复现合同边界和回退，再静态复核允许路径、秘密泄漏、LF 与 diff；只提交授权路径，不推送。

## 实现与验证记录

仅在 accepted 会话候选交换前新增 PunchGrant 分支。分支用 fresh `/v0/capabilities` 的 `features.punch` 与当前 `SessionGrant::MediaSession` 门控，并排除 TURN relay；诊断 Echo、能力关闭及无配置继续既有路径。HTTP 使用当前 profile 的 device bearer token 和本次生成的 Ed25519 公钥调用 `POST /v0/sessions/{session_id}/punch_grants`。临时私有 seed 由 `Zeroizing` 清理；请求只携规范 base64url 公钥。

响应检查当前 session/device ID、`relay_allowed=false`、票据仍有效且不超过 D023 的30秒、原准入、session expires_at 与 coordination deadline；检查1–4个 UDP host/port/transport 和可装入 Ornova STUN USERNAME 的票据长度。HTTP JSON 中的票据字段在解析后清零，内部票据用 `Zeroizing<String>` 持有；失败文本、状态快照和日志均不包含票据。

每个公开端点做最多250ms DNS解析，优先选与候选 socket 同族地址。携票 STUN 单端点最多150ms、总 UDP 等待最多600ms，总收集受1.6秒上界以及票据/会话绝对 deadline 约束；映射成功后生成 `srflx`，expires_at 截止到 grant/session 较早期限。HTTP 临时不可用、响应不合格、DNS或UDP失败时保留已收集候选；端点失败后继续下一个。取消立即中止；Ornova 退出时恢复原 socket read timeout。通过后同一 socket 进入既有 Ornova QUIC/TLS 连接，TLS peer key、session ID 和 grant 校验代码保持与基线逐字一致。

实现文件：`engine/Cargo.toml`、`engine/core/src/control_plane/candidates.rs`、`engine/core/src/control_plane/transport.rs`；针对性 Rust 单测：`engine/core/src/control_plane/candidates_tests.rs`。Ornova pin 更新为 `1c2c613f3a61eea277e22368598407875ee8a011`。未改 `Cargo.lock`、ABI、media-client、third_party、UI、TURN/Tailnet 实现或其他受保护路径。

静态与临时夹具验证：

- `C:/Users/HEI/.fastctx/world/conversations/codex-479a7e0c/scratch/punch_285_contract_fixture.py` 退出码0。夹具从 Ornova 已有 Onexus 测试票据读取495字节真实格式样本，独立编码得到528字节 STUN 请求；逐字节核对 USERNAME、padding、FINGERPRINT/CRC、transaction ID、XOR-MAPPED-ADDRESS 与576字节上限。另覆盖能力门控、13种grant有效/无效响应、端点失败后保留旧候选、同 socket 重试模型、截止预算、取消、票据清理及普通 STUN/QUIC-TLS基线代码一致性。这是 Python合同/静态模型，不是 Rust 执行结果。
- `git diff --check` 通过；目标源码和单测均为 LF。路径、pin、普通 STUN 收集段和最终 TLS授权段由夹具对照指定基线；没有 Cargo.lock diff。
- 按 CLOUD-ONLY 未执行本机 cargo、rustfmt、Gradle、媒体或设备测试。

## 提交及云端待验

Oreach 提交：`e557d427f8d3ed07bc42f8b2f809e909c2c8655f`，分支 `codex/oreach-ticketed-stun`，基于 `93d54089ed48891df6c08448c60d780b04923979`。commit message 为 `feat: 接入媒体 PunchGrant 携票 STUN`；提交前 staged-path 与最终提交均只有任务书授权的四个 Oreach 文件。隔离 worktree 提交后干净；未推送或 dispatch。

提交文件 SHA-256：

| 文件 | SHA-256 |
|---|---|
| `engine/Cargo.toml` | `4a631466b8595dc644709adb8d96450506aad262cf8dba512a1539f8b30ae7e8` |
| `engine/core/src/control_plane/candidates.rs` | `11bd328d93ab2d22dad254e9b26d5351df1116ad6752cdc337796ddfa8c78100` |
| `engine/core/src/control_plane/transport.rs` | `55f0301bcab234688d482279ed92cc9ce852a9d86c2d98c924eeeeae9eef6a53` |
| `engine/core/src/control_plane/candidates_tests.rs` | `31059f4a8f74e3f86cef8be2bab4e5da7ac6304a6e1767ccdbde04a83e895829` |

后续由 GitHub-hosted `Refresh engine lock control2` 针对 Ornova pin `1c2c613f3a61eea277e22368598407875ee8a011` 生成 `Cargo.lock` artifact；主代理审核并回填锁文件。本地未生成或修改 `Cargo.lock`。随后需在云端运行 core 定向 Rust 测试、engine Linux/Windows/Android 与 Clippy 门禁，并用真实 Onexus+Ornova 部署完成双方媒体批准、各自签票、同 socket 携票 STUN、QUIC/TLS媒体授权以及撤销/取消 E2E 验收。以上云端证据尚未取得，不能据此提前开启 `features.punch`。

## 主代理复核及修复方案

整合前逐行复核发现 `engine/core/src/control_plane/candidates_tests.rs` 开头重复导入 `std::net::UdpSocket` 与 `std::thread`，Rust 会因名称重复定义而无法编译。其他候选检查与批准后会话接线符合本任务规定的门控、期限、回退与同socket边界。

修复方案：只删除该测试文件第10–11行第二组重复 `use super::*` / `use std::{net::UdpSocket, thread};`，保留第1–8行已包含的完整导入；检查修改前后LF、`git diff --check`、导入路径和提交文件清单。该修复不改变生产行为。完成后在本任务分支单独提交，再整合两笔提交到Oreach本地`dev`；Rust实际编译仍待GitHub-hosted验证。
