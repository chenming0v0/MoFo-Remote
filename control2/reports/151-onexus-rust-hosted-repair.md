# 任务 151：Onexus Rust hosted 编译失败接手报告

2026-11-30。仓库：`Chenova-Onexus`，分支 `dev2`，工作树 HEAD：`97058ed969eab0efbcc10774d03eb8497d57fac6`。

## 结论

run `46294192769`（push）和 `46294198647`（pull request）都在 Linux 与 Windows 的 `Check source and contract` 阶段被同一组 Rustfmt 差异阻断。当前工作树的 `sessions.rs`、`socket.rs`、`udp.rs` 已包含这些差异对应的排版修正；目标表达式与两个平台的 `setsockopt` 声明核对后保持相同 token 顺序和参数类型。失败发生在 `cargo +1.100.1 fmt --all -- --check`，所以旧 run 没有执行 Cargo test、clippy、release build、HTTPS/UDP、PTY 或 TURN 验收。

未发现 hosted 日志报告 session/relay 编译或运行错误。当前 `Cargo.toml` 的 Ornova revision 是 `959f725ab9547e41a704ad4ebacf94ab6ae60847`，`Cargo.lock` 仍为 `acd6a0291b26f33d301587065ccc170a17cc8417`。旧 run 使用提交中的 `acd6a02…` manifest/lock，锁步骤通过只证明旧 SHA；当前 dirty manifest 的新 revision 尚未得到对应 hosted lock-refresh artifact。按任务限制，本轮保留 Cargo.lock，待集成方在新 SHA 上先生成、审阅并回填锁，再执行 Linux/Windows hosted 完整门禁。

## 失败 run 与日志证据

两个 run 的 head SHA 均为 `97058ed969eab0efbcc10774d03eb8497d57fac6`，branch-policy 与 lockfile job 成功，Linux、Windows build job 均在第 8 步 `Check source and contract` 失败：

| Run | 失败 job | 结果 |
|---|---|---|
| [46294192769 push](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294192769) | [Linux 141444470228](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294192769/job/141444470228)、[Windows 141444470129](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294192769/job/141444470129) | 两端 `cargo fmt --check` 报告相同源文件格式差异；后续步骤跳过 |
| [46294198647 pull request](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294198647) | [Linux 141444494808](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294198647/job/141444494808)、[Windows 141444494749](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294198647/job/141444494749) | 两端 `cargo fmt --check` 报告相同源文件格式差异；后续步骤跳过 |

本机保存的 hosted log 摘录位于 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/control2-ci/review148/failed-log-excerpts.txt` 第 78–94 行：

- `server/src/api/sessions.rs:284`：IP parse 链式调用的换行格式。
- `server/src/relay/socket.rs:185`：UDP bind 的 `if let` 换行格式。
- `server/src/relay/udp.rs:18`、`:84`：Linux 与 Windows FFI `setsockopt` 声明格式。

两次 run 的 lockfile job 分别为 [141444372452](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294192769/job/141444372452) 和 [141444366531](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294198647/job/141444366531)，当时均成功；它们检查的是 SHA `97058ed` 上已提交的 `acd6a02…` manifest/lock。job 元数据确认 build job 的 `Test and build` 及其后的运行和打包步骤均为 skipped。旧日志没有给当前 `959f725…` manifest 与锁不匹配提供验证结果，也没有报告 Rust 类型或业务逻辑错误。

## 根因修复与业务合同核对

四处格式差异已在当前工作树对应文件中修正，属于 hosted formatter 明确要求的格式调整。静态脚本对照 HEAD 与当前工作树的目标表达式/声明：session 地址解析、allocation bind 条件及 Linux/Windows 两个 FFI 声明共 4 个区域，非空白 token 顺序和参数类型一致；仅将可选尾随逗号归一化后比较。

同时核对了实际 session/relay 生命周期：TURN 的 Allocate/Refresh 与标准状态处理仍由固定 `turn 0.17.3` 上游实现；relay 凭据只授予有效的 accepted `media_session`，并受 session、双方 token、设备/账号状态和租约期限约束；周期 reconcile 会撤销失效授权，显式撤销会关闭登记的 allocation socket 并删除上游 allocation；socket close 会释放配额并唤醒接收循环。当前格式 diff 未改变这些行为。上述源码核对不代替 Linux/Windows 编译、测试或真实 TURN 运行。

当前 `Cargo.toml` 的 revision 与 Cargo.lock 不一致是新 SHA 的独立门禁前置项。此前留存的 lock-refresh artifact（run `46292414269`，SHA `23f05e47cd97454dadb94202aaa0d349e7a35dbb`）仍锁在 `acd6a02…`，不匹配当前 manifest。旧失败日志没有在含 `959f725…` manifest 的 SHA 上运行 lockfile job，因此本轮不改 Cargo.lock，也不把旧 SHA 的 lockfile success 写成当前 revision 已同步。

## 静态检查

- `python -B scripts/verify_server.py --static`：通过，输出 `{"static": "passed", "operations": 27, "sql_statements": 82, "source_files": 48}`。该入口静态解析 OpenAPI 操作映射、Rust/Python 文件合同、Python AST、TOML、迁移 SQL，并对 82 条 SQL 执行 SQLite `EXPLAIN`。
- 目标 Rust 区域 whitespace/token 对照：通过，4/4 区域保持相同非空白 token 顺序和签名参数。
- manifest、锁文件 TOML 解析及 revision 对照：解析通过，结果为 `manifest=959f725ab9547e41a704ad4ebacf94ab6ae60847`、`lock query=acd6a0291b26f33d301587065ccc170a17cc8417`、`lock precise=acd6a0291b26f33d301587065ccc170a17cc8417`、`matches=false`。
- `git diff --check -- Cargo.toml server/src/api/sessions.rs server/src/relay/socket.rs server/src/relay/udp.rs`：通过。
- task151、manifest、Rust 目标文件与 Cargo.lock 行尾检查：无 CRLF、无孤立 CR。最终报告写入后对报告一并复核。

没有执行 Cargo、Rustfmt、Rust 测试、构建、Clippy、服务、容器或应用。静态结果不表示类型编译或运行测试通过。

## 新 SHA hosted 接续

先让当前 `Cargo.toml` revision 进入将要验收的 `dev2` SHA，再在真正 GitHub-hosted 环境生成锁候选并审阅：

```bash
gh workflow run lock-refresh-control2.yml \
  --repo chenming0v0/Chenova-Onexus --ref dev2
gh run list --repo chenming0v0/Chenova-Onexus \
  --workflow lock-refresh-control2.yml --branch dev2 --limit 5
gh run view <run-id> --repo chenming0v0/Chenova-Onexus \
  --json databaseId,headSha,event,status,conclusion,jobs,url
gh run download <run-id> --repo chenming0v0/Chenova-Onexus \
  --name backend-lock-review-<head-sha>-<attempt> \
  --dir .local/control2-ci/onexus-lock-review-<run-id>
```

核对 artifact 的 `BUILD-INFO.json`、`Cargo.lock.diff` 和 `Cargo.lock`：head SHA 必须包含 manifest revision `959f725…`，Ornova lock source 的 `rev` query 与 precise commit 都必须等于该 revision。审阅后回填锁并形成新的 `dev2` SHA，再在 GitHub-hosted runner 运行完整 Rust workflow：

```bash
gh workflow run rust-control2.yml \
  --repo chenming0v0/Chenova-Onexus --ref dev2
```

该 workflow 应在 Linux 和 Windows 对同一新 SHA 执行 `cargo +1.100.1 fmt --all -- --check`、`python scripts/verify_server.py --static`、`cargo +1.100.1 test --locked --workspace`、`cargo +1.100.1 clippy --locked --workspace --all-targets`、`cargo +1.100.1 build --locked --release --workspace`、runtime、WebUI state 与打包门禁。Linux 还须完成真实 PTY 部署和隔离网络中的 aioice TURN 验收，包括 DATA、permission、1452/1453 边界、DF、撤销和 600 秒 allocation 自然到期。通过状态须依据该新 SHA 的 run/job 和 artifact 记录。

**状态：**旧 SHA 的 Rustfmt 阻断已由当前工作树排版差异修复；当前 manifest 的 hosted 锁刷新及 Linux/Windows hosted compile/test 均待包含这些改动和已审阅 Cargo.lock 的新 SHA。没有提交、推送或触发 workflow。
