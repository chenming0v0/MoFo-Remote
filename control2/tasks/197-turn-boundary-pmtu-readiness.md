# 任务197：修复 TURN 边界验收过早读取初始 PMTU

## 目标与云端证据

修复 Ornova hosted run `46368446184` 与 PR run `46368454458`（固定 SHA `40084a1c072d28ec8d51af2be94ef846a80a579c`）中 TURN 边界场景的确定性竞态。失败证据 artifact `ornova-turn-relay-46368446184-1` 的 `turn_relay_socket_boundary_1452_1453_bidirectional.log` 显示 `impl/tests/relay/turn.rs:109` 在连接建立后约 0.33 秒读取 QUIC DATAGRAM 最大值为 `1288`，立即断言 `1414` 而失败。

同一个 run 中 `turn_two_mtls_identities_bidirectional_stream_and_1400_media` 场景已通过；该场景在发送媒体包前调用 `support::capacity()` 等待已发现的 PMTU 达到最小 1410。边界场景目前只等待两端任意相同的非零初值，读取 1288 时尚未等待 Quinn PMTU 探测更新。hosted evidence 中 TURN启动、脱敏、Coturn 构建正常，另一个身份和双向媒体场景通过。后续最终 gate 的全场景缺失由这个场景提前失败导致，不能把它当成独立根因。

## 实施方案与范围

- 根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；只操作 `Chenova-Ornova` 的 `dev2`，当前起始提交 `40084a1...`，工作树干净。
- 先读取 `control2/CLOUD-ONLY.md`、task/report 144、当前失败 artifact、`impl/tests/relay/turn.rs` 与 `impl/tests/relay/support.rs`，核对已有 diff 和 CRLF。修改前把最终范围记录在本任务中。
- 独占产品写入范围仅 `Chenova-Ornova/impl/tests/relay/turn.rs` 与本任务/报告；除非同一失败证据证明 runner/gate 有直接缺陷，否则不要碰 runner、workflow、adapter、协议或用户界面。
- 在发送 1414-byte 应用 DATAGRAM 前等待 host 和 client 两端 `max_datagram_size()` 都到达预期 1414（使用已有有界 `wait`，12 秒超时）；随后仍分别证明双向 1414 收达、1415 返回 `DatagramTooLarge`。不降低门槛、不将初始 1288 伪报为成功。
- 保留真实 Coturn、隔离网络、mTLS、adapter `RecvMeta.len=1452`/`try_send(1453)=InvalidInput` 证据、密钥日志脱敏和所有九个 TURN 场景。
- 本机只做 Rust source 静态检查、任务范围 diff/行尾检查；不运行 Cargo、rustfmt、coturn、TURN、Sunshine/Moonlight、应用、媒体、模拟器或驱动。仅 GitHub-hosted Linux/Windows workflows 可以作为 Rust 实测证据。
- 只暂存 `impl/tests/relay/turn.rs`，遵循专业提交格式（英文前缀+简洁中文标题、详细中文正文），推送到 Ornova `dev2` 以触发真实 hosted CI；绝不改 main/dev/main2、默认分支，不全量暂存。
- 更新 `control2/reports/197-turn-boundary-pmtu-readiness.md`：写清 1288 是初始化中读数、同 run 其它场景已升到可发 1410 的事实、修复逻辑、目标 SHA/run、验证结果和未通过的实际门禁。务实报告现实问题，不报纯理论角落。

## 实施前范围与文件核对

- 已完整读取本任务、`CLOUD-ONLY.md`、Issue #7、task/report 144、run `46368446184` 的两份指定日志，以及参考仓库 `Chenova-Ornova` 的 `turn.rs` 与 `support.rs`。
- 实施前参考仓库位于 `dev2`，HEAD 与 `origin/dev2` 均为 `40084a1c072d28ec8d51af2be94ef846a80a579c`，工作树干净；`turn.rs` 是 UTF-8/LF，无 CRLF 或裸 CR，且无既有 diff。
- 修改方案：复用 `support::wait` 的 12 秒有界等待，要求 host 和 client 各自的 `max_datagram_size()` 都达到 1414，随后保留精确 1414 断言和双向收发、1415 拒绝，以及独立的 socket adapter 1452/1453 验收。只写 `impl/tests/relay/turn.rs`、本任务和 `control2/reports/197-turn-boundary-pmtu-readiness.md`。

## Hosted 结果与后续修复

- 首次提交 `77ce2d7e830d44e7bd297ea82fad4ebeb3f68fec` 的 push/PR runs 因 hosted `cargo fmt --check` 对条件表达式换行的要求而停止，未进入 TURN job；按 hosted formatter 调整格式后提交 `e2c072d1d2ab3930c1ce11e881fcadd44e328cff`。
- SHA `e2c072d1d2ab3930c1ce11e881fcadd44e328cff` 的 push run `46372849598` 中 Linux、Windows、Android hosted build 通过；PR run `46372855446` 的 Linux Tests 曾在既有 lifecycle 超时断言失败，同 SHA push run 的 Linux Tests 随后通过。
- push run 的真实 TURN suite 已实测边界修复成功：双向应用层 1414 收达、1415 `DatagramTooLarge`；adapter 双向 `RecvMeta.len=1452`，1453 `InvalidInput` 拒绝；场景与 Coturn 日志均通过密码脱敏。
- runner 随后在解析 QUIC 证据时失败。脱敏场景日志显示 Rust 测试 harness 将测试名进度文本与 evidence `println!` 合并到同一行，而 `run_cloud.py::_json_evidence_line` 只接受以 evidence 前缀起始的独立行。按授权范围在 `turn.rs` 输出 JSON 前加入换行，确保 evidence 前缀独占一行；不改 runner 或证据门槛。
- SHA `0b46a043f9423fa65889a1669291a3320c9867bc` 的 push run `46375378577` 和 PR run `46375386420` 已触发。push run 的 Linux、Windows 与 Android hosted build 均成功；TURN suite 仍在解析第二个 cargo 测试进程的 adapter evidence 时失败，final gate 依赖此失败结果而失败。
- push artifact 已证明本 SHA 的 QUIC evidence 独占行且可见：双向应用 payload 1414 字节完整收达，1415 字节均被 `DatagramTooLarge` 拒绝。adapter probe 本身通过：双向 `RecvMeta.len=1452`，双向输入 1453 均以 `InvalidInput` 拒绝并确认未达；Coturn 与场景日志脱敏回读均 verified。
- runner 失败具体发生于 `run_cloud.py::_json_evidence_line(text, "relay_socket_boundary_evidence=")`。artifact 中 adapter 单测 harness 输出为 `test ... hosted_turn_socket_boundary_probe ... relay_socket_boundary_evidence=...`，证据前缀前仍带测试名进度文本。输出语句位于 `impl/src/transport/relay/queue.rs`，独立的 `cargo test --lib` 进程不受 `turn.rs` 的打印修改影响。按用户限定的独占范围，不能完成这个剩余输出修复；task197/report197 记录此为明确阻断，不触碰额外源码。
- 尚未通过：TURN runner 的 evidence parse、九场景完整运行和 final gate。当前 artifact 只包含已运行的两个场景，因此九项完整 evidence 仍缺。需要将该 adapter probe 的输出行首处理纳入获准修改范围后，才能修复并重跑全部 hosted gates。

## 初始核对

- 来源：run `46368446184` 的真实脱敏证据包；Rust 测试 panic 为 `left: 1288, right: 1414`。
- 同 run `turn_two_mtls_identities_bidirectional_stream_and_1400_media.log` 有 `test result: ok. 1 passed`；它用相同 `pair()` 与 `media()` 流程调用 `capacity()` 后才发送 1400+10 字节包。
- 边界场景当前等待两端最大包长一致且大于零，然后马上断言 1414，因此把 PMTU 发现的初值当成稳定值。
- `impl/tests/relay/turn.rs` 当前为 UTF-8 LF、无 CRLF、共 358 行，Ornova `dev2` 工作树干净。
