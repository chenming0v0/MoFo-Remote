# 任务197：TURN 边界验收等待 PMTU 就绪

## 目标与证据

Ornova hosted run `46368446184` 在固定 SHA `40084a1c072d28ec8d51af2be94ef846a80a579c` 上运行 TURN 边界场景时，于连接建立约 0.33 秒后读到 QUIC DATAGRAM 初始最大值 1288，并立即与 1414 比较而失败。Issue #7 与脱敏 artifact `turn_relay_socket_boundary_1452_1453_bidirectional.log` 均记录了这一点。

同一 run 的 `turn_two_mtls_identities_bidirectional_stream_and_1400_media` 场景通过。它在发媒体包前等待两端 PMTU 容量至少达到 1410。边界场景此前只等待两端任意相等的非零初值，因此没有等待路径探测更新。此次修复保留 1414/1415 QUIC 应用层门槛，以及真实 adapter 双向 `RecvMeta.len=1452` / `try_send(1453)=InvalidInput` 验收。

## 实施

边界测试复用已有 `support::wait` 与 12 秒 `WAIT`，直到 host、client 两端 `max_datagram_size()` 都精确达到 1414 后才创建 reader、发送应用 DATAGRAM。其后仍断言双向 1414 字节完整收达，并分别断言 1415 字节返回 `DatagramTooLarge`。初始 1288 不会被视为稳定容量；PMTU 未按时达到 1414 时测试在有界等待处失败。

实施范围仅为 `Chenova-Ornova/impl/tests/relay/turn.rs`、本任务和本报告；没有修改协议实现、runner 或 workflow。

## 检查与 hosted 验收

本机仅完成范围 diff、UTF-8/LF 行尾和 `git diff --check` 静态检查；没有运行 Cargo、rustfmt、Coturn、TURN、应用或媒体测试。Ornova `dev2` 通过三笔仅暂存 `impl/tests/relay/turn.rs` 的提交推进，当前 SHA 为 `0b46a043f9423fa65889a1669291a3320c9867bc`：

- `77ce2d7e830d44e7bd297ea82fad4ebeb3f68fec`：加入双端 PMTU 1414 有界等待。push/PR runs `46372517177`、`46372523201` 因 hosted rustfmt 对条件排版的要求而在 TURN 前失败。
- `e2c072d1d2ab3930c1ce11e881fcadd44e328cff`：按 hosted formatter 修正排版。push run `46372849598` 的 Linux、Windows、Android checks 成功；PR run `46372855446` 的 Linux Tests 曾出现既有 `blocked_partial_write_closes_connection_instead_of_appending_another_frame` 生命周期超时断言失败，push run 同 SHA 的完整 Linux Tests 随后成功。真实 TURN suite 也实测双向应用层 1414/1415 和 adapter 1452/1453 全部符合门槛，日志脱敏通过；runner 因 QUIC JSON 前缀与 harness 测试进度文字合并，无法解析 evidence。
- `0b46a043f9423fa65889a1669291a3320c9867bc`：在 `turn.rs` 的 QUIC JSON 输出前添加换行。push run `46375378577` 与 PR run `46375386420` 对应此 SHA；push run Linux、Windows、Android hosted build 全部通过。artifact 中 QUIC evidence 已按行首契约解析到 runner，但 runner 随后在 `relay_socket_boundary_evidence=` 解析处失败。

`46375378577` 的脱敏 TURN artifact 证明本次目标行为成功：双向 1414-byte 应用 DATAGRAM 原样收达，1415-byte 均返回 `DatagramTooLarge`；真实 socket adapter 双向 `RecvMeta.len=1452`，1453 输入双向返回 `InvalidInput` 且未到接收端。Coturn 与场景日志的脱敏状态、回读和摘要均 verified。

该 artifact 的 adapter probe 测试进度行与 `relay_socket_boundary_evidence=` JSON 输出处于同一行，runner 的 `_json_evidence_line` 要求证据前缀位于行首，因此真实 TURN suite 仍失败，final gate 因 `turn-relay` 失败而拒绝通过。输出语句所在的 `impl/src/transport/relay/queue.rs` 超出本任务获准修改范围；`turn.rs` 的换行修复只影响 QUIC 测试进程，无法改变随后独立执行的 adapter 单测进程。依当前范围不能完成此项修复，也没有启动九项全部场景。最终阻断是 adapter evidence 行首格式需在 `queue.rs` 修复并推送后重跑 Linux/Windows、TURN suite、脱敏、九项 evidence 与 final gate。

GitHub run 链接：[46375378577](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46375378577)、[46375386420](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46375386420)。

实施前参考仓库 `Chenova-Ornova` 位于 `dev2`，HEAD 与 `origin/dev2` 均为 `40084a1c072d28ec8d51af2be94ef846a80a579c`，工作树干净。`turn.rs` 与 task197 均为 UTF-8/LF，无 CRLF 或裸 CR。实施后在此补记限定范围 diff、源码/行尾静态检查及 `git diff --check` 结果。

按云端约束，不在本机运行 Cargo、rustfmt、Coturn、应用或媒体测试。仅在提交推送到 Ornova `dev2` 后，以 GitHub-hosted Linux/Windows workflows、TURN suite、脱敏 artifact、九项 evidence 和最终 gate 作为运行验收。以下记录待 hosted run 完成后填写：提交 SHA、workflow run IDs、Linux/Windows 结果、TURN 场景结果、脱敏与九项 evidence 检查、final gate 状态及实际残余阻断。
