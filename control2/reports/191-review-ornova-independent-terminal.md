# 任务191：Ornova 会话独立终态修复复审

## 结论

对 Chenova-Ornova `dev2` 上 task188 的未提交差异进行独立静态复审后，**未发现会在正常会话运行中丢失已入队 payload、丢失已发布远端终态、提前以 `Closed` 覆盖已发布终态，或改变媒体接收行为的现实缺陷**。容量为 64 的 payload FIFO 与容量为 1 的单次终态通道彼此独立；远端错误终态发布完成后，runtime 才结束 `serve` 并设置共享取消标记。接收端逐条消费 payload；观察到终态后重新检查 FIFO，队列排空才返回原始终态。

本次结论来自源码差异、Tokio 1.54.1 本地源码语义和临时纯 Python 有限交错模型。模型及静态断言不是 Rust 编译、Rust 单元测试或 hosted run。六项新增 Rust 测试都直接调用生产 `receive_session_event`，但测试通过预先填充队列和终态来设置状态，没有用屏障强制执行“接收端第一次 poll 为空、最后一条 payload 与终态随后到达”的真实 Rust 调度；建议将该精确交错补成确定性 Rust 合同测试。

## 范围与状态

- 仓库：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova`，分支 `dev2`，HEAD `4f1fff7380c29376354f32b3aaf60368291c43ea`。该 SHA 是未包含 task188 工作树差异的基线。
- 审查当前未提交差异：`impl/src/transport/runtime.rs` 与 `impl/src/transport/session.rs`。Ornova 生产差异共 271 insertions、35 deletions；`git diff --check` 通过。两文件及本次检查的 transport、网络和媒体相关文件均为 LF，无 CRLF 或孤立 CR。
- 读取了 `control2/CLOUD-ONLY.md`、task184/report184、task188/report188，以及 runtime、session、cancel、framing、media、media_stream、media_driver、相关 lifecycle/network/media 测试。没有运行本机 Rust、Cargo、Rustfmt、QUIC、TURN、应用、网络或媒体操作；没有改生产代码，没有提交，没有联系或派生代理。
- 临时模型：`C:/Users/HEI/.fastctx/world/conversations/codex-a35ddfc3/scratch/task191_model.py`；结果及源码哈希快照：同目录 `task191-model-results.json`、`task191-source-snapshot.json`。工作树差异快照：`task191-reviewed.diff`。模型文件只在 fastctx 临时目录，不在仓库中。

## 关键执行顺序

1. `session.rs:159-187` 创建 64 项 `events` FIFO 和独立的 1 项 `terminal` 通道。每个会话只构造一个终态 sender，并将 receiver 与 `pending_terminal` 放在 `SessionParts` 中。源码只有一个 `terminal.send(error).await` 调用点；没有 sender clone 或第二个终态发布点。因此容量 1 对单次终态足够，满 payload 队列不会占用其容量。
2. `session.rs:196-228` 中唯一 reader 先完成 `events.send(bytes).await` 才继续读下一帧；`serve_diagnostic` 的 select 结束后才在 `session.rs:233-235` 发布所选错误。已被 payload 队列接受的值在终态之前发布。队列满时阻塞中的额外 `events.send` 尚未被接受；连接关闭分支可取消该 reader future，随后仍能直接写入独立终态通道。
3. `runtime.rs:99-110` 等待 `session::serve` 分支结束后才调用 `signal.cancel()`。因此在远端终态路径中，terminal send 的 await 已完成，终态 sender 也随 serve future 结束而释放，然后 runtime 才设置取消。Tokio mpsc 接收端在有缓冲项时先交付缓冲项，最后才返回 `Poll::Ready(None)`；自然 drop 不会越过已接受的 FIFO 值。
4. `runtime.rs:187-237` 每次先处理已取消但尚未取得的终态，再 poll payload receiver。取得 payload 一次只返回一条。payload 空时才 poll terminal；若 terminal 到达，代码存入 `pending_terminal` 并 `continue`，下一轮重新 poll payload。取消分支再次从终态通道读取并回到 FIFO 检查。因此无论最后一条 payload 与 terminal 是否在两次 poll 之间抵达，先前已接受的 payload 都先返回。
5. 终态待交付且 FIFO 暂时为空时，接收端返回终态并将其从 `pending_terminal` 取走；后续 `recv` 按结束后的取消/关闭状态返回。空队列自然关闭时，代码额外检查终态，再按现状映射到具体终态、`Cancelled` 或 `Closed`，没有 sender-drop 提前覆盖已发布的错误。

## 并发、wake 与 timeout

- Tokio 1.54.1 的 `Receiver::poll_recv` 在检查队列后注册 waker 并再次检查队列（`tokio-1.54.1/src/sync/mpsc/chan.rs:304-352`）；发送消息与最后一个 sender drop 都会唤醒 receiver（`chan.rs:195-203,241-252,550-557`）。实现对 payload 和 terminal 分别 poll，两个 channel 注册同一个 `WaitingThread` waker；`runtime.rs:274-281` 的 `wake` 与 `wake_by_ref` 均调用 `unpark`。事件在注册前抵达时由队列重查发现，在注册后抵达时由 unpark 唤醒；若唤醒与 park 并发，线程 unpark permit 会保留这次唤醒。
- `CancelHandle::cancel` 是 watch 标记写入，不直接唤醒同步接收线程；会话接收最多以 2ms 的 `park_timeout` 周期重新检查取消。加入终态 poll 没有删除 payload/terminal 的通知路径，也没有取消 timeout deadline 的更新；deadline 在函数入口计算，仍按剩余时间等待。
- 队列有 ready 值时先交付值，再看终态或 timeout；活动空队列在 deadline 到期后返回 `Timeout`。本地 cancel 且没有已发布终态时，入口一次 `terminal.try_recv` 后立即有界返回 `Cancelled`，不扫描也不消费 payload。若 terminal 已发布，则缓存原始错误并先排空 payload。
- 取消与远端终态发布同时发生时，remote serve 路径由终态先发布、runtime 后取消保证有序。外部调用者主动取消可以抢先中断 `session::serve`；该情形按本地 cancel 合同返回 `Cancelled`，不等同于已经完成发布的远端终态。

## 媒体路径与一般接收器

`media.rs` 的 DATAGRAM、acceptor 和 open stream，以及 `media_stream.rs` 的流接收仍使用独立队列并走 `receive`/`receive_two`。这两个文件、`media_driver.rs`、`cancel.rs`、`framing.rs` 与媒体测试没有本次差异。将旧通用函数改名为 `receive_two_inner` 后，模型逐字核对其函数体与基线版本相同，差异仅移除了旧的可选 terminal callback 和对应取消扫描；媒体读写的取消优先级、FIFO、timeout 与 wake 实现保持原样。`DirectSession.recv` 独用新的诊断 payload/terminal 接收器，媒体接收器不会被它读取或扫描。

对于获得 `MediaSession` grant 后仍兼容的诊断 `DirectSession.recv`，既有 `session::serve` 会在媒体 driver 与 diagnostic future 之间 select；该结构并未被 task188 改动。本次证明的是媒体队列与接收逻辑没有受影响，不把该既有 select 仲裁扩展解释为新的媒体终态保证。

## 测试覆盖判断

`runtime.rs:284-465` 新增六项单元测试：容量 2 的满队列先交付 FIFO 再 `Closed`、空队列远端 `Closed`、保留 `SessionExpired`、本地取消有界且保留 payload、空队列 timeout、普通 FIFO 与自然关闭。六项都直接调用 `receive_session_event`，测试代码没有另写生产接收逻辑，也没有 sleep 或线程调度假设。

这些测试能确定性验证接收端已知状态下的行为，不能单独验证并发 poll 交错、sender drop 交错或 unpark 时序。Python 模型补充了有限交错探索，但不是 Rust 实现。建议增加一个不依赖 sleep 的测试屏障或 test-only poll seam，使接收端完成首次空 payload poll 后暂停，再按“最后 payload 入队、terminal 发布、runtime cancel、恢复接收”的顺序放行；并保留现有直接调用合同测试。

## Python 模型结果

模型依据当前实现的可观察队列/poll 步骤，producer 顺序限制为 payload send 完成后才发布 terminal；没有模拟 Rust 内存或 Tokio 执行本身。结果：20 项源码断言通过、18 项确定性场景通过、26 组有限 producer/drop/cancel 程序通过（累计探索 7,242 个可达状态、199 个终态）、15 项 wake/unpark 场景通过。4 个反向变体均被捕获：

| 检查 | 模型观察 |
|---|---|
| 64 项 FIFO 已满，terminal 独立发布，cancel 先于 consumer 调度 | 64 项依序返回，然后返回 `Closed`；独立 terminal 保持可用 |
| 最后一条 payload 在 payload poll 返回 Pending 后、terminal poll 前入队 | payload 返回后再返回原始 `SessionExpired` |
| terminal poll Pending 后，payload、terminal 与 cancel 先后抵达 | 取消分支重新读取 terminal，再排空新 payload，返回 `DatagramTooLarge` |
| payload sender 与 terminal sender 两种自然 drop 顺序 | 已接受 payload 均先返回；已发布错误保持原值 |
| 本地 cancel、无 terminal、payload 已排队 | 有界返回 `Cancelled`，payload 留在 FIFO |
| 空活动队列、ready payload/terminal 与 timeout | 空活动队列为 `Timeout`；ready payload 或 terminal 先处理 |
| 删除“观察 terminal 后再检查 payload” | 反向模型立即复现 payload 被 terminal 抢先返回的反例 |
| payload sender 先 drop、runtime cancel 先于 terminal 发布、旧共享满队列扫描 | 分别复现提前 `Closed`、`Cancelled` 和旧实现满队列丢失终态 |

模型输出：`PASS: pure Python only; no Rust, networking, transport, or media execution`。模型结果不能确认 Rust 编译或 Rust 单元测试通过。

## 判定

task188 的核心合同在静态源码和有限模型范围内成立：payload FIFO 与终态容量隔离；单次远端终态发布先于 runtime cancel；payload 在终态前排空；取消、timeout、sender 自然关闭和 wake 路径保持有界；媒体接收路径没有改变。**复审通过，附一项确定性并发 Rust 测试建议**。真实 Rust 编译、单元测试、Clippy 与 hosted 平台/媒体 gate 仍由主代理对集成后的新 SHA 验收。
