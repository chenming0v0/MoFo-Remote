# 21 — Ornova 协议与引擎使用独立审查

日期：2026-11-29。结论：**当前提交不能验收交付。确认 1 项 P1 和 3 项 P2；其中 3 项已由真实云端运行证实，1 项双向探测丢包问题由临时 Python 脚本移植状态机、使用真实 UDP 和认证报文复现。**

## 审查基线与方法

- 工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。
- Ornova：`125064eb18f4602e6ce8867b9b51d7ce6c87825d`，分支 dev2。
- Oreach：`6d79e09f04df2bb52f7b9484e830c1448dc78e07`。审查时两个子仓均无未提交修改；主仓原有修改不纳入本次写入。
- 已读任务21、PLAN、control2/DECISIONS、control2/IMPLEMENTATION-CONTRACT、实施报告11/12和探索报告05的相关设计。完整阅读 Ornova `impl/src`、`impl/tests`、`spec/v0.md`，以及 Oreach 引擎从 FFI 到 core、mini-backend、Ornova 的真实调用链；同时检查相应测试、诊断 CLI 和云端流程。
- 所有 shell 经 fastctx `on hei1491`。仅写本报告和当前会话 scratch；没有业务源码修改、本地 Rust/Cargo/Gradle/npm 编译、Git 写操作、工作流触发、子代理调用或代理间消息。没有读取另一组实现。
- 两个子仓 `git diff --check` 无输出；所审 Rust 文件均无 CRLF。对51个协议/引擎源文件与文档生成 SHA-256 清单用于复核基线。

## 发现

### F1 · P1：两仓精确依赖版本冲突，使 Oreach 引擎无法生成锁文件

**位置**

- [Ornova impl/Cargo.toml:27](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/Cargo.toml:27>)：`serde = "=1.0.219"`；28行固定 `serde_json = "=1.0.140"`。
- [Oreach engine/Cargo.toml:16](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/Cargo.toml:16>)：`serde = "=1.0.229"`；17行固定 `serde_json = "=1.0.154"`。14行将 Ornova dev2 引入同一依赖图。

**触发与复现**：按当前 manifest 正常运行引擎云端流程，在 bootstrap lock 阶段即失败。[Engine run 46222683199](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46222683199) 的真实日志为：

```text
error: failed to select a version for `serde`.
... ornova ... ?branch=dev2#125064eb
versions that meet the requirements `=1.0.219` are: 1.0.219
previously selected package `serde v1.0.229`
... dependency `serde = "=1.0.229"` of package `oreach-core`
```

临时脚本 `review21_repro.py` 读取两份 TOML，计算同名精确 pin 并与云端日志交叉断言，结果：

```text
serde:      Ornova =1.0.219 / Oreach =1.0.229
serde_json: Ornova =1.0.140 / Oreach =1.0.154
```

**影响**：引擎锁文件解析失败，集成编译、真实双 Engine 测试、UniFFI 双进程测试和平台引擎产物都无法进入验证阶段。云端已直接证实 serde 阻塞；serde_json 的第二组不一致由 manifest 静态校验确认。

**最小修复**：统一两仓共享依赖的版本约束，至少同时处理 serde/serde_json；由主代理重新运行云端锁文件解析及引擎验证。审定 Ornova 修复提交后，按契约将 branch 依赖改为具体 rev 并收录云端 lock。

### F2 · P2：控制端过早退出探测，连续丢 ACK 后双方进入不同阶段，无法恢复连接

**位置**

- [punch.rs:189](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/punch.rs:189>)：收到本地 nonce 的 ACK 后，经过300ms即返回；该判断先于 pending ACK 的发送处理。
- [punch.rs:207](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/punch.rs:207>)：对端 PROBE 的重试间隔增长为250/500/1000/2000ms。
- [transport/connect.rs:77](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/connect.rs:77>) 和 [transport/connect.rs:111](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/connect.rs:111>)：进入 flight 后只接收合法 H2，其余包直接丢弃，不能再响应 PROBE。
- 现有真实双向调用示例：[tests/network.rs:92](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/tests/network.rs:92>) 和 [tests/network.rs:111](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/tests/network.rs:111>)。

**触发**：协调模式两端使用同一 socket 同时 `probe`。控制端 A 收到被控端 B 的 ACK，而 A 发给 B 的前两个 ACK 丢失。A 已认定可达并退出探测，B 仍需要 A 的 ACK 才会进入 listener。之后 B 的 PROBE 被 A 的握手 flight 丢弃；A 的 H1 被 B 的 probe 丢弃。普通短时连续 UDP 丢包即可触发。

**临时复现**：`review21_repro.py` 按当前源码分支移植探测调度及握手的 PROBE 丢弃行为，用两个端点和一个 UDP 转发 socket 传输实际 ORNV 报头、HMAC 和 nonce，固定0抖动（源码允许值），采用与现有网络测试相同的5秒预算。脚本同时断言关键源码片段仍存在，输出：

```text
无丢包：A=Reachable，B=Reachable
仅丢 A→B 前两个 ACK：
  125ms  丢第一个 ACK；A 收到来自 B 的认证 ACK
  375ms  丢第二个 ACK
  438ms  A 退出 probe，进入握手
  750ms / 1750ms / 3766ms  A 在握手阶段丢弃 B 的 PROBE
  5000ms B=PunchTimeout
```

临时对照组仅增加“握手等待期间继续验证并响应 PROBE”，在同样丢两个 ACK 的条件下，B 于781ms收到 ACK，1093ms完成探测。该对照验证修复方向；没有改动 Rust 源码，也没有将 Python 移植复现宣称为 Rust 二进制测试通过。

**影响**：库已公开的协调模式在可达网络短时丢包后，仍会以 PunchTimeout/HandshakeTimeout 失败。当前 Oreach 的手动邀请模式由 listener 持续响应 PROBE，且尚未接入双向协调；本项不影响其无丢包 LAN 直连结论。

**最小修复**：让探测到握手的切换保留对有效 PROBE 的有界响应能力，直到对端也能推进；沿用原 socket、上下文、nonce 校验和总发送限流。不能仅以固定300ms延迟代替双方阶段收敛。补充云端丢两次 ACK 的双向探测→握手→echo 用例，并验证相反方向丢 ACK。

### F3 · P2：短 accept 测试的时序假设与 H2 限流冲突，Linux 流水线稳定失败

**位置**

- [tests/network.rs:289](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/tests/network.rs:289>)：第一次100ms accept结束后立即重发 H1；第二次只运行150ms accept，然后在294行无条件接收 H2。
- [transport/listener.rs:166](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/listener.rs:166>)：重复 H1 的 H2 应答间隔至少100ms。
- [transport/listener.rs:130](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/transport/listener.rs:130>) 与192行：自动 H2 重发从500ms开始，只在 accept 循环中执行。

**触发与证据**：H1 验证、签名和构造 H2 需要非零时间，所以第一次 accept 的100ms不等于“自 H2 发送后已过100ms”。两个相同提交的云端运行 [46222072148](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46222072148) 和 [46222679425](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46222679425) 都在 Linux `network.rs:294:52` 报 `WouldBlock / Resource temporarily unavailable`；Windows 两次均通过此用例。

临时脚本用虚拟时钟复现正常5ms H1处理成本：H2在5ms发出；首次 accept于100ms返回；第二个 H1在101ms到达，此时距 H2仅96ms，被100ms限流丢弃；第二次 accept于251ms结束，自动重传应在505ms执行。此后测试只阻塞读客户端 socket，监听端没有再次运行，因此没有 H2可收。

**影响**：Linux 网络测试阻断后续 Clippy、release、CLI 双进程和打包。源码 pending 保存在 listener 字段，短超时后没有清除；本证据定位的是测试调度缺陷，不能据此认定业务 pending 丢失。

**最小修复**：让 listener 在足以覆盖500ms重传的总预算内持续进行短 accept 轮询，并继续比较 H2 原字节及完成 H3/H4；或者在确实收到首个 H2后等待明确超过100ms，再发送重复 H1。保留业务限流，不为迎合测试删除它。

### F4 · P2：固定 Rust 工具链的 Clippy 已拒绝向量解码测试代码

**位置**

- [handshake_tests.rs:31](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/handshake_tests.rs:31>)：`.chunks_exact(2)`。
- [protocol-control2.yml:118](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/.github/workflows/protocol-control2.yml:118>)：固定 Rust1.100.1，运行 `--all-targets -- -D warnings`。

**复现与证据**：上述两次 Ornova 云端运行的 Windows 和 Android job 均报 `clippy::chunks_exact_to_as_chunks`，定位31行，并提示 `as_chunks::<2>().0.iter()`；随后退出101。`review21_repro.py` 对源码调用、工作流 flags、实际失败日志分别作断言。本机没有运行编译器来模拟这条诊断。

**影响**：Windows 虽然18个 Rust 测试通过，但发布构建和 CLI 双进程步骤均被跳过；Android也没有完成 release 产物验证。

**最小修复**：采用当前固定工具链建议的分块 API，保留固定向量的解码语义，再运行云端 Clippy/测试/打包。

## 已检查的协议与使用边界

| 范围 | 实际检查和证据 | 结论 |
|---|---|---|
| H1/H2 transcript、身份 | `handshake.rs`全文件；H1包含双方Ed25519公钥、context、session报头、临时密钥、随机数、版本/套件/features；H2签名包含完整H1并核对H1 hash。临时脚本独立验证两签名、两MAC，修改session后拒绝。Windows/Linux云端握手向量及坏签名用例通过。 | 已检查字段绑定，未发现可替换身份/协商字段的具体问题。 |
| 身份pin与引擎信任 | `connect_pinned`先比较邀请公钥；`bind_pinned`对H1 initiator公钥比较。Windows `caller_pin_rejected_before_network`及错身份/签名用例通过。Oreach `lifecycle.rs:66`调用普通connect，mini调用普通bind。 | 当前引擎以用户交换的新邀请为信任根，没有已配对设备公钥绑定入口；不宣称实现持久设备pin。TLS证书pin走core/trust，与设备公钥分离。 |
| X25519/HKDF | 双端拒绝非贡献共享输出；临时脚本用独立HKDF Extract/Expand复算4个方向key/nonce材料，核对公开向量；零公钥交换拒绝。 | 方向分离、transcript盐和域字符串一致。 |
| AEAD、nonce、重放 | FINISH序号0，DATA/PING/PONG/CLOSE共享从1开始的计数器；报头为AAD；2^32上限不回绕。临时边界脚本验证乱序、重复、64窗口、坏tag不推进窗口；云端对应Rust测试通过。 | 未发现nonce复用或未认证包推进窗口的具体问题。 |
| 邀请一次性/过期 | 结构体反序列化拒绝重复/未知字段，公钥与device_id绑定；listener墙钟和单调期限并用；H3验证后take唯一socket、清secret；短accept保留pending，已见session墓碑及4/256上限。Windows邀请数据测试和真实UDP测试中的listener.invite返回Closed已通过。 | 一次性消费逻辑成立；引擎已消费邀请再次连接测试仍待集成云端执行。 |
| H1–H4重传与丢包 | 缓存原字节，H1重复只回原H2；H3/H4使用原FINISH；session后台在应用未recv时回应H3；实际源tuple固定。Windows/Linux代理丢H2/H4、篡改和重放DATA测试通过。 | 已有握手丢包用例通过；探测阶段的丢ACK缺口见F2。 |
| STUN事务/来源/编码 | `discover`先限定server tuple，解码先核对transaction再处理成功或错误；严格长度、4字节填充、首属性、IPv4/IPv6 XOR、最后FINGERPRINT；同请求重传原字节并恢复socket read_timeout。临时脚本独立复算IPv4/IPv6的40/52字节响应、地址端口和CRC；Windows4项STUN Rust测试通过。 | 未发现来源/transaction绕过。服务端限流由调用者负责，端点列表/跨事务RTT缓存不在当前实现。 |
| socket复用 | discover/probe借用传入socket；connect_socket/from_socket取得其所有权；session try_clone共享同一socket；close/drop回收线程与socket。Windows/Linux同socket STUN→双向probe→握手→echo用例通过。 | 无丢包同socket链路已有实际Rust证据；公网NAT拓扑和异网设备没有验收记录。 |
| Oreach真实使用 | FFI→core→mini/DirectSession；只有connect返回真实会话才发布connected；诊断1字节kind+16字节ID+最多495字节正文，响应匹配ID和正文；3秒probe超时失败；close/drop回收；协议阶段错误归一。 | 源码调用与512字节DATA上限一致。引擎运行验证被F1阻断，不能以源码检查替代通过结论。 |
| 引擎生命周期和能力 | listener调用10秒accept、connect预算8秒、recv轮询200ms；stop取消后join；已有shutdown/端口重开/连接中断测试。stun/tailscale/media为false。 | 监听取消最坏约10秒是已公开行为；报告12关于“pending为局部变量”的原因已过时，当前Ornova已持久化pending。可后续缩短accept改善体验，不列为本次阻塞。 |

## 真实双端与云端结果

- **Ornova Windows**：两次运行均为18个 Rust 测试通过（3个库单元、5个网络、6个协议、4个STUN）。网络用例使用真实 UDP 双端线程和代理，包含中文、512字节消息、关闭、H2/H4丢包、改包/重放及同socket链路。Clippy随后失败。
- **Ornova Linux**：两次运行均为3个库单元通过、网络4通过1失败，失败即F3；后续协议/STUN测试未在该job继续执行。独立Python参考向量检查步骤通过，本轮也执行 `scripts/reference_vectors.py --check` 成功。
- **Ornova Android**：两次均在Clippy阶段失败；运行测试本来就未配置在Android目标执行。没有已验证的Android release交付结论。
- **两个独立CLI进程**：工作流内已有 `scripts/pair_smoke.py`，但本次两轮均被前置失败跳过；不能把线程级双端网络测试写成独立CLI双进程通过。
- **Oreach引擎**：[run 46222683199](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46222683199) 在依赖解析失败，双Engine Rust测试和生成UniFFI绑定的双进程测试尚未运行。

验收所需后续工作：修复F1/F3/F4并跑通对应云端流程；针对F2添加丢ACK的真实Rust双端测试并修复状态切换。修复完成后，主代理应按目标提交核验独立CLI/FFI双进程结果及产物，不沿用本报告对旧提交的通过记录。

## 临时验证材料

全部位于当前审查会话 scratch：`C:/Users/HEI/.fastctx/world/conversations/codex-96904169/scratch/`。

- [review21_repro.py](C:/Users/HEI/.fastctx/world/conversations/codex-96904169/scratch/review21_repro.py)：独立密码向量验证、真实UDP探测丢ACK复现及修复方向对照、短accept虚拟时钟、跨仓依赖与真实CI断言。
- [review21_boundaries.py](C:/Users/HEI/.fastctx/world/conversations/codex-96904169/scratch/review21_boundaries.py)：重放/AEAD、STUN数据及邀请消费源码顺序校验。
- [review21-results.json](C:/Users/HEI/.fastctx/world/conversations/codex-96904169/scratch/review21-results.json)、[review21-repro.log](C:/Users/HEI/.fastctx/world/conversations/codex-96904169/scratch/review21-repro.log)、[review21-boundaries.log](C:/Users/HEI/.fastctx/world/conversations/codex-96904169/scratch/review21-boundaries.log)：实际输出。
- `ornova-ci.log`、`ornova-ci-second.log`、`ornova-ci.json`、`engine-ci.log`：gh只读取得的云端记录。
- `review21-source-sha256.json`：源文件基线摘要。

重跑临时验证（Python3.12，cryptography46.0.5已存在；不调用Cargo）：

```bash
on hei1491 <<'RUN'
python 'C:/Users/HEI/.fastctx/world/conversations/codex-96904169/scratch/review21_repro.py'
python 'C:/Users/HEI/.fastctx/world/conversations/codex-96904169/scratch/review21_boundaries.py'
RUN
```
