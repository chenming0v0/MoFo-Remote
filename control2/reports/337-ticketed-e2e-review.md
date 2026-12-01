# 337：携票客户端真实 E2E 独立复审

## 实施前方案、来源与写集

已完整读取任务337、任务329、329报告及 `control2/CLOUD-ONLY.md`。本次由当前任务独立完成，不派生或联系其他代理；用户执行持久化任务的指令已授权临时工作树、必要修复和精确路径提交。

- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`，读取时 HEAD `7dfa21abdbfa941c014e5c1b58c19bd49dd4cdc5`；父仓其他 WIP 保留。
- Oreach 源仓读取时 HEAD：`016859b539d1a9b3bbb8fabfe61d21a0cf96ee85`。
- 指定基线及工作树初始 HEAD：`f2f70e8f91a8a7aa88a7953dea9b93975c7a3046`。
- 独立工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-337-ticketed-review`。
- 分支：`codex/ticketed-e2e-review`；独占 owner：任务337。
- 编辑前 `git status --short` 为空，`git diff --check` 通过；下述8文件全部 `i/lf w/lf`，属性 `text=auto eol=lf`，无 CRLF diff 问题。

独占写集仅：

1. `engine/core/tests/ticketed_punch.rs`
2. `tests/transport/ticketed_punch_run.py`
3. `tests/transport/ticketed_punch_proxy.py`
4. `tests/transport/ticketed_punch_capture.py`
5. `tests/transport/ticketed_punch_checks.py`
6. `tests/transport/test_ticketed_punch.py`
7. `tests/transport/TICKETED_PUNCH.md`
8. `.github/workflows/engine-control2.yml` 中新增的 `ticketed-punch` job

父仓本报告为任务要求的记录路径；临时 Python 复现脚本和结果放在 `C:/Users/HEI/.fastctx/world/conversations/codex-731ba432/scratch`。

复审方案：完整核对8文件，沿生产 `control_plane/candidates/transport`、`support/control_media`、Onexus Runtime/CF/TLS/UDP 与固定 Ornova 的实际接口检查构建及协议链。用临时 Python 文件/内存/Mock 脚本复现真实字段、四会话生命周期、同 socket 关联、重放与失败传播问题；只修现实中影响验收的问题。修复后运行相关 Python 回归、静态来源/格式/写集校验，精确路径 `commit --only`，记录 SHA 与干净状态。

固定 Onexus `e17a398c04ed538367dda65026a3f7c054254f2a` 及门控失败断言保持；不改 Onexus 或生产源码/依赖锁，不伪造 capabilities、不代 Engine 签票。336 的能力配置由主任务统一对接。本机不执行 Cargo/rustfmt/Rust/Node/服务/FFmpeg/ADB/应用或媒体，不推送或 dispatch；实际编译、格式、真实协议与公网 NAT/媒体结果分别留待对应云端验收。

## 独立复审结论与已修问题

329 的入口实际调用 `support/control_media.rs::Pair` 和生产 Engine。已逐段核对 `control_plane/transport.rs` 的能力获取、签票、同 UDP socket 交接及 TLS grant/session/peer 校验，`candidates.rs` 的会话/设备/期限校验与 Ornova 携票 STUN 调用，以及 `established.rs`、`reference.rs`、`media_connection.rs`、`lease_state.rs`、`renewal.rs`、`devices.rs` 的授权/撤销行为。Onexus 已读固定版本 Runtime/CF 签票及 session/candidates 回执、TLS、UDP 实现；Ornova 已读固定版本 STUN 编解码/发送预算与真实 TLS、MediaSession API。

实际修复是验收入口的可复现漏检和结果标注问题，未把这些漏检描述为已发生的生产协议故障：

1. **四会话归属与撤销对象漏检。** 旧 `verify` 不使用已有 `created`/`registered` 记录，最后仅判断时间窗内存在任意 `device_revoked`。在完整内存证据中替换被撤销设备、删除全部创建记录、添加第五会话或交换创建目标，旧代码均接受。现要求两个注册设备、四次创建和三次批准的角色/设备/session 一致，且创建、批准、授权、关闭和 checkpoint 顺序匹配，撤销准确命中目标设备。
2. **重放时序和迟发票据漏检。** 旧代码没有关联批准→原响应重放→候选→TLS 的顺序，且对重放新票的检查止于 `replay_closed`。把重放移到批准前、候选移到重放前/授权后，或在关闭后加入被截留新票的 STUN，旧代码均接受。现检查完整顺序，整个捕获期所有携票请求均须属于两次正向会话；重放后 host 回退也须有对应候选 socket 的双向 QUIC。正向转发同时核对原始完整响应 hash 和 session，避免仅核对 ticket 字段。
3. **HTTP 摘要缺少请求/回执绑定。** 观察器现保留创建的双端设备 hash、候选代数，并核对 accept/close 回执 session ID、创建目标及 candidate receipt 的 session/generation。新增回归用当前 CF 实际字段检查错配拒绝及输出去敏。
4. **临时能力被误标为生产已开启。** 原编排将临时 Worker 的能力响应直接写入 `production_feature_enabled`。Mock 中临时 punch=true 时会错误宣称生产开启；现改为 `schema_version=2` 和 `test_runtime_capabilities`，`production_feature_enabled=false` 保持，适配336后不会混淆测试实例与线上部署。

Rust 场景补上实际认证引用的 peer device ID/route ID、租约 session ID、双端保留引用撤销，以及取消后旧 route/重新批准拒绝。双向 DATAGRAM 的载荷现在包含 session ID 和方向，避免所有会话都用同一常量载荷。手工把原多行短 `cp` 调用收敛为现有格式；没有运行本机 rustfmt，云端 format 仍待验。

未发现需要改动的 TLS 关闭校验路径：Python HTTPS 上游使用 `ssl.create_default_context(cafile=...)`；Engine 指纹校验还验证证书链/名称/握手签名；固定 Ornova 使用 TLS1.3 与双方证书身份验证。新增 `SSLCertVerificationError` Mock 验证错误进入失败证据，异常正文中的模拟凭据不会被输出。`ticketed_punch_capture.py` 与新增 workflow job 复审后保持原字节；其余6文件有必要修正。

## 本机验证与复现材料

仅 Python 文件/静态/内存/Mock 和只读 Git；没有本机服务、网络报文、应用编译或媒体运行。

- 原15项 Python 回归先通过；补充后 **19项通过**。相关负例覆盖四会话归属、双方设备、错误撤销、候选代数、响应 hash、重放时序/迟发新票、回退 socket、TLS失败去敏，以及非零退出/超时/抓包丢包/清理失败传播。
- 临时 `reproduce_337.py` 使用相同测试输入，对修改前后的校验器分别执行。**12个反例在旧代码中全部误放行，在修复后全部拒绝**；结果分别为 `337-before.json`、`337-after.json`。新完整夹具仍通过，不放宽原有门控/STUN/QUIC要求。
- 临时 `validate_337.py` 读取固定 Onexus 提交已有的6个非空公开票据/packet测试向量，通过原 `cf_punch_checks.check_grant`、本观察器和抓包解析器核对字段、原始响应字节、票据 hash、FINGERPRINT、PCAP及去敏；每个向量的7种绑定错误均拒绝，共42个反例。这里使用仓库已有向量，不签票、不发包，不充当真实E2E证据。
- 临时验证脚本以 Mock 显式封锁本机 socket 和子进程启动，复现门控关闭、客户端非零退出、超时、清理失败，全部保留 failed。模拟正常运行仍保留 `production_feature_enabled=false`。
- Python AST、全部8文件 UTF-8/LF/无BOM、Ornova manifest/lock pin、只读源码/接口、原 workflow 全字节不变、精确写集与 `git diff --check` 通过。

临时材料目录：`C:/Users/HEI/.fastctx/world/conversations/codex-731ba432/scratch`。

| 材料 | SHA-256 |
|---|---|
| `reproduce_337.py` | `f648cf936b98650228514fa27900722e23c14efe89cc9cd9017157b1736f9111` |
| `validate_337.py` | `65f7e0a66599d0c992977c8f493d90f2eafff40d28f25f0e16fcff4e118a00a6` |
| `337-before.json` | `505909530035f1f4cc27a5830c85881b01c6dbd14d5e227ced6a5402b3c15865` |
| `337-after.json` | `17109bd6e0b03856cb1a4e06de1635f5706f9ca3e76d4e598cc38b92b14b3833` |
| `337-local-validation.json` | `28e5150f0e059c406e88307811581a0e9febc1818f66dd3bbcbcc7c5d0f8633c` |

复现命令（根目录为本工作树）：

```bash
python -B tests/transport/test_ticketed_punch.py
python -B C:/Users/HEI/.fastctx/world/conversations/codex-731ba432/scratch/reproduce_337.py --root "C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-337-ticketed-review" --expect fixed --output C:/Users/HEI/.fastctx/world/conversations/codex-731ba432/scratch/337-after.json
python -B C:/Users/HEI/.fastctx/world/conversations/codex-731ba432/scratch/validate_337.py
```

复审期间父目录 Onexus HEAD 从 `e17a398...` 由外部工作推进到 `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`。后半段验证已从 Git 导出 `e17a398` 到 scratch 只读快照，并逐文件与该提交 blob 对比，未采用外部新增功能、未修改 Onexus、未改本入口 pin。

## 336 对接位置与云端待验

固定来源仍为 Onexus `e17a398c04ed538367dda65026a3f7c054254f2a`、Ornova `1c2c613f3a61eea277e22368598407875ee8a011`。门控关闭时 `production_punch_gate_disabled` 断言保留；当前组合不能宣称完整客户端携票E2E通过。

336 的正式提交完成后，由主代理统一：

1. 更新 `tests/transport/ticketed_punch_checks.py::ONEXUS_SHA`。
2. 更新 `.github/workflows/engine-control2.yml` 的 `ticketed-punch` job 第二次 checkout 的 `ref`，以及 `tests/transport/TICKETED_PUNCH.md` 的固定来源说明。
3. 在 `tests/transport/ticketed_punch_run.py::start_cf` 生成的隔离 `config["vars"]` 中，按336实际交付的字段接入显式 opt-in；保持默认部署/线上关闭。无须改观察器能力响应或手工代 Engine 申请票据。
4. 保留原 secret、真实UDP endpoints、PUBLIC_ORIGIN/Host、临时TLS证书、CF迁移与固定Runtime的对接；同时确认新后端仍符合本文读取的 `check_grant`/Runtime接口。

云端待验：Rust实际编译、rustfmt/Clippy、TLS握手与CF Host/origin、四会话完整生命周期、双方真实签票/同socket STUN→QUIC、仍有效的完整跨会话响应拒绝、撤销后旧引用/transport失效、tcpdump零丢包、清理与最终artifact来源。当前任务未推送或dispatch；loopback成功也不能代替公网NAT、硬件媒体或线上能力验收。

## 提交与最终交付

提交：`db98de787a68125f25e60a090e909b755e3998ac`；父提交：`f2f70e8f91a8a7aa88a7953dea9b93975c7a3046`。
分支：`codex/ticketed-e2e-review`；标题：`test: 修正携票验收的会话与抓包关联`。

使用精确6路径 `git commit --only` 完成提交，未纳入其他文件。提交前后 `git diff --check` 通过；提交后 `git status --porcelain=v1` 为空，指定工作树干净。逐文件核对提交blob、工作树字节与本机验证记录，8文件摘要一致。父仓本报告由主任务收集。

| 文件 | 状态 | SHA-256 |
|---|---|---|
| `engine/core/tests/ticketed_punch.rs` | 已修改 | `015e6e987a04ec043097fae0e91ec92b82165827f82f964c31e0fcec5f023641` |
| `tests/transport/ticketed_punch_run.py` | 已修改 | `86cbe4719dd5200620383ec11bc33463db9fd2c1b0fb59b9546176f2ccee0472` |
| `tests/transport/ticketed_punch_proxy.py` | 已修改 | `be57e0121ef6fad0e90fe8c57fa20bd84b658766733be18e21c064379564b7d7` |
| `tests/transport/ticketed_punch_capture.py` | 复审后保持 | `0b0696c814d2d93ec53765340e94e0f8e1afb0d8e1e1dc3cd194d954ef9688dd` |
| `tests/transport/ticketed_punch_checks.py` | 已修改 | `a291786145499f41cf00efc7e5c64a55c9dbec962b734e785f9cf02299e1e622` |
| `tests/transport/test_ticketed_punch.py` | 已修改 | `94f0ead979ede8abf8c75434b58f8411e91ed69c581d3421867a9a9338e106f7` |
| `tests/transport/TICKETED_PUNCH.md` | 已修改 | `5420da6b02fc170d51129c1370ca9649f204eabd2a84d7f018d985b71a4d0ea1` |
| `.github/workflows/engine-control2.yml` | 复审后保持 | `217acb991b53b44dbe6591ead709d1d0b6d2c6a58310413b30d015a7c594e073` |

提交后校验记录：`C:/Users/HEI/.fastctx/world/conversations/codex-731ba432/scratch/337-post-commit.json`。

最终状态：独立复审8文件、修复6文件、Python/静态验证和精确路径提交完成。实际Rust构建、格式、Clippy和客户端真实携票E2E仍待云端；固定门控失败保留，336对接位置已记录。全过程未派生或联系代理，未推送/dispatch，未修改生产源码、依赖锁或Onexus。
