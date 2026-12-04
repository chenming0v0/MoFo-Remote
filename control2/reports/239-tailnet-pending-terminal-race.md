# 239：Tailnet 待批准会话终态竞态修复

已提交到 Chenova-Oreach 本地 `dev`：`f572cb8af89e2f1356ed550379995a2c807578a8`（`fix: 修复 Tailnet 待批准会话终态竞态`），未推送。代码、回归与云端执行接线均已完成，Rust 编译和真实 tsnet 运行等待主代理推送后验收。

## 根因与证据

失败来源为 Oreach `6a9db6da5e24bb4b289f57901190b2ba160a7726`、transport run `46634074440`、job `142596106852`。`tailnet_pending_expires_and_never_revives` 在 70011ms 时观察到 host=`closed/transport_closed/revision=2`、client=`expired/authorization_expired/revision=2`。

1. `engine/core/src/tailnet_media/wire.rs` 的 `Reader::exact` 在读取到 EOF 时返回 `transport_closed`，没有设置 `Channel::stopped`。
2. `handshake.rs` 的 host/client 待批准循环将此错误返回给外层 `Session::fail`。旧 `fail` 无条件请求 `Closed`，没有经过旧提交 `160263c` 在 `check()` 中加入的 Pending→Expired 分支。
3. `terminate` 保护已有终态不再变化，所以一旦 `Closed` 先落地，后续到期检查或70秒轮询都不能纠正。
4. 旧 `fail` 还在第一个锁区间写 `error`，第二个锁区间才写 `phase/revision`。若到期检查插入其间，会留下 `expired/transport_closed`，同样不符合终态含义。

失败 artifact 的7份 consent 证据与139份来源归档条目已逐项核验 SHA256；修改前8个 tailnet_media 源模块、原审批测试及支持文件均与失败 SHA 的 Git blob 相同，全部使用 LF。证据中的 `expires_at` 由查询时刻和剩余 TTL 计算，根因判断依据是上述实际错误路径和终态写入顺序。

## 修改内容

本次提交严格包含5个文件，路径均以 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/` 为根：

| 文件 | 改动 |
| --- | --- |
| `engine/core/src/tailnet_media/session.rs` | `check` 在持有状态锁时完成检查及终态更新；`fail` 与 `terminate` 复用统一状态写入，释放锁后取消通道。 |
| `engine/core/src/tailnet_media/session/terminal.rs` | 新增137行私有模块，集中写入 phase/error/revision；包含6项 Rust 回归。 |
| `engine/core/tests/tailnet_media_faults.rs` | 新增真实 tsnet TCP FIN 回归：Pending EOF 必须过期，Accepted EOF 必须保持传输关闭，并检查错误码和修订。 |
| `engine/core/tests/support/tailnet_media.rs` | 到期等待要求 host/client 都是 expired，且都是 authorization_expired、revision=2。 |
| `tests/media/transport/tailnet_media_cloud.py` | 在集成测试前执行6项 lib 定向回归；核验实际测试名称与数量；加入 FIN 回归及4份相关源文件哈希。 |

语义保留：Pending 的 EOF/连接关闭使待批准授权失效，归为 Expired；Accepted/Active 的连接失败保持 Closed 和原错误码。Rejected、Cancelled、Expired、Closed 已落地后均不可被迟到回调改写。身份变更和非法帧保留原错误。原生产60秒审批窗口及70秒等待未缩短。

## 本机静态验证

- `python -B engine/ci/check_static.py`：401个文件通过 UTF-8/LF、TOML、Python AST、绑定配置及上游来源检查。
- `git diff --check`、暂存区 `git diff --cached --check` 通过。
- Python 源码锚点重放检查了旧版两次加锁和新版一次加锁的实际代码，并枚举锁区间顺序：

| 调度顺序 | 旧版结果 | 修复后结果 |
| --- | --- | --- |
| EOF先完成，然后到期检查 | closed / transport_closed / 2 | expired / authorization_expired / 2 |
| 旧fail先写错误，到期检查插入，再请求Closed | expired / transport_closed / 2 | phase/error/revision在同一锁区间写入，不再提供此插入点 |
| 到期检查先完成，然后EOF | expired / authorization_expired / 2 | expired / authorization_expired / 2 |

- 31项状态语义组合重放通过：包含Pending、Accepted、Active、四种关闭/取消错误码、明确终态和身份/协议错误。
- 新增6项 Rust 测试名称与云端清单精确一致；4个集成测试目标的实际源码测试名与 REQUIRED 集合一致。
- 云端结果校验函数的2个正常文本夹具、4个拒绝夹具通过。只提取纯文本函数和常量执行，没有导入或执行云端入口。
- 146项 artifact 哈希核验通过。

复查脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-12dee2ec/scratch/239-replay.py`。
完整输出：`C:/Users/HEI/.fastctx/world/conversations/codex-12dee2ec/scratch/239-replay.json`，包含新文件 SHA256。

以上是源码和调度模型验证；本机没有运行 Rust、rustfmt、tsnet 或媒体测试。

## 云端验收与主代理接续

主代理推送包含 `f572cb8` 的 `dev` 后，既有 `media-transport-control2` 的 Tailnet 入口会自动执行：

1. `cargo +1.100.1 test --locked --manifest-path engine/Cargo.toml -p oreach-core --lib tailnet_media::session::terminal::tests:: -- --show-output --test-threads=1`，必须6项实际通过。lib命令有明确名称过滤；原集成测试仍禁止过滤、跳过或数量减少。
2. 原有真实双节点 `tailnet_media_consent`，包括未缩短的60秒到期、70秒等待及65秒活跃续租。到期证据必须双端 `expired/authorization_expired/revision=2`。
3. `tailnet_media_faults` 必须5项实际通过，其中新 `tailnet_pending_and_accepted_eof_keep_distinct_terminal_states` 输出两种终态证据；另外两个目标保持既有严格门禁。
4. 检查 `tailnet-terminal-regressions.log`、`tailnet_media_consent.log`、`tailnet_media_faults.log` 及 `result.json` 的提交SHA和新源码摘要，再确认云端修复有效。

本任务不需要修改独占范围外模块。workflow、decoder、ABI、UI、manifest/lock 未被本次提交修改；UI WIP 保留。本轮没有推送、清理或重置仓库，也没有调用或联系子代理。
