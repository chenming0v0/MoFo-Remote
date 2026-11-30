# 任务 144：Ornova TURN 证据与 hosted gate 接手复核

## 复核方案

复核开始时已记录并执行以下方案：核对 `dev2` HEAD、现有工作树差异及文件行尾；沿 hosted workflow、relay runner、QUIC integration test 与 socket adapter 追踪九场景、coturn 来源锁、网络隔离、1452/1453 双向证据、日志脱敏及最终 gate；使用 Python、JSON、YAML、bash 语法和临时纯文件 fixture 复现合同；发现现实 CI 或证据缺陷后仅作限定路径内的最小修复。

## 结论与修复

发现并修复一项证据门禁缺口：QUIC session 测试把 `max_datagram_size()` 的实际值直接作为发送长度，runner 与 workflow gate 原先只要求它大于 0 且小于 1452。因此 1413 字节成功、1414 字节被拒绝时，runner 和最终 gate 仍会接受该结果，无法兑现既有的 1414/1415 应用层验收口径。

现在 `impl/tests/relay/turn.rs` 明确要求协商的应用 DATAGRAM 最大值为 1414；`impl/tests/relay/run_cloud.py` 和 workflow 最终 gate 均要求最大值精确为 1414、超限拒绝值精确为 1415。这个应用层合同与真实 socket adapter 的外层 UDP 长度证据分别校验，不再从应用负载推算外层包长。

## 证据链复核

- `turn-relay` 的 `needs` 精确包含 `branch-policy`、`lock`、`source`、`linux` 和 `build`；最终 `gate` 依赖全部这些 job 及 `turn-relay`，并以 `if: always()` 检查所有 job 必须成功。Linux/Windows 普通测试各跳过 runner 中 8 个 coturn 场景，九项专用场景及 `direct_media_regression_still_uses_native_udp` 保持在对应验收路径中。
- workflow 从 `impl/tests/relay/upstream-sources.json` 固定 coturn 4.6.3、commit `b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85` 与归档 SHA-256 `b527fe65d8da7c862bd1148184dc53e45d65a675ca7625b633d9d522334e3397`，下载后先验归档摘要再构建。relay job 预取锁定 Rust 依赖后，在独立 network namespace 中启用 loopback，并以 runner 原 UID/GID 运行；runner 再核验 hosted 环境和 namespace 身份。
- `queue.rs` probe 先为两个 allocation 建立真实 Coturn peer permission/ChannelBind，再通过 TURN relay 双向发送 1452 字节 opaque UDP payload。数据来源是接收端 `poll_recv` 写入的 `RecvMeta.len`，同时断言 peer 地址、完整内容和 SHA。1453 字节在同一 adapter 的 `try_send` 入口返回 `InvalidInput`，发生在发送队列插入之前；随后 100 ms 无包检查只表示拒绝数据没有到达接收端，不代表 Coturn 收到后丢弃了 1453 字节。该探针是 adapter 边界测量，不是 Quinn 加密 QUIC packet 抓包。
- QUIC session evidence 单独记录真实 relay 会话中的应用层 1414 字节双向收达和 1415 字节 `DatagramTooLarge` 拒绝；应用层读数与 adapter 观测值没有混用。
- runner 在 artifact 写入前逐字节替换每个场景随机密码，原子写入并回读验证；脱敏失败时保留安全占位并令场景失败。results 与 manifest 记录替换数量、密码 SHA-256 指纹和脱敏日志摘要。最终 gate 比对日志实际摘要与脱敏元数据，并扫描整个 relay artifact 中与指纹相符的 64 位十六进制密码候选值。原始 Coturn/测试日志保留在场景私有临时目录，不直接进入 artifact。
- 最终 gate 要求 `ornova-relay-boundary-v2`、当前 run/attempt/SHA、两方向 `RecvMeta.len=1452`、adapter 1453 拒绝、方向/peer 地址、payload 摘要、全部九个场景、源码与 lock 摘要以及脱敏日志证据。旧算术 v1 schema 缺少现行 socket probe 字段，不能通过该 gate。

历史 `control2/reports/122-ornova-relay-boundary-tests.md` 仍保留 `1414 + 38 = 1452`、`1415 + 38 = 1453` 的旧外层长度表述；任务 126 的报告已明确撤销这类推算并以真实 adapter 读数取代。本任务的独占写入范围不包含旧报告，因此本报告将任务 126 的口径标为当前结论，旧语句仅作为历史记录，不把它作为线上长度证据。

## 静态验证

- PyYAML 解析 workflow；31 段 workflow `run` 脚本经占位 GitHub expression 后执行 `bash -n -c`；runner AST 与 3 段内嵌 Python heredoc AST 均通过。
- 结构 fixture 确认 relay/final gate 依赖关系、九个 runner CASES、两组普通测试的 8 项精确 skip 集合及仍执行的直连回归一致；coturn 来源版本、commit 和归档 SHA 与固定 pin 一致。
- runner parser fixture 接受 1414/1415，拒绝 1413/1414 短边界。
- 从现行 workflow 抽取最终 gate，在临时文件树的完整 run-bound v2 正向 fixture 上通过；负例中的短 QUIC 边界、旧 schema、`RecvMeta.len=1451`、错方向 peer 和 artifact 日志凭据残留均被拒绝。
- 日志纯文件 fixture 覆盖二进制前缀、重复密码替换、回读摘要，以及模拟原子替换失败时保留安全占位并清除 staging 文件。
- 本轮修改文件为 UTF-8/LF、无 CRLF 或裸 CR、均有末尾换行；限定 Ornova 源码路径的 `git diff --check` 通过。

未运行 Cargo、Rustfmt、Rust 项目测试、coturn、TURN/网络服务、应用、媒体、Sunshine/Moonlight、模拟器或驱动。

## Hosted 状态与重跑

Ornova 本地 HEAD 与 GitHub `dev2` 当前 SHA 均为 `959f725ab9547e41a704ad4ebacf94ab6ae60847`。最近两次 workflow run `46293409218` 与 `46293404235` 均失败，且都针对该旧 SHA；它们不包含本次未提交工作树改动。新 SHA 的 hosted relay 与最终 gate 仍待改动进入远端 `dev2` 后执行。

```bash
gh workflow run protocol-control2.yml \
  --repo chenming0v0/Chenova-Ornova \
  --ref dev2
```

验收时需检查新 run/attempt 的 relay artifact 中九场景全部通过、QUIC 应用层 1414/1415 证据、socket adapter 双向 1452/1453 证据、脱敏日志摘要及最终 `gate` 成功。未提交、未推送，也未派生或联系代理。
