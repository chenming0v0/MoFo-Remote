# 任务 118：Ornova TURN/MediaStream 云端修复独立审查

## 目标

独立审查 Ornova 任务 102 与 109 的当前 `dev2` 工作树，验证标准 TURN refresh/permission/ChannelBind、空 DATA、1452/1453 边界及 `prefer_ready=false` 修复的真实语义，并检查现有 hosted workflow 是否会在正确阶段编译并运行完整真实 relay 场景。找出可现实触发且影响功能或验收的缺陷；如未发现，提供可复核证据和接下来云端验收的精确条件。

## 工作根与先读

`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标 `Chenova-Ornova` 的 `dev2`。先读任务/报告 87、89、102、109，`impl/src/transport/media_stream.rs`、`runtime.rs`、`impl/tests/relay/turn.rs`、`run_cloud.py`、`Cargo.toml`、`Cargo.lock`、协议 workflow 和 `.local/control2-ci` 中对应 hosted 失败/成功日志。核对 `git status`，遵守其它仓库的并行改动。

## 独占写入范围

仅写本任务文件、`control2/reports/118-ornova-turn-independent-review.md` 和临时证据目录 `.local/control2-ci/review118/`。不修改 Rust、workflow、锁文件、spec 或其它任务报告，不提交/推送，不派生或联系其它代理。

## 审查与验证

- 核对 `receive_two` 普通数据路径对取消优先级的预期，确认 109 两处参数与相邻封装/调用一致；检查 FIN、half-cancel、超时与已就绪队列行为没有被重写。
- 对照 RFC 8656 / 上游 TURN 行为和任务合同检查 102：allocation 至少跨 345 秒；allocation、permission 与 ChannelBind 的刷新各自有证据；媒体租约结束时不延长授权；空 DATA 不因长度零而丢弃；1452 边界通过、1453 拒绝。确认测试真的走 UDP/QUIC/coturn 云端入口，不是 mock 或仅断言 fixture。
- 检查 workflow 的依赖、系统工具/ coturn 固定来源、RUNNER_ENVIRONMENT 限制、测试结果 JSON 与 artifact 的 SHA/run 绑定，以及任何 compile gate 是否会在 relay runner 之前阻断。
- 可编写并运行只解析源码/JSON/YAML 的临时 Python 静态复现脚本；不得在本机执行 Cargo、Rustfmt、项目测试、网络 TURN、应用、媒体、Sunshine/Moonlight、驱动或模拟器。
- 报告按文件和行号写发现、触发条件、实际影响、复现证据及最小修复建议；同时列新 SHA 进入 GitHub 后要看的 workflow/run/artifact。报告不得将旧 SHA 或静态结果表述成新 SHA hosted 通过。

## 务实原则

只报实际可触发且后果明确的问题。禁止为凑报告提出纯理论边界、重复已有检查或修改实现来满足审查者偏好。

## 审查状态

只读独立审查已完成，结论与逐文件证据见 `control2/reports/118-ornova-turn-independent-review.md`。发现 workflow 会在无 TURN 服务与凭据时运行 `relay_turn`，以及 relay 1452/1453 精确数据面边界没有覆盖。109 的取消优先级参数选择与普通接收合同一致；102 长时刷新测试结构与固定 `turn 0.17.3` 定时逻辑一致。

当前 hosted run `46293404235` 仍绑定旧 SHA `959f725ab9547e41a704ad4ebacf94ab6ae60847` 并在编译阶段失败；没有当前修改的新 SHA relay 通过结果。实现、workflow、manifest、Cargo.lock 均未修改，未提交/推送或联系代理。静态复核脚本与下载的 hosted/上游证据仅写入 `.local/control2-ci/review118/`。
