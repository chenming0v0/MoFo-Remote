# 任务176：修复 Ornova 远端关闭事件被取消状态遮蔽

## hosted失败与准确路径

Ornova run `46357380339` attempt1，SHA `bdb552e3fc92045d53eddd8a11464dccea43a8fc`。`branch-policy`、`lock`、`source`成功，rustfmt通过，真实Linux Rust tests开始执行。`impl/tests/network.rs::enrollment_mtls_echo_listener_drop_and_reliable_backpressure` 在 server 第42行失败：`session.recv(BUDGET)` 没有返回 `Err(Error::Closed)`；其它4个network tests成功。Hosted输出没有打印实际Err值，不能武断认定唯一具体Err。后续Clippy/build/turn relay因该job失败跳过，最终gate失败。

## 调查结论与实施范围

Hosted `46357380339` attempt1 的完整 failed log 只打印了精确断言 `matches!(session.recv(BUDGET), Err(Error::Closed))` 失败，没有打印该次 `Err` 值，因此不能把 `Cancelled` 写成 hosted run 的实测值。

源码因果链：`network.rs` 服务端在 `listener.accept` 后 drop 已转移所有权的 listener，完成84次收发后等待终态；客户端收完84条回声后调用 `DirectSession::close()`，关闭本地 runtime/QUIC。对端 `serve_diagnostic` 的 reader 或 `connection.closed()` 分支得到 `Error::Closed`，在 `session.rs` 先 `events.try_send(Err(error))`，再返回；runtime worker 在 `runtime.rs` 的 `serve` 完成后调用同一个 session `CancelHandle` 的 `signal.cancel()`。`DirectSession::recv` 使用 `runtime::receive(..., prefer_ready=false)`，而 `receive_two` 在 poll 事件 channel 之前先检查取消标志。若接收线程在入队唤醒后、取消标志更新后才运行，它会先返回 `Cancelled`，遮蔽已排队的 `Closed`；这是源码可达的竞态解释，hosted 日志没有确认本次具体走了哪种调度。

## 实施方案（源码修改前）

仅调整 `runtime`/`session`：给 session 事件接收增加取消时的有限队列检查，只在已排队的事件中找到精确 `Err(Error::Closed)` 时优先返回 `Closed`；如果没有该终态，立刻保留 `Cancelled`。未取消时继续按原 channel 顺序返回正常消息，不增加等待或重试。为网络断言加具体 Debug 诊断，但仍只接受 `Err(Error::Closed)`，保留 listener drop 和84条可靠反压流程。

允许的文件：`impl/src/transport/session.rs`、`impl/src/transport/runtime.rs`、`impl/tests/network.rs`、本task及 `control2/reports/176-ornova-terminal-close-priority.md`。仅做源码逻辑审查、Python或Rust文本静态fixture/限定diff行尾检查；本机禁止Cargo/Rustfmt/项目构建/测试/Quinn网络/应用/媒体。保留仓库其他未提交改动，不提交、不推送、不派代理。完成后交主代理按新SHA运行完整 `protocol-control2.yml`；Linux unit/integration、Clippy/build、Windows/Android target、真实Coturn九场景及最终gate都需逐run检查。

## 务实要求

这是CI真实QUIC网络测试触发的用户可见断连终态问题，应追到实际事件/取消顺序并保证有限时间内精确返回 `Closed`；不要只靠调整延迟、增加无边界重试、跳过测试或扩大允许错误集合使CI转绿。
