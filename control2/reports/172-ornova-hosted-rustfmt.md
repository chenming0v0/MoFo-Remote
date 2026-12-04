# 任务172：修复 Ornova hosted CI 暴露的 Rustfmt 格式

## 失败证据

Ornova `dev2` 基线 SHA 为 `fd3e7c0cb80da3a6e18f925e1381e0b0415e1d11`。GitHub Actions run `46355386429` attempt 1 的 Linux `Check formatting and Python syntax` job（job ID `141638569073`）在 `cargo fmt --all --check` 阶段失败；日志只指出 `impl/src/transport/relay/queue.rs` 中 `assert_no_packet(receiver.as_ref(), Duration::from_millis(no_packet_window_ms));` 需要按 rustfmt 展开。`branch-policy`、`lock`、`source` 成功；Linux tests 未运行，`build` 与 `turn-relay` 因依赖失败跳过，最终 gate 失败。

## 修复

仅将 `queue.rs` 中该调用改为多行参数格式：

```rust
        assert_no_packet(
            receiver.as_ref(),
            Duration::from_millis(no_packet_window_ms),
        );
```

没有改变参数、表达式或运行逻辑。

## 静态核验

- 修改前 Ornova 子仓位于 `dev2`，HEAD 与上述基线 SHA 一致；目标文件没有 staged 或 unstaged diff。
- 修改前目标文件有 438 个 LF、无 CRLF 或裸 CR，并以 LF 结束。修改后仍无 CRLF/裸 CR，并保留末尾 LF。
- Python 字节对照确认当前 `queue.rs` 与 HEAD 文件完全相同，唯一差异是将日志指出的单行替换为上述格式。
- 限定目标文件的 `git diff --check` 与 `git diff --cached --check` 均通过。
- 未运行本机 Cargo、Rustfmt、项目测试或构建。

## Hosted 状态

修复目前仅在 Ornova `dev2` 工作树中，尚无新 SHA 或修复后的 Actions run。run `46355386429` attempt 1 仍是格式修复前的失败记录；其余测试、构建、真实 TURN 场景和最终 gate 均待新 SHA 的 hosted CI 验收。
