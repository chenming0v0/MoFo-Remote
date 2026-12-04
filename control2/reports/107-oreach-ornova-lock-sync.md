<!-- SPDX-License-Identifier: AGPL-3.0-only -->
# 任务 107：Oreach Ornova revision 与锁文件同步检查

2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；仓库：`Chenova-Oreach`；分支：`dev2`。

## 结论与当前状态

已完成 lock 静态检查器加固及临时 Python TOML 夹具验证。检查器现在从 `engine/Cargo.toml` 读取 Ornova Git revision，再校验 `engine/Cargo.lock` 中唯一 `ornova` package 的 Git 仓库、`rev` 查询值和 precise commit；manifest、查询 revision 与 precise commit 必须完全一致。Quinn、rustls 和原有 transport 相关 crate 的精确版本检查仍然保留。

当前工作树仍按要求 fail-closed：manifest 是 `959f725ab9547e41a704ad4ebacf94ab6ae60847`，lock 是 `acd6a0291b26f33d301587065ccc170a17cc8417`。实际 checker 返回退出码 1，并打印两边 SHA 和候选锁审核提示。Cargo.lock 尚未同步，Engine `--locked` CI 在现状下应失败；lock-refresh workflow 生成的候选锁仍须审核并由集成方回填。

## 修改前核对

- Oreach 分支为 `dev2`，HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`；根仓分支为 `dev2`，HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`。
- 已读取任务 99、报告 99、`engine/ci/check_transport_lock.py`、`engine/Cargo.toml`、`engine/Cargo.lock`、`.github/workflows/lock-refresh-control2.yml` 和 `.github/workflows/engine-control2.yml`；并核对 `media-transport-control2.yml` 的 `workflow_dispatch` 与 dev2 push 触发。
- 本任务开始前，工作树已包含 `engine/Cargo.toml` 指向 `959f725…` 的并行修改；本任务未编辑 manifest。lock 仍指向 `acd6a02…`。
- 目标 checker、manifest、lock 和所读 workflow 均为 UTF-8/LF，没有 CRLF 或孤立 CR。

## 实现内容

只修改 `Chenova-Oreach/engine/ci/check_transport_lock.py`：

1. 解析 workspace manifest 的 `ornova` Git dependency，要求其 URL 指向 Chenova-Ornova、revision 是完整 40 位 SHA；不在检查器中硬编码 Ornova SHA。
2. 要求 Cargo.lock 恰有一个 `ornova` package，且它有预期仓库的 Git source、唯一 `rev` query 和唯一 precise commit。缺 package、重复 package、缺 source、错误仓库、缺失/重复 revision、query/precise 不一致及 manifest/lock 不一致都会返回明确错误。
3. 保留并加强既有精确依赖锁：`quinn 0.11.12`、`quinn-proto 0.11.19`、`quinn-udp 0.5.16`、`rustls 0.23.46`、`rustls-webpki 0.103.17`、`ring 0.17.14`、`serde 1.0.229`、`serde_json 1.0.154`。各依赖须恰有一个 lock 项，并来自固定 crates.io registry source。
4. Ornova 的 1452 字节媒体 datagram/PMTU 行为由该 Git revision 绑定；Quinn PMTU 栈版本保持精确锁定。真实 PMTU 行为仍以现有 hosted 四场景证据为准，本检查器不把静态 revision 检查冒充网络测试。
5. 检查失败使用显式退出码 1 和可读错误，不依赖可被 `python -O` 移除的 `assert`。

未修改 `engine/Cargo.toml`、`engine/Cargo.lock` 或任何 workflow。没有提交 Git，也没有触发 hosted workflow。

## 静态验证

使用标准库 `tempfile` 创建临时 manifest/lock TOML fixture，通过导入 `check_lock()` 验证 9 个场景：

| 场景 | 结果 |
|---|---|
| 任意完整 SHA 在 manifest 与 lock 中一致 | 通过 |
| manifest 与 lock revision 不同 | 拒绝 |
| 重复 Ornova package | 拒绝 |
| Ornova Git source 缺失 | 拒绝 |
| `rev` 查询值缺失 | 拒绝 |
| `rev` query 与 precise commit 不一致 | 拒绝 |
| `quinn-proto` 降到 `0.11.18` | 拒绝 |
| `rustls` 降到 `0.23.45` | 拒绝 |
| 重复 `quinn` package | 拒绝 |

此外，真实工作树的 checker 按预期以退出码 1 拒绝 `959f725…`/`acd6a02…` 不一致；Python AST 解析通过；变更文件 LF 检查通过；`git diff --check -- engine/ci/check_transport_lock.py` 通过。未运行 Cargo、Rust 构建或项目测试。

## Hosted lock 审核与重验步骤

当前 manifest 变更还只在本地工作树，尚未进入 GitHub 的 `dev2`。因此本轮不 dispatch workflow，避免生成不含该 manifest revision 的旧候选锁。manifest revision 先按集成流程进入 Oreach `dev2` 后，在 GitHub hosted runner 执行：

```bash
gh workflow run lock-refresh-control2.yml \
  --repo chenming0v0/Chenova-Oreach --ref dev2
gh run list --repo chenming0v0/Chenova-Oreach \
  --workflow lock-refresh-control2.yml --branch dev2 --limit 5
gh run view <run-id> --repo chenming0v0/Chenova-Oreach \
  --json databaseId,headSha,event,status,conclusion,jobs,url
```

确认成功运行的 `headSha` 是含 manifest revision 的 `dev2` 提交后，下载同一 run 的 review artifact。其名称由 workflow 生成，格式为 `engine-lock-review-<github.sha>-<run_attempt>`：

```bash
gh run download <run-id> --repo chenming0v0/Chenova-Oreach \
  --name engine-lock-review-<head-sha>-<attempt> \
  --dir .local/control2-ci/lock-review-<run-id>
sha256sum .local/control2-ci/lock-review-<run-id>/Cargo.lock
cat .local/control2-ci/lock-review-<run-id>/BUILD-INFO.json
cat .local/control2-ci/lock-review-<run-id>/Cargo.lock.diff
```

核对 `BUILD-INFO.json` 的 run、attempt、ref、head SHA 与 `lock_sha256`，检查 diff 的 registry 版本/校验和变更，并确认候选 lock 中 `ornova` 的 `rev` 与 precise commit 均等于 manifest 的 SHA。审核通过后才将候选 `Cargo.lock` 回填并提交 `dev2`。现有 lock-refresh workflow 会在 `cargo update --workspace` 后运行本检查器，再执行 `cargo metadata --locked` 并上传候选 `Cargo.lock`、diff、metadata 和 BUILD-INFO；正常 `engine-control2.yml` 在 lock 已存在时不会替换它，会先严格检查后进入 `--locked` 步骤。

锁文件回填提交进入 `dev2` 后，由 push 自动触发 Engine 与 transport workflows；也可明确 dispatch：

```bash
gh workflow run engine-control2.yml \
  --repo chenming0v0/Chenova-Oreach --ref dev2
gh workflow run media-transport-control2.yml \
  --repo chenming0v0/Chenova-Oreach --ref dev2
gh run list --repo chenming0v0/Chenova-Oreach \
  --workflow engine-control2.yml --branch dev2 --limit 5
gh run list --repo chenming0v0/Chenova-Oreach \
  --workflow media-transport-control2.yml --branch dev2 --limit 5
```

通过标准是同一已审核 `dev2` SHA 的 Engine hosted `--locked` 检查、构建/CI 与 transport hosted QUIC 13 项、PMTU 4 项等既有用例全部通过；需按 GitHub run SHA 和 artifact 内容确认，不能用当前旧 lock 或旧 hosted run 代替。

## 文件与边界

本任务新增改动：

- `Chenova-Oreach/engine/ci/check_transport_lock.py`
- `control2/reports/107-oreach-ornova-lock-sync.md`

`engine/Cargo.toml` 与 `.github/workflows/media-transport-control2.yml` 的既有并行差异保持原状。`Cargo.lock`、lock-refresh workflow、Engine workflow、媒体实现、平台实现及其他代理范围均未修改。当前 revision 同步、真实 hosted 构建与 QUIC/PMTU 结果仍待 lock-refresh artifact 审核回填后验证。
