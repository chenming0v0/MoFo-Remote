# 101：Onexus TURN hosted 故障接手

## 基线与范围

目标仓库为 `Chenova-Onexus` 的 `dev2`，开始时 `HEAD` 与 `origin/dev2` 均为 `97058ed969eab0efbcc10774d03eb8497d57fac6`。已核对任务76、89、101，报告89、98，Onexus 当前 OpenAPI、relay 实现、CF 投影及 WebUI 操作生成器。任务101要求的 server、CF、WebUI、relay Python 测试和报告均处于允许范围内；没有修改 Cargo manifest/lock、workflow 或其他仓库。

开始时工作区已有一个范围外 `Cargo.toml` 差异：Ornova revision 从 `acd6a0291b26f33d301587065ccc170a17cc8417` 指向 `959f725ab9547e41a704ad4ebacf94ab6ae60847`。本任务没有改动该差异。未执行 Git 提交、暂存或推送。

## Hosted 日志与处理

- Rust run [46294198647](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294198647)（PR）和 push run [46294192769](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294192769) 都在 `cargo +1.100.1 fmt --all -- --check` 失败，Linux 与 Windows 报告相同的三处格式差异；编译、运行时及 TURN 网络 job 未执行。
- CF run [46294192774](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294192774) 在 `97058ed` 成功，branch policy 与 package verification 均通过。Rust run 的 lockfile job 也通过；较早 run `46292418776` 的 lockfile 不一致已在后续锁回填后消除。
- 历史真实 TURN run [46270211194](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46270211194) 使用旧提交 `12391418…`。Linux hosted 隔离网络中的 aioice 回调在 `message.attributes["DATA"]` 抛出 `KeyError`，随后队列等待超时。报告89追溯到 aioice 0.10.2 未登记 STUN `DATA` 属性；不能从该日志推断服务端未发送 DATA。报告89已在 aioice 原生属性表登记标准 DATA，并保留真实 UDP 用例。

根据最新 hosted Rustfmt 输出，只调整以下排版，不改变行为：

- `server/src/api/sessions.rs`：候选 IP 解析表达式换行。
- `server/src/relay/socket.rs`：allocation UDP socket 的 `if let` 条件合并为 rustfmt 指定格式。
- `server/src/relay/udp.rs`：Linux 与 Windows `setsockopt` 声明按 hosted Rustfmt 输出折行。

三个源文件原为 LF；修改后仍为 LF。此次没有在本机运行 Rustfmt、Rust 编译或测试程序。

## 保留的真实验收门禁

当前源码仍保留 21 个 OpenAPI 路径、27 个操作以及原有 `host/srflx` 候选校验；`relay` 候选限定为公网 IPv4。`tests/relay_runtime.py` 还验证私网 IPv4 和 IPv6 relay 候选拒绝、会话批准、诊断权限隔离、有效/无效凭据、短期 allocation 准入、HTTP 撤销、媒体租约与设备撤销。

真实 aioice 用例保留：无 permission 时（包含空 UDP）的丢弃；获准后空 DATA、1、3、1452 字节双向传输；1453 字节丢弃；Send/Data Indication 与双向 ChannelData；缺少必要 STUN 属性的丢弃。DF 由各 socket bind 时设置并读回核验，TURN API 只在成功启动后报告启用。自然过期用例停止 A 的 TURN Refresh，真实等待服务器授予的 600 秒 allocation 到期；期间通过 HTTPS 续双方媒体租约并单独刷新 permission，同时保持 B allocation 存活，再验证过期方向断流。测试入口要求 `GITHUB_ACTIONS=true`、`RUNNER_ENVIRONMENT=github-hosted`、Linux 和隔离网络标记，禁止在普通本机运行。

OpenAPI、`cf-edge/src/contract.json`、`cf-edge/src/types.ts`、`cf-edge/src/relay.ts`、`webui/openapi.yaml` 与生成的 `webui/operations.js` 保持同步。CF 仍显式关闭 TURN、报告 `dont_fragment=false`；公开 relay 注册表仍标记 `unverified`。

## 本轮静态结果

在 `Chenova-Onexus` 目录执行：

- `python -B scripts/verify_openapi.py`：通过，检查 21 路径 / 27 操作、OpenAPI 引用、CF 路由、生成合同和 WebUI 同步。
- Python AST：4 个 `tests/relay*.py` 文件解析通过；没有执行测试函数。
- JSON：`cf-edge/src/contract.json` 解析通过，Candidate enum 与 1452 字节 relay 上限符合主合同。
- 文件检查：11 个 OpenAPI/合同/CF/WebUI/relay Python 文件均为 LF；Onexus 任务路径 `git diff --check` 通过。

以上均为静态检查，不是 TURN 网络验收或 Rust 构建结果。

## Hosted 重验要求

当前 `46294198647` 在 Rustfmt 失败后没有产出包含本轮源码的成功测试或 `dist/relay-verification.json`。由于任务要求不提交 Git，修复尚未进入新的 hosted revision；现阶段不能报告 Rust CI 或真实 TURN 已通过。纳入后续集成提交后，必须在 GitHub-hosted Linux/Windows 重跑 `Rust control2` 与 `CF control2`，并确认 Rust job 完整执行：

```bash
cargo +1.100.1 fmt --all -- --check
python scripts/verify_server.py --static
cargo +1.100.1 test --locked --workspace
cargo +1.100.1 clippy --locked --workspace --all-targets
cargo +1.100.1 build --locked --release --workspace
python scripts/verify_server.py --runtime --binaries target/release
node tests/webui_state.mjs
```

Linux TURN 步骤必须继续在 GitHub-hosted 隔离网络实际运行：

```bash
test "$RUNNER_ENVIRONMENT" = github-hosted
sudo --preserve-env=GITHUB_ACTIONS,RUNNER_ENVIRONMENT,CI unshare --net bash -c '
  set -euo pipefail
  ip link set lo up
  ip address add 11.76.0.1/32 dev lo
  ONEXUS_ISOLATED_NET=1 "$1" -B tests/relay_runtime.py target/release
' bash "$(command -v python)"
```

只有该 Linux 步骤实际完成候选发布、标准 aioice TURN 分配、DATA/permission/负载边界、DF、续租/撤销和 600 秒自然过期，并生成当前提交对应 `dist/relay-verification.json`，才能记为真实 TURN 验收通过。CF hosted 工作流需继续执行 `python ../scripts/verify_openapi.py`、OpenAPI validator、contract lint、TypeScript 与 runtime 检查。

**状态：** hosted Rustfmt 根因已按日志修复，Onexus 静态合同检查通过；Rust 编译与真实 TURN hosted 重验待集成提交后的新 run。
