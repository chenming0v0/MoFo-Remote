# 任务 151：Onexus Rust 控制面 hosted 编译失败接手

## 背景

接手 Chenova-Onexus Rust hosted build 当前失败及其工作树内未提交改动。GitHub 最新旧 SHA runs `46294192769` 与 `46294198647` 的 Linux/Windows Rust build 都失败，而 lockfile 与 CF checks 通过；必须读真实失败日志，将当前工作树的 `Cargo.toml`、session 和 TURN/UDP relay 修改与错误对照，修复会阻断新 SHA 的真实 Rust 编译/逻辑错误。

## 工作根与独占范围

只在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus` 的 `dev2` 工作树。先读 `CLOUD-ONLY.md`、task/report 76、88、89、98、101、107、当前失败 run 及 `Cargo.toml`、`server/src/api/sessions.rs`、`server/src/relay/socket.rs`、`server/src/relay/udp.rs`、锁刷新 workflow。允许改 `Cargo.toml`、`server/src/**`、针对性 Rust tests、task151 和报告151；仅当日志证明 lock 本身阻断编译时，报告精确原因后才触碰 Cargo.lock。不得改 workflow、CF/OpenAPI、Oreach/Ornova/根仓、其它任务/报告或 `main`/`dev`/`main2`；不得提交推送、不派生或联系代理。

## 核对与实施

1. 先从 GitHub 获取旧 run 的失败 job/log，不把整个无关日志复制进报告；记录 SHA、target/工具链及失败阶段。
2. 静态审查 dirty Rust diff 和已有业务合同：TURN 标准客户端 refresh、媒体授权租约到期和撤销状态、UDP relay 生命周期；不写自有密码学或重构标准协议。
3. 在任务文件先写修复方案，检查真实 Rust 源/测试逻辑与 CRLF。只修能够解释 hosted 编译或已有集成合同失败的问题，补最小定向回归。
4. 可运行 Python/文本/JSON/YAML/AST 与 `git diff --check`；禁止本机 Cargo、Rustfmt、项目测试/构建、容器服务或任何应用。所有真实 Linux/Windows compile/test 必须等改动提交到 dev2 新 SHA 后由 GitHub-hosted workflow执行。
5. 报告旧 SHA失败已处理与尚待hosted的边界，不触发旧 SHA workflow；后续修复 agent 再基于新 run处理实错。

## 务实原则

只修当前 CI 实际报出的 Rust 错误和相关真实 session/relay 行为；不因理论错误或单纯 lint 偏好改写整个服务。

## 接手方案（先核对后实施）

1. 以 run `46294192769`、`46294198647` 的 SHA `97058ed969eab0efbcc10774d03eb8497d57fac6` 为失败基线；读取 GitHub run/job 摘要及保存的 hosted 日志摘录，确认失败步骤和首个错误。
2. 对照 `sessions.rs`、`socket.rs`、`udp.rs` 的现有差异，确认只包含日志明确要求的 Rustfmt 排版；核对 TURN Refresh、媒体租约到期/撤销、allocation socket 关闭与配额回收合同，避免把旧日志没有报告的业务问题当成根因。
3. 检查 `Cargo.toml` 与 `Cargo.lock` 的 Ornova revision。只在 hosted 日志证明锁阻断编译时才改锁；若只有旧 SHA 锁步骤通过，则保留 Cargo.lock，并将新 SHA 所需的 hosted lock-refresh 列为前置门禁。
4. 执行限定 Rust diff 的空白等价检查、允许的 Python 静态门禁、`git diff --check` 与 LF 检查；不运行 Cargo、Rustfmt、项目测试、服务或容器。
5. 写报告151并在本任务记录旧 SHA 的修复状态、锁刷新边界及待新 SHA 的 Linux/Windows hosted compile/test。

## 当前状态

旧 SHA 的首个失败是 Linux/Windows Rustfmt 检查；当前工作树已有对应排版修复。静态门禁通过。Cargo.toml 的 Ornova revision `959f725…` 尚未同步到 Cargo.lock，需在新 SHA 上由 hosted lock-refresh 生成并审阅候选后再跑 Rust 完整矩阵。compile/test 与真实 TURN 验收待新 SHA hosted run，详见 `control2/reports/151-onexus-rust-hosted-repair.md`。

## 最终报告

写 `control2/reports/151-onexus-rust-hosted-repair.md`，列 run/job/log证据、修复路径与行为、静态检查的准确输出、不能在本地完成的云端测试命令。保留现有差异；不提交推送。
