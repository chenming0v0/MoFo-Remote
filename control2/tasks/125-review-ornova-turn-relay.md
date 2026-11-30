# 任务 125：Ornova TURN hosted 接线与 relay 边界独立复审

## 目标

独立复审任务121/122 的 Ornova `dev2` 改动。确认普通 Linux/Windows all-targets 是否只跳过八个 coturn 专用测试，普通 workspace/direct regression 是否继续；hosted relay job 是否真实构建锁定 coturn、进入安全隔离网络、运行全部九场景、保存失败证据并被最终 gate 必需依赖。独立核对 1414/1415 QUIC DATAGRAM 到 1452/1453 UDP 上限的映射是否受 Quinn 固定实现保证，避免把应用负载测试误写成未经测量的原始 UDP payload 测试。

## 必读与工作根

`C:/Users/HEI/Desktop/MoFo-Remote(2)`，目标仓 `Chenova-Ornova` `dev2`。先读任务/报告 102、109、118、121、122；检查当前 `git status`、`.github/workflows/protocol-control2.yml`、`impl/tests/relay/run_cloud.py`、`turn.rs`、`support.rs`、relay queue/allocation、固定 `upstream-sources.json` 和 `.local/control2-ci/review118/` 证据。核实 `turn-relay` job 新 SHA 尚未出现在 GitHub；如无新 SHA，明确不能云端验收。

## 独占写入范围

只写本任务、`control2/reports/125-review-ornova-turn-relay.md` 与临时证据 `.local/control2-ci/review125/`。不修改 workflow、Rust/Python实现、锁文件、其它仓/任务报告；不提交/推送，不联系或派生代理。

## 审查检查

- 对照 `run_cloud.py` 的九个 case，与 Linux/Windows `cargo test --all-targets` 的 `--skip` 集合逐字比对；确认只有八个需 TURN 场景被跳过，直连回归和其它 workspace 测试仍运行，`--no-run`/Clippy/build 不依赖缺失 TURN 凭据。
- 核对 `turn-relay.needs` 图、branch-policy/lock/source/platform build、coturn版本/commit/归档hash锁、完整 hosted环境条件、隔离 namespace 比较、测试时有效身份/地址、`if: always()` artifact 上传和最终 gate fail-closed 校验。
- 独立复核结果 JSON 和 hosted-evidence 的 run ID/attempt/SHA、源码与Cargo.lock SHA、Coturn pin/二进制hash、九项 case 日志hash；负例检查缺artifact、漏case、SHA错、日志摘要错都阻断。
- 检查新 1452/1453 用例真正过 coturn relay，并区分应用 datagram 长度与QUIC外层UDP包长。静态阅读固定 Quinn `max_datagram_size()`、UDP发送尺寸计算、Oreach relay `MAX_QUIC_UDP` 和发送/接收 `> MAX` 过滤。若 1414+38 映射由实际固定编码合同保证且上限 payload 触顶，可判满足；若 overhead 只是手写假设、没有实测/实现断言，则按真实验收缺口报告并给最小测试改法。
- 可运行只读 Python/YAML/JSON/AST 夹具和哈希复算；严禁本机 Cargo/Rustfmt/项目测试、coturn/TURN网络、应用、媒体、Sunshine/Moonlight、模拟器、驱动。
- 报告必须按P级、文件行号、现实触发条件、实际影响、复现证据、最小修复写；如无缺陷，也列精确复核证据。不得把静态/旧SHA结论写成真实hosted通过。

## 务实原则

只报实际可能导致CI误绿/误红、网络用例未触达relay或产物证据不可复核的问题；不纠缠理论包长边界或与固定配置无关的假想情况。

## 审查状态

- 2026-11-29：任务 125 独立只读复审完成，报告见 `control2/reports/125-review-ornova-turn-relay.md`。
- Linux/Windows skip 集合均与 8 个 coturn-only CASES 精确匹配；原生直连回归和其余 workspace all-targets 仍保留执行资格。TURN artifact 与最终 gate 的 run/attempt/SHA、结果/源码/锁文件/日志摘要链静态 fail-closed。
- 发现 125-F1（P2）：固定 Quinn 的 38 字节是最大应用数据报容量预算，不保证 1414→1452 的实际 UDP payload 长度；1415 在应用 API 处被拒绝，gate 目前复核的是算术字段。
- 本地 HEAD 仍为 `959f725ab9547e41a704ad4ebacf94ab6ae60847`；最新 GitHub run `46293409218`、`46293404235` 均为该旧 SHA 的失败结果。无含当前工作树差异的新 SHA hosted run 或 relay 通过记录。
- 仅新增任务状态、审查报告和 `.local/control2-ci/review125/` 证据；未修改实现/workflow/锁文件，未提交/推送或联系代理。
