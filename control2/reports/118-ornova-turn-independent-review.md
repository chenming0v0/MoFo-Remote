# 任务 118：Ornova TURN/MediaStream 独立审查

## 结论

已只读审查 Ornova `dev2` 工作树，当前 HEAD 为 `959f725ab9547e41a704ad4ebacf94ab6ae60847`，工作树包含任务 102/109 的三个未提交文件。发现一个会阻断新 SHA CI 的真实接线问题，以及一个 1452/1453 精确边界验收缺口。TURN 刷新时序和 109 的取消优先级选择与固定上游及现有调用合同相符；目前没有该新 SHA 的 hosted relay 通过证据。

未修改 Ornova 实现、workflow、manifest、Cargo.lock 或其他仓库文件；未提交/推送，也未联系或派生代理。

## 发现

### 118-F1 — P1：通用 all-targets CI 会运行未配置 TURN 的真实集成测试

**位置：**

- `Chenova-Ornova/.github/workflows/protocol-control2.yml:142-147`：Linux Tests 执行 `cargo test --locked --workspace --all-targets`。
- `Chenova-Ornova/.github/workflows/protocol-control2.yml:238-245`：Windows 原生矩阵也执行 workspace all-targets 测试。
- `Chenova-Ornova/impl/Cargo.toml:40-42`：`relay_turn` 是普通集成测试 target，未设 feature gate。
- `Chenova-Ornova/impl/tests/relay/support.rs:12-35`：CI guard 在 GitHub-hosted runner 上通过后，`config()` 会 `unwrap()` `ORNOVA_TEST_TURN` 与 `ORNOVA_TEST_TURN_PASSWORD`。
- `Chenova-Ornova/impl/tests/relay/run_cloud.py:26-41,45-79,83-98`：专用入口要求 coturn 二进制，先编译 relay target，再逐场景启动 coturn，并只在该测试进程环境中注入 TURN 地址、密码和 PID；JSON 记录 run ID、SHA 和 coturn 摘要。

**触发条件与影响：**109 修复进入一个新 SHA 后，当前 workflow 的 Linux `cargo test --all-targets` 会发现并运行 `relay_turn`。GitHub-hosted 的 guard 条件成立，但 workflow 没有 coturn 启动步骤，也没有把 `ORNOVA_TEST_TURN`/`ORNOVA_TEST_TURN_PASSWORD` 映射给测试进程，首个调用 `config()` 的 relay 测试会因环境变量缺失 panic。Windows `native: true` 的 all-targets 步骤同样会启动该测试。当前 `.github/workflows/protocol-control2.yml` 中没有 `run_cloud.py`、coturn 或这些变量的引用，因此仅把 `run_cloud.py` 保留在仓库并不能让专用测试执行。

这是当前 hosted run 尚未暴露的后续阻塞：run `46293404235` 在 Rust 编译阶段先因旧 SHA 上 `media_stream.rs` 的两个 E0061 失败，没有进入测试 harness。源码与 workflow 的组合已足以确定编译修复后会触发上述缺失配置。

**最小修复建议：**通用 Linux/Windows 测试步骤排除 `relay_turn`，并增加 Linux GitHub-hosted relay job：依赖 `branch-policy` 和 lock/source 生成，构建并校验 `upstream-sources.json` 固定的 coturn 4.6.3，再运行 `python -B impl/tests/relay/run_cloud.py --coturn ... --output ...`，并把此 job 纳入最终必需门禁。上传 `results.json` 与八个用例日志；runner 当前的 `private-turn.log` 位于 `TemporaryDirectory` 内、用例结束即删除，如需保留 coturn 侧刷新证据，需在清理前复制至输出目录。证据应绑定 `GITHUB_RUN_ID`、`GITHUB_RUN_ATTEMPT`、`GITHUB_SHA`、测试源码/Cargo.lock SHA-256 和 coturn SHA-256。该建议没有在本任务中实施。

### 118-F2 — P2：TURN relay suite 没有执行 1452/1453 原始 UDP 包边界

**位置：**

- `Chenova-Ornova/impl/src/transport/relay/mod.rs:15,31-49`：常量为 1452；配置要求 `max_peer_udp_payload >= 1452` 且 DF 已确认。
- `Chenova-Ornova/impl/src/transport/relay/queue.rs:57-74,115-150`：收包和发包边界均以 `len > MAX_QUIC_UDP` 拒绝，所以实现表达式本身接受 1452、拒绝 1453。
- `Chenova-Ornova/impl/tests/relay/turn.rs:13-30,51-60`：relay 场景覆盖空 QUIC DATAGRAM、1330/1410 字节应用负载、1451 配置拒绝和 DF 拒绝；没有发送恰好 1452 字节或 1453 字节的 socket payload。
- `Chenova-Ornova/impl/tests/media.rs:125-147`：`max`/`max+1` 边界测试使用直连路径，且实际断言 `max == 1414`，不能替代 relay adapter 的 1452/1453 验收。

**触发条件与影响：**如果 Quinn socket adapter 的长度校验或 TURN 封装接缝发生边界回归，现有真实 relay 用例仍只覆盖到 1410 字节的应用 DATAGRAM；直接媒体测试检查的是另一条原生 UDP 路径。当前代码比较符正确，未发现已触发的生产错误；缺口在于按任务合同，现有测试不能证明 relay 实际接受 1452 且拒绝 1453。

**最小修复建议：**在 hosted relay 测试中针对 TURN/Quinn socket 边界增加 1452 和 1453 字节的实际发送断言，并明确被测长度是完整 QUIC UDP payload 还是应用 DATAGRAM。1452 应能由 relay 到达对端，1453 应在本地 adapter 拒绝且不得被静默切片；测试证据随 F1 的 relay artifact 上传。该建议没有在本任务中实施。

## 已核验且未发现缺陷的部分

### TURN 客户端与刷新时序

- `impl/src/transport/relay/allocation.rs:145-161,175-198,202-240,242-247` 通过 `turn::client::Client` 建立标准客户端、执行 Allocate，准备唯一 peer 后再复用既有 QUIC/mTLS；清理调用上游 `relay.close()`/`client.close()` 并关闭 UDP adapter。未发现自行编码 STUN/TURN 或替换既有端到端 QUIC/TLS 协议的路径。
- `impl/tests/relay/upstream-sources.json:1-25` 固定 `turn`、`webrtc-util`、`stun` 0.17.3 与 coturn 4.6.3 来源。run 46293404235 的 hosted lock artifact 中 `turn` 为 0.17.3，Cargo checksum 与 `upstream-sources.json` 的 `turn` SHA-256 一致。lock job 在源码打包前成功。
- 固定上游 `turn v0.17.3` 的 `relay_conn.rs` 已保存到 `.local/control2-ci/review118/upstream-relay_conn-0.17.3.rs`：第 87-101 行按分配 lifetime 的一半启动 allocation Refresh，常量第 27 行将 permission Refresh 设为 120 秒；第 315-353 行在 ChannelBind 超过 300 秒后由后续发送触发 Refresh。该上游源码通过 GitHub API 只读获取，没有运行 TURN 网络。
- `impl/tests/relay/run_cloud.py:45-67` 为长测配置 allocation 60 秒、permission 125 秒、ChannelBind 330 秒；`impl/tests/relay/turn.rs:132-184` 双向传输 345 秒并在 360 秒业务 deadline 到期后等待双方取消。长测每秒双向发包，越过三个短时限；测试结构与上游刷新触发点一致。该设计仍需新 SHA 上的真实 coturn job 验收。
- `impl/tests/relay/turn.rs:21-24` 在 relay session 上双向发送和读取空的 **QUIC DATAGRAM 应用负载**；这是合法的 QUIC 空 DATAGRAM，承载它的 QUIC UDP 包本身不为空。该场景不是直连 mock。
- `impl/src/transport/relay/queue.rs:57-65` 丢弃零长度原始 UDP payload，但此 adapter 的接收对象是 Quinn QUIC UDP 包；合法空 QUIC DATAGRAM 被封装在非空 QUIC 包内，因此不会命中该条件。本审查没有把该过滤误判为应用层空 DATAGRAM 丢失。

### 任务 109 的取消和 MediaStream 语义

- `impl/src/transport/runtime.rs:151-164,165-196` 定义普通 `receive(..., false)` 为先检查 session/operation cancellation，再取队列；握手终态专用 `receive_ready(..., true)` 则先取已就绪结果。
- 当前 `impl/src/transport/media_stream.rs:115-122,148-154` 的写应答和媒体读取均传 `false`，与普通媒体操作一致。当前未提交 diff 在该文件只增加这两个参数，没有改队列轮询、FIN、half-cancel、timeout deadline 或错误传递路径。
- 既有 `impl/tests/media.rs:78-123,158-192` 覆盖 FIN/反向流与单 stream 取消；`media_stream.rs:123-165,208-267` 的错误取消和 half-close 清理路径保持原状。这里是源码与现有回归合同的静态审查，不代表本地执行测试。

## Hosted 证据与状态

- GitHub run [46293404235](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46293404235) 的 HEAD 是 `959f725ab9547e41a704ad4ebacf94ab6ae60847`。`branch-policy`、`lock`、`source` 成功；Linux Tests 编译在 `media_stream.rs:115`、`:148` 报 E0061，workflow 以 exit 101 结束。日志副本：`.local/control2-ci/review118/run-46293404235-failed.log`。该 SHA 没有本次 109 的 `false` 参数，也没有运行 TURN 测试。
- 该 run 的 GitHub artifact 列表只有 `ornova-validation-x86_64-unknown-linux-gnu`、`ornova-control2-source`、`ornova-control2-cargo-lock`；没有 `relay`/`coturn` 结果 artifact，也没有 102 的 `results.json`。artifact API 元数据保存在 `.local/control2-ci/review118/run-46293404235-artifacts.json`，run 元数据保存在同目录 `run-46293404235.json`。
- 当前仓库远端 `dev2` HEAD 仍为 959f725；102/109 的三个源码差异尚未形成新 SHA。旧 SHA 的 hosted 结果与本轮静态审查均不能算作新 SHA 的编译、媒体或 TURN 通过。

## 可复核证据与验证边界

使用 bundled Python 执行 `.local/control2-ci/review118/audit_static.py`，只读取源码、manifest、workflow、hosted JSON 与固定上游源码。静态断言通过：确认 relay 测试 target、all-targets 接线缺陷、专用 runner 环境要求、8 个 runner case 与 Rust 测试名称一一匹配、1452/1453 边界缺测、turn 0.17.3 lock checksum 匹配来源 pin，以及 `receive_two(false)` 与普通接收合同一致。机器可读输出为 `.local/control2-ci/review118/static-audit.json`。

禁止项均未执行：本机 Cargo/Rustfmt/项目测试、TURN 网络、应用、媒体、Sunshine/Moonlight、模拟器和驱动。没有编译或真实 relay 成功声明。当前结论限于 `959f725` 工作树源码、任务 102/109 报告、GitHub run/artifact 元数据和静态源码核验。

## 新 SHA hosted 验收条件

1. 新 SHA 上 Linux/Windows 通用测试不会在无 TURN 配置时运行 `relay_turn`；专用 Linux relay job 先构建并验证 coturn 固定源码 SHA，再通过 `run_cloud.py` 编译测试 target 并逐项执行 8 个用例。
2. 收集实际结果 JSON、每个场景日志及 coturn 日志；记录 run ID、attempt、commit SHA、测试源码及 Cargo.lock SHA-256、coturn SHA-256。确认八场景均为 `passed`，并核实 345 秒用例实际穿过 60/125/330 秒期限、360 秒媒体租约按期取消。
3. 增加 TURN adapter 的 1452/1453 精确边界测试，确保成功/拒绝行为和完整 payload hash 出现在该 SHA 的 hosted artifact 中。
4. 新 SHA 的 `Ornova control2` 全 workflow 必需 job 均通过。旧 SHA 的成功 lock/source job不能替代新 SHA 的 relay 或最终构建验收。
