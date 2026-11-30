# 任务199：解析 test harness 进度前缀后的 TURN 机器证据

## hosted 证据与目标

Ornova `dev2` 新 SHA `e2c072d1d2ab3930c1ce11e881fcadd44e328cff` 的 push run `46372849598`：

- TURN 边界 Rust 测试通过，真实记录 QUIC 应用层 1414 字节双向送达、1415 字节拒绝。
- adapter probe 通过，真实记录双向 `RecvMeta.len=1452` 与 1453 `InvalidInput` 拒绝。
- `impl/tests/relay/run_cloud.py` 随后因 `_json_evidence_line` 找不到 `relay_quic_session_evidence=` 而失败，最终 gate 因 runner 中止缺后续场景而失败。
- 首次真实 artifact 显示 Rust harness 把 `relay_quic_session_evidence=` 接在 `test turn_relay_socket_boundary_1452_1453_bidirectional ... ` 同一行；task197 在 `turn.rs` marker 前输出换行后，该证据解析成功。
- 第二次同 SHA hosted artifact 随后在 `relay_socket_boundary_evidence=` 失败：adapter probe 的 libtest harness 同样把 marker 接到 test progress 前缀之后。两个 Rust 测试本身均通过，错误仅在严格行首解析器遇到 progress prefix。下一轮应为两个证据生产者都确保 marker 位于独立行（或在独立 task 中用精确唯一提取修 runner）；原有 run/schema/数值/脱敏门禁必须保留。

这是证据解析接缝问题。不得删除场景、改为允许缺日志、放松 JSON/schema/run SHA/精确 1414/1415/1452/1453 或凭据脱敏检查。

## 实施范围与协同顺序

- 根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，目标 `Chenova-Ornova/dev2`。task197 PMTU 修复代理正在处理同一分支；先等待其结束并确认具体 HEAD，不能并行改动/提交/推送造成覆盖。
- task197 已完成最终报告并停止写入。Ornova `dev2` 当前 HEAD 为 `0b46a043f9423fa65889a1669291a3320c9867bc`，工作树干净。
- 先修窄生产者路径 `impl/src/transport/relay/queue.rs`：adapter probe 目前在第441行直接 `println!("relay_socket_boundary_evidence=...")`，导致 harness prefix 同行。只需在 marker 前输出换行，使其成为独立证据行；runner parser 不改，schema 和所有 fail-closed 门槛保持。
- 只改 `impl/src/transport/relay/queue.rs`、必要的静态 marker 行首合同 fixture（有实际价值时才新增）、本 task 与 `control2/reports/199-parse-progress-prefixed-relay-evidence.md`。
- 不碰 `turn.rs`、`run_cloud.py`、workflow 或其他仓；若共享工作树有新增 task198/task197 差异，先停止并明确报告冲突。先检查原始 artifact、当前 parser、目标工作树 diff 和行尾。
- 在 `queue.rs` 的 evidence `println!` 前加入换行，和 task197 对 QUIC evidence 的修复保持同一种 producer-side 行首合同。runner 的 marker 必须整行行首且恰好一次、JSON 完整合法；现有 schema、大小、方向、SHA、唯一字段、密码脱敏验收逐项保持。
- 使用纯文本/AST合同检查确认两个固定 evidence marker 输出都明确先换行；Python parser fixture不是本次修复目标，不要引入与改动无关的新测试库。
- 本机仅运行允许的 Python AST/纯文件 fixture、目标路径 `git diff --check` 和行尾检查。禁止本机 Cargo/Rustfmt/Coturn/TURN、应用、媒体、Sunshine/Moonlight、模拟器或驱动。
- 在确认 task197 已停止提交后，只暂存 `impl/src/transport/relay/queue.rs` 并专业提交/推送 `dev2`。检查实际新 SHA 的九个场景、日志脱敏、完整 relay evidence 和 final gate；不得以边界两个场景通过冒充完整 gate。

## 验收

- `relay_quic_session_evidence=` 与 `relay_socket_boundary_evidence=` 出现在 harness 进度前缀之后时仍能被唯一、安全地解析。
- 伪缺失、重复、损坏、schema 错误和失败场景都 fail closed。
- `e2c072d` artifact 中已通过的真实 1414/1415 和 1452/1453 证据在新 runner SHA 上保持逐字段验证。
- 同 SHA 新 run 的全部九项 TURN 场景、Coturn/场景日志脱敏和最终 gate 成功。
