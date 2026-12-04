# 任务156：Ornova TURN 真实边界与 hosted gate 独立复审

## 结论

已按只读方式复核 Ornova `dev2` 当前工作树的 hosted TURN workflow、`run_cloud.py`、QUIC integration test、socket adapter、TURN allocation 数据路径、Coturn 来源锁与日志脱敏。没有发现可复现的边界证据伪通过、hosted gate 误绿或随机 Coturn 密码进入 artifact 的问题；本轮没有修改 Ornova/Oreach/Onexus 源码、workflow、lock 或既有报告。

应用层和 adapter 层证据来源清楚分开：mTLS/QUIC 场景通过真实 relay session 双向收发 1414 字节应用 DATAGRAM，并要求 1415 字节返回 `DatagramTooLarge`；独立 socket probe 通过 Coturn relay 双向传递 1452 字节 opaque UDP peer payload，接收端从 `RecvMeta.len` 取实测长度，并在同一 adapter 的 `try_send` 入口拒绝 1453 字节。此 probe 不被表述为 Quinn 加密包抓取，也不把 adapter 本地拒绝说成 Coturn 收包后丢弃。

## 审查基线与未提交状态

复审时根工作树 HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`；Ornova 位于 `dev2`，HEAD 为 `959f725ab9547e41a704ad4ebacf94ab6ae60847`。Ornova 在复审开始时已有以下未提交修改：

- `.github/workflows/protocol-control2.yml`
- `impl/src/transport/media_stream.rs`（本次 TURN 目标之外的既有修改）
- `impl/src/transport/relay/queue.rs`
- `impl/tests/relay/run_cloud.py`
- `impl/tests/relay/turn.rs`

以上是审查基线；本轮没有改动这些文件。复现脚本和输出保存在仓库外的 `C:/Users/HEI/Desktop/.local/control2-ci/review156/`。

## 证据链核对

`protocol-control2.yml` 中 `turn-relay` 依赖 `branch-policy`、`lock`、`source`、`linux`、`build`；最终 `gate` 使用 `if: always()` 并依赖全部六项工作，逐项要求结果为 success。runner 的九个场景与 Rust relay integration test 的九个 `#[test]` 函数精确匹配。Linux 与 Windows 普通测试各精确跳过八个需 hosted Coturn 的场景，`direct_media_regression_still_uses_native_udp` 仍进入测试。Coturn 固定为 4.6.3、commit `b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85`，下载归档先按 SHA-256 `b527fe65d8da7c862bd1148184dc53e45d65a675ca7625b633d9d522334e3397` 校验；relay job 在网络隔离 namespace 中运行，失败 manifest 和 relay artifact 均由 `always()` 路径保留，最终 gate 对缺失 artifact 或失败 job 报错。

QUIC runner parser 要求唯一的 QUIC evidence 行、当前 run SHA、v1 session schema、恰好两种方向、不同的 16 位身份标签、相符的 relay peer 地址、1414 字节完整收达及 1415 字节 `DatagramTooLarge`。Rust 测试在成功连接后检查双方均为 relay、local address 对应分配地址且 RTT 有效；协商 DATAGRAM 上限精确等于 1414 后再执行两向发送和超限拒绝。

adapter probe 是 `#[ignore]` 测试，由 runner 只在边界场景中以 `--exact --ignored` 单独调用。两个 allocation 均先调用 `prepare_peer`；allocation runtime 以空 peer send 完成上游通道准备，后续 `pump` 通过 TURN `send_to` 转发入队数据，并由 `recv_from` 返回的实际字节数调用 `Bridge::receive`。`Socket::try_send` 在发送队列插入之前检查 `contents.len() > MAX_QUIC_UDP`，1453 字节返回 `InvalidInput`；1452 字节收达后的 `RecvMeta.len`、peer 地址、完整内容和 marker payload SHA 都由 probe 检查。100 ms 无包窗口只补充验证前置拒绝未进入接收端。

runner 对 Coturn 和测试日志都按原始字节替换当前场景随机密码，先写入 staging 文件、回读校验后原子替换 artifact 占位日志，再回读确认摘要和秘密缺失。失败时不回退复制原日志；失败占位与失败元数据令场景/作业失败。结果和 manifest 绑定当前 run/attempt/SHA、源码与 lock 摘要、日志摘要、脱敏元数据和密码指纹。最终 gate 对九场景分别核对两类日志的元数据与文件 SHA，并递归扫描整个 relay artifact 中的 64 位十六进制候选密码。结果摘要即使被重新计算，方向、读数、hash、日志凭据与场景状态也仍由最终 gate 独立检查。

主要核对位置：workflow 的 job、coturn 构建、隔离运行、manifest、artifact 与最终 gate 在 `.github/workflows/protocol-control2.yml:202`、`:247`、`:283`、`:305`、`:392`、`:518`、`:624`；runner 的 QUIC/socket parser、环境门禁、Coturn 生命周期和日志处理在 `impl/tests/relay/run_cloud.py:121`、`:148`、`:213`、`:249`、`:350`；应用层场景在 `impl/tests/relay/turn.rs:63`；adapter 边界与队列顺序在 `impl/src/transport/relay/queue.rs:124`、`:152`、`:352`、`:407`；allocation 到 TURN runtime 的转发路径在 `impl/src/transport/relay/allocation.rs:203`、`:248`。

## 纯文件复现与静态检查

运行仓库外脚本 `C:/Users/HEI/Desktop/.local/control2-ci/review156/review156_repro.py`，原始输出见同目录 `review156-fixtures.log`。结果如下：

- PyYAML 解析 workflow；runner 与 workflow 内嵌 Python heredoc AST 解析通过；26 段显式 Bash workflow step 通过 `bash -n`。
- workflow DAG、coturn pin、九个场景、两组精确 skip 和仍保留的直连回归结构断言通过；九个 runner 场景与 Rust `#[test]` 清单精确一致。
- runner parser 的双向 1414/1415、1452/1453 正例通过。1413/1414、错 schema、错 run SHA、重复/缺失方向、1451 短读、错误 payload hash、错误拒绝长度和错误 peer 方向负例全部拒绝。
- 使用实际 workflow heredoc 的完整 run-bound v2 gate fixture 通过。旧 boundary v1、1451 短读、改错 peer 方向、失败场景、摘要被篡改，以及在日志/结果摘要均自洽时仍残留密码的负例，均被最终 gate 拒绝。
- 直接调用 runner 脱敏函数的纯文件 fixture 覆盖无密码 UTF-8 日志原样保留、密码重复且跨字节边界时替换、中文/emoji 内容保留、缺失源日志使用安全占位，以及模拟原子替换失败后占位不变并清理 staging 文件。
- 目标源文件行尾为 LF、均有末尾换行；Ornova 限定目标路径的 `git diff --check` 通过。

未运行 Cargo、Rustfmt、Rust 项目测试、Coturn、TURN/网络服务、应用、媒体、Sunshine/Moonlight、模拟器或驱动。以上 fixture 是静态合同验证，不是 hosted TURN 结果。

## 发现与 hosted 验收

没有达到任务156报告门槛的现实缺陷，因此未提出源码修复项。新 SHA 的 hosted relay 与最终 gate 仍待代码进入远端 `dev2` 后执行。先前任务记录的 run `46293409218` 和 `46293404235` 均针对旧 SHA `959f725ab9547e41a704ad4ebacf94ab6ae60847`，并在 Rust 编译阶段因 `media_stream.rs` 的 `receive_two` 参数缺失而失败，没有启动 relay runner。`46293404235` 虽保留 Linux validation、source 和 Cargo.lock artifact，但没有 relay/Coturn 结果；这些旧 SHA 产物不能作为当前未提交 boundary probe、日志脱敏或最终 gate 的验收证据，只能用于解释旧编译失败。当前没有新的 SHA hosted 结果。

代码进入 `dev2` 新 SHA 后的 hosted 验收入口：

```bash
gh workflow run protocol-control2.yml \
  --repo chenming0v0/Chenova-Ornova \
  --ref dev2
```

需要检查新 run/attempt artifact 中九个场景、QUIC 双向 1414/1415、adapter 双向 `RecvMeta.len=1452` 与 1453 `InvalidInput`、run-bound 摘要和 Coturn/测试日志脱敏字段，以及最终 `gate` 成功。
