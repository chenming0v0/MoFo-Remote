# 任务199：修复 adapter evidence 的 harness 行首

## 目标与真实失败证据

Ornova `dev2` 基线 `0b46a043f9423fa65889a1669291a3320c9867bc` 已修复 QUIC evidence 的行首格式。真实脱敏 artifact `46375378577` 与 `46372849598` 显示，QUIC marker 独占一行并成功解析；adapter probe 本身也通过，双向 `RecvMeta.len=1452`，1453 均以 `InvalidInput` 拒绝且未到接收端。但 libtest 把 `relay_socket_boundary_evidence=` 接在测试进度前缀后，严格行首解析器因此中止 runner，九场景及最终 gate 未完成。

## 修复与范围

仅在 `impl/src/transport/relay/queue.rs` 的 adapter evidence `println!` 字符串开头加入换行，使 marker 位于独立行，与 `turn.rs` 的 QUIC evidence producer 保持相同合同。runner parser、schema、run SHA 绑定、密码脱敏，以及 1414/1415/1452/1453 精确门槛均未改变。

提交 `1ab9cc597c9b7b5b21d185a5986a9da1de5ca6a0`（`fix: 确保 TURN adapter 证据独占日志行`）仅包含该产品文件，已推送到 Ornova `dev2`。其余报告保存在工作区 `control2/reports/`。

## 静态检查

实施前确认参考仓库 `Chenova-Ornova` 位于 `dev2`，HEAD 与 `origin/dev2` 均为 `0b46a043f9423fa65889a1669291a3320c9867bc`，工作树干净。`queue.rs` 是 UTF-8/LF，无 CRLF 或裸 CR。修改后 producer/parser 纯文本合同检查通过，`git diff --check` 通过；限定 diff 仅为 marker 前的 `\\n`。

遵守 `control2/CLOUD-ONLY.md`，本机没有运行 Rust、Cargo、Coturn、TURN、应用或媒体程序。Rust、真实 Coturn/TURN 场景和跨平台构建均由 GitHub-hosted workflow 执行。

## Hosted 验收

- push run [46377849477](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46377849477) 的第一次尝试在 Linux `Tests` 中遇到既有间歇性断言 `blocked_partial_write_closes_connection_instead_of_appending_another_frame`（`impl/src/transport/tests/lifecycle.rs:380`），与 relay evidence 输出无关，TURN job 因依赖未启动。按真实失败证据重跑完整 push workflow；attempt 2 在相同提交 SHA 上全部通过。
- push run attempt 2 的 Linux、Windows、Android build，Coturn 构建、真实 `turn-relay` suite 和最终 `gate` 均成功。PR run [46377855793](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46377855793) 也全绿；其 evidence SHA 是 GitHub 合成 merge SHA，因此以 push attempt 2 作为精确提交 SHA 的验收。
- push attempt 2 artifact manifest 与 `results.json` 均绑定提交 SHA `1ab9cc597c9b7b5b21d185a5986a9da1de5ca6a0`、run `46377849477`、attempt `2`。九个场景全部通过，scenario 与 Coturn 两组各九份日志的脱敏状态全部为 `verified`；回读确认 secret 不存在，未发现需替换的 secret 匹配。
- 边界日志中的 `relay_quic_session_evidence=` 与 `relay_socket_boundary_evidence=` 都位于独立行并可解析。双向应用层 1414 字节完整收达，1415 字节均返回 `DatagramTooLarge`；adapter 双向 `RecvMeta.len=1452`，1452 payload 收达，1453 均以 `InvalidInput` 拒绝且未到接收端。场景日志与 Coturn 日志 SHA-256 均与 run-bound manifest 一致。
- 最终 gate 的 `Require every hosted gate and verify relay evidence` 步骤通过，确认 workflow jobs、run-bound evidence、九场景结果与敏感日志脱敏均符合既有门槛。

## 最终状态

task199 已完成。参考仓库 `dev2` HEAD 为 `1ab9cc597c9b7b5b21d185a5986a9da1de5ca6a0`，工作树干净；未改动 main、dev、main2 或默认分支。
