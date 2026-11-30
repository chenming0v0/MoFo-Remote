# 任务198报告：保留已就绪的会话写入错误

## 结果

`DirectSession.send` 等待写入操作回复时改用 `runtime::receive_ready`。该接收器先 poll 已就绪的回复，再检查取消，因此 Runtime 在回复入队后取消 session 时，调用线程仍能拿到具体写入错误。没有 ready 回复时，取消仍返回 `Cancelled`，等待预算仍会返回 `Timeout`。

部分 QUIC 帧写入测试现在在断言消息中输出实际 `Result`，同时继续精确要求 `Err(Error::Timeout)`。后续 send 仍须失败，server 仍须观察到连接关闭，以验证失败半帧不会被下一次 send 续接。

## 基线与证据

- 仓库：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova`；分支 `dev2`；基线 SHA `1ab9cc597c9b7b5b21d185a5986a9da1de5ca6a0`，改动前工作树干净。
- `CLOUD-ONLY.md` 限定本机工作为源码/文档编辑、静态检查和 Python 检查；没有在本机运行 Cargo、Rustfmt、QUIC/TURN、Coturn、应用、媒体、Sunshine/Moonlight、模拟器或驱动。
- Issue #8 描述的顺序在源码中成立：`serve_diagnostic` 先发送 command reply，写入失败后结束服务；`DirectSession.send` 原先使用 cancellation 优先的 `receive`；`receive_ready` 已实现先 poll 回复再处理取消的语义。
- hosted PR run `46372855446` 在 `blocked_partial_write_closes_connection_instead_of_appending_another_frame` 的 Timeout 匹配断言失败，但该日志没有打印实际结果。用户给出的 `46377849477` 实际为同 SHA 的成功 push run；对应 PR run 是成功的 `46377855793`。因此修复后必须依新 SHA 的 PR 和 push workflow 验收。

## 验收

- 本机执行静态源码合同、Python 状态合同、目标文件行尾检查和 `git diff --check`；不执行本机 Rust/网络/媒体测试。
- 提交并 push 到 `dev2` 后，检查 hosted Linux 重复测试、PR 与 push 完整 workflow、Windows/Android 构建、TURN 九场景证据和 final gate。若新日志失败，按实际返回值和失败步骤继续修复。
