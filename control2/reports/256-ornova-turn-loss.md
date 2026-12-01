# 256：Ornova TURN 退出超时调查与交付

已提交 `a57d94953f84a1b611dbf810f34b018cd3fe8e2b`（dev），标题为 `test: 消除 TURN 断线用例的空闲计时竞争`。父提交为 `1b514bb02c8d7ee2c7e0bebcd4eaff5a523cd15d`。Ornova 工作区干净；提交只包含下列三个测试文件：

- `Chenova-Ornova/impl/tests/relay/loss.rs`
- `Chenova-Ornova/impl/tests/relay/turn.rs`
- `Chenova-Ornova/impl/tests/relay/run_cloud.py`

本轮完成证据核验、源码调查、测试修正、诊断补充和本机允许的静态/内存验证。新 Rust 回归尚待真正云端编译执行。按照任务书，本轮未 push、未触发 CI、未运行本机 cargo/rustfmt/coturn/媒体，未使用或联系子代理。主仓仅追加指定任务书方案并生成本报告；其他仓与 Oreach pin 未改。

证据身份及哈希：

| 项目 | 失败 push | 成功 PR |
| --- | --- | --- |
| run / attempt | 46620590318 / 1 | 46620952882 / 1 |
| relay artifact ID | 15474775913 | 15474871092 |
| ZIP 大小 | 562504 bytes | 563893 bytes |
| 实际 GITHUB_SHA | 1b514bb02c8d7ee2c7e0bebcd4eaff5a523cd15d | d5df5586872fe9e661b13e69b64f2a15040d7291 |
| 用例结果与耗时 | support.rs:74 条件超时，75.19 秒 | passed，75.03 秒 |
| ZIP SHA-256 | b295ff3dd1c971993313123bacac601ab8a8489d3683dc510715d58cd6b823cb | 7b442254c404b57473edb381e87091aec06643b5952ce61e337387eba25e8797 |
| results.json SHA-256 | d8bcb6a00a772baad59baa5b372817b8f3a9f07c4e8e31ee6ae9709545571530 | fbb14496d2aedc0e8b3a65f477d8a5a34ea8c585befe6954f5fa4e59421f59b3 |
| hosted-evidence.json SHA-256 | 763c3030f965d7910b47806dd06e031317e1b34039a4ee594ef02ece524e0943 | e3f8a03a5f909e3806822c553d41ff1f0104a12e1cf8754129ed47c99424cb2a |

GitHub API 返回的 artifact digest 与下载 ZIP 的 Python SHA-256 一致，manifest 与 results 中全部已有用例日志、coturn 日志及脱敏后哈希均相符。两次 run 的 coturn binary SHA-256 相同：`36800fc58308814be48540de56f63c3c7f53933eeb904496cf855b1df588f07b`。

PR artifact 元数据的 head_sha 是 dev SHA，但实际执行的是合并提交 d5df558；GitHub commit API 确认其 tree 为 `682ccb31f688a4b5ba1e02bd037bfd44ff425303`，与父 dev tree 完全相同。因此可以比较相同源码的两次运行，但不能把两个执行 SHA 混为一谈。

两份产物记录的旧 turn.rs 哈希均为 `37fab1874f45805f9d999e21a9d25f393676b1e602c1317719693d07edc26ab4`，旧 runner 哈希均为 `0da98a81552ae974d1ca0a50fcbfa0532d74ad36be8256a0af56aabab41ce4bf`，与修改前本地文件一致。仓库 Cargo.lock 与云端 lock 不同是 workflow 中 `cargo update --workspace` 后分发 lock 的结果；另下载 107557 bytes 的 PR lock artifact 15473370225，ZIP SHA-256 为 `739e4a39a9e4fbcdd2dbc86d674cec2698d0ad73fc75950ad0c3f2efad5738bf`，其中 Cargo.lock 哈希 `b7b0d44375cbdf81c87dfd2be8a5d40621922e31e811db8b6a9a24ff8df68af6` 与两次 relay manifest 一致。没有下载三平台大包。

根因判断与生产链路：

1. 两份 coturn 日志均在第 0 秒记录 `Terminating on signal 15`。归档固定 coturn 4.6.3 提交 `b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85`，源码归档 SHA-256 `b527fe65d8da7c862bd1148184dc53e45d65a675ca7625b633d9d522334e3397` 已核验。`mainrelay.c:3352` 把 SIGTERM 接到 `shutdown_handler`，`:3999` 设置 `stop_turn_server=true`；`netengine.c:1596` 的主循环退出，`mainrelay.c:3363` 返回后最终 return 0。等待分配排空的 drain 分支对应 SIGUSR1，不对应本用例的 SIGTERM。
2. `impl/src/transport/tls.rs:85` 配置 15 秒 keepalive 与 60 秒 max_idle_timeout。云端使用 Quinn 0.11.12 / quinn-proto 0.11.19。已对本地缓存的 quinn-proto crate 验证 cloud lock checksum `0e750cca55fe4f0439a15d0bb529da9651e79993e8e72c61a899a36d462befbe`，并验证阅读的源文件与归档字节一致。
3. quinn-proto `src/connection/mod.rs:1928` 在认证包到达时重置 idle 并设置 `permit_idle_reset=true`；`src/connection/packet_builder.rs:239` 在随后首个 ack-eliciting 发送时再次重置 idle 并清除许可；`:1982` 的 idle 时限是 `max(timeout, 3*PTO)`。因此在本用例的本地中继、低 RTT 环境中，静默断线后的第 15 秒 keepalive 可把关闭截止推进到第 75 秒。之后没有接收时，重复发送不会无限续期。
4. 原用例只发 SIGTERM，然后以同样的 75 秒期限轮询双端 cancel。这让测试截止与标准协议关闭截止重合，20ms 轮询、调度和包到达差异即可决定通过或失败；成功 75.03 秒、失败 75.19 秒与此边界一致。已确认这里存在测试计时竞争，不能把这一次 75 秒失败直接认定为生产监控缺失。
5. 已完整审阅 relay 的 allocation、lease、queue、wire、session、mod，并追踪 DirectSession、CancelHandle、RuntimeOwner 和 media_driver。`media_driver.rs:54` 监听 `connection.closed()`；`session.rs:239` 返回后 `runtime.rs:110` 取消共享 signal；`relay/allocation.rs:233` 监听同一 cancel，随后 `bridge.close()` 取消并清空队列、唤醒读写者，再有界清理 TURN。该实际路径已有关闭传播，无证据支持另加生产心跳、改取消机制或调协议时限。
6. 历史产物没有进程 returncode、实际退出时刻、逐端 cancel 时刻，无法还原失败 run 中 coturn 的确切退出时刻或最后阻塞的是哪一端；单条 signal 日志只证明 handler 被调用。这部分证据缺口由本次最小诊断补齐，未猜测修改生产代码。

改动及预期：

- 保留既有 `turn_server_loss_closes_quic_and_bridge` 测试名，由独立 146 行 loss.rs 实现。先验证双向媒体确实到达，再发送 SIGTERM；5 秒内读取 Linux `/proc/<pid>/stat`，确认 Z/X 或进程条目消失。Z 表示已退出但尚待 Python 父进程回收，socket 已释放。
- 从发信号前起算的总预算仍为 75 秒。退出后立即向两端 QUIC 队列提交小 DATAGRAM，并在观察阶段每秒继续提交，验证活动连接在中继消失后的关闭；这样末次接收后的首次发送不再依赖第 15 秒 keepalive，也覆盖最后一个缓存 ACK 的交错。提交成功只称入队，不称对端收到。本用例执行一次，没有重试通过机制。
- 业务租约从 100 秒改为 180 秒，使准备过程和断线观察期间的取消不会由业务到期冒充；生产时限不变。
- 在显式 close 之前，要求双端 cancel 已发生、两个媒体句柄均关闭、后续发送均被拒绝，输出 `ornova-turn-loss-v1`，含 run SHA、PID、退出状态、退出时间、两端首次取消时间、探测提交次数和关闭断言结果。超时也会先输出失败状态；早期退出或探测失败保留具体 panic 与 runner 清理证据。
- runner 要求证据与本次 SHA/PID 一致，保留 75000ms 上限，并核验 coturn 在场景结束前已 returncode=0；记录 `coturn_process.returncode_before_cleanup`、cleanup SIGTERM/SIGKILL 标志及最终返回码。用例异常时场景标记 failed，修正旧产物失败场景仍显示 running 的诊断问题。新增 loss.rs 源码哈希纳入 results，随原有 manifest 的 results 哈希受校验。
- Frozen ABI、协议、生产取消与 relay 实现、成熟 turn/webrtc-util 库及其版本均无变更。

验证与产物：

- `python -B scripts/check_transport.py`：通过，仅静态边界、Python AST/TOML/LF 等检查。
- 临时 `verify_256.py`：53 项 Python 文件/AST/内存检查通过，覆盖原 75 秒竞争、缓存包交错、周期发送不无限重置、缺失/重复/错 SHA/PID 证据、单端未取消、超时、媒体仍开、发送未拒绝、已经退出/异常退出/需 TERM/需 KILL 的清理状态，以及两份真实旧日志的现有边界解析兼容性。
- `git diff --check`、暂存 diff 与 LF 检查通过；提交时用明确的三文件 pathspec，提交后 Ornova status 为空。新 Rust 源码尚未编译或执行，Python 状态模型不作为真实网络通过证据。
- 本机证据目录：`C:/Users/HEI/.fastctx/world/conversations/codex-2cca937c/scratch/`。包含 `push-relay.zip`、`pr-relay.zip`、`push-relay/`、`pr-relay/`、`pr-lock.zip`、`cloud-Cargo.lock`、`evidence-256.json`、`verify_256.py`、`verification-256.json`。

本次三个文件 SHA-256：

| 文件 | SHA-256 |
| --- | --- |
| impl/tests/relay/loss.rs | a82e1372eb044af7830ae6ad91e40a83a307095dbcb305b380c22304147c390b |
| impl/tests/relay/turn.rs | 94b4a35b6015a41648b91dc4da8e44e0a46be559fa2d6bddb4068f8ffd6454bf |
| impl/tests/relay/run_cloud.py | 547154f49825c7afc4f50f230b168ca76daec51e9ca73001b852171b33b7502b |

下一云端步骤（本轮未执行）：由主流程在获准同步并确认远端 dev 已位于本提交后，触发现有真实 GitHub-hosted 工作流：

```bash
test "$(gh api repos/chenming0v0/Chenova-Ornova/commits/dev --jq .sha)" = a57d94953f84a1b611dbf810f34b018cd3fe8e2b &&
gh workflow run protocol-control2.yml --repo chenming0v0/Chenova-Ornova --ref dev
```

工作流的 turn-relay job 继续在真实隔离网络命名空间内使用固定 coturn 执行：

```bash
python -B impl/tests/relay/run_cloud.py --coturn "$COTURN_BIN" --output "$RELAY_OUT"
```

验收该次 run 的完整九场景与精确 SHA：重点核对 loss 场景 `result=passed`、两个 cancel_ms 均小于 75000、`coturn_process.returncode_before_cleanup=0`、两个 cleanup 信号标志均 false、双端媒体关闭和发送拒绝均 true。新测试固定活动发送后的关闭预期约为 60 秒，具体时间以云端产物为准。如仍失败，先用新增进程状态与逐端时序定位，再决定是否需要生产修复。
