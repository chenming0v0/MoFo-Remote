<!-- SPDX-License-Identifier: AGPL-3.0-only -->
# 任务 99：QUIC 传输云端失败接手

2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；仓库：`Chenova-Oreach`；分支：`dev2`。

## 结论与状态

已完成允许范围内的静态门禁修正与证据审查。当前 QUIC 生产路径已包含任务 88 的接收方向 MTU 修复，云端入口仍强制运行 13 项 QUIC 用例及 4 项 PMTU 用例。本轮没有改动传输运行时代码、没有删除或放宽用例。

最新 GitHub hosted 运行在静态检查阶段就因 Oreach 与 Ornova 来源 SHA 未同步而停止，QUIC 测试没有启动。工作树里已有 workflow 与 `engine/Cargo.toml` 更新到目标 SHA 的并行差异，但这些文件超出任务 99 的独占范围；引擎锁文件仍记录旧 SHA。本报告不把该未提交差异或旧运行结果记为修复后通过。待来源同步提交到 `dev2` 后，仍须运行 GitHub hosted QUIC job 验收真实 13 项和 4 项 PMTU。

## 修改前核对

- `Chenova-Oreach` 当前分支为 `dev2`，HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`。
- 完整读取 `control2/tasks/99-quic-transport-cloud-repair.md`、报告 88 与 96、当前 QUIC 源码/测试及 hosted 失败日志。
- 检查 `engine/media-transport/src/route.rs`、`quic.rs`、`limits.rs`、`tcp_proxy.rs` 与相关 QUIC 测试文件：目标文件为 UTF-8/LF，没有 CRLF 或孤立 CR。
- 未触碰 `core`、`control_plane`、Tailnet、FFI、平台代码、workflow、manifest 或 lock；未提交 Git。

## hosted 失败证据与根因

最新远端 push run [46294303734](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303734) 与 PR run [46294309282](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309282) 均对应 Oreach SHA `7e098535ca24a7b35610494f42b936c0c611a193`。两次 `transport (quic)` 都在 `tests/media/transport/static_check.py:28` 停止：该提交中的 workflow 固定检出 Ornova `acd6a0291b26f33d301587065ccc170a17cc8417`，而传输证据脚本要求 `959f725ab9547e41a704ad4ebacf94ab6ae60847`。日志显示 assertion 失败，之后 artifact 上传因 evidence 目录不存在而失败；没有 compile 或 QUIC 测试结果。

同一当前工作树可见已有的并行版本同步差异：`.github/workflows/media-transport-control2.yml`、`engine/Cargo.toml` 与传输 README 均已改为 `959f725ab9547e41a704ad4ebacf94ab6ae60847`，`tests/media/transport/cloud_evidence.py` 的固定值也是该 SHA；`engine/Cargo.lock` 的 Ornova git source 仍为 `acd6a0291b26f33d301587065ccc170a17cc8417`。任务 99 不拥有 workflow、manifest、lock，因此这些并行差异保留原状，需由主集成流程确认并同步。尤其是锁文件的来源修订差异应在引擎 `--locked` CI 前处理。

较早的真实 QUIC runtime 失败由 run [46282168538](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46282168538) 的 artifact 证明：Oreach SHA `905133a66cc9fc68b2c54139bc855f1654424cba`、Ornova SHA `a4d54b7a04332cadab93d780a6eec67c275f83a0`，旧测试集合 11 项中 10 项通过；`six_channels_fin_boundaries_mtu_and_port_ownership` 的三个 TCP 客户端读取反向响应时均提前得到 `UnexpectedEof`。日志栈落在旧 `support.rs:394`，测试主线程随后因 worker join 失败而终止。已下载 artifact 的 14 个文件均通过 `SHA256SUMS` 校验。

该旧 artifact 不包含任务 88 的新源码和新用例，不能作为当前代码仍失败的证据。当前 `route.rs` 的 `incoming` 对 QUIC 按 Ornova 的 `MEDIA_DATAGRAM_CAP` 验收已收到的数据报，发送方向仍按本地真实 MTU 计划限制；这避免用反向路径容量裁掉已经成功接收的数据。当前 QUIC 回归还增加了非对称接收边界、三路 TCP 半关闭后反向大响应、服务端先 FIN 后客户端继续上传等场景，必须等待 hosted runner 验证。

## 本轮范围内改动

修改 `Chenova-Oreach/tests/media/transport/static_check.py`：不再重复硬编码 Ornova SHA；现在从 `cloud_evidence.py` 读取 `ORNOVA_SHA`，解析 workflow 中指定仓库的固定检出 SHA，并要求二者是相同的 40 位十六进制值。来源漂移时错误信息会同时打印 `workflow` 与证据脚本中的 SHA。检查仍为 fail-closed，不接受任意新 SHA，也不跳过 workflow/source 校验。

该改动让传输证据脚本成为静态检查的单一 SHA 来源，并保留了精确固定提交要求。此次没有改 `quic_routes.rs`、`quic_faults.rs` 或 `run_cloud.py` 的用例集合，因为当前 13 项集合和 4 项 PMTU 集合完整，真实 runtime 修复已在报告 88 对应源码中；最新云端失败尚未执行这些测试。

## 静态验证

以下检查均在 hei1491 上完成，未编译或运行 Rust、Go、应用、Sunshine/Moonlight、驱动、媒体或网络测试：

- `python -B tests/media/transport/static_check.py` 通过；结果明确标记 `compiled: false`、`network_executed: false`。检查使用当前工作树中的 workflow 来源同步差异；远端 `7e09853` 的旧 workflow 仍会按严格检查失败。
- 只读 AST 计数确认 `run_cloud.py` 保留 13 项 QUIC 用例与 4 项 PMTU 用例。
- `rustfmt --check --edition 2021 engine/media-transport/src/*.rs tests/media/transport/*.rs` 通过。
- `git diff --check -- engine/media-transport tests/media/transport` 通过。
- 旧 hosted artifact 的 `SHA256SUMS` 共 14 项全部通过。
- 没有本机 Rust 编译、Clippy、Cargo 测试或网络运行结果。

## 云端验收入口

待主集成方把 Ornova 来源同步差异提交到 Oreach `dev2` 后，在 GitHub hosted runner 触发完整工作流：

```bash
gh workflow run media-transport-control2.yml \
  --repo chenming0v0/Chenova-Oreach --ref dev2
gh run list --repo chenming0v0/Chenova-Oreach \
  --workflow media-transport-control2.yml --branch dev2 --limit 5
gh run view <新run-id> --repo chenming0v0/Chenova-Oreach \
  --json databaseId,headSha,event,status,conclusion,jobs,url
```

QUIC job 在 GitHub hosted Ubuntu 上的实际入口为：

```bash
python -B "$GITHUB_WORKSPACE/Chenova-Oreach/tests/media/transport/run_cloud.py" \
  --source "$GITHUB_WORKSPACE" \
  --work "$RUNNER_TEMP/media63-quic" \
  --route quic --oreach-sha "$OREACH_SOURCE_SHA"
```

通过标准：相同 run/attempt/SHA 的证据记录包含完整的 13 项 QUIC 测试、4 项 PMTU 测试及原始日志；六通道用例不再出现提前 EOF；非对称方向、两类半关闭场景、真实 MTU 错误边界、端口释放和会话隔离全部通过；artifact 的内外 SHA256 校验成功。随后还须由主交付门禁验证 QUIC 13 项证据完整性。不能用本报告记录的旧 SHA 或 PR merge SHA 替代新源码的 hosted 结果。

## 文件

本任务新改动：

- `Chenova-Oreach/tests/media/transport/static_check.py`
- `control2/reports/99-quic-transport-cloud-repair.md`

已有并行差异 `Chenova-Oreach/tests/media/transport/README.md` 仅将 Ornova 版本说明更新为 `959f…`；本任务未编辑该文件。源码、编译及真实 hosted QUIC 结果仍待外部 pin 同步进入新 SHA 后完成。
