# 任务 121：Ornova hosted 标准 TURN workflow 接线

## 结果与边界

已在 Ornova `dev2` workflow 加入 GitHub-hosted Linux 真实 coturn/QUIC relay 验收，并把它纳入最终 `gate`。runner 现要求 GitHub-hosted 与独立 network namespace 合同，记录当前 run/attempt/SHA 和输入摘要，并在删除每场临时 coturn 目录前导出服务端日志。未修改 `turn.rs`、`impl/src/**`、Cargo manifest/lock 或其它仓库；未提交、推送或派生代理。

当前共享工作区的 runner 已含任务 102 的 TURN 场景及任务 122 加入的 1452/1453 边界场景。本任务保留这些场景行为；workflow 的两组普通测试筛选与专项证据清单都以当前 runner 的九项 CASES 为准。

## 普通测试与专用 relay 顺序

Linux 与 Windows 原有 `cargo test --locked --workspace --all-targets` 各增加八个精确 `--skip`，仅排除当前 runner 中需要 coturn 凭据/服务的八个场景。`direct_media_regression_still_uses_native_udp` 和其余 workspace 测试继续执行。Clippy `--all-targets`、release build、Linux/Windows/Android 平台构建、CLI smoke 与既有发布资产步骤保持原样。

新的 `turn-relay` job 直接依赖 `branch-policy`、`lock`、`source`、`linux` 和 `build`，因此所有既有 Linux 测试与平台 build 完成后才准备 TURN。它从 `impl/tests/relay/upstream-sources.json` 读取并再次固定 coturn `4.6.3`、commit `b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85`、归档 SHA-256 `b527fe65d8da7c862bd1148184dc53e45d65a675ca7625b633d9d522334e3397`；下载后先校验归档摘要，再从该源码构建 `turnserver`。

工作流在隔离前用 `cargo fetch --locked` 预取当前锁定依赖；运行时通过 `sudo unshare --net` 创建新的网络命名空间、启用该命名空间的 loopback，然后用 `setpriv` 切回 GitHub runner 原 UID/GID，并保留原 `HOME`、`PATH` 和 Cargo 缓存。测试使用 `CARGO_NET_OFFLINE=true`。runner 会比较实际与宿主 network namespace ID，要求二者不同，并要求 `GITHUB_ACTIONS=true`、`RUNNER_ENVIRONMENT=github-hosted` 与隔离标记同时成立。真实 coturn 和真实 QUIC/TURN 测试在同一隔离命名空间内运行。

## 失败证据与最终门禁

relay job 在开始时先创建 `not-run` 结果与无凭据配置摘要。无论 coturn 下载、构建、runner 或测试在哪一步失败，`if: always()` artifact 步骤都会上传当前可用文件，且缺少文件会令上传步骤失败。artifact 包含 `results.json`、`hosted-evidence.json`、脱敏 `config-summary.json`、coturn 源码归档、coturn 构建/版本日志、runner 日志，以及每个已启动场景的测试日志和 coturn 日志。

运行 manifest 记录：

- GitHub run ID、attempt、commit SHA、hosted runner 与 `x86_64-unknown-linux-gnu` target；
- coturn 版本、commit、下载 URL、归档 SHA 与实际二进制 SHA；
- relay 测试源码、`Cargo.lock`、runner、来源锁、配置摘要和 `results.json` 的 SHA-256；
- Rust、Cargo、Python、coturn 版本输出，以及逐场测试日志和 coturn 日志的 SHA-256。

最终 `gate` 以 `if: always()` 运行，逐项要求 branch policy、lock、source、Linux、平台 build 和 relay job 均为 success；下载 lock 与 relay artifacts，并核验 run/attempt/SHA、coturn pin、源码与 lock 摘要、结果 JSON 摘要、二进制摘要、隔离 namespace、全部九个实际场景及日志哈希。它还核验边界场景的 run SHA、1414/1415 字节应用 payload、1452/1453 字节外层边界和双向身份/地址记录。artifact 缺失、场景被跳过、结果或摘要不符都会使最终 gate 失败。

## 既有 hosted 失败与验证状态

旧 Actions run [46293404235](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46293404235) 和 [46293409218](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46293409218) 都针对旧 SHA `959f725ab9547e41a704ad4ebacf94ab6ae60847`。它们在 Rust 编译阶段因 `media_stream.rs` 的 `receive_two` 参数缺失而失败，未启动 `run_cloud.py`，没有 TURN 测试结论。46293404235 的 artifact 清单只有 Linux validation、source 和 Cargo.lock 三项，没有 relay/coturn 结果包。

本轮只执行静态检查：PyYAML 解析 workflow；AST 解析 runner 与三个内嵌 Python 脚本；对所有 workflow `run` 文本执行 `bash -n`；确认 job `needs` 图无环、普通测试 skip 集合与 runner 的八个 TURN-only CASES 完全一致、coturn 固定来源与配置摘要 JSON 正确；检查目标文件 UTF-8/LF、末尾换行、行尾空白和限定 `git diff --check`。以上均通过。

没有运行 Cargo、Rustfmt、coturn、TURN/网络服务、应用、媒体、Sunshine/Moonlight 或驱动，也没有新 SHA 的 GitHub-hosted 结果。变更进入 Ornova `dev2` 新 SHA 后的 dispatch 命令：

```bash
gh workflow run protocol-control2.yml \
  --repo chenming0v0/Chenova-Ornova \
  --ref dev2
```

新 SHA 的 workflow 全部 required jobs 成功且 `gate` 验证 relay artifact 后，才能认定 hosted TURN 验收通过。
