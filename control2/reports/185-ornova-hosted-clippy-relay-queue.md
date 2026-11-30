# 任务185：修复 Ornova relay queue 测试中的 Clippy 阻断

## Hosted 失败事实

GitHub-hosted run `46360721440` attempt 1，SHA `3a2c53aadf10dfe1540bb1809ebe978509044ec4`，job `141655432861`。Clippy 在 `impl/src/transport/relay/queue.rs` 第303、331行拒绝 `drop(bufs)`：`IoSliceMut<'_>` 不实现 `Drop`，`clippy::drop_non_drop` 在 `-D warnings` 下使 job 失败。该 hosted run 的 Linux tests 已通过。

## 修改前检查

仓库位于 `dev2`，目标文件在工作区和暂存区均无既有差异；文件使用纯 LF（441 个 LF、0 个 CRLF、0 个孤立 CR）。`git diff --check` 通过。

## 实施方案（源码修改前）

仅修改两个测试辅助函数中的接收缓冲区生命周期：将 `IoSliceMut` 数组构造和 `poll_recv` 调用放入词法块，令块结束自然结束对接收字节数组的可变借用；块外继续按原顺序检查 `Poll`、metadata 和接收字节。删除显式 `drop(bufs)`，不改变接收结果、数据验证、超时或错误处理语义。只改 `queue.rs` 与本报告；不运行本机 Rust/Cargo、测试、媒体或应用，完成后保留未提交差异供主代理复核并重跑 hosted CI。

## 实施结果

`receive` 与 `assert_no_packet` 两处均将 `IoSliceMut` 数组及 `poll_recv` 调用包在局部词法块中。块退出后再匹配 `Poll`：成功接收路径仍可读取原字节缓冲区并核对长度、来源和 payload；拒收路径仍对意外数据报立即失败，Pending 路径的超时与轮询间隔未变。显式 `drop(bufs)` 已移除，借用结束由词法作用域表达。

## 静态验证

纯 Python 源码断言 11/11 通过：恰有两处受限词法块、无显式 `drop(bufs)`、两次 `poll_recv` 均保留、原 payload/拒收/超时分支保留，且目标文件未引入 CRLF。Ornova `git diff --check` 通过，当前唯一工作区改动为 `impl/src/transport/relay/queue.rs`。

按要求未在本机运行 Rust、Cargo、rustfmt、项目测试、媒体或应用；也未提交、推送或联系其他代理。Clippy 与构建结果需由主代理在新 SHA 上用 GitHub-hosted workflow 确认。
