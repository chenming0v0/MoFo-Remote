# 任务191：独立复审 Ornova 会话终态 out-of-band 修复

工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，Chenova-Ornova dev2。辰林已明确要求继续完成，不需再问固定口令。本任务只读，不改产品代码、不提交/推送、不派下级代理、不联系其它代理。先读 CLOUD-ONLY、task184/report184、task188/report188，核对最新未提交 diff：
- `Chenova-Ornova/impl/src/transport/runtime.rs`
- `Chenova-Ornova/impl/src/transport/session.rs`
并阅读 `cancel.rs`、`media.rs`、`media_stream.rs`、`tests/network.rs` 的相关调用/取消接缝。

审查 task188 对原 P2 的修复：原 64 项 payload FIFO 是否保持，remote终态独立通道是否真的只发布一次且容量不会阻塞，发布顺序是否 happens-before runtime cancel，接收端是否任何真实并发调度下都先交付所有已入队payload再返回终态，不会因 sender关闭顺序提前Closed，不会漏掉正常wake/unpark，本地 cancel无terminal是否有界Cancelled，常规 timeout/fairness/错误透传是否正确，媒体reader/stream/Datagram接收是否不受影响。尤其手工推演 payload队列在receiver的 `poll_recv`、`terminal.poll_recv`、`pending_terminal` 与取消/超时每种先后发生；确定性测试覆盖是否真实直接调用实现，而非另写模型。

写临时纯Python状态模型并进行源码静态断言，覆盖“最后一条payload入队与terminal同时抵达”、“取消与terminal发布顺序”、“channel自然drop”、“等待线程wake”和满队列 FIFO 等正反场景。报告清楚标注模型不是 Rust 编译或 hosted run。不能运行本机 Cargo/Rustfmt/Rust测试/QUIC/TURN/应用/媒体。实质现实缺陷才报，理论边角列建议。写 `control2/reports/191-review-ornova-independent-terminal.md` 并更新本任务状态。

## 状态

独立复审已完成。未发现 task188 队列、终态发布顺序、FIFO、wake/timeout 或媒体隔离的现实回归；建议增加可控首次空 poll 交错的 Rust 合同测试。Python 模型 20 项源码断言、18 项确定性场景、26 组有限交错、15 项 wake 场景通过，结果与限制见 `control2/reports/191-review-ornova-independent-terminal.md`。未运行 Rust/Cargo/网络/媒体，未改生产代码、未提交、未联系或派生代理。
