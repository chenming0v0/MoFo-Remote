# 434：真实双 tsnet 流切换控制与撤销云端验收

状态：本任务真实双tsnet控制与九阶段撤销验收通过。最终固定SHA `025c1829d2667864a036f779166c7e07308c7f2a`，独立分支 `codex/stream-tailnet-cloud` 与远端一致，指定工作树干净。最终运行 [46775947774 / attempt 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46775947774)，真正GitHub hosted ubuntu-24.04、Rust1.100.1、Go1.27.1。

## 执行前方案

- 独立执行，不派生或联系其他代理。已全文读取434任务、CLOUD-ONLY、430核心报告、424 route/client报告；压缩后重读434任务。
- 唯一源码工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-434-stream-tailnet`；分支 `codex/stream-tailnet-cloud`。
- 核定完整基线：`a8f389a9e38844d5548b498041080cddf6497c4d`。动代码前工作树干净、`git diff --check`通过；入口、九阶段方法、共用夹具和参考workflow均为index/worktree LF，无CRLF差异。
- 临时验证、GitHub API原文、ZIP与日志统一保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch`。

1. 在原 `tailnet_media_cloud.py` 生命周期内接通 `media_stream_wire` 的精确方法 `tailnet_server_first_profile_and_revocation_at_stream_stages`。编译可提前，实际执行必须位于testcontrol ready、tsnet动态库和认证环境已设置之后、stop之前；使用 `--include-ignored --exact`，核对完整方法名及1 passed/0 failed/0 ignored/3 filtered。
2. 保留原终止6项、批准4项、控制1项、故障5项、六通道传输2项及其权限、计数、截止。另执行原3个普通wire方法，严格核3 passed/0 failed/0 ignored/1 filtered；九阶段序列 `[1,9,2,3,4,5,6,7,8]`及断言不削减。
3. 添加小型纯证据校验模块及静态/内存反例，收紧实际方法、唯一汇总、失败/ignored/filtered检查。源码清单覆盖本次manager、核心控制/合同/依赖、tsnet桥与testcontrol源码，并在云端核Git blob和SHA256。
4. 新专用workflow采用真正hosted ubuntu-24.04、Rust1.100.1、Go1.27.1和原固定Action SHA，仅只读权限；允许dev/main、同仓dev→main PR及精确独立分支。禁止自动取消运行。只push本分支；先核精确SHA已有运行，再按需要dispatch此workflow。
5. 云端真实失败先全文读取相关原始日志，再按独占写集修复。只有证据确认夹具问题才修改九阶段方法或其专属helper；若需格式修复，核云端原始diff来源后回填。最终绑定SHA/run/attempt/jobs/artifact API digest/CRC/实际Git blob。
6. 精确add和commit --only，提交标题英文前缀+中文、详细专业中文正文。最终工作树干净，完整提交、改动路径、方法清单、原ZIP/log路径及接口delta写入本报告和同名JSON；父只新增两份报告且不提交。

## 源逻辑确认

`Pair::with_platform`读取云端库/控制地址/临时认证环境，分别创建并登录两个真实Node，等待双方netmap，再开启批准监听。九阶段方法将监听切至46980，验证服务端优先协商StreamV2；配置受控host/client/route/observer后，经真实控制流发起变更，在prepare、旧观察、client stop、route quiesce、host drain、route activate、restart、receipts、finish九个位置撤销，要求两端Closed、双方lease失效且结果不得Applied。共用媒体适配器为受控夹具，其FramePresented事件不构成实际视频呈现证据。

原入口在testcontrol生命周期中只执行4个既有集成target，未执行该九阶段方法；430明确将它过滤。原testcontrol使用官方testcontrol.Server、DERP/STUN和临时认证，正常退出要等待stop文件。新方法应直接复用这段环境。

## 首轮真实失败与处理

首个提交 `05f76bc74f089e64e5257b03a4827007e6ab76a0` 自动触发run `46773738636 / attempt 1`，在新增format preflight失败，实际媒体测试尚未执行。已全文读取1645行相关原始step日志，核验API/artifact digest/size、ZIP CRC和format-review内SHA/run/attempt/diff hash。13个差异全部属于基线中424 route/client及其测试，均在本任务写集之外；核心/manager没有格式差异。将本任务新加的格式预检限定为 `-p oreach-core`，保持原全部运行门禁与精确计数；未回填越权源码补丁。原始记录在scratch/run-46773738636-attempt-1。

## 已完成的本机静态与替身验证

- 最终纯Python测试6组：精确1项与普通3项通过格式、16类损坏日志、完整九对阶段事件、原4/1/5/2集合不变、九阶段顺序、源码Git blob/清单及生命周期位置。
- 临时AST入口替身7场景：成功、错方法、错filtered、实际命令非零、控制服务在测试前/中退出、控制服务退出非零；均验证最终失败或成功状态、stop顺序、日志与摘要归档。没有调用真实Cargo/Go或socket。
- 原校验器反例4类：11被误认作1、重复方法、成功汇总后失败、错误过滤数；基线纯函数接受，本次严格校验全部拒绝。
- 静态源码审计：原三个普通wire方法字节不变，九阶段取消/两端Closed/双lease失效/非Applied断言保持；核对生产阶段与总截止、owned join和发布谓词。18个阶段/晚到顺序内存模型均不得发布Applied。
- workflow固定Action SHA、只读权限、ubuntu-24.04、精确分支/同仓PR规则及禁止自动取消已核；本次214个来源文件已逐一验证本地Git blob。

## 九阶段覆盖映射

| 顺序 | 阶段 | 受控阻塞位置 |
|---|---:|---|
| 1 | 1 | host prepare |
| 2 | 9 | 旧流观察读取 |
| 3 | 2 | client stop/join |
| 4 | 3 | client route quiesce |
| 5 | 4 | host drain/join |
| 6 | 5 | client route activate |
| 7 | 6 | client restart |
| 8 | 7 | 等待三类回执 |
| 9 | 8 | host finish/最终ACK之前 |

## 保留的原测试清单

以下为源码必需清单，实际最终数量以最终云端结果段落为准。

### tailnet_media_consent（4项）

- `tailnet_explicit_consent_rejection_cancel_and_fresh_retry`
- `tailnet_live_lease_survives_initial_window_and_logout_revokes`
- `tailnet_pending_expires_and_never_revives`
- `tailnet_stop_busy_retains_owner_until_cleanup_retry`

### tailnet_media_control（1项）

- `tailnet_real_offer_pairing_bytes_and_generation_isolation`

### tailnet_media_faults（5项）

- `tailnet_missing_confirmation_and_unacknowledged_lease_expire`
- `tailnet_netmap_peer_removal_revokes_without_waiting_for_heartbeat`
- `tailnet_one_sided_peer_removal_keeps_remote_lease_bounded`
- `tailnet_pending_and_accepted_eof_keep_distinct_terminal_states`
- `tailnet_wire_replay_spoofing_and_wrong_offer_are_rejected`

### tailnet_media_transport（2项）

- `tailnet_approved_failure_releases_ports_and_old_lease_stays_revoked`
- `tailnet_approved_lease_six_channels_fin_and_revocation`

### terminal（6项）

- `tailnet_media::session::terminal::tests::accepted_and_active_connection_failures_stay_closed`
- `tailnet_media::session::terminal::tests::explicit_terminal_states_survive_late_wire_failure`
- `tailnet_media::session::terminal::tests::pending_eof_before_expiry_is_expired`
- `tailnet_media::session::terminal::tests::pending_expiry_before_eof_keeps_reason_and_revision`
- `tailnet_media::session::terminal::tests::pending_identity_and_protocol_failures_keep_their_reason`
- `tailnet_media::session::terminal::tests::pending_native_close_and_cancel_errors_expire`

### 原普通wire（3项）

- `features_are_frozen_and_changed_hello_closes_authenticated_session`
- `legacy_change_sends_zero_bytes_and_missing_adapters_keep_stream`
- `strict_envelopes_ignore_stale_identity_phase_and_reject_invalid_fields`

### 新增精确执行（1项）

- `tailnet_server_first_profile_and_revocation_at_stream_stages`：原已存在的ignored方法接入真实双tsnet入口，完整九阶段；严格1 passed/0 failed/0 ignored/3 filtered。

## 第二轮真实失败与夹具修复方案

`7501ed04268b2e684ff05778aa4f3162996df790` 的run `46774159954 / 1` 已真实编译并执行：终止6、普通wire3、批准4、控制1、故障5、六通道2通过。精确九阶段方法在 `stream_wire.rs:486` 的 `host.shutdown().unwrap()` 因Busy失败，汇总0通过/1失败/0忽略/3过滤，testcontrol正常退出。已全文读取70行原方法日志、52行testcontrol日志、34行step日志，并核全部证据hash。

根因：两端媒体Closed不等于授权retirement线程已join；`state.rs:352`首先调用 `finish_retirement`，`retirement.rs:52`对未完成join明确返回Busy。既有真实tailnet stop-busy回归和lifecycle均要求重试关闭。修复限定本独立方法：保留原5秒wait预算，shutdown仅对Busy重试，其他错误立即失败；两端真正shutdown成功后才进入下一阶段。增加每阶段开始/撤销并join完成的日志，并由纯证据校验器精确核完整9对事件。所有流阶段截止、双Closed、非Applied和双lease失效断言保持。

修复提交 `025c1829d2667864a036f779166c7e07308c7f2a` 自动触发run `46775947774 / 1`。新增清理时序模型5场景通过：Closed先于join、已join、持续Busy截止、真实Internal错误、Timeout；原3方法字节不变、原阶段及关键断言不变。新版纯证据测试6组与入口7个进程替身场景通过。

## 最终真实云端结果

最终SHA `025c1829d2667864a036f779166c7e07308c7f2a` 的run `46775947774 / attempt 1`及全部job/step为success。原批准/控制/故障/六通道12项、终止6项、普通wire3项和新增精确方法1项合计22项实际通过、0失败、0ignored。精确方法严格1 passed/0 failed/0 ignored/3 filtered，普通wire严格3/0/0/1 filtered。

九阶段原顺序 `[1,9,2,3,4,5,6,7,8]` 的18条开始/撤销并join完成日志全部匹配。tsnet动态库真实构建，官方testcontrol/DERP/STUN真实运行、方法内实际创建双Node；测试在同一testcontrol存活期间完成，控制进程正常退出，Go模块完整性通过。

| 组 | 实际通过 | 失败 | ignored | filtered |
|---|---:|---:|---:|---:|
| tailnet_media_consent | 4 | 0 | 0 | 0 |
| tailnet_media_control | 1 | 0 | 0 | 0 |
| tailnet_media_faults | 5 | 0 | 0 | 0 |
| tailnet_media_transport | 2 | 0 | 0 | 0 |
| tailnet-terminal-regressions | 6 | 0 | 0 | 20 |
| stream-wire-ordinary | 3 | 0 | 0 | 1 |
| stream-tailnet | 1 | 0 | 0 | 3 |

## 完整提交序列与改动路径

- `05f76bc74f089e64e5257b03a4827007e6ab76a0` — test: 接通双tsnet流撤销云端验收
- `7501ed04268b2e684ff05778aa4f3162996df790` — ci: 限定双tsnet入口格式检查范围
- `025c1829d2667864a036f779166c7e07308c7f2a` — test: 等待双tsnet撤销后的授权回收

以下路径相对指定temp工作树；完整逐提交正文和路径见机器JSON。

| 文件 | bytes | SHA256 |
|---|---:|---|
| `.github/workflows/stream-tailnet-control2.yml` | 3996 | `a81f9e7bdb4c0ff9674ebc0fddb8fea660ce40e94f78f3fae25d6705de3e9090` |
| `tests/media/manager/stream_wire.rs` | 18643 | `a5ec1f8842c87752e8a1919603109f62d638b353c391728954c1f6cce73de224` |
| `tests/media/transport/tailnet_media_cloud.py` | 10432 | `453d289bc2f9672b17ca335d96188c478dc8c3798c4ef04833f675e74fc403aa` |
| `tests/media/transport/tailnet_stream_evidence.py` | 4200 | `b34a57cba0aafb8f6652ceb8e98a7dad03cf2100e8a8587d871ff1d02f50fa90` |
| `tests/media/transport/test_tailnet_stream_evidence.py` | 5797 | `bf5efab69f0146c256f2fcc3bf94f66bcdf9d48b4e0624d220e8ed277251f64f` |

唯一Rust改动位于独立九阶段方法：仅Busy清理重试及逐阶段日志；原三个普通wire方法、共用stream_support、生产manager/控制、固定合同/traits/schema、平台/FFI/client/route和全部锁文件保持基线。公共接口delta：无。


## 固定运行与原始归档

| Run / attempt | Source SHA | 结论 | Job ID | Artifact ID / bytes | API ZIP digest |
|---|---|---|---|---|---|
| [46773738636 / 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46773738636) | `05f76bc74f089e64e5257b03a4827007e6ab76a0` | failure | 143093669209 | 15552044764 / 31079 | `sha256:9007a92cacb9d0c2ff1a8716a2458b10ac3a6986db3b6fcab2060fad801d6e2c` |
| [46774159954 / 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46774159954) | `7501ed04268b2e684ff05778aa4f3162996df790` | failure | 143095141526 | 15554301362 / 33489 | `sha256:b29257c26b6603b4f69c03f13f528cf511a513b5e91974670bcc18b8e9e52e46` |
| [46775947774 / 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46775947774) | `025c1829d2667864a036f779166c7e07308c7f2a` | success | 143101338253 | 15554023077 / 33263 | `sha256:86a425cfbbc6ceb4402ffc23a55caf7e1ad123a9b59012ac73996a2de2d1ffaa` |

各轮已核GitHub API head SHA/branch/workflow/run/attempt/jobs、artifact所属run及来源SHA、API size/digest、ZIP全部成员CRC；原始ZIP、原API与完整解包日志保留如下。

- Run 46773738636 / 1：
  - 原完整日志ZIP：`C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch/run-46773738636-attempt-1/logs.zip`；70450 bytes；SHA256 `bbdb27a90c80469b7c68cd41778880363b412b6843543c9adf99d9c7573ec9dc`。
  - 原artifact ZIP：`C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch/run-46773738636-attempt-1/artifact-15552044764.zip`；解包目录为同名不带.zip的目录。
  - 原run/jobs/artifacts API和CRC/成员hash清单：`C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch/run-46773738636-attempt-1`。
- Run 46774159954 / 1：
  - 原完整日志ZIP：`C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch/run-46774159954-attempt-1/logs.zip`；24854 bytes；SHA256 `2604ed267491c13356cfebdf4a7ee6471df69c769d9c14e29e793553f741f410`。
  - 原artifact ZIP：`C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch/run-46774159954-attempt-1/artifact-15554301362.zip`；解包目录为同名不带.zip的目录。
  - 原run/jobs/artifacts API和CRC/成员hash清单：`C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch/run-46774159954-attempt-1`。
- Run 46775947774 / 1：
  - 原完整日志ZIP：`C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch/run-46775947774-attempt-1/logs.zip`；25362 bytes；SHA256 `3baec3736b58d7abea72433af522bb475f4d087e27aa566377b4b840cc759a70`。
  - 原artifact ZIP：`C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch/run-46775947774-attempt-1/artifact-15554023077.zip`；解包目录为同名不带.zip的目录。
  - 原run/jobs/artifacts API和CRC/成员hash清单：`C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch/run-46775947774-attempt-1`。

## 最终证据绑定与反例

最终产物中的214份源码SHA256/Git blob逐一与最终提交的 `git archive` 原字节一致；结果、日志SHA256清单全部匹配。实际方法按该SHA的源码集合核验，Go/Rust固定版本和testcontrol PASS均从原日志确认。临时认证key未进入报告或产物；日志内相应随机key模式检查通过。动态库SHA256：`7f44e4e6252b0d98af0a197356591f7ef42b1f7b0cdeba61f3c6e8b3ecbbd170`。

最终原始成功日志和结果被用于13个损坏副本反例：来源SHA/run/attempt、控制退出、媒体声明、九阶段列表、漏方法/重复/ignored/错计数/错过滤/追加失败/漏阶段等均拒绝。上一轮真实失败日志亦被校验器拒绝。

最终解包执行证据：`C:/Users/HEI/.fastctx/world/conversations/codex-6a75f102/scratch/run-46775947774-attempt-1/artifact-15554023077/stream-tailnet-434/evidence`；逐源码摘要、原成员CRC、完整方法名、临时脚本及其摘要均见同名机器JSON。


## 交付状态与父整合

指定工作树干净，三个提交按上表顺序可整合，远端独立分支精确指向最终SHA。只推送本独立分支；三个运行均由push自动触发，已先核现有运行，未重复dispatch。父目录仅新增434报告和同名JSON，未提交。

本任务证明真实双tsnet认证控制、流协商与九阶段撤销；媒体host/client/route/observer为受控适配器，因此media_presented=false、input_feedback_verified=false。父最终整合候选仍需重跑，实际视频、120FPS和平台设备呈现另行验收。

