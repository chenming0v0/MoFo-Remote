# 任务172：修复 Ornova hosted CI 暴露的 Rustfmt 行格式

## 背景

任务171修复 workflow 调度后，真实 GitHub run `46355386429` attempt 1 在 Linux `Check formatting and Python syntax` job失败。Actions job `141638569073` 日志精确显示 `cargo fmt --all --check` 只要求调整 `impl/src/transport/relay/queue.rs` 第384行附近：将一行 `assert_no_packet(receiver.as_ref(), Duration::from_millis(no_packet_window_ms));` 展开成 rustfmt标准多行格式。branch-policy、lock、source 均成功；Linux tests未运行，build、relay因依赖失败跳过。

## 独占范围和实施

只允许编辑 `Chenova-Ornova/impl/src/transport/relay/queue.rs` 中日志指明的这一个格式块，以及本task和 `control2/reports/172-ornova-hosted-rustfmt.md`。先读156、144、171报告，核对Ornova `dev2` 当前HEAD `fd3e7c0cb80da3a6e18f925e1381e0b0415e1d11`、目标行staged/unstaged diff和LF/CRLF。按Hosted rustfmt输出作唯一格式修复；不要触碰其他代码/测试/ workflow。

静态核对变更仅格式，无本机cargo/rustfmt运行；执行限定 `git diff --check`、行尾检查。不要提交或推送；主代理集成后由云端重跑全部CI。报告run/SHA/attempt和具体修复。

## 共同约束

所有内容仅属于 `C:/Users/HEI/Desktop/MoFo-Remote(2)` 这组；禁止另一组以及 main/dev/main2 写入。各子仓仅dev2。先读本任务、PLAN、CLOUD-ONLY、STATE/TODO和引用报告；先确认当前staged/unstaged差异与目标文件行尾并留方案，再动独占文件。保留别人未提交改动，不提交/推送/dispatch、不联系或派生其他代理。shell经fastctx run，命令以 `on hei1491` 开始。本机只允许静态检查、纯Python文件fixture和GitHub只读调查；禁止本机Cargo/Gradle/Kotlin/Android、应用、媒体、驱动、Sunshine/Moonlight/ADB/AVD/runner。禁止rm -rf和读取/输出凭据。

验证只针对现实问题，增加临时复现脚本验证数据/状态路径；把静态结果与hosted待验严格区分。最终写完整report及准确文件/验证/待验结论。
