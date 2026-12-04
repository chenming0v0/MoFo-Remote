# 任务184：Ornova 取消时关闭终态读取独立复审

## 结论

SHA `3a2c53aadf10dfe1540bb1809ebe978509044ec4` 的改动能覆盖本次 hosted 失败对应的窄竞态：服务端已把 `Err(Error::Closed)` 放入事件队列、运行时随后设置取消标记、接收线程醒来时先看到取消。此时接收函数会扫描当前队列并返回精确的 `Closed`。同 SHA 的 Linux `Tests` 步骤已通过。

发现一个有现实触发条件的 P2 缺口：事件队列容量为 64，生产者以 `try_send` 尽力追加终态；队列满时终态不会入队，接收函数随后会耗尽已有数据并返回 `Cancelled`。因此该补丁不能保证积压时也保留远端关闭原因。建议将终态放到与数据队列分离且不会被容量挤掉的状态/通道中，并为队列满场景增加确定性覆盖。

取消后的扫描还会丢弃 Closed 前的已入队 payload，或丢弃非 Closed 的终态错误。当前 `CancelHandle` 是没有原因分类的共享取消标记，原 `runtime::receive` 在取消时也先返回 `Cancelled`，所以本次代码没有新增“取消后仍可读取这些数据”的公开承诺；若可靠流语义要求远端关闭前的 payload 一定先交付，则现在的终态优先策略不满足该要求，应先明确 API 合同。媒体帧队列不走新函数，此结论针对 `DirectSession::recv` 的诊断/控制事件。

## 复审范围

- 仓库：`Chenova-Ornova`，分支 `dev2`，审查提交固定为 `3a2c53aadf10dfe1540bb1809ebe978509044ec4`。开始复审时子仓库 `git status --short --branch` 只有 `## dev2`，工作树干净。
- 最终核验时本地 `dev2` 与 `origin/dev2` 已前进到 `4f1fff7380c29376354f32b3aaf60368291c43ea`。该后续提交只改 `impl/src/transport/relay/queue.rs` 的两个测试缓冲区作用域，对应本报告记录的 Clippy 两处 `drop_non_drop`；复审仍只针对指定的 `3a2c53a` 和 run `46360721440`，没有据此推断新 SHA 的 CI 状态。
- 阅读 `control2/CLOUD-ONLY.md`、任务176及其报告，以及 `runtime.rs`、`session.rs`、`cancel.rs`、`framing.rs`、`error.rs`、媒体接收路径和 `tests/network.rs`。
- 仅运行临时纯 Python 状态模型和源码静态检查；没有运行本机 Rust、Cargo、Rustfmt、QUIC、应用或媒体测试，没有修改 Ornova 生产代码。
- Python 模型：`C:/Users/HEI/.fastctx/world/conversations/codex-764d2c7f/scratch/task184_model.py`。模型只复现有限 FIFO 队列与取消扫描，不替代 Rust/hosted 验证。

## 源码顺序与行为

1. `impl/src/transport/session.rs:150-153` 创建容量为 64 的 `events` channel。`serve_diagnostic` 在 `session.rs:182-194` 先用 `events.send(Ok(bytes)).await` 逐条交付读取到的 payload；在 `session.rs:210-220` 选出 reader、writer、连接关闭或一小时会话过期后，最多尝试一次 `events.try_send(Err(error))`。这是一条生产路径，终态若成功入队，就排在此前已接受的 payload 后面，且其后没有新的事件生产者。
2. `impl/src/transport/runtime.rs:89-110` 在 `session::serve` 结束后才执行 `signal.cancel()`。因此由 serve 产生且成功入队的终态先于该取消标记。`DirectSession::recv` 在 `session.rs:136-137` 调用新增函数；`runtime.rs:208-217` 先检查取消，再循环 `try_recv`，仅匹配精确 `Err(Error::Closed)`，直到找到它或队列为空。
3. 所以当 Closed 确实已入队时，取消先于接收线程运行也能被识别，正好覆盖 task176 描述的调度次序。若队列中有 Closed 前的 payload，循环会先将它们弹出并丢弃，再返回 Closed。若唯一终态是 `DatagramTooLarge` 或 `SessionExpired`，扫描同样会丢弃该错误并返回 `Cancelled`；`framing.rs:37-52` 可产生 `DatagramTooLarge`，`session.rs:214` 可产生 `SessionExpired`。这符合 task176 的“只优先 Closed、无 Closed 就 Cancelled”方案，但不会保留其他具体终态错误。
4. 队列满时，`session.rs:220` 的 `try_send` 会失败且返回值被忽略。实际触发条件是消费者暂时未读取、64 条 payload 已排队，reader 正在等待下一次 `events.send` 时连接关闭分支胜出；随后终态发送面对满队列而失败。运行时再设置取消后，新函数最多弹出 64 条 payload，加一次空队列探测，结果为 `Cancelled`。Closed 终态因此仍会被容量压力遮蔽。这是 P2 缺口。
5. 不取消时，`receive_two_with_terminal` 仍通过 `poll_recv` 每次返回队首事件，普通消息 FIFO 保持不变。取消后没有 Closed 时，扫描不等待、不 park，最多检查队列容量加一次 Empty/Disconnected，因而有界返回 `Cancelled`。普通超时计算及无取消时的超时路径没有变化；取消且已排队 Closed 时，预期地由 Closed 优先于取消/超时返回。
6. 若只是 channel sender 已关闭而没有排入 `Err(Error::Closed)` 事件，取消分支的 `try_recv` 会在 Empty/Disconnected 处停止并返回 `Cancelled`；非取消分支仍由 `poll_recv` 将 channel 关闭映射为 `Error::Closed`。该 channel 关闭行为没有改变。
7. `DirectSession::close` 与公开的 `cancel_handle()` 共用同一取消标记（`session.rs:93-94,139-141`；`cancel.rs:15-19`）。已有生命周期测试明确断言取消后 `recv` 返回 `Cancelled`（`impl/src/transport/tests/lifecycle.rs:83-89`），支持“本地显式取消会终止读取”的现有语义。媒体数据走 `MediaDatagrams` / `MediaRecvStream` 的独立接收器与 `runtime::receive`/`receive_two`（`media.rs:150-153`、`media_stream.rs:136-154`），不调用 `receive_session_event`，本修改不会直接扫描或丢弃媒体帧队列。
8. hosted 网络测试在 client 端先完成 84 次请求/回声并读取完毕，再 close；server 随后等待终态（`impl/tests/network.rs:38-45,58-65`）。因此这个场景下没有预期的 payload backlog，新增路径能返回 Closed。CI 通过只证明该次网络测试成功，不是一个强制“终态入队后、取消先于接收线程运行”的确定性调度屏障。

## Python 状态模型重放

模型固定事件容量为 64，模拟当前实现取消后逐项 `try_recv`、遇到精确 Closed 才提前返回的逻辑。六组断言全部通过：

| 场景 | 重放结果 | 观察 |
|---|---|---|
| 两条 payload 后排入 Closed，取消已生效 | 返回 `Closed`，弹出三项 | Closed 前两条 payload 被扫描丢弃 |
| 队列只有 `DatagramTooLarge`，取消已生效 | 返回 `Cancelled`，错误被弹出 | 更具体的非 Closed 终态被遮蔽 |
| 64 条 payload 已满，模拟 terminal `try_send` | 终态无法入队；返回 `Cancelled`，弹出 64 条，65 次探测 | 证实队列满时目标终态不可见，扫描仍有界 |
| 空队列且取消 | 返回 `Cancelled`，1 次空探测 | 不等待 |
| 未取消，队列为两条 payload | 依次返回 first、second | 普通 FIFO 保持 |
| 取消且队首就是 Closed | 返回 `Closed`，1 次探测 | 目标竞态的终态已在队首时正确 |

模型输出：`PASS: 6 deterministic state checks; no Rust, networking, or media execution`。

## 同 SHA GitHub Actions

[Ornova control2 run 46360721440](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46360721440)，分支 `dev2`，head SHA 与复审 SHA 一致，最终状态 `failure`。

- `branch-policy`、`lock`、`source`：success。
- Linux `Tests` 步骤：success，故本次网络终态回归测试在 hosted Linux 上通过。
- 首个失败步骤为 Linux `Clippy`：`impl/src/transport/relay/queue.rs:303` 与 `:331` 两处 `drop(bufs)` 触发 `clippy::drop_non_drop`；`bufs` 类型为 `[std::io::IoSliceMut<'_>; 1]`，workflow 使用 `-D warnings`。该文件不在本次提交的三文件 diff 中。
- `Build libraries and diagnostic CLI` 因 Clippy 失败而 skipped；`build` 与 `turn-relay` job skipped。最终 gate 因 Linux 失败、必需 job skipped 和缺失 `relay-evidence/results.json` 而失败。

因此该 SHA 的 Linux 测试通过，但完整 CI 未通过；CI 阻断点是 relay queue Clippy lint，不是本次 runtime/session 改动的 Rust 测试失败。

## 修改建议

1. 若产品要求远端连接关闭时不受 64 条数据队列积压影响、总能向调用方报告精确终态，把终态保存到容量独立的状态/通道中；不要依赖同一个可能满的 `events` channel 的 `try_send`。保持 payload FIFO 与终态顺序的规则应由明确 API 合同决定。
2. 若要求所有已接受的诊断 payload 在远端关闭前按 FIFO 返回，不应通过弹出整队列寻找 Closed。使用可保留队首数据的终态记录/暂存设计，或明确取消会清空待读消息，并补充相应合同测试。
3. 对已提交 SHA 先修复 hosted Clippy 的两处 `drop_non_drop`，再重跑完整 `protocol-control2`；为本次竞态增加确定性测试屏障，并补充队列已满及非 Closed 终态用例。此报告仅提出建议，没有实施修改。

## 最终审查判定

核心 hosted 竞态在“Closed 已成功入队、其前无待交付 payload”的测试路径上已修复；未取消 FIFO、常规超时和无终态取消的有界性保持。整体判为**有条件通过，带一个 P2 终态可靠性缺口**：若 API 只保证已入队 Closed 可优先返回，当前实现达到该窄目标；若官方客户端依赖在队列积压时仍报告远端关闭，则应先实现独立终态通道并由完整 hosted CI 重新验收。
