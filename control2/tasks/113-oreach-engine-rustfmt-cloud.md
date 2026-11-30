# 任务 113：Oreach Engine hosted Rustfmt 阻塞接手

## 目标
修复 Oreach `Engine control2` run `46294309310` 对 root commit `4e91eb14f539d4eee56c56afd097a2f88b52298a` 的真实 `cargo +1.100.1 fmt --all -- --check` 失败。云端报告 diff 的 Rust 文件集中于上次 TURN/core 接线，包括 control_plane 已建立会话/lease/material/relay/transport、routes 和嵌入的 relay credentials 测试。将这些文件对齐 Rust 1.100.1 formatter，不改代码逻辑，解除 hosted Engine 进入测试/编译的第一道门禁。

## 必读与范围
根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，目标 `Chenova-Oreach`，`dev2`。读取 `.local/control2-ci/failure-triage-46294/engine.log` 中 `cargo fmt` 后所有 `Diff in` block、报告 76/87/88/89/98/100/107 和当前工作树目标 diff。

独占写入仅限以下云端 Rustfmt 明确报告的文件：
- `Chenova-Oreach/engine/core/src/control_plane/established.rs`
- `.../engine/core/src/control_plane/lease_state.rs`
- `.../engine/core/src/control_plane/material.rs`
- `.../engine/core/src/control_plane/mod.rs`
- `.../engine/core/src/control_plane/relay/credentials.rs`
- `.../engine/core/src/control_plane/relay/mod.rs`
- `.../engine/core/src/control_plane/transport.rs`
- `.../engine/core/src/routes.rs`
- `.../engine/core/tests/relay/credentials.rs`
- 本任务文件及 `control2/reports/113-oreach-engine-rustfmt-cloud.md`

如旧 diff 还有遗漏文件可纳入，但必须在报告逐项列出并证明该 `Diff in` 来自 run46294309310。不得修改其他代理正在编辑的 Windows audio、Android instrumentation、Tailnet faults、media-transport、manifest/lock、workflow、FFI、Onexus、Ornova 或根原型；不要派生/联系代理、不提交 Git。

## 验收
仅运行 GitHub 1.100.1 rustfmt 静态格式器（不跑 Cargo build/test）与限定路径 `git diff --check`、UTF-8/LF；格式调整只允许改空白/import 排序/换行，逻辑 token 顺序不变。可用格式前后 token 化对比证明没有语义改动。报告需说明旧 hosted 首失败为格式门禁、当前新 SHA 尚未云端验证，以及后续 Engine `fmt -> tests -> clippy/build` 和 Oreach Ornova pin/lock 同步先决条件。绝不在本机编译或运行 Rust 项目、应用、Moonlight/Sunshine、驱动或媒体。

## 113 执行记录

- 已按 Rust 1.100.1 rustfmt 修正 run 46294309310 明确列出的 10 个 `engine/core` Rust 文件；格式差异经 token 顺序审计确认不含逻辑修改。
- 目标 rustfmt 静态检查、限定路径 `git diff --check` 与 UTF-8/LF 检查通过。
- 工作树改动未提交；新 SHA hosted 重验待后续集成。Engine hosted 验收前需先同步 Ornova manifest revision 与 Cargo.lock。
- 完整记录见 `control2/reports/113-oreach-engine-rustfmt-cloud.md`。
