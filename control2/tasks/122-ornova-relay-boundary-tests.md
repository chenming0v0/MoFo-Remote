# 任务 122：Ornova relay 1452/1453 真实 socket 边界测试

## 背景与目标

任务118独立审查确认：当前实现对 `max_peer_udp_payload=1452` 的长度判断本身正确，但现有 `impl/tests/relay/turn.rs` 的 `max+1` 用例走直连路径，没有真实 TURN relay socket 的 1452 通过和 1453 拒绝证据。补充最小真实 relay 测试，保持任务102的 345秒 refresh、permission/ChannelBind、空 DATA、撤销和媒体租约语义。

## 必读与工作根

`C:/Users/HEI/Desktop/MoFo-Remote(2)`，目标 `Chenova-Ornova` `dev2`。先读任务/报告102、109、118，`impl/tests/relay/turn.rs`、`run_cloud.py`、relay helper、协议 workflow 和 `control2/DECISIONS.md`。先在任务文件写实施方案，检查当前 git diff/CRLF；理解现有 aioice/coturn socket API 后再改。

## 独占写入范围

只允许修改：

- `Chenova-Ornova/impl/tests/relay/turn.rs`
- 若真实运行入口确需传递边界场景，才修改 `impl/tests/relay/run_cloud.py` 中对应的测试选择/结果汇总，不改环境安全门禁
- 本任务文件和 `control2/reports/122-ornova-relay-boundary-tests.md`

不得修改 workflow（任务121独占）、`impl/src/**`、Cargo.toml/lock、Oreach/Onexus/root 或其它代理文件；不提交/推送，不派生/联系代理。

## 实施方案（写入测试源码前）

1. 在 `turn.rs` 增加一个真实 coturn + mTLS/QUIC relay 用例，等双方 `max_datagram_size` 到达 IPv4 1452 UDP 上限对应的 1414 字节 QUIC DATAGRAM 上限；分别由 host→client 和 client→host 发送 1414 字节并逐字节确认到达。
2. 两个方向各尝试发送 1415 字节 QUIC DATAGRAM，并要求 `Error::DatagramTooLarge`。按固定 Quinn 路径合同，QUIC DATAGRAM 封装开销为38字节：1414 对应1452字节 UDP上限，1415 对应1453边界；报告会把应用负载与外层UDP负载分别标明，不能混称。
3. 测试打印单行 JSON 证据，写明实际 relay peer 地址、host/client 公钥指纹、1452/1453边界、每方向接收长度/错误、`GITHUB_SHA` 和结果。runner 从该行解析并验证后写入现有 `results.json`，同时记录 run attempt 与 `turn.rs`、`Cargo.lock` SHA256，不写入凭据。
4. 保留原空 DATAGRAM、permission/ChannelBind/345秒 refresh、DF、revoke/close、600秒自然allocation期限、媒体租约及直连用例；只扩展 CASE 清单与结果归集。workflow 由任务121独占，本任务不改。
5. 修改前检查确认基线中 turn.rs/run_cloud.py 已有任务102未提交改动，保留这些差异；无 CRLF/裸 CR。验证只运行 Rust 源码结构断言、Python AST/JSON 合同、文件行尾及限定 `git diff --check`，不执行 Cargo/Rustfmt或任何服务。

**边界说明：**外部 integration test 只能通过 `MediaSession` 公开接口驱动生产 Quinn/TurnAllocation；它观察到的是 1414/1415 字节应用 DATAGRAM 和真实 relay 往返。1452/1453 是由该固定 Quinn 封装合同映射出的外层 UDP 边界，1453 在客户端发送 API 被明确拒绝。测试不会伪称通过 pcap 直接观测 coturn 内部原始包长。

## 当前状态

- 源码实现和 runner 结果归集已完成；静态检查通过。
- hosted relay 仍待本次测试源码进入远端 `dev2` 新 SHA 后验收；本任务按指示不提交/推送。
- 外层长度的 `1414+38` / `1415+38` 映射已由任务126真实 adapter `RecvMeta.len` 观测取代；任务144进一步锁定QUIC应用层最大值必须精确为1414。原映射仅留作历史，本地/hosted门禁不据其证明外层长度。
- 实施及验证记录见 `control2/reports/122-ornova-relay-boundary-tests.md`。

## 实施要求

1. 在现有真实 coturn/aioice/QUIC relay fixture 中发送两个独立方向的 1452 字节 payload，确认成功到达；发送 1453 字节 payload，确认服务端/客户端按合同拒绝或丢弃，并有明确超时/错误证据，不能只测 helper 的静态常量或直连 UDP。
2. 保持空 DATA 0、1、3 字节用例、1452/1453 其它路径、permission/ChannelData/Data Indication、DF、revoke、600秒自然 allocation 过期与媒体租约终止现有断言；不要降低原有断言或缩短长期计时以换取快速 CI。
3. 对 payload 方向、relay peer 地址、测试身份、运行 SHA 和测试结果写入现有结果 JSON；秘密凭据不得进入日志/artifact。测试在普通本机必须拒绝执行，真实云端入口仍由 `GITHUB_ACTIONS`/隔离网络门禁控制。
4. 只做源码静态解析、Rust/Python AST、文本/JSON 行尾检查；禁止在本机运行 Cargo、Rustfmt、TURN 网络、应用、媒体、Sunshine/Moonlight、驱动或模拟器。报告精确写出用例、断言和 hosted 重跑命令，说明当前没有新 SHA 网络结果。

## 务实原则

只补真实会漏验的 relay payload 边界；不重写协议栈、不添加与实际测试路径无关的理论防御，也不把本地 mock 结果当成云端通过。
