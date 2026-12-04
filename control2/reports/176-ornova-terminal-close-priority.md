# 任务176：修复 Ornova listener 关闭终态优先级

## hosted失败事实

Ornova GitHub Actions run `46357380339` attempt1，分支 `dev2`，SHA `bdb552e3fc92045d53eddd8a11464dccea43a8fc`。rustfmt和此前阶段通过。Linux `tests/network.rs` 的5项测试中4项通过，`enrollment_mtls_echo_listener_drop_and_reliable_backpressure` 在第42行失败。完整 failed log 只显示 `matches!(session.recv(BUDGET), Err(Error::Closed))` 断言失败，没有格式化实际 `Err`，故不能将 hosted 返回值断言为 `Cancelled`。

## 源码因果与竞态

测试服务端完成84条双向消息后等待关闭终态；客户端收完84条回声后调用 `session.close()`。服务端 `serve_diagnostic` 在关闭分支将 `Err(Error::Closed)` 用 `events.try_send` 放入 session event channel 后返回；runtime worker 接着更新该 session 共用的 `CancelHandle`。`DirectSession::recv` 当前走 `runtime::receive(..., prefer_ready=false)`，`receive_two` 先检查取消标记，再 poll event channel。若接收线程在取消更新后才运行，已排队的 `Closed` 会被 `Cancelled` 遮蔽。此调度顺序由源码确认；hosted 输出没有证明失败 run 实际返回了哪一个值。

## 实施方案

新增 session 事件接收路径：取消已生效时，立即扫描当前有界队列，仅当其中已有精确 `Err(Error::Closed)` 才返回 `Closed`；队列没有该终态时立刻返回 `Cancelled`。不等待未来事件，不放宽测试错误集合；未取消时保留 channel 的正常消息顺序。网络断言保留严格 `Error::Closed`，并在失败时打印实际结果。

## 实施结果

`runtime.rs` 增加 session 事件专用接收路径：当取消已生效时，只扫描当前有界队列并优先返回精确 `Err(Error::Closed)`；没有该事件就立刻返回 `Cancelled`。未取消时仍由原 poll 路径按队列顺序返回事件。`session.rs` 的 `DirectSession::recv` 已切换到该路径。`network.rs` 保留 84 次收发和严格 `Error::Closed` 断言，并在失败时打印实际结果。

## 验证

Python 静态源码断言确认 session 路由、Closed 分类、普通接收仍不启用终态优先级、队列容量与测试合同；5个取消/队列场景模型检查全部通过。Ornova 子仓库 `git diff --check` 通过。目标文件检查确认无 CRLF 混入、无行尾空格。

按任务要求没有运行 Cargo、Rustfmt、项目构建、Rust 测试、QUIC、应用或媒体验证；因此本地未确认 Rust 编译和 hosted 真实网络复现。修改后由主代理按新 SHA 运行完整 `protocol-control2.yml` 并逐 run 检查 Linux unit/integration、Clippy/build、Windows/Android target、真实 Coturn 九场景及最终 gate。
