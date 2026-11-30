# 任务 131：Ornova observed relay probe 独立只读复审

## 结论

对任务 126 的 `queue.rs` adapter probe、TURN allocation/wire 数据流、`run_cloud.py`、Coturn 日志归集及 workflow 最终 gate 完成静态复审，未发现可复现的实现或门禁缺陷。

1452 字节证据来自双向真实 Coturn peer relay：发送端把 1452 字节 opaque payload 交给 `AsyncUdpSocket::try_send(Transmit.contents)`；接收端的 `RecvMeta.len` 由 adapter 队列中收到的 peer payload 实际长度填写，并同时核对来源 peer 地址、完整内容和 SHA-256。该 probe 测的是 TURN adapter 边界的 UDP peer payload，不是 Quinn 加密 QUIC packet 抓包。

1453 字节在本地 adapter 的 `try_send` 过滤中返回 `InvalidInput`。源码顺序确认长度检查在发送队列插入之前；100ms 无包断言仅补充验证拒绝后的接收端没有收到数据，不能用来证明 Coturn 收到并丢弃了 1453 字节报文。

GitHub-hosted 验收仍未完成。`dev2` 与本地 Ornova HEAD 都是 `959f725ab9547e41a704ad4ebacf94ab6ae60847`，任务 126 改动仍在未提交工作树；当前 SHA 的 workflow runs `46293409218`、`46293404235` 均失败。它们不包含这次工作树内容，不能证明 probe 已在云端运行。

## 数据路径与证据来源

- `queue.rs:124-150`：`try_send` 核对 peer、payload 长度和其他传输参数。1452 字节通过后才创建 `Packet` 并写入 `Bridge.queues.send`；1453 字节在第 130–139 行的校验分支返回 `InvalidInput`，不会到达队列插入处。
- `allocation.rs:110-125`：两端分别调用 `prepare_peer`，由 TURN client 建立 peer permission/ChannelBind；只有准备成功后，allocation 才允许转换为 Quinn `AsyncUdpSocket`。
- `allocation.rs:248-282`：发送 pump 从 bridge 取出 `(bytes, peer)` 并调用 TURN `relay.send_to`；接收 pump 从 TURN `relay.recv_from` 得到 peer 数据和来源地址，再交给 `Bridge.receive`。
- `wire.rs:62-88`：TURN 控制连接上的 socket 收包后按 `RecvMeta.len` 和 `stride` 拆出 TURN 帧，交给 TURN client 解码。adapter 接收端取得的是 TURN client 解码后的 peer payload，不是 TURN 控制帧本身。
- `queue.rs:57-75,152-189`：`Bridge.receive` 校验允许的 peer 和长度后排入接收队列；`poll_recv` 将 payload 复制进缓冲区，并把 `packet.bytes.len()` 写入 `RecvMeta.len`、把来源 peer 写入 `RecvMeta.addr`。probe 的 `receive` helper 再对长度、peer 地址和完整 payload 作断言并计算 SHA。
- `queue.rs:352-436`：ignored probe 双向重复上述过程，分别构造 1452 和 1453 字节内容，并在 JSON 中明确标记 opaque adapter payload 语义。

因此 1452 字节不是从 `1414 + 38` 计算出来的。`turn.rs` 的 mTLS/QUIC session 仍独立验证真实 QUIC 双向应用 DATAGRAM；其 1414/1415 应用层结果没有再映射成外层 UDP 实测值。

## runner、清理与门禁

`run_cloud.py:14-25` 保持九个既有 scenario。边界 integration case 成功后，runner 使用 `--exact --ignored` 单独调用 `transport::relay::queue::tests::hosted_turn_socket_boundary_probe`，要求两次测试各有一条成功结果，再解析两类 schema；缺任何证据、地址/长度/SHA 不符或密码出现在成功测试日志都会令 runner 失败。1453 检查验证的是 adapter 前置拒绝，不表示 Coturn 丢包策略。

probe 两端均准备 peer 后转为 adapter socket。socket 持有 allocation `Owner`；`Owner::drop` 取消 runtime 并有界等待，allocation 收尾会关闭 TURN relay、client 和 wire。现有 `turn_cancellation_and_drop_release_allocation` 以重新绑定 relay 端口验证取消和普通 Drop 回收。adapter probe 本身没有独立的端口回收断言；runner 每个 scenario 使用独立 Coturn 进程并在 `finally` 中终止它，因此 probe 的成功证据不单独证明其 allocation 在进程存续期间已释放。

失败证据链符合 fail-closed：workflow 先初始化 `not-run` JSON；runner 为每个场景先落盘结果状态，失败时在 `finally` 终止 Coturn 并复制可用日志；`if: always()` manifest 与 artifact 步骤保存当前证据。最终 `gate` 依赖 branch policy、lock、source、Linux、平台 build 和 relay job，核验 run ID/attempt/SHA、`turn.rs`/`queue.rs`/runner/lock 哈希、结果文件哈希、全部九场景、双向 adapter 字段以及每份 scenario/Coturn 日志哈希。负例缺 artifact、长度错误、源码摘要错误或日志缺失都会使 gate 非零退出。

密码由 runner 为每个 scenario 随机生成，写入临时 Coturn 配置并设为 `0600`，通过子进程环境交给测试；config summary 只记录凭据省略说明，文件未放入 artifact 路径。runner 检查成功测试日志不含该密码。Coturn 原始日志会被归档，代码没有对该日志再做密码字符串扫描；本次无 hosted artifact，因此运行时日志内容仍待远端验收确认。这是证据范围说明，静态源码中未发现主动打印或写入 artifact 的密码路径。

## 独立静态验证

可复核证据位于 `.local/control2-ci/review131/`：

- `audit_static.py`：静态追踪 queue、allocation、wire、runner 和 workflow，并从当前 workflow 抽取真实 gate 程序进行临时 fixture 执行。
- `audit_static.json` 与 `audit_static-output.json`：审计结论、源文件 SHA-256 和各 fixture 结果。
- `hosted-runs.json`：只读 GitHub Actions 查询结果。

运行结果：有效双向 runner 证据和完整 gate fixture 均通过；篡改 `RecvMeta.len` 后即使重算 `results.json` SHA 仍被拒绝；缺 Coturn 日志和错误 `queue.rs` SHA 也被拒绝。workflow YAML、内嵌 Python AST、runner AST、目标文件 UTF-8/LF、`git diff --check` 均通过。

本次未运行 Cargo、Rustfmt、项目测试、Coturn、TURN/网络服务、应用、媒体、驱动、模拟器、Sunshine 或 Moonlight；没有修改实现、workflow、lock 或其它任务/报告文件，没有提交、推送或联系/派生代理。

## Hosted 状态

只读查询确认 GitHub `dev2` SHA 与本地 HEAD 均为 `959f725ab9547e41a704ad4ebacf94ab6ae60847`。当前 SHA 的最近两次 run `46293409218` 和 `46293404235` 均为失败；任务 126 尚无包含其工作树内容的新 SHA run。待该实现进入新 SHA 后，仍需从对应 run/attempt artifact 核对双向 `RecvMeta.len=1452`、1453 adapter 拒绝、peer 地址、payload SHA、原始 Coturn 日志与最终 `gate` 成功，才能完成 hosted 验收。
