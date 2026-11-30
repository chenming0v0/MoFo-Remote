# 任务 167：Onexus hosted readiness 与新 SHA gate 矩阵

审查日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；仓库：`Chenova-Onexus`，分支 `dev2`。

## 结论

Onexus 当前已提交 HEAD/远端 `dev2`/PR #4 head 均为 `97058ed969eab0efbcc10774d03eb8497d57fac6`。工作树仅有四个未暂存改动：`Cargo.toml` 中 Ornova pin 从 `acd6a029…` 改到 `959f725…`，以及旧 hosted Rustfmt 明确要求的三处排版修复。没有 staged 或 Onexus 子仓未跟踪文件；四处 diff 与 task151 范围一致。

现在**不能刷新并验收 Onexus 锁**：GitHub Ornova `dev2` 已推进到 `b50112fb01e8b8603db53e4238974e840841b1ea`，但该 SHA 的 hosted run [46353821108](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46353821108) attempt 1 为 failure，API 没有 jobs，日志端点返回 `log not found`。本报告不把它当作可用依赖 SHA。父流程须先取得全部 protocol gate 成功的 Ornova SHA `O`，再把 Onexus manifest 和 lock 都固定到 `O`。

当前 `Cargo.toml:32` 的 query revision 是 `959f725ab9547e41a704ad4ebacf94ab6ae60847`；`Cargo.lock:1388-1390` 的 Ornova `source` 同时记录 query=`acd6a0291b26f33d301587065ccc170a17cc8417` 和 precise=`acd6a0291b26f33d301587065ccc170a17cc8417`。manifest、query、precise 三者不一致。旧 SHA 的 lockfile job 成功只覆盖当时已提交的旧 manifest/lock，不能满足此项新 SHA 前置条件。

旧 Rust run 的失败与 task151 一致：PR [46294198647](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294198647) 和 push [46294192769](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294192769)，均为 SHA `97058ed…`、attempt 1；Linux 与 Windows 都在 `Check source and contract` 的 `cargo +1.100.1 fmt --all -- --check` 因 `sessions.rs:284`、`socket.rs:185`、`udp.rs:18,84` 失败。Rust test、Clippy、build、HTTPS/UDP、Linux PTY/TURN 与打包步骤均 skipped。当前三处源文件 diff 正好覆盖这些日志位置，task151 的 4/4 token/参数静态比较确认非空白 token 顺序与 FFI 参数类型未变；实际 formatter 与 Linux/Windows 编译仍须由 hosted gate 证明。

OpenAPI/API 静态核对通过：`python -B scripts/verify_openapi.py` 报告“21 路径 / 27 操作”且根契约、CF router、派生 JSON、WebUI operations 与副本同步；`python -B scripts/verify_server.py --static` 输出 `{"static":"passed","operations":27,"sql_statements":82,"source_files":48}`。OpenAPI 与 `webui/openapi.yaml` SHA-256 均为 `2b3b2ad115fb29c3461b00d3c775b2df6471d01c07ab6e5c0a61d2db00232deb`。

媒体授权合同仍与 CF/Rust 实现相符：创建时固定 `diagnostic_echo` 或 `media_session`；接受媒体会话必须显式确认同一 grant；媒体租约按两端设备分别续租、每端最多 120 秒并受 8 小时绝对上限约束；续租/撤销都不能把诊断会话升级为媒体。relay 凭据仅给有效的已批准媒体会话参与设备，CF 公益实现按合同返回 `422 RELAY_UNAVAILABLE`，Rust 在启用 relay 时执行服务端签发；两者行为由 OpenAPI 实例能力区分。Rust API 路由和 CF OpenAPI 路由都是 27 操作。

未发现自制密码握手。OpenAPI 声明只用 HTTPS，HTTP 仅交换身份公钥/候选；`admission_secret` 只作短时准入，不派生数据面密钥，设备间握手由 Ornova 的标准 QUIC/TLS 1.3 与 X.509 身份完成。账号密码通过 HTTPS API 提交，Rust/CF 分别用 Argon2id 与 scrypt 做服务端密码存储校验；这属于后端存储实现细节，不改变客户端密码 wire schema，也不是客户端自制握手。

## GitHub 旧 SHA 证据与不可误用结果

| Run | SHA / attempt | 真实结果 | 可用于本任务的结论 |
|---|---|---|---|
| [Rust PR 46294198647](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294198647) | `97058ed…` / 1 | branch-policy、lockfile 成功；Linux/Windows Rustfmt 失败，后续步骤跳过 | 仅证明旧 SHA 的格式检查阻断；不证明 dirty 修复已编译，也不证明新 pin 的锁有效。 |
| [Rust push 46294192769](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294192769) | `97058ed…` / 1 | 与 PR run 相同，Linux/Windows Rustfmt 失败 | 同上；同 SHA 的重复触发不是新 SHA 证据。 |
| [CF PR 46294198719](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294198719) | `97058ed…` / 1 | branch-policy、verify-package 成功 | 旧 SHA 的 CF 包检查成功；不涵盖后续 dirty diff。 |
| [CF push 46294192774](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46294192774) | `97058ed…` / 1 | 成功 | 仍是旧 SHA 的 CF 结果。 |
| [lock-refresh 46292414269](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46292414269) | `23f05e47cd97454dadb94202aaa0d349e7a35dbb` / 1 | artifact `backend-lock-review-23f05e47cd97454dadb94202aaa0d349e7a35dbb-1` 可下载 | 已下载并核验 `BUILD-INFO.json` 与 `Cargo.lock`；BUILD-INFO 绑定 SHA `23f05e4…`、run `46292414269`、attempt 1，候选锁 SHA-256=`122b12b495185b2ba5082e38ed1c7749befc1a1619f02026fa209af20978492b`，文件摘要与记录相符；Ornova query/precise 都是 `acd6a02…`。只可作为旧锁样本，不能用于 `959f725…` 或未来 `O`。 |
| [新 Ornova run 46353821108](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46353821108) | `b50112fb01e8b8603db53e4238974e840841b1ea` / 1 | conclusion=failure；jobs 数组为空，日志不可取得 | 该 SHA 尚非通过 gate 的依赖基线；失败原因待父流程取得可读 evidence。 |

`97058ed…` Rust run 上传的 `onexus-Cargo-lock` 也绑定旧 SHA；不能把该 artifact 或成功的旧 lockfile job误读成当前 dirty `959f725…` pin 的 lock-refresh 结果。PR #4 仍是 `dev2 → main2`、head=`97058ed…`、base=`2f15baec79dd24fd09da1d54b7b9103e63fb5421`；strict required check 为 `branch-policy`。当前无包含本地差异的新 Onexus SHA/run。

## Ornova pin 与 lock-refresh 精确审核步骤

Onexus 的固定 Ornova 引用只有两处：

- `Chenova-Onexus/Cargo.toml:32`：workspace dependency 的 `rev = "…"`。
- `Chenova-Onexus/Cargo.lock:1388-1390`：`ornova` package 的 source URL 中 `?rev=…#…`；前者是 query revision，`#` 后是 Cargo precise commit。

Onexus workflow 没有其它硬编码 Ornova SHA。lock-refresh 工作流名为 `Refresh backend lock control2`，push `dev2/main2` 且 Cargo manifest/自身 workflow 路径变化时自动运行，也支持 `workflow_dispatch`。它没有自定义 inputs；手动运行唯一选择是 `--ref dev2`。job 执行 `cargo +1.100.1 update --workspace`、`cargo +1.100.1 metadata --locked`，并上传 `BUILD-INFO.json`、`Cargo.lock.diff`、候选 `Cargo.lock` 和 metadata。artifact 名为 `backend-lock-review-${GITHUB_SHA}-${GITHUB_RUN_ATTEMPT}`；BUILD-INFO 记录 `GITHUB_SHA`、`GITHUB_REF`、`GITHUB_RUN_ID`、`GITHUB_RUN_ATTEMPT` 与候选锁 SHA-256。

父流程取得成功 Ornova revision `O` 并更新 Onexus `Cargo.toml:32` 后，将该 manifest 提交到 `dev2` 得到 `ONEXUS_MANIFEST_SHA=M`。随后可由 push 自动触发，或在授权的集成阶段手动调用（本任务没有执行）：

```bash
gh workflow run lock-refresh-control2.yml \
  --repo chenming0v0/Chenova-Onexus --ref dev2
gh run list --repo chenming0v0/Chenova-Onexus \
  --workflow lock-refresh-control2.yml --branch dev2 --limit 5
gh api repos/chenming0v0/Chenova-Onexus/actions/runs/$LOCK_RUN_ID \
  --jq '{id,head_sha,run_attempt,event,status,conclusion,html_url}'
gh run download "$LOCK_RUN_ID" --repo chenming0v0/Chenova-Onexus \
  --name "backend-lock-review-$ONEXUS_MANIFEST_SHA-$LOCK_ATTEMPT" \
  --dir ".local/control2-ci/onexus-lock-review-$LOCK_RUN_ID"
```

审核时逐项要求：run `head_sha == M`、`GITHUB_SHA == M`、ref=`refs/heads/dev2`、BUILD-INFO run ID/attempt 等于 GitHub run 元数据；候选 `Cargo.lock` 内 Ornova source 必须精确为 `?rev=O#O`，即 query 与 precise 均等于已通过 protocol gate 的 Ornova SHA `O`；复核 Cargo.lock.diff、metadata 与 `lock_sha256` 后才回填并提交。回填后 Onexus 新 SHA 为 `N`。Rust 的 lockfile job使用 `cargo metadata --locked`，所以应在回填后的 `N` 上运行，不能提前拿过期 lock 启动完整 Rust gate。

## 新 SHA gate 矩阵

| 阶段 | 固定 SHA / 事件 | workflow 与 job 依赖 | 通过条件与产物核对 |
|---|---|---|---|
| 0. Ornova 前置 | 先处理当前失败的 `b50112f…`；选定完整 protocol gate 通过的 `O` | Ornova `protocol-control2.yml`：branch-policy、lock/source、Linux fmt/tests/clippy/build、Windows/Android build、TURN relay 与最终 gate | 成功 run 的 head SHA 必须为 `O`；所有目标 job 成功，TURN/边界及脱敏 evidence 与同一 run/attempt 绑定。run `46353821108` 不满足。 |
| 1. Onexus pin + 候选锁 | manifest commit `M`，锁刷新 artifact 绑定 `M` 和 attempt `A` | `lock-refresh-control2.yml` 的 lock job | manifest、Ornova query、precise 三者都等于 `O`；审核 artifact/build-info/diff/metadata/hash 后才回填 `Cargo.lock`。 |
| 2. Onexus Rust Linux/Windows | 回填后最终 Onexus commit `N` | `rust-control2.yml`：`branch-policy → lockfile → build`；build matrix `ubuntu-24.04/x86_64-unknown-linux-gnu` 与 `windows-2022/x86_64-pc-windows-msvc` | 两端均通过 Rustfmt、OpenAPI/server static、`test --locked`、Clippy、release build、真实 HTTPS/UDP、WebUI state 与打包；Linux 另须 PTY 部署、隔离 hosted network TURN 全部成功。两平台与产物 `headSha` 均为 `N`，核对 run ID/attempt 和 release/source artifact。 |
| 3. Onexus CF | 同一最终 SHA `N` | `cf-control2.yml`：`branch-policy → verify-package` | npm lock/ci、`verify_openapi.py`、OpenAPI validator/Redocly、Worker types/contract/typecheck、workerd+D1 runtime、dry-run build 与 package/artifact 全成功；run `headSha=N`。 |
| 4. PR required check | PR #4 更新至最终 `dev2` head `N`，base `main2` | `dev2 → main2` PR 的 strict `branch-policy` | required check `branch-policy` 成功，Rust/CF 必需 gate 仍绑定同一最终 head `N` 后才可由集成流程推进。 |

实际依赖顺序为：Ornova 成功 SHA `O` → Onexus manifest SHA `M` 的 lock-refresh artifact → 审核并提交锁形成 `N` → `N` 上 Rust Linux/Windows 与 CF hosted gate → 同一 `N` 的 PR branch-policy。Ornova 成功 SHA 未出现前，`O/M/N` 尚不可填写为验收 SHA；不要把旧 `959f725…` 本地 pin 或任何 `97058ed…` / `23f05e4…` 成功旁路结果当作替代。

## 本地只读复核记录

- 临时核验脚本：`.local/control2-ci/readiness167/verify_readiness.py`；输出 `.local/control2-ci/readiness167/static-audit.json`。通过的断言覆盖当前分支/HEAD、准确 dirty 路径、无 staged 变更、`git diff --check`、manifest 与 lock source、工作流 artifact/依赖串接、目标文件 LF 和 OpenAPI/WebUI 字节一致。输出状态 `blocked_pending_hosted_lock_refresh` 与当前精确 query/precise 值一致。
- OpenAPI：`python -B scripts/verify_openapi.py` 通过。
- Rust server 静态检查：`python -B scripts/verify_server.py --static` 通过，27 operations、82 SQL statements、48 source files。
- 所检查的 workflow、manifest、lock、OpenAPI 投影和三处 Rust 文件均为 LF；无全文件 CRLF 污染。`git diff --check` 通过。
- 没有执行 Cargo/Rustfmt/Node、服务、应用或构建；没有 dispatch、提交或推送，没有读取 secret 值。真实编译、Rust tests/Clippy、Linux TURN 和 CF workerd 结果都以表中未来新 SHA hosted run 为准。
