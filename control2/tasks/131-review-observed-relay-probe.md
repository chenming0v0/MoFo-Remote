# 任务 131：独立复审真实 TURN socket 边界探针

## 目标

独立复审任务126的 adapter probe：验证它的 `Transmit.contents` 经真实 coturn relay 转发、接收端 `RecvMeta.len` 真实读数、地址方向和SHA摘要逻辑正确；1453字节通过同一个adapter时在发送前拒绝；runner只有在独立hosted场景、证据run SHA匹配、双向真实收达与日志完整时才成功。审查目标限定为TURN peer UDP adapter上限合同，不将其夸大为Quinn加密QUIC packet抓包。

## 必读与工作根

`C:/Users/HEI/Desktop/MoFo-Remote(2)`，Ornova `dev2`。先读任务/报告121、122、125、126，`impl/src/transport/relay/queue.rs` test module、`allocation.rs`、`wire.rs`、`run_cloud.py`、`protocol-control2.yml` relay job/最终gate和 `.local/control2-ci/review125/`。确认 GitHub hosted run仍只针对旧SHA。

## 独占写入范围

只写本任务、`control2/reports/131-review-observed-relay-probe.md` 与 `.local/control2-ci/review131/` 临时证据。不得修改实现、workflow、lock、其他报告或任何仓库文件；不提交推送，不联系/派生代理。

## 审查要点

1. 追踪实际实现：`try_send` 的 1452 字节进入 `Bridge.queues.send`，TURN runtime以绑定的 peer和Permission/ChannelBind转发；另一 allocation 的 `wire.recv_from` 把收到UDP peer payload长度传给 `Bridge.receive`，`poll_recv` 设置真实 `RecvMeta.len`。核对 peer address在两端一致且不能只靠证据JSON自我声明。
2. 1453字节调用必须命中 adapter的当前 `MAX_QUIC_UDP` 过滤并返回 `InvalidInput`，且在调用返回前不进入 send queue；解释这个拒绝是socket adapter前置拒绝，不是coturn服务器接收1453后丢弃。检查100ms无包断言不会被错写成对coturn 1453网络策略证明。
3. 探针的两个allocation是否有相互 permission/ChannelBind、隔离运行要求、账号/密码不会进入日志/artifact、结束后Owner drop是否可回收端口；测试是否仅由 runner 显式 exact 调用而不污染普通unit测试。
4. runner case前后临时coturn实例、PID/密码、probe调用顺序是否正确；runner只有9个正常integration scenario和probe都实际成功才写总体passed；`parse_socket_boundary_evidence` 是否不能靠算术/伪造字段通过。
5. workflow hosted-evidence是否加入queue.rs SHA、artifact上传失败是否阻断最终gate、gate是否校验probe日志哈希和 run/attempt/SHA；全链条保持 fail-closed。
6. 对每个问题写文件行号、现实触发条件、影响、静态/fixture复现、最小修复。可运行纯Python/YAML/JSON/AST，不运行Cargo/Rustfmt/项目测试/coturn/TURN网络/应用/媒体/Sunshine/Moonlight/驱动/模拟器。报告明确新SHA hosted run尚待。

## 务实原则

只报会造成探针未走真实TURN、长度误测、错误方向、秘密泄露或CI误绿/误红的可复现问题，不重复 task125 已关闭的算术误标问题，也不要求QUIC加密包捕获去证明独立的UDP adapter边界。

## 审查状态

- 独立静态复审完成，未发现可复现的实现或门禁缺陷；复审报告见 `control2/reports/131-review-observed-relay-probe.md`。
- Python runner parser 与 workflow 最终 gate 的正负 fixture、YAML/Python AST、哈希合同和限定路径 `git diff --check` 均通过。
- GitHub `dev2` 与本地 HEAD 仍为旧 SHA `959f725ab9547e41a704ad4ebacf94ab6ae60847`；最新相关 runs 失败，任务 126 新 SHA 的 hosted relay 验收仍待完成。
- 仅写本任务、复审报告及 `.local/control2-ci/review131/` 证据；未改实现、workflow、lock 或其它仓库文件，未提交/推送或联系代理。
