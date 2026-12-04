# 93：标准 TURN 客户端接手与集成准备

## 实施方案

1. 对照 93/87 任务、87 报告、D008/D012–D014 与 TURN 部署合同，逐文件审查继承的 Ornova transport、Oreach control plane 和 relay 测试；核对实际 Quinn/webrtc-rs API 使用点、取消与清理路径、并发读者、凭据流、零字节数据报及 1452 字节 QUIC UDP 上限。
2. 确认本次独占源码和测试改动的基线、工作区差异及 LF/CRLF，再完成必要修正与真实 TURN/双 Quinn 身份云端验证入口；既有 QUIC/TLS 安全路径和直连语义保持一致。
3. 对新增源码做静态审查与差异/行尾校验，不在当前设备编译、运行、测试或联网。公共依赖、锁文件和 workflow 留给主代理，报告提供精确 manifest/模块/依赖与云端命令建议。
4. 完成后记录精确改动路径、静态结论、云端实际待验项及尚未实现的接口接缝。

## 执行边界和状态

工作根为 `C:/Users/HEI/Desktop/MoFo-Remote(2)`。只处理 Ornova transport/relay 测试、Oreach `control_plane`/relay 测试与本报告。继承的任务87工作区差异均予保留；没有 Git 写入、编译/运行、网络测试、workflow 调度、联系或派遣代理。`Chenova-Onexus-integration.patch`已阅读但未修改。公共 manifest、lock、workflow 接缝留给主代理。

本轮实际新增修改只有：

- Ornova `impl/tests/relay/turn.rs`：加入双向空 QUIC 应用 DATAGRAM 和 relay MTU/DF 拒绝场景；将真实 Refresh 用例改为加速且可判定的期限结构。
- Ornova `impl/tests/relay/run_cloud.py`：登记 MTU/DF 场景；Refresh 场景使用 coturn 60 秒分配上限，其余场景继续使用 600 秒。
- Oreach `engine/core/tests/relay/credentials.rs`：分别断言 1400 字节上限和 `dont_fragment=false` 返回 `mtu_unsupported`。
- Oreach `engine/core/tests/relay/run_cloud.py`：运行 Oreach relay 凭据单测，再执行真实 Onexus + 双引擎隔离网络用例。
- 本报告。

上述四个源码/测试文件在任务87时已经存在于未提交工作区；本轮只作了列明的增量修改，没有重置或覆盖前任实现。

## 审查结论

### Ornova 标准 TURN 与 Quinn 接缝

继承实现位于 `Chenova-Ornova/impl/src/transport/relay/`：

- `allocation.rs` 使用 `turn 0.17.3` 的 `Client`、`Client::allocate` 与 `RelayConn`，TURN 报文、认证、Permission/ChannelBind/Refresh 和 Refresh(0) 关闭交由上游实现。TURN worker 使用独立 Tokio runtime；请求取消、凭据截止、分配租期及媒体租期分别驱动关闭。peer 准备阶段以零长度 peer 数据触发上游权限/ChannelBind 流程，并以实际 ChannelData 到达作为绑定已就绪条件，不把探测数据送入 QUIC 媒体队列。
- `wire.rs` 只把上游 TURN 客户端的 UDP Conn 接到 Quinn Tokio UDP wrapper；限制 TURN 服务端地址、通过 `RecvMeta.len/stride` 拆分 GRO、逐条发送 TURN UDP 报文，不启用 GSO；本地 DF 未满足时拒绝建立。TURN 协议解析与报文生成没有自研。
- `queue.rs` 以有界队列、独立读写 waker 和单个获准 peer 实现 Quinn `AsyncUdpSocket`。最大传输/接收 segment 数均为 1，不向 TURN 路径声称 GSO/GRO 能力；发送校验 peer、源 IP 和 1452 字节 QUIC UDP 上限，ECN 不伪造；接收 `RecvMeta` 的 `len/stride/addr/dst_ip` 与单 UDP 包一致。其空载荷过滤针对原始 socket 层的空 UDP 包；QUIC 空应用 DATAGRAM 是封装在非空加密 QUIC UDP 包中的合法帧，不应由此过滤。此次测试覆盖真实端到端空应用 DATAGRAM 双向往返。
- `lease.rs` 只接受已确认的共同媒体期限；TURN Refresh 不更新业务期限。取消、期限失效或显式关闭会关停 bridge、QUIC endpoint 与 TURN allocation。
- `session.rs` 只允许 `media_session`、mTLS 与匹配的 relay 候选进入中继，继续复用现有 TLS 1.3/QUIC 身份与授权；`connect.rs`/`listener.rs` 保留原生 UDP 直连入口。
- 1452 字节为 QUIC UDP 完整包上限；现有生产媒体 DATAGRAM 需要 1400 媒体字节加 10 字节封套。`tls.rs` 的既有 QUIC PMTU 探测最大值为 1452。ChannelData 及 Send/Data Indication 的额外长度和 DF 要求由 Onexus 合同/98接线处理，Oreach 不将 1400 静默当作 QUIC UDP 上限。

对照本机缓存的 Quinn `0.11.12`/quinn-proto `0.11.19` 源码，确认了 `AsyncUdpSocket` 的 `max_*_segments`、`Transmit.segment_size`、`RecvMeta` 和 `may_fragment` 契约，以及 QUIC DATAGRAM API 接受长度为零的应用负载。此为源码接口核对，不是编译或类型验证。

### Oreach 授权、租约和 DTO

继承实现位于 `Chenova-Oreach/engine/core/src/control_plane/relay/` 并接入既有 `transport.rs`、`material.rs`、`established.rs` 与 `lease_state.rs`：

- 只对已验证 self-hosted profile、当前设备及明确批准且仍有可续租媒体租约的 session 请求 TURN 凭据；核验实例 TURN/UDP 合同、600 秒 allocation 声明、1452 字节 peer UDP 上限与 DF。响应秘密从临时 JSON 移入 `Zeroizing<String>`，公开 route/status DTO 不含用户名或密码。
- 仅在用户选定 relay 路线时生成/筛选 IPv4 relay 候选；诊断 grant 不能进入 relay。媒体握手仍由 Ornova 的既有 QUIC/TLS 1.3/mTLS 和 session 授权完成。
- `Lifetime` 将共同媒体 lease 的截止交给 allocation，并监视同一已认证 `AuthenticatedSessionRef`。session 终止、任一端不再续租、logout 或本地取消会先停止本地 transport，再异步请求当前设备凭据撤销。TURN Refresh 不替代双方 120 秒媒体续租，也不扩大固定 120 秒协调窗口。
- 已建立状态报告 `relay-quic`、实际 QUIC RTT 和实例来源；普通直连仍报告直连路径并使用原生 UDP。

### 真实云端测试覆盖

Ornova `impl/tests/relay/turn.rs` 由固定 coturn 4.6.3 服务驱动，测试使用两份独立身份及真正 QUIC endpoint，覆盖双向 stream、1320/1400 字节媒体包（含 10 字节生产封套）、双向空应用 DATAGRAM、错误密码/过期凭据、业务期限、取消/Drop 释放分配、错误 peer、服务丢失和原生直连回归。新增 `turn_rejects_insufficient_peer_mtu_and_fragmenting_relay` 在到达网络前验证低于 1452 字节或 DF 未确认会失败。

Refresh 场景把 coturn 的 `max-allocate-lifetime` 设为 60 秒、媒体 deadline 设为 100 秒；真实双向 QUIC 媒体持续 70 秒，跨过未经 Refresh 时会过期的 allocation 期限，随后由 100 秒媒体 deadline 独立取消双方。该缩短仅用于快速云端场景；其余 coturn 场景继续使用 600 秒上限，正式 Onexus 配置合同仍要求 allocation lifetime 600 秒。

Oreach 的 `engine/core/tests/relay/run_cloud.py` 在真正 GitHub hosted runner 上先运行 `control_plane::relay::tests` 凭据/MTU 单测，再针对固定 Onexus 二进制和隔离 loopback 网络执行三个真实 control plane 用例：双端批准及 relay QUIC、候选窗口关闭后持续 130 秒双边续租再撤销、logout 清理及单端不续租导致双方到期。Onexus 服务、HTTPS故障代理和两端引擎均为真实组件；运行入口不会以 mock 代替 TURN 转发。

## 精确改动路径

相对工作根，任务87继承且本次完整审查的实际源码/测试文件如下；其中最后四项是本轮增量改动：

- Ornova transport：`Chenova-Ornova/impl/src/transport/connect.rs`、`listener.rs`、`mod.rs`、`runtime.rs`、`session.rs`。
- Ornova 新 relay 模块：`Chenova-Ornova/impl/src/transport/relay/allocation.rs`、`lease.rs`、`mod.rs`、`queue.rs`、`session.rs`、`wire.rs`。
- Ornova relay 测试：`Chenova-Ornova/impl/tests/relay/run_cloud.py`、`support.rs`、`turn.rs`、`upstream-sources.json`。
- Oreach control plane：`Chenova-Oreach/engine/core/src/control_plane/established.rs`、`lease_state.rs`、`material.rs`、`mod.rs`、`transport.rs`。
- Oreach 新 relay 模块：`Chenova-Oreach/engine/core/src/control_plane/relay/credentials.rs`、`mod.rs`。
- Oreach relay 测试与接线建议：`Chenova-Oreach/engine/core/tests/relay/control_plane.rs`、`credentials.rs`、`run_cloud.py`、`Chenova-Ornova-integration.patch`、`Chenova-Oreach-integration.patch`。
- 继承文件 `Chenova-Oreach/engine/core/tests/relay/Chenova-Onexus-integration.patch`本轮只读，未修改；该补丁由98/主集成方消费。
- 本报告：`control2/reports/93-turn-client-takeover.md`。

## 公共集成接缝建议

没有修改 manifest、lock、workflow 或共享文件。主代理在云端整合时应用下列精确接缝：

1. 已应用 `Chenova-Oreach/engine/core/tests/relay/Chenova-Ornova-integration.patch`：在 `Chenova-Ornova/impl/Cargo.toml` 固定加入 `turn = 0.17.3`、`webrtc-util = 0.17.3`、`async-trait = 0.1.92`、`log = 0.4.35`（启用 `max_level_info`/`release_max_level_info`以阻止上游 debug/trace 输出 TURN/STUN 报文），并登记 `[[test]] name = "relay_turn", path = "tests/relay/turn.rs"`；同补丁允许 `relay` 候选，但只准 media grant、mTLS 和 IPv4。Ornova 云端 lock workflow 已调整为总是基于 workspace 当前依赖刷新并重新固定 Quinn/TLS 传输版本。
2. 应用 `Chenova-Oreach/engine/core/tests/relay/Chenova-Oreach-integration.patch`：在 `engine/core/Cargo.toml` 登记 `relay_control_plane` 测试目标；为 route/selection 增加显式 relay 选择位，并从 `devices.rs` 传入 `control_plane::transport::Selection`。此接缝保留直接 QUIC 路线。
3. Ornova 已提交 TURN transport revision `36376ccc0e4b54a00209c4510235235e8deff054`。Oreach 的 `engine/Cargo.toml`、媒体传输 workflow/source-evidence/static checker/README 与 Onexus manifest 均已同步该SHA。两仓锁文件仍须在真实GitHub hosted锁评审后回填；不得在本机生成 Cargo.lock。
4. Oreach 原锁已精确固定 `async-trait 0.1.92`。首次云端锁刷新发现新Ornova曾固定0.1.89而与既有workspace锁冲突；已统一 TURN 生态至0.1.92。随后需重新运行 Oreach/Onexus 锁评审，下载云端生成的完整 lock artifact/diff，审核来源/checksum 后提交锁，再用 `--locked`运行全部构建和测试。
5. Ornova 云端入口由 `impl/tests/relay/run_cloud.py`提供，coturn 来源、提交和 SHA-256 固定在 `impl/tests/relay/upstream-sources.json`。workflow 应先按该来源构建 coturn，再传入 `--coturn`。Oreach relay 入口要求 GitHub hosted Linux 和 `ONEXUS_ISOLATED_NET=1`，不得在本机运行。

## 静态结果与验证边界

已静态核对：

- 任务93/87、报告87、`CLOUD-ONLY.md`、D008/D012–D014、报告73/76及 Oreach/Ornova relay 源码和测试。
- 目标源码 26 个文件全部为 UTF-8文本、LF、末尾有换行、无 CR 字节与行尾空白；没有 CRLF 转换。
- 两仓限定路径 `git diff --check` 无输出；对新增未跟踪目标另作逐行空白检查。
- Ornova/Oreach Rust 文件以 `rustfmt --emit stdout`完成语法解析且未写文件；两个 Python runner 通过 `ast.parse`；Ornova `upstream-sources.json` 及相关 Cargo TOML 均解析成功。
- 当前系统 rustfmt 是 1.9.0，`--check` 会按其 import 排序/格式规则重排继承文件；没有运行格式化覆盖已有实现。仓库要求的 Rust 1.100.1 对应完整格式门禁留给云端同版本工具链。
- 只读核对 Quinn `0.11.12`/quinn-proto `0.11.19`缓存源码接口。没有读取 secret，没有 Git 写入、提交或 workflow 调度。

本机没有运行 `cargo`、编译器、测试 runner、coturn、网络、媒体或应用。真实 Rust 类型/依赖构建、TURN permission/channel/Refresh 协议互通、双身份 QUIC 和 Oreach 控制面结果都仍需 GitHub hosted runner；这里不宣称云端通过。

## GitHub hosted 云端命令

先由主代理应用上述模块/manifest补丁、写入最终 Ornova 完整 SHA并生成锁文件。在真正 GitHub hosted Linux runner 中准备固定 coturn 4.6.3（下载归档 SHA-256 必须等于 `b527fe65d8da7c862bd1148184dc53e45d65a675ca7625b633d9d522334e3397`），再执行：

```bash
cd Chenova-Ornova
cargo +1.100.1 generate-lockfile
cargo +1.100.1 metadata --locked --format-version 1 > /dev/null
cargo +1.100.1 fmt --all -- --check
python -B impl/tests/relay/run_cloud.py \
  --coturn "$COTURN_BIN" \
  --output "$RUNNER_TEMP/relay93"
```

运行入口自行要求 `GITHUB_ACTIONS=true` 与 `RUNNER_ENVIRONMENT=github-hosted`，并逐项断言指定测试实际通过、零 ignored/failed，报告 coturn 二进制摘要。再在已经应用 98 Onexus 补丁且包含最终 Ornova SHA 的同一云端工作区执行 Oreach：

```bash
cd Chenova-Oreach
# 主代理更新 engine/Cargo.toml 的 Ornova 完整 SHA 后在云端生成 engine/Cargo.lock。
cargo +1.100.1 generate-lockfile --manifest-path engine/Cargo.toml
cargo +1.100.1 metadata --manifest-path engine/Cargo.toml --locked --format-version 1 > /dev/null
cargo +1.100.1 fmt --manifest-path engine/Cargo.toml --all -- --check
sudo --preserve-env=GITHUB_ACTIONS,RUNNER_ENVIRONMENT,GITHUB_RUN_ID,GITHUB_SHA \
  unshare --net bash -c '
    set -euo pipefail
    ip link set lo up
    ip address add 11.87.0.1/32 dev lo
    ONEXUS_ISOLATED_NET=1 python -B engine/core/tests/relay/run_cloud.py \
      --onexus-bin "$1" --output "$2"
  ' bash "$ONEXUS_BIN" "$RUNNER_TEMP/relay93"
```

主流水线还需执行两仓既有 workspace tests、clippy、平台构建以及现有 direct QUIC/PMTU/lease 回归，并记录同一工作区 SHA、日志和 artifact 摘要。以上命令均为云端待执行；本次没有任何测试运行结果。
