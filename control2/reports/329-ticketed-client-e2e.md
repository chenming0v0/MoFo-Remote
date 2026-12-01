# 329：携票客户端真实 E2E 入口

## 实施前方案、来源与独占范围

已全文读取任务329、CLOUD-ONLY、285/303报告、316成功证据、D022/D023，并核对现有 Engine、relay、QUIC/TLS 测试与 engine-control2 workflow。任务文件明确授权实现、临时工作树和提交；本任务不派生或联系其他代理。

父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。源仓及基线 dev HEAD：`Chenova-Oreach` / `4e87e8d8d58503378e53e4d22c9e65d9f629e328`。独占工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-329-ticketed-e2e`；分支：`codex/oreach-ticketed-e2e`，从上述当前 dev 建立。源仓和新工作树初始干净；父仓已有其他任务 WIP 原样保留。

独占 owner 为任务329。精确写集如下，其余路径只读：

- `engine/core/tests/ticketed_punch.rs`：Cargo 自动发现的独立集成测试，无需改 manifest 或生产测试注册。
- `tests/transport/ticketed_punch_run.py`：GitHub-hosted 编排入口、固定来源与进程清理。
- `tests/transport/ticketed_punch_proxy.py`：真实 CF HTTPS 透明观察与真实跨会话响应重放故障。
- `tests/transport/ticketed_punch_capture.py`：loopback PCAP 解析与携票 STUN、映射、QUIC socket 关联。
- `tests/transport/ticketed_punch_checks.py`：跨层证据严格校验。
- `tests/transport/test_ticketed_punch.py`：纯 Python 文件/内存/mock 回归。
- `tests/transport/TICKETED_PUNCH.md`：入口、证据和能力边界说明。
- `.github/workflows/engine-control2.yml`：只新增对应独立 job；既有 job 不改。
- 父仓本报告 `control2/reports/329-ticketed-client-e2e.md`。

首次编辑前 `git diff --check` 通过；既有 workflow 和参考测试均 `i/lf w/lf`，属性 `text=auto eol=lf`，新文件按 UTF-8/LF 写入。生产 `engine/core/src`、vendor、锁文件、所有 media/UI、media-control2.yml、根仓 preview、原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。

## 已确认的实际调用链与阻断

1. `engine/core/tests/support/control_media.rs::Pair` 已通过公开 `Engine::request` 完成账号、双设备注册、选线、客户端明确申请和目标设备明确批准；测试 attach 的 Platform 只提供租约生命周期，不运行捕获、解码或媒体应用。
2. `engine/core/src/control_plane/transport.rs:263` 重新获取真实 capabilities；`:341` 通过 `candidates::punch_enabled` 判断是否进入 `request_punch_grant`；`:180` 向真实 CF `punch_grants` 发送本设备 bearer 和探测公钥。
3. `candidates.rs:61` 检查响应 session/device/期限；`:249` 调用固定 Ornova 的 `discover_cancellable_with_username`，传入收集候选时的同一个 UDP socket；`:262` 在 loopback 映射等于 host 时不重复添加 srflx。
4. `transport.rs:462` / `:493` 把该 socket 交给既有 listener/connect；`:502-513` 检查 TLS grant/session/peer。测试从真实已授权 transport 发送双向数据报并检查取消/撤销后的旧租约、旧引用与旧 transport 不可用。
5. 固定 Onexus `e17a398c04ed538367dda65026a3f7c054254f2a` 的 `cf-edge/src/meta.ts:25` 硬编码 `punch:false`。Oreach `candidates.rs:137-139` 只在 true 时申请票据。当前未经改动的完整 Engine 必然跳过携票路径；这是现有生产门控阻断，任务329没有修改权限。验收不得重写 capabilities 或手动替 Engine 申请票据来冒充客户端调用。固定版本下入口应明确失败并输出该原因，由主代理决定后续生产/测试接口方案。

## 实施方案

复用固定 Onexus 的 Runtime 进程管理、真实 Rust UDP 服务与 CF/D1 配置方式；全部账号、设备、会话、候选与签票由实际 Engine 发起。新增 HTTPS 观察器原样转发成功响应并只保存去敏证据；唯一负向注入是把同设备另一真实会话签出的完整原响应重放给新会话，不生成票据、不合成成功响应、不改能力位。

新增 Rust 场景覆盖双端批准和 QUIC/TLS 身份、双向实际数据报、会话关闭/设备撤销/待批准取消及旧引用拒绝；跨会话场景先保留真实旧票据再重放，必须看到真实注入与新会话未使用错误票据。Python 校验将 HTTP 原票 hash 与 tcpdump 被动捕获的 STUN USERNAME、transaction、XOR-MAPPED-ADDRESS、来源端口及后续 QUIC 双向流量关联。普通 host 直连成功不能满足携票通过条件；无票、无流量、0测试、来源不符、捕获丢包或进程失败均导致非零退出。

所有网络与编译仅在新增 GitHub-hosted Ubuntu job 执行，固定 Rust/Node/npm、Onexus SHA 与 Ornova pin；本机仅 Python AST/文件/hash/内存/mock 和 Git 校验，不运行 Cargo/rustfmt/Node/服务/媒体，不推送、不 dispatch。loopback 证据不代表公网 NAT 穿透、硬件媒体或生产功能启用。完成后精确路径 `git commit --only`，补齐提交、文件 hash、临时验证与云端待验项。

## 实施与本机验证结果

新增8个交付文件/改动路径均属于上文独占写集。Rust 测试由 Cargo 自动发现，复用现有 Pair 和测试 Platform，不改生产模块或 Cargo manifest；workflow 仅追加独立 `ticketed-punch` job，现有四个 job 的 YAML 结构逐项与基线一致。

真实客户端场景包含待批准取消、初次批准后的媒体 QUIC 双向数据报及关闭、同设备另一会话完整原始 PunchGrant 响应重放、第三会话批准后的设备撤销。TLS 身份断言使用生产 `established.rs:36-46` 从真实 DirectSession 构造的 AuthenticatedSessionRef；MediaSession 的公开 API 不暴露 TLS 身份字段。负向重放必须是另一已批准会话中仍有效的真实响应，并以响应 hash 与票据 hash 精确关联；它检验跨会话 PunchGrant 响应不被使用，生产拒绝响应后合法 host 直连仍可以成功。

被动捕获同时识别 Ornova 原有 Binding Indication、携票 Binding Request、Rust XOR-MAPPED-ADDRESS 与后续 QUIC。Binding Indication 不计作携票或 QUIC；不发送本任务自造的 UDP probe。测试对 loopback 去重 host/srflx 的既有行为做准确断言。原始 PCAP、Rust 失败输出、证书/配置/秘密与 Worker 日志不上传；artifact 只含去敏 JSON。门控关闭、零项测试、丢包、注入未发生、协议或来源不符、超时和清理失败都非零退出。

本机临时验证脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-182d953c/scratch/verify_329.py`。
结果：`C:/Users/HEI/.fastctx/world/conversations/codex-182d953c/scratch/329-local-validation.json`，`validation=python_files_static_memory_mock_only`，`status=passed`。
脚本 SHA-256：`7384c31fd30af5336026aa721e8ac32c3e0d73695333ade0c5f9d7e1c51cecf8`。

已执行15项纯 Python 回归；其中包含多组反例/Mock 场景：

- 缺失双端票据、错误 UDP 来源/目的端口、事务、XOR 映射、时间顺序、不同 QUIC socket、漏包及重复记录都拒绝。
- 能力关闭、把 punch 混入普通 STUN、待批准取消仍继续、跨会话响应不是原始响应/已过期/被实际发送、只拿 Binding Indication 冒充携票都拒绝。
- Rust 非零退出、0项/ignored/错误测试名、子进程超时和抓包丢包都拒绝；Mock 确认错误传播、受控进程回收、旧 passed 报告覆盖及失败落盘。
- 代理实际转发代码通过内存 Mock 检查保留响应字节与公开 Host；负向原响应仅在内存缓存重放；不合成票据、不改 capabilities。
- Python AST、UTF-8/LF/BOM、精确写集、既有 workflow job 不变、固定 Onexus/Ornova SHA 与实际公开 Rust 方法已静态复核。`git diff --check` 通过。

上述结果只证明编排与校验器及源码结构。未在本机运行 Cargo/rustfmt/Node/FFmpeg/应用/媒体/UDP/HTTPS；本任务未推送或 dispatch。Rust 实际编译、rustfmt/Clippy 结果与真实客户端协议运行均待云端。

## 云端交接与必须解决的阻断

入口：Oreach `.github/workflows/engine-control2.yml` → `ticketed-punch`；artifact `engine-ticketed-client-<run_id>-<run_attempt>`，文件 `ticketed-client-evidence.json`。构建和完整命令见工作树 `tests/transport/TICKETED_PUNCH.md`，Python入口 `tests/transport/ticketed_punch_run.py`，Rust用例 `ticketed_punch_clients_approve_quic_cancel_revoke_and_replay`。

来源要求：Oreach本次提交或主代理合入后的精确SHA；Onexus `e17a398c04ed538367dda65026a3f7c054254f2a`；Ornova `1c2c613f3a61eea277e22368598407875ee8a011`。GitHub-hosted Ubuntu、Rust1.100.1、Node24.22.3、npm11.19.1；原始锁文件、CF迁移与依赖安装、真实Rust二进制、真实client test可执行文件、loopback tcpdump权限必须齐全。

阻断复现步骤：用上述固定来源运行入口；未改动的CF返回punch=false，实际Engine在`transport.rs:341`跳过`request_punch_grant`，因此HTTPS中没有双端签票、抓包没有携票STUN。即使Rust普通QUIC生命周期场景全部通过，最终校验仍报`production_punch_gate_disabled`且退出非零。如果真实构建/协议链更早失败，报告记录实际阶段和失败类型，不标绿。

这不是任务329可越权解决的生产问题：具体路径为 Onexus `cf-edge/src/meta.ts:25`、Oreach `engine/core/src/control_plane/candidates.rs:137-139` 与 `transport.rs:341-368`。主代理需要先决定并实现有授权的测试能力入口，在生产features.punch继续false的前提下使真实客户端分支可被验收；本次没有添加伪造capabilities或强制跳过门控的补丁。新增job未设置忽略失败；按当前pin直接运行预期会暴露此阻断。

真实云端待验项：Rust编译/格式/Clippy、CF HTTPS Host与注册origin一致性、四会话生命周期、双方真实签票与被动STUN/QUIC证据、仍有效的跨会话完整响应拒绝、关闭/撤销、进程清理及artifact来源。即便loopback链未来通过，公网NAT和硬件媒体能力仍需独立真实验收；features.punch不由测试实现自动开启。

## 提交与精确交付文件

Oreach提交：`f2f70e8f91a8a7aa88a7953dea9b93975c7a3046`；父提交：`4e87e8d8d58503378e53e4d22c9e65d9f629e328`。分支：`codex/oreach-ticketed-e2e`；标题：`test: 增加携票客户端云端验收入口`。已使用精确8路径 `git commit --only`，提交前后diff空白检查通过，提交后隔离工作树干净。父仓报告位于本任务指定路径，由主任务统一收集。

提交文件与SHA-256（提交blob、工作树字节和本机验证记录三方一致）：

| 文件 | SHA-256 |
|---|---|
| `.github/workflows/engine-control2.yml` | `217acb991b53b44dbe6591ead709d1d0b6d2c6a58310413b30d015a7c594e073` |
| `engine/core/tests/ticketed_punch.rs` | `4216cda72e6399b66a4c5b85b2ed7bd88add8749ea51c6b5f1afbbdac966b0c0` |
| `tests/transport/TICKETED_PUNCH.md` | `d08cd7fc977c06f3c9d7659171acf9ef60b8a0d170d78f9815c439fe77a8207d` |
| `tests/transport/test_ticketed_punch.py` | `16e57fb5586543bc39811db0a4783d40e74da2ad5505e6fbcbac8c38b2c1f4da` |
| `tests/transport/ticketed_punch_capture.py` | `0b0696c814d2d93ec53765340e94e0f8e1afb0d8e1e1dc3cd194d954ef9688dd` |
| `tests/transport/ticketed_punch_checks.py` | `eb0725703c0d60d2df156863373a97797e78a70daebd5096f478a8585d68bb37` |
| `tests/transport/ticketed_punch_proxy.py` | `935395deb9a1c5c2e37fc773388b139974f51c5a1077a0adce0f97c76569a721` |
| `tests/transport/ticketed_punch_run.py` | `5249706179b353508a29f08cc9af21cffc21e7d976827d8f14d95b56d640ba36` |

本机验证结果JSON SHA-256：`621300160b438cee7a91a947499f85ac79a7bedd6f62158996cd926a41d9e849`。

最终状态：集成入口、严格校验、Python回归与云端接线已提交；真实客户端携票E2E未运行、未通过。已确认的生产门控阻断保留并报告；features.punch、公网NAT及硬件媒体均未被标为可用。本任务未派生或联系其他代理，也未操作Windows327、PiP328、preview310的独占文件。
