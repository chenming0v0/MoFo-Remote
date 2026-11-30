# 任务 109：Ornova MediaStream 云端编译阻塞接手

## 目标
接手 102 报告中真实 hosted compile failure：`Chenova-Ornova/impl/src/transport/media_stream.rs:115,148` 调用 `runtime::receive_two` 少传必需的 `prefer_ready: bool`，导致 Rust Tests job未开始 TURN runner。根据 `runtime::receive_two`、其他调用点、取消/ready 优先级约定与 media_stream 现有行为，修复两个调用，不改变半关闭、取消、错误保留或 timeout 语义；补最小且有意义的回归/静态核验，供新增 345 秒标准 TURN 云端用例进入运行。

## 必读材料
根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；Ornova `dev2`。读取 `control2/reports/102-ornova-turn-client-cloud.md`、`impl/src/transport/media_stream.rs`、`impl/src/transport/runtime.rs`、transport tests 和最新 run `46293404235` / `46293409218` 完整失败日志。

## 独占写入范围
仅可修改：
- `Chenova-Ornova/impl/src/transport/media_stream.rs`
- `Chenova-Ornova/impl/tests/transport/**` 中确与 cancellation/readiness 语义相关的测试（若确有必要）
- 本任务文件及 `control2/reports/109-ornova-media-stream-compile-repair.md`

不得修改 runtime.rs、TURN 测试、Cargo manifest/lock、workflow、Oreach、Onexus、根仓或其他代理范围；不要派生/联系其他代理，不提交 Git。

## 验收要求
必须依据 `receive_two` 的 `prefer_ready` 定义与现有 `receive`/`receive_ready` 用法选择正确参数，说明发送应答和接收数据在取消同时就绪时的预期行为。不得只为通过编译任意填写值，不删用例或弱化断言；保留双方取消、队列已就绪、超时、FIN/half-cancel 现有语义。只进行 Rust 静态格式/语法、Python/文本检查；禁止本机 Cargo、Rust 编译/测试、网络服务、应用、Sunshine/Moonlight、驱动或媒体运行。报告需写出修复理由、范围、旧 run 的真实日志、编译后应跑的 GitHub-hosted Ornova workflow 与 TURN `run_cloud.py` 命令，并注明尚无新 SHA hosted 结果。

## 当前状态

已完成：`media_stream.rs` 的写入应答与媒体读取调用均显式传入 `prefer_ready=false`。依据是两者都执行普通媒体操作，需沿用 `runtime::receive` 的取消优先语义；`true` 专用于握手终态读取，避免运行时取消遮蔽队列中已完成的具体结果。实现、验证及 hosted 重跑入口见 `control2/reports/109-ornova-media-stream-compile-repair.md`。本任务未提交 Git；修复后的新 SHA hosted 结果待变更进入远端 `dev2` 后取得。
