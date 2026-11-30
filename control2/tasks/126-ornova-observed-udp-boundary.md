# 任务 126：Ornova relay 外层 UDP 长度实测

## 背景与目标

独立复审任务125确认当前任务122把 `1414 + 38 = 1452` 和 `1415 + 38 = 1453` 作为固定 QUIC 外层 UDP 长度，但 Quinn 0.11.12 / quinn-proto 0.11.19 的38字节是保守容量预算，并不保证线上 packet 恰好该长度。最终 gate 因此会接受一份没有观测外层 UDP payload 长度的算术证据。修复为可复核的真实 socket/relay 长度证据：至少在真实 coturn relay 通信中观测完整 1452 字节 UDP payload，并用明确的适配器拒绝证据证明 1453 字节不能发出；不再把静态预算加法称作实测长度。

## 必读与工作根

`C:/Users/HEI/Desktop/MoFo-Remote(2)`，Ornova `dev2`。先读任务/报告118、121、122、125，review125 源码包证据、`impl/src/transport/relay/queue.rs`、allocation/adapter、`impl/tests/relay/turn.rs`、`run_cloud.py`、`.github/workflows/protocol-control2.yml` 中 relay artifact / gate。检查当前 diff 与 CRLF，在本任务文件先写实施方案。

## 独占写入范围

允许修改：

- `Chenova-Ornova/impl/tests/relay/turn.rs`
- `Chenova-Ornova/impl/tests/relay/run_cloud.py`
- `Chenova-Ornova/impl/src/transport/relay/queue.rs`（仅为真实边界观测或 socket 边界回归所必需的最小辅助；不得改变现有包长/转发行为）
- `Chenova-Ornova/.github/workflows/protocol-control2.yml`（只可接入真实观察工具、日志与 evidence 字段校验）
- 本任务和 `control2/reports/126-ornova-observed-udp-boundary.md`

不得修改 Cargo manifest/lock、其它 Rust 生产行为、其它 workflow、Oreach/Onexus/root 或 task123/124 范围；不提交/推送、不派生/联系代理。

## 实施方案（源码修改前）

1. 保留现有九个 `run_cloud.py` CASES 和 task121 网络/hosted/coturn gate；将 task122 的 1414/1415 应用层证据改名为独立 QUIC session evidence，不再声称由其测得外层 UDP 长度。
2. 在 `impl/src/transport/relay/queue.rs` 的测试模块加入 hosted-only、ignored 的 socket-adapter probe。测试通过 `TurnAllocation` 建立两个真实 coturn allocation 和 peer permission，调用实际 `AsyncUdpSocket::try_send(Transmit { contents })`，把双向 1452 字节数据报经 coturn 转发，并在对端 `poll_recv` 读取 `RecvMeta.len`、peer 地址和逐字节内容；双向 1453 字节调用须在 `try_send` 得到 `InvalidInput`，随后检查接收端无对应数据报。
3. 在现有边界 CASE 启动的同一 coturn 实例/隔离 namespace 内，由 runner 额外精准运行该 ignored adapter probe；验证 QUIC session 和 adapter 两类 JSON 证据，合并成新 schema。证据明确标注 adapter probe 的数据来源与语义，不将手造字节串说成 Quinn 加密器实际生成的 QUIC packet。
4. workflow 继续保留九场景清单、安全 namespace、coturn 4.6.3 pin、always-upload 与全部原 gate；增加 `queue.rs` 源码摘要，并要求最终 gate 校验两方向 `RecvMeta.len=1452`、`try_send` 1453 拒绝、拒绝包未收达及证据来源字段。失败时仍保留 runner/coturn 日志。
5. 验证只使用 Python/JSON/AST、YAML 解析、源码文本和行尾/diff 检查；不运行 Cargo、Rustfmt、项目测试、coturn、网络服务、抓包或应用。

## 实施要求

1. 先检查固定 Quinn `max_datagram_size()` 与真实 `AsyncUdpSocket::try_send` 路径，选择能直接观察 `Transmit.contents.len()`/UDP payload length 的最小可靠办法。静态 `1414+38` 计算不得再作为 `observed_outer_udp_payload_bytes`。
2. 优先在 GitHub-hosted Linux relay job 的隔离命名空间中，对 coturn peer relay 端口做单场景捕获/实际 socket instrumentation：
   - client→host 与 host→client 至少各有一份经过 coturn relay 的完整 QUIC UDP payload 实际长度证据；
   - 必须观测到 1452 字节 payload 到达对端；
   - 1453 字节若按设计应在客户端/adapter前拒绝，则在真实 socket adapter 边界对 1453 证明拒绝，且捕获没有对应的 1453 对端包；报告精确说明拒绝层级。
   - 观测记录含两端 relay port/peer、方向、长度、SHA 或 PCAP evidence SHA、run SHA；不能从应用payload长度推算。
3. 若采用 tcpdump/pcap，固定并记录工具版本；使用真实隔离网络接口和实际 coturn relay 端口，不捕获或上传凭据。解析器必须校验实际 IPv4/UDP header length 并将 UDP length 减去8字节 UDP header，不能直接把IP总长度误当UDP payload；支持 runner 实际捕获的 link type。artifact 保存原始 pcap、解析结果和 sha256，最终 gate 复算。
4. 若采用 socket instrumentation，则结果必须取自真正 Quinn `Transmit.contents` 或 `RecvMeta.len` 的 socket adapter，不得仅调用 `max_datagram_size()` 或测试常量；给出真实 TURN 双向证据，且在 adapter 入/出边界上明确1452通过/1453拒绝。
5. 更新 `run_cloud.py`、workflow evidence/gate 与 task122 证据schema，使成功只有在原始观测来源、run SHA、两方向完整性、1452与1453结果全部相符时成立。保持 task121 九场景、coturn 4.6.3 pin、隔离网络安全门禁、always upload、run/attempt/source/lock/log哈希与最终 fail-closed gate。
6. 可运行 Python/pcap 纯文件解析 fixture、AST/YAML/JSON、长度/校验和负例及行尾检查；本机严禁 Cargo/Rustfmt/Rust测试/TURN网络/coturn/抓包/应用/媒体/Sunshine/Moonlight/模拟器/驱动。
7. 报告写具体socket观测点、pcap解析字节偏移/UDP长度公式或实际 `Transmit` 来源、正负fixture、证据JSON字段和新 SHA hosted 重跑命令。若静态分析后发现必须改生产安全逻辑，先说明理由并将修改限制到允许的queue.rs辅助，不得顺手重构。

## 当前状态

- 2026-11-29：已完成 adapter 级 hosted probe、runner 结果合同和最终 workflow gate 更新。
- 本机 Python/JSON/AST/YAML 静态检查及正负 fixture 通过；未运行本机项目构建、测试或网络服务。
- 未提交/推送；当前基线 SHA 仍为 `959f725ab9547e41a704ad4ebacf94ab6ae60847`。新 SHA GitHub-hosted relay 验收待定，详见 `control2/reports/126-ornova-observed-udp-boundary.md`。

## 务实原则

只消除 task125 确认的“预算被误报成线上长度”问题；不增添不可重现的抓包假设，不把真实 TURN 应用层往返或旧 SHA 结果冒充 1452/1453 socket 边界通过。
