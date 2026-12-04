<!-- SPDX-License-Identifier: AGPL-3.0-only -->
# 任务 113：Oreach Engine Rustfmt 云端失败接手

2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；仓库：`Chenova-Oreach`；分支：`dev2`。

## 交付结论

run [46294309310](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309310) 在 Linux `Static checks` 阶段因 Rustfmt 格式差异失败。已用固定 Rust 1.100.1 rustfmt 对日志实际列出的 **10 个 Oreach `engine/core` Rust 文件**进行纯格式修正。变化限于 Rustfmt 排序导入树和换行；非导入 token 顺序逐文件保持完全一致，导入路径树只发生 rustfmt 允许的同层排序。目标 rustfmt 静态检查、限定路径 `git diff --check` 和 UTF-8/LF 检查通过。

本任务没有修改业务逻辑、其他任务文件、依赖 manifest/lock、workflow 或 FFI，没有提交 Git、触发工作流或联系代理。格式修正仍在本地 `dev2` 工作树；因此新 SHA 的 GitHub hosted 验收尚未发生。

## hosted 失败依据

GitHub run 元数据确认：事件为 `pull_request`，分支 `dev2`，`headSha=7e098535ca24a7b35610494f42b936c0c611a193`，与当前 Oreach `dev2` HEAD 相同。run 结论为 failure。原始日志 `.local/control2-ci/failure-triage-46294/engine.log` 显示：

- `ci/check_static.py` 成功，报告 314 个文件静态检查通过（第 569 行）。
- 紧接着 `cargo +1.100.1 fmt --all -- --check` 输出以下每个 `Diff in` 并以退出码 1 结束（第 570–729 行）。
- GitHub `linux` job 的 `Static checks` 失败；共享媒体合同、真实控制面服务器、UDP/HTTPS 集成、Clippy、library/bindgen 等后续步骤均跳过。branch-policy job成功；Android 与 Windows job未运行。

因此该次失败只证明格式门禁未过，不能作为后续测试、Clippy 或构建结果。

## 精确修改文件

以下 10 个路径均在该 run 的 `cargo fmt` 输出中；任务 113 原清单漏列了第 10 项 `core/tests/relay/control_plane.rs`，本报告据日志补记。相对 `Chenova-Oreach/engine`：

1. `core/src/control_plane/established.rs`：整理 `super`、`crate`、`serde_json` 和 `std` 导入顺序。
2. `core/src/control_plane/lease_state.rs`：整理 `super` 导入顺序。
3. `core/src/control_plane/material.rs`：整理 `crate`、`ornova` 导入树。
4. `core/src/control_plane/mod.rs`：整理 `base64` 与 `std::sync` 导入顺序。
5. `core/src/control_plane/relay/credentials.rs`：整理 `super` 与 `ornova` 导入顺序。
6. `core/src/control_plane/relay/mod.rs`：整理 `super`、`ornova`、`serde_json`、`std` 导入顺序。
7. `core/src/control_plane/transport.rs`：整理 `super`、`crate`、`serde_json`、`std` 导入顺序。
8. `core/src/routes.rs`：仅换行格式化 relay 条件表达式和 `Kind::Control` 解构。
9. `core/tests/relay/credentials.rs`：整理 `serde_json` 导入顺序。
10. `core/tests/relay/control_plane.rs`：整理 `serde_json` 导入顺序。

除以上 10 个生产/测试 Rust 文件外，仅新增本报告并在 `control2/tasks/113-oreach-engine-rustfmt-cloud.md` 追加状态记录。Oreach 工作树中其他并行改动保持原样。

## 实施与 token 顺序审计

格式器版本由已安装的 `rustfmt +1.100.1 --version` 确认，为 `rustfmt 1.11.0-stable`。从 `engine/Cargo.toml` 确认 workspace edition 为 2021，仓库没有额外 rustfmt 配置。为严格限制文件范围，按单文件调用 rustfmt 并启用 `skip_children=true`，将输出先写入会话临时目录，再审计后写回上述十个目标文件；没有递归改写相邻模块。

修改前内容保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-ff8ccd4d/scratch/task113/before/`，格式结果保存在同目录的 `after/`。临时 Python 词法审计器忽略空白与注释，逐文件比较 executable token：所有非导入 token 的顺序及内容完全相同；对 Rust `use` 声明解析路径树，仅将花括号中的同层子项排序后比较，10 份导入树均等价。审阅 `git diff` 还确认 `routes.rs` 只有条件与结构解构换行，没有表达式或字段变化。

## 验证结果

- `rustfmt +1.100.1 --edition 2021 --config skip_children=true --check`：10 个目标文件全部通过。
- `git diff --check -- <10 个目标路径>`：通过。
- UTF-8/LF 检查：10 个文件均为 UTF-8、LF、无 CR 字节并保留文件末尾换行。
- token 顺序审计：10/10 通过；非导入 token 序列相同，导入树在允许的同层排序后相同。
- 人工审阅限定路径 diff：只含任务允许的导入排序与换行。

没有运行 `cargo fmt`、Cargo metadata/build/test/clippy、任何项目测试、应用、模拟器、驱动、Sunshine/Moonlight 或媒体流程。验证只覆盖 rustfmt 静态格式，不声称类型检查或运行通过。

## Engine 后续云端验收前置条件

当前 `engine/Cargo.toml` 的 Ornova revision 为 `959f725ab9547e41a704ad4ebacf94ab6ae60847`，但 `engine/Cargo.lock` 的唯一 Ornova source 仍固定为 `acd6a0291b26f33d301587065ccc170a17cc8417`。任务 107 的动态一致性检查器正会拒绝这组不一致。应先由 GitHub-hosted lock-refresh 生成候选锁、核验 artifact 的 run/attempt/SHA 和依赖差异，再把审核后的 lock 同步到 `dev2`；随后由 hosted runner 对新 SHA 依次执行 Engine `fmt → tests → clippy → build` 与原有真实控制面、传输门禁。不要用旧 run 代替新 SHA 的结果。

本轮未提交且未调度 workflow，因此以上云端验收仍待集成流程完成。任务 113 的本地格式修复与静态核验已完成。
