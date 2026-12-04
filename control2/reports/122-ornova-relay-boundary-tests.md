# 任务 122：Ornova TURN relay 1452/1453 边界测试

## 结果

已在 Ornova `dev2` 工作树增加一个专用真实 TURN/mTLS/QUIC 双向边界用例，并接入 `run_cloud.py` 的场景列表与 `results.json` 校验。当前仅完成源码与 Python/JSON 静态验收；没有将改动提交或推送，因此没有包含本次测试的新 SHA hosted TURN 结果。

## 测试行为

新增 `turn_relay_socket_boundary_1452_1453_bidirectional`，直接建立两个 coturn allocation、准备互相 permission/ChannelBind，并使用实际 host/client 身份完成 relay mTLS/QUIC 会话。测试核对两端会话均标记 relay、`local_addr()` 对应各自 Coturn relay 地址且 RTT 有效，然后等待双方 `max_datagram_size()` 到达固定 Quinn IPv4 UDP 上限对应的 1414 字节 DATAGRAM。

测试按两个方向分别发送 1414 字节 QUIC 应用 DATAGRAM，并逐字节确认对端收到；随后双方分别尝试 1415 字节并断言客户端立即返回 `Error::DatagramTooLarge`。Ornova relay 的外层 UDP 上限为 1452 字节，固定 QUIC DATAGRAM 封装预算为 38 字节，因此测试合同对应 `1414 + 38 = 1452` 的可达边界，以及 `1415 + 38 = 1453` 的超限边界。报告明确区分应用负载字节数与外层 UDP 字节数。

该测试通过真实 TURN relay peer 运行成功负载；1453 边界由 Quinn 的发送合同在客户端拒绝，避免超限数据报进入 relay。测试没有用抓包声称直接测得 coturn 内部帧长，外层映射来自固定 Quinn MTU 合同。

## 机器可读证据

Rust 用例输出单行 `relay_boundary_evidence=<JSON>`，包括：

- `GITHUB_SHA`、边界值和测试结果；
- client→host 与 host→client 两方向的实际 relay 地址、发送/接收身份公钥前缀、成功字节数、超限尝试字节数与明确错误类型。

`run_cloud.py` 抽取并校验该行：要求恰好一条证据、SHA 与当前 run 一致、两方向齐全、地址指向对应 relay peer、身份不同、1414 字节完整收达、1415 字节均得到 `DatagramTooLarge`，并核对 1452/1453 映射。验证成功后将边界证据放进对应 scenario 的 `results.json`。runner 的顶层 JSON 同时保留 task121 已接入的 run ID/attempt、SHA、TURN 测试源文件 SHA-256、Cargo.lock SHA-256、runner SHA-256、Coturn 来源和二进制摘要。没有把 TURN 密码写入证据。

既有空 QUIC DATAGRAM、1320/1400 媒体负载、permission/ChannelBind/345 秒刷新、DF、凭据失效、撤销/关闭、600 秒自然 allocation 时限、360 秒媒体租约及直连回归用例均保留；runner 的既有网络命名空间安全门禁和 coturn 日志留存也保持原样。新增测试使用普通 600 秒 allocation 配置，不改变长期 refresh 场景期限。

## 静态验证和限制

- Python `ast.parse` 通过；9 个 runner case 与 Rust 集成测试函数名称一一匹配。
- 对 runner 的 JSON 解析器执行成功 fixture，以及错误 SHA、1453 边界被篡改的拒绝 fixture，均符合预期。
- 目标源码与任务/报告为 UTF-8/LF、无 CRLF/裸 CR、均有末尾换行；Ornova 限定 `git diff --check` 通过。
- 未运行 Cargo、Rustfmt、TURN 服务、网络测试、应用、媒体、Sunshine/Moonlight、驱动或模拟器。没有提交/推送；未改 workflow、`impl/src/**`、Cargo manifest/lock 或其他仓库。工作树中既有的 task109 `media_stream.rs`、task121 workflow 与 runner 环境合同改动均未改动。

## Hosted 验收

将任务121 workflow 与本次测试改动纳入 Ornova `dev2` 的同一新 SHA 后，在 GitHub-hosted runner 执行：

```bash
gh workflow run protocol-control2.yml \
  --repo chenming0v0/Chenova-Ornova \
  --ref dev2
```

需检查 relay artifact 的 `results.json` 中九个 scenario 全部通过，并确认新增边界 scenario 同时包含两方向证据、当前 run SHA/attempt、`turn.rs` 与 Cargo.lock 摘要。当前没有该新 SHA 的网络测试结论。

## 后续更正：外层 UDP 长度证据已由任务126取代

本报告早期把 QUIC 应用 DATAGRAM 的 1414/1415 字节按 `+38` 映射为 1452/1453 字节外层 UDP 包长；该算术不是线上长度观测，不能作为 relay 长度证据。任务126已将二者分开：QUIC 会话只报告应用层 1414 双向收达、1415 `DatagramTooLarge`；真实 TURN adapter 的双向 UDP payload 长度由接收端 `RecvMeta.len` 实测 1452，adapter `try_send` 对1453返回 `InvalidInput` 并验证未达。任务144又要求 runner 与最终 gate 精确拒绝低于1414的QUIC最大应用DATAGRAM值。上述 adapter 观测为opaque UDP payload，不代表捕获了Quinn加密QUIC包。
