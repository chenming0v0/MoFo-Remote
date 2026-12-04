# 400：392 修复后真实 HTTPS 证据核验

状态：核验完成。固定 run `46753006355` / attempt `1` 已终态 `success`；固定候选真实 HTTPS 九场景全部通过，来源、原始日志、artifact digest、ZIP CRC、内部清单、取消/撤销/重放/清理证据均已核实。未发现本任务范围内实际缺陷，无源码修改或提交。

## 实施前方案、owner、固定来源与写集

- Owner：当前独立执行会话 `codex-36bf2b37`；不派生或联系其他代理。
- 父仓 R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；本轮只写本报告，不提交父仓。
- Oreach 来源 O：`R/Chenova-Oreach`；固定候选 `807d3ba5a85971163fe15770aff35cdd938b21a2`，不随当前 checkout 变化。
- 固定 GitHub 来源：`chenming0v0/Chenova-Oreach`，PR Engine run `46753006355`，linux job `143020970162`；attempt、event SHA、source SHA、artifact ID/digest 与上传窗口以只读 API 核定。
- 本轮开始时 O 的 HEAD：`b4554d992c4d399736ee16eedf9a795c875abaa5`，工作树干净；指定 400 独占工作树尚不存在。无实际缺陷时只交证据。
- 原型 P：`C:/Users/HEI/Desktop/MoFo-Remote(3)`，只读；本次依据固定候选实际源码及云端证据。
- 已全文读取：400 任务、`control2/CLOUD-ONLY.md`、378 任务及报告、392 任务、两个 Python 入口的实际实现。`control2/reports/392*` 经含隐藏/忽略文件的路径检索不存在，392 说明以已读任务和固定提交实现核验。
- 临时材料仅写 `C:/Users/HEI/.fastctx/world/conversations/codex-36bf2b37/scratch`；下载的原 artifact 保持只读。

执行顺序：先核定固定源码与真实场景/断言/清理合同，再查询精确 run/attempt/job。若尚未终态，继续对应源码与证据合同审查并拉长状态查询间隔；终态后下载同次运行的 artifact 和必要日志，校验 source/event SHA 关系、ID、digest、ZIP CRC、内部文件清单、九场景逐项原始测试日志与 test-result.json。取消、撤销、重放、清理以实际源码断言和云端请求证据对应，不将绿色摘要当作通过证明。按源码核定实际 case 与断言数量，不预设“每场景 32 断言”。

若发现实际失败：先从精确日志或产物定位，排除旧 SHA 与已修复故障；在本报告补记实际触发与最小方案后，才从固定候选建立 `R/.temp/agent-worktrees/oreach-400-https`、分支 `codex/current-https-evidence-fix`。源码写集只允许 `engine/ci/control_plane_e2e.py`、`engine/ci/control_plane_e2e_evidence.py`、直接相关新纯 Python/mock 测试；必要时仅改 `engine/bindings/src/control_plane/tests/` 下本 HTTPS 测试的现实竞态。保留协议、断言门槛、次数、超时及所有失败结果。修改前后用临时 Python 模型/文件/mock 验证，精确路径 git add/commit --only，专业英文前缀中文提交与中文注释、UTF-8/LF。

CLOUD-ONLY：本机仅 Git/GitHub 只读取证、文件/hash/归档、静态解析与受控 Python/mock；不启动服务，不运行 Rust 编译/cargo/rustfmt、Node、Java/Gradle、媒体、浏览器、ADB 或应用。不 push/dispatch/cancel，不 clean/reset --hard/rm -rf。不重复 372 ticketed-punch 取证。

## 修改前 LF 与来源检查

`git diff --check` 通过；入口与证据模块 Git 属性均为 `text=auto eol=lf`。固定候选两文件均可严格 UTF-8 解码，无 CRLF 或孤立 CR，且与当前 checkout 的对应文件逐字节一致。本报告使用 UTF-8/LF。

| 固定候选文件 | SHA-256 | CRLF / 孤立 CR |
|---|---|---|
| `engine/ci/control_plane_e2e.py` | `0ea8f05f0b4a0bed1b5e9f7e04239e9b0a2bb81681c7c5f79ac71afb364d5be9` | 0 / 0 |
| `engine/ci/control_plane_e2e_evidence.py` | `0e5a1de75c96375396029037407f6ee5894047a84bad26d93759a6d23ca5906c` | 0 / 0 |

## 固定源码合同与本机受控验证

API 初次核定 run `46753006355` / attempt `1` / linux job `143020970162`，source head 为固定 `807d3ba5a85971163fe15770aff35cdd938b21a2`，GitHub 托管 `ubuntu-24.04`。初次查询时 HTTPS 步骤运行中。PR 列表嵌套 head 随后续提交变化，来源绑定使用运行自己的 head_sha 和后续 artifact 内的 event SHA、提交父链，不采用当前 PR head。

固定候选 `SCENARIOS` 为 3 个 Rust targets / 9 个精确测试；每次执行 `--exact --ignored --nocapture --test-threads=1`，单项时限 360 秒、整组 1800 秒、构建 900 秒。证据函数要求一次 running 1 test、精确测试名、一个成功汇总（1 passed / 0 failed / 0 ignored / 0 measured）、退出 0 且 panic 0。其他测试被 exact 过滤的计数不等于跳过。

静态直接断言位置（只统计各测试函数体内 assert!/assert_eq!/assert_ne!，不把共享函数、unwrap、循环次数混入）：

| 场景 | 直接断言位置数 | 主要验收 |
|---|---:|---|
| 注册、批准、mTLS、probe、撤销、profile 隔离 | 34 | 拒绝与待批准取消、幂等批准、双方身份与会话、主机就绪、双向 probe、真实时间续租、设备撤销、旧 route 拒绝、另一 profile 隔离 |
| 媒体授权、唯一读者、流和 DATAGRAM、管理器清理 | 24 | 明确授权、错误 revision/peer 拒绝、双向传输、关闭、取消、route 只关闭一次、旧批准不可恢复 |
| 媒体拒绝与设备撤销 | 4 | 诊断不可升级、两类拒绝、双方租约撤销 |
| profile logout | 1 | 本地与远端保留租约撤销 |
| 控制面失联到期 | 6 | 真实期限后引用失效、取消、恢复后仍不得复活 |
| 双方续租与后端撤销 | 13 | 超过初始 120 秒、同代已提交 PUT 重放、固定协调/最大期限、双向流、后端撤销 |
| 单方不可替另一方续租 | 6 | 一方代数前进、另一方保持 0、共同期限不延长、到期失效 |
| 诊断固定期限 | 5 | 不升级媒体、不发送媒体续租、固定到期 |
| 主动停止清理 | 3 | 本地先撤销、真实 DELETE、后端关闭、之后 32 秒无新 PUT、引用不恢复 |

共 96 个直接断言位置，另有共享辅助函数、结果 unwrap 和重复循环检查。任务中的“每项 32 断言”与固定源码不一致；这里按实际源码及单项测试结果验收，不编造动态断言总数。

`verify_400_contract.py` 在 scratch 执行 19 项纯文件/静态/mock 检查，0 失败、0 错误、0 跳过。审计钩子阻断 socket 与实际子进程，违规事件 0。覆盖动态加载修复、精确计数/错名/非零/超时/跳过/重复汇总、panic 去敏、两套后端/代理在成功和失败时清理、清理异常不得返回 passed、terminate 超时后的 kill/wait、同代重放/单方阻断/失联/先 DELETE 后 GET。源码时限和云端门禁静态核对通过。本节为受控验证；真实 HTTPS 结果见后文云端原产物核验。

## 源码下载与原始证据保全

已通过 GitHub contents API 按固定 `807d3ba5a85971163fe15770aff35cdd938b21a2` 下载 10 个直接相关文件：两个 Python 入口、三个 Rust 测试入口、两个共享支持文件、relay 实际动态加载入口及其回归、Engine workflow。逐项验证 Git blob SHA（带 blob 长度头）和 SHA-256，全部与固定本地 Git 对象字节一致。清单为 scratch 中 `400-downloaded-source-check.json`。

观察程序只读固定 attempt，每三分钟查询运行、jobs 与 artifact 列表；控制面 artifact 出现后保存原 ZIP，先核对 API size/digest 与 run/head，再做 ZIP CRC、文件清单和内部报告检查。Linux job 终态后保存原日志，仅抽取白名单来源字段及上传 ID/digest。原始日志和请求数据不粘贴到报告；公开证据仅保留摘要、计数和匿名化路径。

## 真实云端产物、来源与逐项测试

- 固定 source：`807d3ba5a85971163fe15770aff35cdd938b21a2`。
- PR 实际 event/checkout merge：`3e5054770041087be16147e9eed2a2fc7676b65d`；GitHub commit API 核定父提交为 `79cebcf1763058a877c4a862f7e2fc867ead072e`、固定 source `807d3ba5a85971163fe15770aff35cdd938b21a2`。
- event 与 source 的完整 tree 均为 `cb302e9946e92b2b91a1be245bf1888b75082a06`，整树相同。
- [固定 run](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46753006355)，attempt `1`；[Linux job](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46753006355/job/143020970162)。
- HTTPS 步骤于 `2026-12-01T21:59:21Z` 开始、`22:09:30Z` 成功结束；内部整组计时 `608.515` 秒。
- [原控制面 artifact](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46753006355/artifacts/15545750724)：ID `15545750724`，名称 `engine-control-plane-validation`，53911 bytes。
- ZIP SHA-256：`cf2512bd19610cf1bf424eb78b65873c149a3407c5e87798243899f06aa04462`；运行列表 API、独立 artifact API 与下载字节摘要一致。
- artifact 创建于 `2026-12-01T22:09:31Z`，落在同 attempt 上传步骤 `22:09:30Z`–`22:09:31Z` 内；内部报告 run_id/attempt/event SHA 对应同次运行。
- 固定 Onexus：`012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`；云端后端二进制 SHA-256 `64539dd918608522b939afa5cd6a4b13500b8a711213a6311446be8c5153e19a`。
- ZIP 共 69 个文件，CRC 全部通过、无重复文件名。HTTPS 子目录应有的 56 文件全部存在且无额外文件：根报告/构建日志 2 个，九场景各 6 个。另 13 文件为同次 relay 产物。
- 同 artifact 的 relay 报告为 3 场景 passed，三份原始 test.log 重新核验均为精确一个指定测试成功、零失败/忽略/panic；source/event/run/backend/二进制均与 HTTPS 相同，确认 392 修复的实际动态加载路径已运行完成；未下载 ticketed-punch 产物或重复 372 取证。

每项原始 Rust 日志均为恰好 `running 1 test`、精确测试名、`1 passed; 0 failed; 0 ignored; 0 measured`、退出码 0、panic 0。重新调用固定候选证据函数所得结果与各 `test-result.json`、总报告内 `test_evidence` 三方一致，九项原始日志 SHA-256 全部对应。媒体 target 日志的 `3 filtered out` 是同 target 其他测试被 `--exact` 排除，指定场景仍实际执行。

| 精确场景名 | Rust 秒数 | HTTPS 请求数 | 日志/单项/总报告 |
|---|---:|---:|---|
| `real_https_two_engines_register_approve_mtls_probe_revoke_and_isolate` | 32.04 | 88 | passed / 一致 |
| `media_grant_offer_unique_readers_stream_datagram_close_and_manager_cleanup` | 4.88 | 50 | passed / 一致 |
| `media_rejection_diagnostic_approval_cannot_upgrade_and_device_revoke` | 12.88 | 67 | passed / 一致 |
| `media_profile_logout_revokes_retained_transport` | 4.82 | 40 | passed / 一致 |
| `media_authorization_expires_when_control_plane_is_unreachable` | 121.50 | 136 | passed / 一致 |
| `media_both_renew_beyond_initial_window_then_backend_revokes` | 144.88 | 160 | passed / 一致 |
| `media_one_side_cannot_renew_for_the_other` | 119.70 | 155 | passed / 一致 |
| `diagnostic_stays_fixed_and_never_sends_media_lease` | 119.61 | 106 | passed / 一致 |
| `media_stop_revokes_locally_and_deletes_backend_lease` | 36.68 | 57 | passed / 一致 |

## 取消、撤销、重放与清理的真实证据

九场景共 859 条 HTTPS 请求记录；下列计数从原 JSONL 只读计算，路径已去除会话及设备标识。

1. **拒绝、取消与批准隔离**：首场景有三个独立会话，按顺序分别为拒绝（reject 200）、待批准取消（close 200、无 accept、无候选发布）、明确批准（同一会话两次 accept 200、双方共两次 candidates PUT 200）。批准后发生设备 DELETE 204。固定测试中的取消小于 1 秒、取消结果为 cancelled、双方会话/公钥/mTLS身份、双向 probe、旧 route 拒绝及另一 profile 隔离断言全部实际通过。
2. **同代重放及续租**：双向续租场景有 14 次成功媒体 lease PUT；同一设备/会话的 generation 1 恰有两次成功提交，两次 initiator_expires_at 相同，中间存在被代理阻断的 GET 503，符合“后端已提交但响应丢失，再按同代重放”的原注入逻辑。双方最终代数分别到 6 和 7；coordination_expires_at 与 max_expires_at 均保持唯一固定值；四份超过协调窗口的真实 GET 快照不含 admission/candidates。后端注入 DELETE 成功，原测试验证双方引用和 DATAGRAM 权限撤销。
3. **单方续租**：成功媒体 lease PUT 5 次，被阻断 19 次；initiator_generation 到 5、target_generation 始终 0，共同 expires_at 未延长；到期后的租约、引用和 DATAGRAM 拒绝断言通过。
4. **失联及诊断期限**：失联场景有 98 次受控阻断请求，其中媒体 lease PUT 38 次，真实测试运行 121.50 秒并完成失效/恢复后不复活断言。诊断场景媒体 lease PUT 为 0，批准后观察到的 expires_at 保持不变、media_lease 始终缺失，实际运行 119.61 秒并验证固定到期。
5. **主动停止及媒体清理**：停止场景两次媒体 lease DELETE 均为 200，此后媒体 lease PUT 为 0；固定源码在清理后观察 32 秒，真实单项运行 36.68 秒并通过 PUT 数量不增加、保留引用不恢复断言。device lease 与 session media lease 分别统计，后台设备监听续租不会被误判为媒体复活。媒体管理器场景的唯一读者、双向流/DATAGRAM、取消、route 只关闭一次与旧批准不可恢复均实际通过。
6. **进程与代理清理**：每场景总报告的 passed 由 `run_scenario` 离开 ExitStack 后才返回；固定源码会对两套代理执行 shutdown/server_close，对两套真实后端 terminate/wait，超时则 kill/wait。九项全部返回 passed、18 份后端日志齐全、九份 fault.json 均恢复 `{}`，结合已实际通过的 Rust shutdown/manager.shutdown 路径，确认本轮清理合同完成。19 项 mock 对失败、超时和清理异常的验证另列在前文。

本轮产物定义的媒体部分使用受控 offer/route fixture，真实执行 HTTPS、mTLS、流和 DATAGRAM；报告中的 `media_presented=false`、`input_feedback_verified=false` 保持原值，未将这些场景记为画面或输入反馈验收。

## 本轮改动状态

没有实际失败需要修复。源码、workflow、后端固定版本和通过门槛均无本轮修改；未建立修复工作树，无源码 commit。父仓写入仅本报告，所有下载、静态/mock脚本、原档案与脱敏校验 JSON 位于本会话 scratch。

## Linux 终态与上传日志复核

Linux job 于 `2026-12-01T22:13:18Z` 以 success 结束。原始 job 日志 201701 bytes，SHA-256 `d37636a4c70060a635b740166a1b08fcc182ad8a9bbeeb0d5a93bc3f0f733e55`。

按日志中两个 checkout 的 `git log -1 --format=%H` 输出核定 Oreach 实际 merge 为 `3e5054770041087be16147e9eed2a2fc7676b65d`、Onexus 为固定 `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`。上传日志的 artifact ID `15545750724` 和 ZIP digest 均与 API 及实下载匹配。静态/格式检查、relay、UDP/HTTPS integration、Clippy、指定 HTTPS 九场景及证据上传步骤均 success；后续 Linux 构建、绑定生成与 smoke 步骤也已结束，job 成功。

## 可复核材料

临时材料根目录：`C:/Users/HEI/.fastctx/world/conversations/codex-36bf2b37/scratch`。下表列原档案和去敏结果的摘要；完整 ZIP 内部 69 文件的路径/大小/CRC/SHA-256 保存在 `400-archive-manifest.json`。

| 文件 | SHA-256 |
|---|---|
| `artifact-15545750724.zip` | `cf2512bd19610cf1bf424eb78b65873c149a3407c5e87798243899f06aa04462` |
| `linux-job.log` | `d37636a4c70060a635b740166a1b08fcc182ad8a9bbeeb0d5a93bc3f0f733e55` |
| `400-downloaded-source-check.json` | `70b574da7b4716908d95d3f29cab1ef807e77921bd3eef8057b3294aae16a3a6` |
| `400-source-run-binding.json` | `df6e88b8a914efa9a77609cbc4e9deac70d20fdf18f59eda1a0599719e1260e1` |
| `400-archive-manifest.json` | `b949055eccc6893b3b5ebf927c54dc8ff0bd04f5fe825fe367b65156256704a9` |
| `400-real-artifact-check.json` | `9fa15bb09131aba8b85e427c6a2b75682d11bd0e2369d057bbd1f5fe107967a3` |
| `400-real-semantic-check.json` | `a74cbd24d6dbd57f5d7c2dadba4f46b66dceda2c03a42cabcc38d889d9c97d15` |
| `400-linux-log-check.json` | `6d45e9ec89434a045f2bca80526eaefe59287fd3ced763faeeaa42543a36b6d2` |
| `400-relay-import-check.json` | `73bc91a0eae0c696670113de4fce2a208caa4aa1fa033c662362fa4549fa7680` |
| `400-contract-results.json` | `9ee84bef7d51731118b8dc9b448b87ea3fed678d7e10e9be55d3f8b3c363bd1c` |
| `verify_400_contract.py` | `f29672e6d9f8f36e56a6748200cf993444fe77bf545f9f0d328314d652d47474` |
| `inspect_400_artifact.py` | `67ea601886cf4198bb96ec35cdba430f5554c9c9e5b8d0aaac12c774191b2a71` |
| `verify_400_semantics.py` | `72a642a2d785cbff53500c11a69ab602ce67a5bdd912c34c966d9849fd029327` |
| `bind_400_sources.py` | `917a9ea6c6319895a59aec638e59e7b34f74ff399fd7cd1c7576e86fa79ca59f` |

复验入口（均只在 scratch 中读文件/做静态或受控 mock）：

```bash
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-36bf2b37/scratch/verify_400_contract.py"
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-36bf2b37/scratch/inspect_400_artifact.py"
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-36bf2b37/scratch/verify_400_semantics.py"
```

`bind_400_sources.py` 额外使用 GitHub GET API 复核固定 event 提交与 artifact 元数据，不执行远端工作流操作。

## 固定 run 最终状态与交付

固定 attempt 于观察时间 `20261201T222959Z` 已为 `completed / success`；run API updated_at 为 `2026-12-01T22:27:52Z`。

| Job | ID | 终态 | 完成时间（UTC） |
|---|---:|---|---|
| branch-policy | 143020913394 | success | 2026-12-01T21:48:56Z |
| linux | 143020970162 | success | 2026-12-01T22:13:18Z |
| ticketed-punch | 143020970218 | success | 2026-12-01T21:53:58Z |
| android | 143036580964 | success | 2026-12-01T22:18:10Z |
| windows | 143036581104 | success | 2026-12-01T22:27:51Z |

本任务的真实 HTTPS 九场景证据无剩余待验项。其余 job 的上表状态取自同一固定 attempt API；本轮详细产物验收对象为指定 HTTPS 九场景。代码改动与新提交均为无，父仓仅写本报告。全程未派生/联系代理、未 push/dispatch/cancel、未运行本机服务或应用编译/媒体；原 artifact 只读，使用 UTF-8/LF，未使用 clean/reset --hard/rm -rf。
