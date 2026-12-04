# 任务185：修复 Ornova 新 SHA 的真实 Clippy 阻断

目标仓 Chenova-Ornova dev2，工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)。辰林明确要求CI失败交代理修复。请独占检查并修改 `impl/src/transport/relay/queue.rs` 中本次日志报告的两处阻断：GitHub run `46360721440` attempt 1，SHA `3a2c53aadf10dfe1540bb1809ebe978509044ec4`，job `141655432861`。真实 hosted Clippy 日志：第303与331行调用 `drop(bufs)`，`IoSliceMut<'_>`不实现Drop，`clippy::drop_non_drop` 被 `-D warnings` 拒绝。两个触发路径均相同，Linux tests已通过。

先读 `control2/CLOUD-ONLY.md`、本任务、task176/report176、Ornova relay queue上下文和 `protocol-control2.yml`。开始编辑前在报告任务中先写方案，查看当前该文件的 git diff/行尾，保留其它代码及工作树差异。只改 queue.rs、task185、report185；不要改刚提交的runtime/session/network文件，不提交/push，由主代理独立复核后提交。解决借用生命周期时用词法作用域明确结束IoSliceMut借用，不能仅为绕过lint删除必要的生命周期/边界行为。

验证只允许静态/纯Python脚本，不运行本机cargo/rustfmt/Rust tests/QUIC/TURN/应用/媒体。记录CI指出的两处确切路径、改动原理、静态证明；由主代理新 SHA 重跑 hosted Rustfmt/Tests/Clippy/build/平台/relay。不得派下级代理或打扰其它代理。务实只修这次可复现真实阻断。
