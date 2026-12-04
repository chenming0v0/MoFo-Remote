# 任务 126：Ornova relay 外层 UDP 长度实测

## 结论与实现

任务 126 的本地实现和静态验收已完成。任务 122 的证据曾把 1414/1415 字节 QUIC 应用 DATAGRAM 按 `+38` 标成 1452/1453 外层 UDP 长度；本次拆分了应用层会话证据与 socket adapter 证据，并移除了从应用字节数推导外层长度的表达。当前仍没有包含改动的新 SHA 或 GitHub-hosted relay 结果。

真实长度 probe 位于 `impl/src/transport/relay/queue.rs` 的仅测试模块，由现有 runner 在专用 coturn 场景中精确调用。它通过两个 `TurnAllocation` 建立 relay allocations、Permission 与 ChannelBind，将 1452 字节的实际 UDP peer payload 从一个 relay peer 发给另一个；接收端通过 `AsyncUdpSocket::poll_recv` 读出 adapter 填入的 `RecvMeta.len`、来源 peer 地址和完整内容，并逐字节核对及计算 payload SHA-256。反向方向重复同一观测。每个方向随后向实际 adapter `try_send(Transmit.contents)` 传入 1453 字节，要求在 adapter 层得到 `InvalidInput`，并在对端等待窗口内确认没有包到达。

该 probe 测量的是经真实 coturn relay 转发的 UDP peer payload 长度，观测字段来自接收 socket adapter 的 `RecvMeta.len`。probe 的 1452 字节内容是用于测长的 opaque payload，不是 Quinn 加密后抓取的 QUIC packet；这点在 JSON 和最终 gate 中明确标识。原 mTLS/QUIC 场景仍通过真实 relay 双向发送应用 DATAGRAM，并单独记录 `max_datagram_size()`、收达字节及 1415 API 拒绝，不再将其换算成外层包长。

## runner、artifact 与最终 gate

`run_cloud.py` 仍按 task 121 顺序执行原九个 scenario。边界 scenario 运行完后，同一 coturn 进程和隔离 network namespace 内再精确运行 `hosted_turn_socket_boundary_probe` ignored 单测；runner 要求两项测试各自报告单测成功，密码不得出现在日志，并解析 `relay_quic_session_evidence` 与 `relay_socket_boundary_evidence` 两条 JSON。

runner 校验 run SHA、schema、来源描述、双向 relay 地址、两方向 1452 `Transmit.contents` 与 `RecvMeta.len`、payload SHA、1453 `InvalidInput`、拒绝 payload SHA 和无包等待记录。结果合并为 `ornova-relay-boundary-v2`，其中实际观测与 adapter 输入分别使用 `observed_outer_udp_payload_bytes_by_direction` 和 `rejected_adapter_input_bytes_by_direction` 字段。runner 与 hosted manifest 新增 `queue.rs` SHA-256。

workflow 的 `turn-relay` 依赖、coturn 4.6.3/commit/archive SHA pin、隔离网络门禁、九 scenario 列表、失败时 `if: always()` artifact、run/attempt/SHA、源码/lock/log 摘要及最终 fail-closed job gate 保持原样。最终 gate 现要求两个方向 `RecvMeta.len` 实测为 1452、adapter 1453 拒绝和无包证据、payload 摘要与队列源码摘要均匹配，同时保留独立 mTLS/QUIC 应用层方向校验。旧 task122 的 `ornova-relay-boundary-v1` 算术证据不再被新 gate 接受。

## 验证

本机只进行允许的静态检查，没有运行 Cargo、Rustfmt、Rust 测试、coturn、TURN/网络服务、抓包、应用、媒体、Sunshine/Moonlight、模拟器或驱动。

- Python runner AST、workflow YAML、三个内嵌 Python heredoc AST 解析通过。
- workflow job 依赖结构通过；Linux/Windows 仍各自精确跳过八个 coturn 测试，九场景 runner 清单未变，原生直连回归仍未被跳过。
- runner 边界 JSON 正向 fixture 通过；短读数、错误 SHA、缺少 1453 拒绝、错误 payload SHA、伪造算术来源五个负例均被拒绝。
- 在临时文件树执行 workflow 最终 gate 的完整正向 fixture 通过；把一个方向的 `RecvMeta.len` 改为 1451 并重新计算 results SHA 后，gate 仍拒绝。
- 任务范围内文件 UTF-8/LF、末尾换行检查及 Ornova 限定 `git diff --check` 通过。
- 任务范围仅涉及 `impl/tests/relay/turn.rs`、`impl/tests/relay/run_cloud.py`、`impl/src/transport/relay/queue.rs`、`.github/workflows/protocol-control2.yml` 和本任务/报告。现有 `media_stream.rs` 改动及 task 121 先前的 runner/workflow 差异保留；未改 manifest/lock、其它仓库或其它 task 文件。

## Hosted 验收

当前 Ornova `dev2` HEAD 仍是 `959f725ab9547e41a704ad4ebacf94ab6ae60847`，本任务修改尚未形成新 SHA。旧 run 不能证明本次 adapter probe 已在云端执行，因此 hosted 验收状态为待新 SHA。改动进入 `dev2` 新 SHA 后，可运行：

```bash
gh workflow run protocol-control2.yml \
  --repo chenming0v0/Chenova-Ornova \
  --ref dev2
```

新 run 完成后需要确认 `turn-relay` 与最终 `gate` 成功，并从当前 run/attempt artifact 检查边界 scenario 的两方向 `RecvMeta.len=1452`、1453 adapter 拒绝、relay peer 地址及 SHA。当前未提交、未推送。
