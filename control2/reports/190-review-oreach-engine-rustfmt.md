<!-- SPDX-License-Identifier: AGPL-3.0-only -->
# 任务 190：Oreach Engine Rustfmt 修复独立复审

复审日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；仓库：`Chenova-Oreach`，分支 `dev2`。

## 结论

**复审通过。** 十个目标文件的当前工作树内容逐字节等于 GitHub Actions run 46363098935 原始 Rustfmt `Diff in` 区块重放后的结果。独立 Python 词法审计确认十个文件的非导入 token 顺序完全相同、导入树仅在花括号组内同层排序；注释内容也相同。差异只涉及导入排序和 `routes.rs` 的换行，没有发现实际逻辑风险。

## Run 与失败证据

复核来源为 [GitHub Actions run 46363098935](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46363098935) 的 `linux` job 原始日志，job ID `141662529910`，attempt 1，workflow `Engine control2`，事件为 `pull_request`。run 元数据记录 PR head `58441e1939e7f8b60dda4ca2244ac47daeeecdef`，与本地 Oreach `dev2` HEAD 一致。Actions checkout 的 merge SHA 是 `97225402034fbe5552871579dbdfbec7642f7720`，合并基线为 `79cebcf1763058a877c4a862f7e2fc867ead072e`；十个目标文件在 merge SHA 与 PR head 的原始字节逐一相同。

原始日志第 554–569 行显示 `ci/check_static.py` 成功，报告 314 个文件通过静态检查。第 556 行运行命令为 `cargo +1.100.1 fmt --all -- --check`；第 570–728 行共列出 13 个 `Diff in` 区块，第 729 行以退出码 1 结束。Linux job 的 `Static checks` 因而失败；后续控制面集成、Clippy、library/bindgen 等步骤跳过。日志记录 hosted Rust toolchain 为 1.100.1（rustc `1.100.1 (20ddd0171 2026-11-25)`）。

## 十个目标路径核对

所有路径均相对于 `Chenova-Oreach`。表中的区块数合计 13；唯一目标文件数为 10。`token SHA-256` 是按非导入 token 顺序和保留位置的规范化导入树计算的复合指纹，格式化前后相同。

| 路径 | 日志区块 | Token 数（前→后） | 复合指纹前缀 |
|---|---:|---:|---|
| `engine/core/src/control_plane/established.rs` | 1 | 1289→1289 | `5fed3d88a9c5` |
| `engine/core/src/control_plane/lease_state.rs` | 1 | 1722→1722 | `0b98599aa71f` |
| `engine/core/src/control_plane/material.rs` | 1 | 1974→1974 | `d0eb77e681be` |
| `engine/core/src/control_plane/mod.rs` | 2 | 2437→2437 | `60c56ca40921` |
| `engine/core/src/control_plane/relay/credentials.rs` | 1 | 1061→1061 | `3017bf20a204` |
| `engine/core/src/control_plane/relay/mod.rs` | 2 | 835→835 | `bd3ef2af2c01` |
| `engine/core/src/control_plane/transport.rs` | 1 | 3032→3032 | `a09d32444d50` |
| `engine/core/src/routes.rs` | 2 | 3664→3664 | `733adba21240` |
| `engine/core/tests/relay/credentials.rs` | 1 | 627→627 | `a79e9970ee9b` |
| `engine/core/tests/relay/control_plane.rs` | 1 | 1426→1426 | `9e1f13ae4494` |

日志把 `engine/core/tests/relay/credentials.rs` 写成 `engine/core/src/control_plane/relay/../../../tests/relay/credentials.rs`；按 `..` 规范化后准确对应表中的测试路径。其余九个路径与任务清单直接一致。

除 `routes.rs` 外的九个文件变更都是 `use` 树排序。`routes.rs` 只展开 relay 条件和 `Kind::Control` 解构格式；比较前后 token 后，两处分支表达式与字段顺序都完全一致。

## 独立复核方法与结果

临时 Python lexer/source fingerprint 脚本位于会话 scratch，不在项目树中。脚本忽略空白和注释进行 Rust token 化，识别 `use` 声明并保留其可见性及文件位置；递归规范化导入花括号组中的同层成员顺序。6 个审计器小型反例覆盖同层排序、别名变化、分支表达式顺序、raw string 内容、局部 `use` 位置和注释处理，6/6 符合预期。

逐文件结果为：

- 十个文件的非导入 token 数量及完整顺序都与 `HEAD` 一致；十份导入树规范化结果与 `HEAD` 一致，且导入声明位置与可见性不变。
- 十个文件的注释序列逐字相同；每个文件均为 UTF-8、LF、以换行结束。
- 从 GitHub merge SHA 原始内容读取源码，在内存中按原始日志区块、由后向前重放 formatter 输出，十个重放结果都与当前工作树文件逐字节一致。
- 目标十路径均为未暂存工作树差异；目标路径没有 staged 改动。限定路径 `git diff --check` 通过。

## 临时证据位置

本次原始日志、独立脚本与完整 SHA-256 结果保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-b686ac15/scratch/`：

- `task190-run-46363098935.log`：使用 `gh run view 46363098935 --repo chenming0v0/Chenova-Oreach --job 141662529910 --log` 获取的原始 Linux job 日志；上述行号以此文件为准。
- `task190-run-metadata.json`：GitHub run ID、attempt、PR head、状态和链接。
- `task190_token_audit.py`、`task190-token-audit.json`：独立 lexer/import-tree 审计器及十份完整指纹。
- `task190_replay_hosted_fmt.py`、`task190-hosted-fmt-replay.json`：原始 hosted 格式补丁重放脚本和逐文件原始源码、重放结果及工作树 SHA-256。

## 验收边界

本机未运行 rustfmt、Cargo、项目测试或构建，符合 task 190 限制。原始 run 证明格式修复前的 `58441e…` SHA 在 hosted Rustfmt 门禁失败；本报告的逐字节重放证明当前未提交工作树已与该 run 的 Rustfmt 期望输出一致。修复内容仍未进入新 SHA，因此新 SHA 的 hosted 门禁结果需待集成后确认；本复审不将旧 run 记作修复后的 CI 通过。
