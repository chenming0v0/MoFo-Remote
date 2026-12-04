# 任务156：Ornova TURN 真实边界与 hosted gate 独立复审

## 目标与背景

复审任务121/122/126/137/144的 Ornova relay 实现：真实 coturn hosted job、QUIC双向应用DATAGRAM 1414/1415、真实socket adapter双向UDP 1452/1453及 Coturn日志凭据脱敏。任务144刚修复runner/gate曾接受1413字节最大DATAGRAM的问题；需要独立以代码和临时fixture确认最终边界合同fail-closed，并找真实CI/证据路径问题。

## 路径与权限

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；Ornova `dev2`。读 `control2/tasks`、`reports` 的121/122/126/131/137/144、Ornova workflow/runner/turn.rs/queue.rs/Cargo lock/source lock。允许写仅任务156、`control2/reports/156-review-ornova-turn-gate.md` 和根外 `.local/control2-ci/review156/**`。不得修改 Ornova/Oreach/根仓源码、task122旧报告或其它文件；不提交推送、不派生/联系代理。

## 审查方案

1. 记录HEAD/dirty paths，读取 `protocol-control2.yml` 的真实 job DAG、九项 CASES、精确 skip、coturn pin、isolation、最终 gate 和 failure artifacts；逐项与 runner/test实现对照。
2. 验证证据源层级：mTLS/QUIC session必须两向1414字节，1415返回DatagramTooLarge；外层只来自真实coturn adapter接收`RecvMeta.len=1452`与1453 `try_send`拒绝/未收达。确认byte/hash/address/identity/run/attempt/sha不可伪通过。
3. 临时fixture覆盖1413/1414短边界、错schema/方向、旧v1、短读数、错payload hash、失败场景、log secret残留、被篡改摘要等可达到错误放行的问题。
4. 审查 Coturn 原始日志与测试日志脱敏、原子保存/回读/失败占位和final gate递归扫描。使用对照真实runner路径的临时脚本，不只浏览修改处。
5. 只运行 Python/JSON/YAML/Bash/AST、现有纯文件fixture、`git diff --check`和行尾检查。不得运行Cargo/Rustfmt/Rust项目测试、coturn/TURN/服务/应用/媒体/Sunshine/Moonlight/模拟器/驱动。
6. 发现真实问题则只写报告和fixture，禁止修源码；交给下一修复波次。

## 务实原则

只报告能令真实 hosted job误绿、凭据泄漏、或边界证据与真实 socket来源不一致的问题；不重复争论已明确的1414+38算术历史，且不将适配器opaque UDP探针称为加密QUIC抓包。

## 最终报告

列审查SHA与本地未提交状态、路径清单、fixture正负结果、发现等级/影响、hosted仍待新SHA，以及旧run是否有任何可复用证据；不修改实现。

## 执行状态

- 只读独立复审完成；未发现会导致 hosted gate 误绿、真实边界证据失真或 Coturn 凭据泄露的可复现问题。
- 静态复现脚本及输出位于仓库外 `C:/Users/HEI/Desktop/.local/control2-ci/review156/`；没有修改 Ornova/Oreach/Onexus 源码、workflow、lock 或既有报告。
- 新 SHA hosted relay 与最终 gate 仍待云端运行；详细结论见 `control2/reports/156-review-ornova-turn-gate.md`。
