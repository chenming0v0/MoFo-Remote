# 任务188：使 Ornova 远端会话终态脱离有界数据队列

用户辰林已授权继续修复，不需询问。目标仓 Chenova-Ornova `dev2`，工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`。复审 task184 已完成，报告见 `control2/reports/184-review-ornova-terminal-close-priority.md`；当前最新提交 `4f1fff7380c29376354f32b3aaf60368291c43ea` 已包含 task176 和 task185 修复，Actions runs `46362132506`/`46362138323` 正在跑。先读 task184/report184、task176/report176、task185/report185、`control2/CLOUD-ONLY.md`，再审当前实际代码和工作树差异。

## 复审确认的实质缺陷
- `session.rs:150-153` 事件 channel 容量64；`serve_diagnostic` 逐条发送 payload，但关闭时用 `events.try_send(Err(error))`，队列满则静默丢终态。真实条件：consumer暂未读取，已有64条payload，reader/connection close 分支赢得select，终态入队失败；随后runtime cancel。
- `runtime.rs:208-217` 当前取消扫描最多清空64项以搜索 Closed，仍会丢弃关闭前排队payload；队列满没Closed时返回Cancelled。确定性 Python 模型详报告184。

## 目标合同
1. payload与终态使用容量相互独立的传递机制；任意数据队列背压都不能丢弃远端终态原因。终态发布必须先于使consumer只观察到Cancelled的cancel信号，且不会为了终态无限等待队列空位。
2. 远端终态出现时，先按FIFO将已接受的诊断payload交还调用方，然后返回精确终态（至少Error::Closed；现有SessionExpired/DatagramTooLarge等也不可被无条件改写成Cancelled）。不得通过扫描/弹出寻找终态来丢payload。
3. 本地显式 cancel/close 且无远端终态时仍有界地返回Error::Cancelled；普通消息FIFO、常规Timeout、媒体数据独立队列行为不变。
4. 增加确定性Rust测试，容量1或2：填满事件队列，再发布远端Closed，消费现有数据后下一recv必须Closed；正常空队列关闭；无终态本地cancel必须Cancelled且有界；必要时覆盖非Closed远端终态。
5. 与 task176 网络场景一致，listener close仍严格要求Error::Closed；已有确认首次架构中远端连接关闭路径真实写事件的数据源不变。根据测试设计避免依赖调度sleep来让竞态偶然发生。

## 实施前方案与检查

- 确认仓库在 `dev2`、HEAD 为 `4f1fff7380c29376354f32b3aaf60368291c43ea`；`runtime.rs`、`session.rs` 与 transport 测试目录均无暂存或未暂存差异。两个生产文件均为纯 LF，无 CRLF 或孤立 CR，Ornova 初始 `git diff --check` 通过。
- 将 payload 保持在现有容量 64 的 FIFO 通道，将唯一的远端错误终态放进独立容量 1 的通道；从 `session::channels` 经 runtime 原样传至 `serve_diagnostic`，结束原因先写入终态通道，再由 runtime 发出取消信号。终态通道只有一个写入者且每个 serve 生命周期至多发布一次，因此不受 payload 队列背压，也无需等待 payload 空位。
- 将会话接收改为每轮先 poll payload 队列，只有队列为空时才读取独立终态；移除取消后扫描/弹出事件的逻辑。远端终态出现时，调用方先依序取完已接受 payload，再得到原始 `Error`。无终态的本地取消仍快速返回 `Cancelled`；没有终态而通道自然关闭仍映射为 `Closed`；常规 timeout 和媒体接收路径不改。
- 在 `runtime.rs` 添加直接测试接收合同的确定性 Rust 单元测试，使用容量 2 数据队列填满、独立发布 Closed、取消后逐条验证 payload FIFO 与最终 Closed；另覆盖空队列 Closed、SessionExpired 原样保留、无终态本地取消有界返回及普通 FIFO。测试不依赖 sleep 或竞态调度。
- 允许修改 `impl/src/transport/runtime.rs`、`impl/src/transport/session.rs`、本任务和最终报告；不碰其它文件或仓库。只执行限定文件静态审查、纯 Python 状态模型/源码合同与 `git diff --check`，严禁本机 Cargo/Rustfmt/Rust 测试、QUIC、TURN、应用和媒体操作；不提交、不推送、不联系或派生代理。

## 实施与边界
- 先写实施方案，再查看源码逻辑与当前diff/CRLF后改代码；任务与报告写明方案。只改 Ornova transport runtime/session及其直接相关的单元/集成测试，另写本任务与 `control2/reports/188-ornova-terminal-out-of-band.md`。保留别人差异；不要更改协议序列化、密码学、上游Moonlight/Sunshine、workflow或其它仓。
- 不运行本机 Cargo/Rustfmt/Rust test/QUIC/TURN/应用/媒体；用纯Python临时队列模型和静态代码合同，记录具体正反路径。真实Rust测试、Clippy、build、平台与Coturn gate由主代理新的GitHub-hosted SHA验证。
- 不提交、不推送；主代理审查完整报告后集成。不要派下级代理、不要给其它代理发消息。只报现实背压可触发的丢消息/错误问题，不扩大到理论边角。

## 完成情况

已按方案完成 `runtime.rs` 与 `session.rs` 修改及 6 项确定性 Rust 单元合同；纯 Python 模型/静态合同 13/13 通过，`git diff --check` 通过，生产文件保持 LF。详细结果见 `control2/reports/188-ornova-terminal-out-of-band.md`。没有运行本机 Rust 或网络测试；当前 SHA `4f1fff7380c29376354f32b3aaf60368291c43ea` 的 hosted run 不含这些未提交修改，需集成后的新 SHA 云端验收。
