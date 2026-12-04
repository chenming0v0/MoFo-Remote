# 任务188：Ornova 远端终态独立传递

## 结论

远端诊断会话终态现在通过容量独立的通道传递，不再与 64 项 payload FIFO 争抢队列空间。接收端按序交付所有已接受 payload 后返回精确终态；若没有远端终态而发生本地取消，仍及时返回 `Error::Cancelled`，不扫描或丢弃待读 payload。

## 缺陷与因果链

`serve_diagnostic` 原先将 payload 与终态共用一个容量 64 的 mpsc 队列。消费者暂未读取且队列已满时，`events.try_send(Err(error))` 会失败；runtime 随后取消，调用方只能得到 `Cancelled`。取消读取路径还会弹出队列内容来找 `Closed`，破坏了此前已接受 payload 的 FIFO 交付。

该路径有实际背压条件：诊断消费者短暂停读，reader 已向队列写满 64 条数据，之后连接关闭分支胜出。修改没有改变媒体 datagram/stream 队列或协议序列化。

## 修改

- `impl/src/transport/session.rs` 将诊断 payload 保留在原容量 64 的 FIFO 通道，并为单次会话终态创建独立容量 1 的通道。`serve_diagnostic` 先完成 payload 发送，再把原始终态写入独立通道；该通道不等待 payload 队列腾出空间。runtime 只有在 `serve` 结束后才发出取消信号。
- `impl/src/transport/runtime.rs` 的会话接收每轮先读取 payload 队首。看到独立终态后会再检查一次 payload FIFO，覆盖“首次检查队列为空、随后观察到终态”的并发顺序；剩余数据排空后返回原始 `Error`，包括 `Closed` 和 `SessionExpired`。
- 无终态本地取消时立即返回 `Cancelled`，保留未读 payload；空且活动队列仍按既有期限返回 `Timeout`，自然关闭且没有终态时返回 `Closed`。
- 在 `runtime.rs` 增加 6 项确定性 Rust 单元回归合同：容量 2 满队列、拒绝额外 payload、FIFO 后 `Closed`；空队列远端 `Closed`；保留 `SessionExpired`；本地取消有界返回且不消费 payload；空队列 timeout；普通 payload FIFO 与自然关闭。测试使用预置队列与取消状态，不依赖 sleep 或偶然调度。

## 静态验证

纯 Python 状态模型与源码合同共 13 项通过，覆盖容量压力下 payload FIFO、精确终态、非 Closed 终态、本地取消保留队列、普通超时、生产/取消顺序及测试合同。Ornova `git diff --check` 通过。限定的 `runtime.rs` 和 `session.rs` 均保持纯 LF，无 CRLF 或孤立 CR。工作树仅在这两个允许的 transport 文件上有源码修改。

没有运行本机 Cargo、Rustfmt、Rust 测试、QUIC、TURN、应用或媒体操作，因此 Rust 编译与测试结果尚未确认。正在运行的 GitHub Actions SHA `4f1fff7380c29376354f32b3aaf60368291c43ea` 是修改前的不可变提交快照，不包含本任务工作树；本任务须由主代理集成后生成新 SHA，再由 GitHub-hosted workflow 验证 Rustfmt、Linux tests、Clippy、构建、平台与 relay gate。

未提交、未推送；未派生或联系其他代理。
