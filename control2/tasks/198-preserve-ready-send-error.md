# 任务198：保留已就绪的会话写入错误

## hosted 触发与代码链

Ornova PR run `46372855446`，commit `e2c072d1d2ab3930c1ce11e881fcadd44e328cff`，Linux `Tests` 在 `impl/src/transport/tests/lifecycle.rs:380` 失败：`blocked_partial_write_closes_connection_instead_of_appending_another_frame` 期待 `session.send(&[4; 512])` 返回 `Err(Error::Timeout)`；同 SHA push run `46372849598` 的 Linux `Tests` 通过。新 PR run `46377849477`（SHA `1ab9cc5...`）再次在同一测试断言失败，最新 PR run `46377855793`（同 SHA）Linux `Tests` 通过。两次独立 hosted PR job失败、两次对应 push/PR通过，确认这是实际线程调度敏感的测试/错误交付问题；失败日志没有输出实际 `Result`，下一步需打印具体值并用 hosted 重复测试确认。

源码顺序显示明确竞态路径：`session::serve_diagnostic` 在 `framing::write_payload` 失败后先通过 `command.reply.send(result)` 将 `Timeout` 放入操作回复队列，再以 `Error::Closed` 结束服务；Runtime 随后调用共享 `signal.cancel()`。`DirectSession::send` 当前通过 `runtime::receive` 等待操作回复，而这个接收器在 poll 回复队列前先检查 cancellation。若取消先于调用线程调度，可能返回 `Cancelled`，遮蔽已经就绪的 `Timeout`。已有 `runtime::receive_ready` 会先取就绪队列再响应 cancellation，握手路径已使用它。

## 实施范围与方案

- 根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，只在 `Chenova-Ornova/dev2`；用户确认 task199 已结束且 Ornova 工作树干净，可直接推进，不派生或联系代理。
- 基线：HEAD `1ab9cc597c9b7b5b21d185a5986a9da1de5ca6a0`，分支 `dev2`；`git status --short --branch` 仅显示干净的 `## dev2`，`git diff --stat` 与差异文件列表为空。
- 编辑前行尾记录：`session.rs` 为 261 个 LF、0 个 CRLF；`lifecycle.rs` 为 384 个 LF、0 个 CRLF；本 task 为 24 个 LF、0 个 CRLF，均有末尾换行；`control2/reports/report198.md` 尚不存在。
- 目标写入范围：`impl/src/transport/session.rs`、必要的 `impl/src/transport/tests/lifecycle.rs`，本 task 与 `control2/reports/198-preserve-ready-send-error.md`。不改 QUIC协议、TURN、workflow或其他仓库；若证据证明产品结果无需更改，只更新测试诊断并明确理由。
- 编辑前读取 `control2/CLOUD-ONLY.md`、session/runtime/framing 与 lifecycle 测试，检查 `dev2` 当前 HEAD、所有目标差异和 CRLF/LF。只保留现有并行改动。
- 实施方案：`DirectSession.send` 改用已有 `runtime::receive_ready` 等待操作回复；若回复队列尚无结果，取消与总等待预算仍由既有接收实现处理。生命周期测试将第一次 `send` 的实际 `Result` 保存并输出到断言信息，仍精确要求 `Err(Error::Timeout)`；第二次发送继续必须失败，server 仍须观察到连接关闭，以保留部分帧不能续写成新帧的合同。
- 不把错误范围放宽为任意 `is_err()` 以掩盖遮蔽；若新的 hosted run 显示实际返回不是 `Timeout`，根据打印的具体值继续分析操作 reply 与 terminal/cancel 时序。
- 本机仅做 Rust source 静态检查、Python逻辑合同、diff与行尾检查；禁止 Cargo/Rustfmt、QUIC/TURN、Coturn、应用、媒体、Sunshine/Moonlight、模拟器、驱动。用 GH-hosted Linux 的定向重复场景和完整 Ornova workflow 验收。
- 独占文件确认无重叠后，只暂存 task 指定路径，按专业提交格式提交并推送 `dev2`。不得改 main/dev/main2 或默认分支。对新 SHA 检查 Linux/Windows/Android build、TURN nine-scenario证据、最终 gate；失败则按真实 hosted 日志继续修。

## 务实验收

- 同时触发命令回复与 Runtime 取消，结果消费必须稳定返回已就绪 `Error::Timeout`；后续 send 必须拒绝，server 不得把失败半帧当成第二个完整 frame。
- 初始日志证据校正：`46372855446` 是 PR failure，失败日志只输出 Timeout 匹配断言未满足，未包含实际值；用户给出的 `46377849477` 当前查询为成功 push run，同 SHA PR run 是成功的 `46377855793`。新提交后须以对应 PR run 和 push/workflow 的实际结果继续验收。
- 实施前静态源码确认：`serve_diagnostic` 先回复写结果再因写失败结束；`DirectSession.send` 当前调用 `runtime::receive`；`receive_ready` 已存在并通过 `receive_two(..., true)` 提供就绪结果优先语义。`runtime.rs`、`framing.rs` 仅检查，不修改。
- 现有相邻取消、FIFO、终态错误和媒体路径行为保持。
- 新 SHA 的 hosted Linux 单测与完整 workflow 成功；不能以另一条 push 成功掩盖仍失败的 PR run。
- 只报告实际可复现的线程调度问题和有意义行为，避免为理论角落添加冗余防御。
