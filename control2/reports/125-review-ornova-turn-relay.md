# 任务 125：Ornova TURN hosted 接线与 relay 边界独立复审

## 结论

任务 121 的普通测试筛选、hosted TURN job 依赖和最终 artifact gate 在静态检查中符合预期：Linux 与 Windows 测试命令各跳过且只跳过 8 个需要 coturn 的测试；直连回归和其余 workspace all-targets 测试仍在命令选择范围内。`turn-relay` 等待 branch policy、lock、source、Linux 与平台 build；失败时仍上传证据，最终 gate 要求所有依赖成功，并校验 run/attempt/SHA、源码与 lock 摘要、九个场景和日志摘要。

发现一项 P2：任务 122 将 Quinn 的应用 DATAGRAM 上限预算标为实际外层 UDP payload 长度。固定 Quinn 0.11.12 / quinn-proto 0.11.19 能限制实际 QUIC UDP payload 不超过 1452，但其 `max_datagram_size()` 使用保守开销预算；它不能保证 1414 字节应用数据报实际编码成恰好 1452 字节的 UDP payload。1415 字节在当前测试里由 Quinn 应用发送上限拒绝，没有生成 1453 字节线上报文。脚本和 gate 验证的是代码计算出来的常量，因此即使 packet length 实际较短，边界证据仍会通过。

当前工作树 HEAD 是 `959f725ab9547e41a704ad4ebacf94ab6ae60847`，四个相关文件仍是未提交改动。GitHub `dev2` 查询到的最新两个 run 都针对这个旧 HEAD 并失败；没有包含工作树内容的新 SHA hosted run，也没有这批修改的真实 relay 验收结果。旧 run 不能代表 121/122 已通过。

本轮只写任务 125、此报告及 `.local/control2-ci/review125/` 静态证据；没有修改实现、workflow、锁文件，没有提交/推送或联系代理。本机未运行 Cargo、Rustfmt、项目测试、coturn/TURN、应用、媒体、Sunshine/Moonlight、驱动或模拟器。

## 发现

### 125-F1 — P2：1414/1415 应用数据报被误记为 1452/1453 实际 UDP payload

**位置：**

- `Chenova-Ornova/impl/tests/relay/turn.rs:63-69`：用 `MAX_QUIC_UDP - 38` 得到 1414，并把 38 声明为固定 `QUIC_DATAGRAM_OVERHEAD`。
- `Chenova-Ornova/impl/tests/relay/turn.rs:116-144`：通过公开 `MediaSession` API 发送 1414 并收包；1415 在 API 上断言 `DatagramTooLarge`；证据中的 `accepted_outer_udp_payload_bytes` 与 `rejected_outer_udp_payload_bytes` 由加法计算。
- `Chenova-Ornova/impl/tests/relay/run_cloud.py:36-65`：只把测试打印的 JSON 与 1414/1415/38/1452/1453 常量比较，没有读取 socket 实际发送长度。
- `Chenova-Ornova/.github/workflows/protocol-control2.yml:493-536`：最终 gate 也只校验这些值、双向结果和身份/地址字段；没有实际 UDP payload 长度字段来源。
- 锁定的上游实现：`.local/control2-ci/review125/quinn-proto-0.11.19/src/connection/datagrams.rs:73-95`、`connection/mod.rs:3757-3776`、`frame.rs:901-920`、`connection/packet_builder.rs:81-90`；API 文档在 `.local/control2-ci/review125/quinn-0.11.12/src/connection.rs:484-502`。

**现实触发与证据：**

任何边界用例成功的 run 都会按相同算式输出 1452/1453，而无需观测这两个长度。固定 `quinn-proto 0.11.19` 的 `Datagrams::max_size()` 返回的是可传给 `send_datagram()` 的应用 payload 上限：`current_mtu - predict_1rtt_overhead(None) - Datagram::SIZE_BOUND`。该实现注释明确使用保守包号开销，`predict_1rtt_overhead(None)` 取 4 字节包号上界；`Datagram::SIZE_BOUND` 是 `1 + 8` 字节。实际 1-RTT 包号由具体 packet number 编码，DATAGRAM frame 的长度字段由 payload 的 QUIC VarInt 长度决定。1414 的 VarInt 长 2 字节，frame 实际固定部分为 3 字节，而不是 9 字节的最大边界预算。因而 38 是上限预算，不是固定线上开销。

测试的 1415 字节尝试在 `MediaSession`/媒体驱动的 max-size 检查后返回 `DatagramTooLarge`，没有经过 `AsyncUdpSocket::try_send`。这验证了当前 Quinn API 的最大应用 payload 拒绝行为，但不验证某个 1453 字节 QUIC UDP packet 被 relay socket 拒绝。当前证据可支持“1414 字节应用数据报经真实 TURN 收达、1415 字节超出当前 API 上限”，不能支持“实测外层 UDP payload 恰好是 1452/1453”。

独立下载的 Quinn crate archive SHA-256 与 `Cargo.lock` 完全匹配：quinn 0.11.12 为 `4051e23e…37d9d11`，quinn-proto 0.11.19 为 `0e750cca…62befbe`，quinn-udp 0.5.16 为 `af66907d…98f016`。完整摘要和校验结果在 `review125/audit_static-output.json`。

**实际影响：**

若正式验收要求的是 Quinn API payload 上限，测试的双向真实 relay 往返和超限 API 错误仍有价值，问题在于 case 名称与证据把容量预算说成了实际线上长度。若验收要求“恰好 1452 通过、1453 真实触达边界并拒绝”，当前最终 gate 会在未测量该事实时接受结果，形成边界验收误绿。

**最小修复建议：**

若目标是验证 API 上限，将 case 和 JSON 字段改成表达 `max_udp_payload_budget=1452`、`max_application_payload=1414`，移除“已接受/拒绝的外层 UDP 长度”断言；保留 1414 成功与 1415 API 拒绝。若必须验证真实 1452/1453 QUIC UDP 长度，则在测试专用 `AsyncUdpSocket::try_send`/relay adapter 观察点记录实际 `Transmit.contents.len()` 并让 runner 与 gate 校验该实测值；同时把 1453 测试明确放在产生该长度的发送层，不能把被 API 上限提前拒绝的 1415 应用 payload 称作实际 1453 UDP packet。

## 121/122 其余审查项

### 普通测试 skip 与其余场景

`protocol-control2.yml:142-155` 的 Linux Tests 和 `:614-627` 的 Windows Tests 都执行 `cargo test --locked --workspace --all-targets`，并各自列出同一组 8 个 `--skip`。Python 静态审计将两组 skip 与 `run_cloud.py:14-25` 的 9 个 CASES、`turn.rs` 中的 9 个测试函数逐字比较，集合完全相同；八个 TURN 场景均经 `config`、`allocation` 或 `pair` 使用 coturn 服务/凭据。`direct_media_regression_still_uses_native_udp` 没有被 skip，使用 `DirectListener` 的原生 UDP 路径。`set -o pipefail` 和 `tee transport-tests.log` 保留测试失败状态并上传日志。

因此配置明确保留直连回归及其它 workspace 测试的执行资格。由于新 SHA hosted job 尚不存在，当前没有可证明这些测试在本次工作树上实际启动并通过的运行日志；旧 SHA run 在编译阶段失败。

### TURN job、失败证据与最终 gate

- `protocol-control2.yml:202-204` 的 `turn-relay.needs` 精确包含 `branch-policy`、`lock`、`source`、`linux`、`build`；`build` 覆盖 Windows 和 Android 平台矩阵。
- `:247-268` 校验固定 coturn 4.6.3、commit、URL 和 archive SHA 后再构建；`run_cloud.py:68-77` 要求 GitHub-hosted 环境且实际 network namespace 与宿主不同。
- `run_cloud.py:14-25, 101-168` 顺序运行 9 个精确场景；每个测试采用 `--exact`、`check=True`，检查单项测试成功文本，按场景保留测试/coturn 日志，并在失败时写入 `result=failed` 的最终 JSON。边界证据核对的是打印的算术字段，见 125-F1。
- `protocol-control2.yml:305-376` 的 `if: always()` manifest 与 artifact 步骤记录 run ID、attempt、SHA、测试源码/lock/runner/source pin、coturn binary、结果及每个场景日志 SHA。初始化步骤先创建失败状态文件；artifact `if-no-files-found: error`。
- `:378-405` 的最终 gate 使用 `if: always()`，依赖上述全部 job，并下载带当前 run ID/attempt 的 relay artifact；`:411-567` 对每个 job 要求 `success`，校验 run/attempt/SHA、coturn pin、源码与 lock hash、结果 JSON hash、binary hash、network namespace、9 个场景及所有测试/coturn 日志哈希。缺 artifact、缺场景、状态或摘要不一致都会失败。该链条静态上 fail-closed。

## Hosted 状态与验证边界

`gh run list --repo chenming0v0/Chenova-Ornova --workflow protocol-control2.yml --branch dev2` 在本次复审时返回：

- Run `46293409218`，PR，SHA `959f725ab9547e41a704ad4ebacf94ab6ae60847`，`failure`。
- Run `46293404235`，push，SHA `959f725ab9547e41a704ad4ebacf94ab6ae60847`，`failure`。

任务 109 的已有日志记录两者在 `media_stream.rs` 编译时报 `receive_two` 参数错误，TURN runner 未启动。当前工作树的 workflow、`media_stream.rs`、`run_cloud.py`、`turn.rs` 四处仍有未提交差异，HEAD 并未改变；所以没有新 SHA hosted run。以上旧 SHA 失败结果既不能证明任务 109 修复，也不能证明 121/122 的 hosted relay gate。

复核静态脚本 `python -B .local/control2-ci/review125/audit_static.py` 通过：YAML 可解析，workflow 内 3 个 Python heredoc 可作 AST 解析，两组 skip 集合完全匹配，job/artifact/run gate 条件符合预期，Quinn 三个固定 crate archive SHA 与锁文件匹配。`git diff --check` 和目标源码行尾检查通过。未运行任何用户禁止的构建、测试或本机应用/网络服务。

可复核临时证据：

- `.local/control2-ci/review125/audit_static.py`
- `.local/control2-ci/review125/audit_static-output.json`
- `.local/control2-ci/review125/hosted-runs.tsv`
- `.local/control2-ci/review125/quinn-0.11.12.crate`
- `.local/control2-ci/review125/quinn-proto-0.11.19.crate`
- `.local/control2-ci/review125/quinn-udp-0.5.16.crate`
- `.local/control2-ci/review125/quinn-proto-0.11.19/src/`
- `.local/control2-ci/review125/quinn-0.11.12/src/connection.rs`
