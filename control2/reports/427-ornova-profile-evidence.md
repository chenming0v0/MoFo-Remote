# 427：Ornova 实际 profile 协商与全平台、TURN 证据核验

固定源码 `73d5bd3d1b03d756addfb58aeb238d81abfdf8dd`；[run 46763051127 / attempt 1](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/attempts/1)，`push/dev`，8 个 job（含 gate）全部 `success`。本次精确取证完成：Linux、Windows 各 **62 passed / 0 failed / 1 ignored / 8 filtered out**；每个平台的新增 profile 方法 **9/9 passed**；专用 TURN **9 场景、10 次 Rust 测试 passed / 0 failed / 0 ignored**。Android 的 Clippy、交叉编译和打包成功，运行测试与 CLI smoke 明确跳过。

合计 134 次 Rust 测试通过、按完整测试名去重 71 项；普通任务的两次 ignored 记录仍保留。两平台另各有 1 次双进程 CLI smoke 成功，不计入 Rust 测试数。`media_presented=false`，产品端到端媒体与120 FPS待验。

## 方案、基线与正式写集

执行前完整读取任务427、CLOUD-ONLY、404/414/418报告，先写方案、基线与LF记录，再按原ZIP → API/上传日志 → run/head/attempt/checkout → 固定源码快照 → 测试方法/断言 → TURN回收逐层绑定。

源仓 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova` 初始和交付时均为上述固定HEAD、工作区干净。父仓已有改动保留；265证据JSON及404/414/418报告的前后SHA256一致。父仓与源仓初始 `git diff --check` 通过，既有报告为LF。本次正式写集仅本报告和同名JSON；UTF-8/LF、无BOM。未改源码或PR，未派生或联系代理；本机只执行Git/GitHub只读取证和Python文件校验。

复用父scratch `C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch` 的三个原ZIP，未重复下载。补取本地缺少的canonical source artifact及attempt1 job日志；全部临时脚本、回执、日志与只读源码副本位于 `C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch`。

## 来源、归档与源码绑定

API列出11个artifact；逐个匹配当次上传日志中的ID、size与SHA256，全部相符。下列4个归档另从本地原字节复核API size/digest、ZIP CRC及所有成员hash：

| 证据 | artifact ID / 链接 | ZIP字节 | ZIP SHA256 |
|---|---|---:|---|
| Linux验证（复用） | [15547364497](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/artifacts/15547364497) | 113049 | `c5e161d334879b0f611bcab8a50e96ee34db8163e05eed3d0e81c2e8db411c26` |
| Windows验证（复用） | [15548507401](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/artifacts/15548507401) | 113022 | `07b8f22b4e5048838380b932cb82e1d9440c9605c0b9bd738960136e9088472c` |
| TURN（复用） | [15549407558](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/artifacts/15549407558) | 564931 | `85da41fd4ac42f66dd99ed4f8678bdd97c18ffe76699fa9f935f292c5f46f209` |
| Canonical source（新增） | [15548029683](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/artifacts/15548029683) | 36417378 | `4248dab4bf9f4b849a705e9ca19ce02a45203b42551dcde58df9908bde0bab16` |

当次attempt日志从 [GitHub attempt日志接口](https://api.github.com/repos/chenming0v0/Chenova-Ornova/actions/runs/46763051127/attempts/1/logs) 取得，291031 bytes，CRC通过，本地SHA256 `ddcd07b8d5150d2a4fd60cbc231f58ace4971fd6f09738f4126a4b59c4cdb44c`。该接口没有artifact API digest字段，此hash用于复验本地日志副本。

`source-info.json` 的commit/run_id/run_attempt精确等于固定值，SHA256 `c3555a71cce134dc0689ef1939a3181a93200aa806dcb30cda0fde30fbd12d02`；其内部源码tar SHA256 `f359a21e8cb402e56129a67756ed88c7c683a281da213e55f75cbcac721c1876`，同时匹配源码包 `SHA256SUMS`。tar内12,519个文件，其中12,448个vendor成员；69个原样仓库文件逐字节匹配固定Git blob，差异0。其余仓库相关成员为云端生成的 `Cargo.lock` 和vendor离线 `.cargo/config.toml`。完整69项文件hash、Git blob及9个新测试的方法hash见JSON。

本次云端锁SHA256 `b7b0d44375cbdf81c87dfd2be8a5d40621922e31e811db8b6a9a24ff8df68af6`，在Linux、Windows验证包、源码tar、TURN results和hosted manifest中全部一致。固定Git提交中的锁SHA256为 `2707bd6e8bb539acdf5b83cb2ccca866e6a8ce332ed00777904750d5a02082cc`；差异来自 [lock job](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/.github/workflows/protocol-control2.yml#L40) 的 `cargo update`，不是错用提交。两平台共用 `metadata.json` 与 `dependency-features.txt` 原字节，前者来自Linux lock job。

关键源码与证据hash（均以固定Git blob与原ZIP核对）：

| 文件 | SHA256 |
|---|---|
| [.github/workflows/protocol-control2.yml](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/.github/workflows/protocol-control2.yml) | `f6fdd95a1bcc340dea6534dc8210079ddd538321d01f3b4b68d97c35514d2c7b` |
| [impl/src/transport/media_profile.rs](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/src/transport/media_profile.rs) | `bd96d2db5bfbb8cc721e64d95e4988f811d9ffbd18a7c1c28bf93a48ec035010` |
| [impl/src/transport/tests/media_auth.rs](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/src/transport/tests/media_auth.rs) | `1b6d2b75b3d622b51a80a1c114be38069f3d3fe56be40216f6d4aaabf03f2683` |
| [impl/tests/media_profile.rs](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/media_profile.rs) | `2e4dc26674e202fb14ab5ccfd4fe83951889a6f93a4581b817b49d50ffbb9c73` |
| [impl/tests/relay/turn.rs](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/relay/turn.rs) | `ce150f5d3d0731f14d1d9b1c426151de1657c867c4e0e31e168fc4822925fd2d` |
| [impl/tests/relay/support.rs](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/relay/support.rs) | `209d372ae9907bd4107b9c6620ae5a2f70ffd6be1faa55b6ba7e4f2291d9b964` |
| [impl/tests/relay/loss.rs](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/relay/loss.rs) | `a82e1372eb044af7830ae6ad91e40a83a307095dbcb305b380c22304147c390b` |
| [impl/src/transport/relay/queue.rs](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/src/transport/relay/queue.rs) | `904b73600f497b1b4e1e197a1c5e624c863dd0e7cdb196dc19d7085e3c238e5c` |
| [impl/tests/relay/run_cloud.py](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/relay/run_cloud.py) | `547154f49825c7afc4f50f230b168ca76daec51e9ca73001b852171b33b7502b` |
| [impl/tests/relay/upstream-sources.json](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/relay/upstream-sources.json) | `6eac4ba4b831dbd5daf6d86d23647d3a7175f006147173456eea5f2785c78ae9` |
| TURN原ZIP `results.json` | `f755bd24736545eb585ed97bef21e39b6c740d6b678d7ed817e3fff72f52e609` |
| TURN原ZIP `hosted-evidence.json` | `9c0cdd37a1c2980297df0a6bee4d6f84cd5b99fe5a8b297f5d9f0f3653250167` |
| TURN原ZIP `config-summary.json` | `aa92ad50704261dba0f1b688c8b718542faac055c38b558f050a4eaff419dff6` |

## 平台与工作流的实际执行

| job | ID / 链接 | 结果与证据范围 |
|---|---|---|
| branch-policy | [143056384179](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/job/143056384179) | success；push/dev分支策略 |
| lock | [143056437325](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/job/143056437325) | success；固定Rust 1.100.1，生成共同锁和依赖图 |
| source | [143056624711](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/job/143056624711) | success；生成唯一canonical source |
| linux (ubuntu-24.04, x86_64-unknown-linux-gnu, true) | [143057099016](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/job/143057099016) | success；fmt/check_transport、Tests、Clippy、release build、CLI smoke、打包 |
| build (ubuntu-24.04, aarch64-linux-android, false) | [143058941287](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/job/143058941287) | success；Ubuntu+NDK 28.2.13676358交叉Clippy/build/打包；Tests与CLI smoke均skipped |
| build (windows-2022, x86_64-pc-windows-msvc, true) | [143058941336](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/job/143058941336) | success；Windows Server 2022原生Tests、Clippy、build、CLI smoke、打包 |
| turn-relay | [143061871926](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/job/143061871926) | success；Ubuntu 24.04隔离network namespace、固定coturn、专用场景 |
| gate | [143068476869](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46763051127/job/143068476869) | success；日志明确“All hosted jobs and run-bound TURN evidence passed.” |

除无checkout的branch-policy外，7个job的checkout末尾 `git log -1 --format=%H` 均是固定完整SHA。Windows setup明确Windows Server 2022，Tests使用 `--target x86_64-pc-windows-msvc`，13个测试目标均执行 `.exe`；Linux使用GNU目标。两端完整Tests步骤去时间戳、ANSI与换行规范化后，包含对应artifact的完整 `transport-tests.log`。这条实际执行链确认Windows环境；Linux workspace_root不作runner证明。

三平台打包步骤均下载source artifact `15548029683` 和lock artifact `15548124397`，实际日志均报告“Packaged 10 files and verified complete platform archive”。[固定packager](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/scripts/package_dist.py#L37) 在打包前检查source commit/run/attempt、source tar与lock hash，并校验生成归档成员。6个大型平台/发行artifact的ID、size/digest及上传日志已绑定，包内build-info和二进制字节独立复验列入待验。

## 普通Rust测试：逐目标计数

两端执行 `cargo test --locked --workspace --all-targets --target <triple>`；工作流显式 `--skip` 8个TURN服务场景。以下为原始日志实际枚举，JSON保留全部测试名、状态、目标可执行路径与日志行号：

| 目标 | Linux passed / ignored / filtered | Windows passed / ignored / filtered | Linux / Windows 原日志行 |
|---|---:|---:|---|
| `unittests src/lib.rs` | 28 / 1 / 0 | 28 / 1 / 0 | 368–401 / 364–397 |
| `unittests src/bin/ornova.rs` | 0 / 0 / 0 | 0 / 0 / 0 | 403–407 / 399–403 |
| `tests/loss.rs` | 1 / 0 / 0 | 1 / 0 / 0 | 409–414 / 405–410 |
| `tests/media.rs` | 7 / 0 / 0 | 7 / 0 / 0 | 416–427 / 412–423 |
| `tests/media_invitation.rs` | 1 / 0 / 0 | 1 / 0 / 0 | 429–434 / 425–430 |
| `tests/media_mtu.rs` | 4 / 0 / 0 | 4 / 0 / 0 | 436–444 / 432–440 |
| `tests/media_profile.rs` | 5 / 0 / 0 | 5 / 0 / 0 | 446–455 / 442–451 |
| `tests/network.rs` | 5 / 0 / 0 | 5 / 0 / 0 | 457–466 / 453–462 |
| `tests/protocol.rs` | 2 / 0 / 0 | 2 / 0 / 0 | 468–474 / 464–470 |
| `tests/relay/turn.rs` | 1 / 0 / 8 | 1 / 0 / 8 | 476–481 / 472–477 |
| `tests/stun.rs` | 4 / 0 / 0 | 4 / 0 / 0 | 483–491 / 479–487 |
| `tests/stun_ticket.rs` | 4 / 0 / 0 | 4 / 0 / 0 | 493–501 / 489–497 |
| `unittests examples/media_route.rs` | 0 / 0 / 0 | 0 / 0 / 0 | 503–507 / 499–503 |
| **合计，所有目标failed均0** | **62 / 1 / 8** | **62 / 1 / 8** | 各13个目标 |

ignored唯一方法为 `transport::relay::queue::tests::hosted_turn_socket_boundary_probe`；其 [源码ignore属性](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/src/transport/relay/queue.rs#L412) 限定专用hosted隔离TURN入口。专用job以 `--exact --ignored` 执行后实际通过。普通 `relay_turn` 仅直连回归1项通过、8项过滤；CLI smoke另各1次 `authenticated_echoes=1`，client/listener退出码均0。

## 新profile语义与真实方法绑定

正式媒体四向结果由固定源码断言与实际通过日志共同支持：

| client支持 | host支持 | 双端实际协商getter |
|---|---|---|
| Legacy | Legacy | Legacy |
| Legacy | StreamV2 | Legacy |
| StreamV2 | Legacy | Legacy |
| StreamV2 | StreamV2 | StreamV2 |

以下9个方法在Linux和Windows均实际 `ok`，4个属于lib `media_auth`，5个属于 `media_profile` integration target：

| 固定源码方法 | 已执行断言 | Linux / Windows日志行 |
|---|---|---|
| [media_profile_real_tls_matrix_keeps_enrollment_and_diagnostic_alpn](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/src/transport/tests/media_auth.rs#L263-L346) | 16组真实TLS组合：enrollment×media/diagnostic×四向profile；双方selected ALPN一致；登记协议不创建正式profile，diagnostic拒绝v2解读。 | 393 / 389 |
| [media_profile_rejects_real_unknown_and_absent_tls_alpn](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/src/transport/tests/media_auth.rs#L349-L411) | 真实TLS缺失ALPN和unknown-control/99两类均拒绝为正式媒体profile。 | 392 / 388 |
| [media_profile_v2_tls_does_not_bypass_authorization_or_cancelled_accept](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/src/transport/tests/media_auth.rs#L414-L479) | host已协商v2后仍拒绝DiagnosticEcho授权；未授权连接不返回Session，accept取消返回Cancelled。 | 395 / 390 |
| [media_profile_client_cancel_and_denial_after_v2_tls_return_no_session](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/src/transport/tests/media_auth.rs#L482-L559) | client已协商v2后，错误授权features和取消分别返回AuthorizationDenied、Cancelled。 | 394 / 391 |
| [manual_enrollment_negotiates_all_four_profiles_and_preserves_media_getter](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/media_profile.rs#L206-L215) | manual登记后正式mTLS四向协商及双端DirectSession/MediaSession getter、clone/into_media、双向流。 | 451 / 447 |
| [candidates_and_ticketed_punch_keep_socket_and_negotiated_profile](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/media_profile.rs#L218-L226) | 候选路径与透明票据STUN/punch两组各四向；保留原UDP端口并校验协商getter和流。 | 453 / 449 |
| [old_manual_and_candidates_apis_remain_legacy_against_opt_in_peers](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/media_profile.rs#L229-L239) | Default=Legacy；旧旧/旧新/新旧三组分别走manual与候选+票据，共6个内部组合，均Legacy。 | 452 / 448 |
| [diagnostic_grant_stays_legacy_even_when_both_callers_request_v2](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/media_profile.rs#L242-L252) | 两端均请求v2的诊断会话仍Legacy，媒体句柄拒绝，诊断echo成功。 | 450 / 446 |
| [cancelled_and_wrong_grant_profile_calls_do_not_create_sessions](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/media_profile.rs#L255-L310) | manual与候选入口预取消、grant不匹配、listener取消都不创建Session。 | 449 / 445 |

生产链同时逐方法静态绑定：[negotiated](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/src/transport/media_profile.rs#L16) 读取Quinn `handshake_data().protocol`；[protocols](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/src/transport/tls.rs#L221) 仅正式MediaSession且显式StreamV2提供 `[oreach-media-control/2, ornova/0.2]`。诊断固定Legacy、登记固定 `ornova-enroll/1`；缺失/未知/登记ALPN不能成为正式profile。client验证Authorized，host身份校验并consume授权后才构造Established；实际结果经SessionParts到DirectSession和共享MediaSession，clone/into_media保留。旧manual、候选、TURN入口都转发Legacy，显式profile沿同socket路径传递。JSON包含9个新测试和23个辅助/生产方法的精确源码范围与hash。

TURN新增profile覆盖位于 [profile_matrix](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/relay/turn.rs#L66)，由 [turn_two_mtls_identities_bidirectional_stream_and_1400_media](https://github.com/chenming0v0/Chenova-Ornova/blob/73d5bd3d1b03d756addfb58aeb238d81abfdf8dd/impl/tests/relay/turn.rs#L25) 无条件调用。六组为显式四向加旧新/新旧两组；每组验证双端getter、into_media/clone、双向流及端口释放。随后原旧旧API继续执行Legacy及0/1330/1410字节双向DATAGRAM、FIN和回包。该父测试实际1 passed，coturn日志有14次分配增加、14次在SIGTERM前减少，与7对会话一致。每组profile值没有单独打印，覆盖依据为固定源码循环/断言与父测试完成，不能把六组列作六个独立Rust方法。

## 专用TURN：日志、回收与边界

results与hosted-evidence的run/head/attempt、Linux target、github-hosted均匹配；隔离namespace `net:[4026532818]` 与宿主 `net:[4026531833]` 不同。coturn 4.6.3固定commit `b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85`，原ZIP内源码tar SHA256 `b527fe65d8da7c862bd1148184dc53e45d65a675ca7625b633d9d522334e3397` 与固定pin、workflow、manifest一致。9对场景/coturn日志均同时匹配manifest hash和results脱敏记录；9个临时凭据指纹的归档残留扫描通过。

| 精确场景 | Rust passed / filtered | 耗时秒 | coturn PID | 分配增加 / SIGTERM前减少 / SIGTERM后减少 |
|---|---:|---|---:|---:|
| `turn_two_mtls_identities_bidirectional_stream_and_1400_media` | 1 / 8 | 8.22 | 6311 | 14 / 14 / 0 |
| `turn_relay_socket_boundary_1452_1453_bidirectional` | 2 / 36 | 1.21 + 0.24 | 6366 | 4 / 2 / 2 |
| `turn_rejects_insufficient_peer_mtu_and_fragmenting_relay` | 1 / 8 | 0.0 | 6671 | 0 / 0 / 0 |
| `turn_credentials_and_business_deadlines_fail_closed` | 1 / 8 | 3.02 | 6690 | 1 / 1 / 0 |
| `turn_cancellation_and_drop_release_allocation` | 1 / 8 | 2.02 | 6710 | 2 / 2 / 0 |
| `turn_wrong_peer_cannot_enter_quic_even_with_same_identity` | 1 / 8 | 2.49 | 6732 | 3 / 0 / 3 |
| `turn_allocation_permission_channel_refresh_keeps_media_lease_independent` | 1 / 8 | 361.02 | 6758 | 2 / 2 / 0 |
| `turn_server_loss_closes_quic_and_bridge` | 1 / 8 | 64.43 | 6836 | 2 / 0 / 0 |
| `direct_media_regression_still_uses_native_udp` | 1 / 8 | 0.12 | 6868 | 0 / 0 / 0 |
| **合计9场景** | **10 / 100** | 每次精确过滤为预期行为 | 9个独立进程 | 见逐场景日志 |

10次测试均0 failed、0 ignored；100 filtered out由9次integration精确调用各过滤8项（72），再加一次lib探针过滤28项组成。边界场景日志中，真实QUIC测试1 passed和专用socket探针1 passed分别有独立summary，不能只按results场景长度计数。

回收绑定：9个coturn启动PID均与results一致，最终退出码全0、SIGKILL全false。8个常规场景由runner cleanup发SIGTERM；server-loss在场景内主动退出，cleanup前已为0且没有再次发信号。分配取消/drop用例2次分配均在SIGTERM前减少至0，源码另在4秒内成功重新绑定relay端口；profile场景14次分配、refresh场景2次也在进程结束前回收。边界额外probe的2次分配和wrong-peer的3次分配在SIGTERM后才有减少日志；server-loss没有逐allocation减少行，不能据最终进程退出声称所有分配均已在cleanup前独立释放。

关键实测及拒绝反例：

- socket适配器双向接收1452字节；1453字节返回InvalidInput，并在100 ms窗口内未收到被拒绝数据。两向payload SHA256按固定marker原字节重算一致。观测点为 `AsyncUdpSocket::try_send(Transmit.contents)` 与 `poll_recv(RecvMeta.len)`；它不是Quinn加密包抓包。
- 另一个真实mTLS/QUIC会话双向接收1414字节应用DATAGRAM，1415字节返回DatagramTooLarge；两个身份不同，relay地址与方向对应。两种边界证据从原日志JSON重新解析后与results完全一致。
- 错误TURN密码、过期credential、媒体业务租约结束、peer MTU不足、允许relay fragmentation、错误peer复用相同身份等拒绝测试均实际通过；错误密码在coturn日志中有明确credentials incorrect记录。
- refresh用例实际361.02秒；源码持续双向发送345秒，跨越60/125/330秒allocation/permission/channel期限，并确认360秒业务租约独立结束、发送被拒绝。
- server-loss：PID6836在4395 ms退出为Z，4396 ms开始探测；双端各提交60次探测，均于64403 ms取消，媒体句柄closed、后续send拒绝，满足75000 ms预算。日志与results及固定loss.rs/runner解析约束全部一致；queued表示提交，不表示服务器退出后仍成功送达。

## 反例复验与明确待验

临时Python只在内存副本制造9类拒收反例：错run、错attempt、错head、错固定源码hash、缺场景日志、日志字节变化、非零回收退出码、缺profile实际测试行、profile被ignored。9/9被拒收，原ZIP未改。这是证据校验器反例，不计入上述Rust运行通过数。

另核实了真实取证陷阱：普通测试并非零ignored；Windows metadata的Linux路径来自lock job；云端锁与Git锁不同但跨证据一致；TURN场景数不同于Rust方法次数；分配回收时机需区分场景内与进程cleanup。父pretty副本 `config-summary.json` 的JSON值与原件相同，但SHA256为 `c689a76d7240b27123d75ae9cd10a678b52a95a3a03ae4d8ca77a1ff8e2205a5`，与原ZIP的 `aa92ad50704261dba0f1b688c8b718542faac055c38b558f050a4eaff419dff6` 不同；results和hosted-evidence副本在本次检查中恰好字节一致。所有原始hash均取ZIP。

- **Android实际运行：待验。** aarch64-linux-android为Ubuntu交叉编译；Tests与CLI smoke步骤skipped，缺Android设备/模拟器上的真实TLS、profile与媒体运行。
- **Windows/Android专用TURN与跨操作系统双端互通：待验。** 专用TURN只在Ubuntu托管隔离网络执行；两份普通验证各自是同平台回环测试。
- **实际产品媒体与120 FPS：待验。** 本轮没有Oreach完整v2控制消息、真实采集、编码、解码、呈现、音频/输入或120 FPS观测；TURN结果明确media_presented=false。
- **真实WAN/NAT与Onexus签名票据链路：待验。** TURN在隔离namespace内回环；新增ticketed_probe使用透明USERNAME响应fixture，不证明公网路由或Onexus签名鉴权。
- **coturn可执行文件独立字节hash：待验。** 归档保留源码tar、构建/版本日志和结果中的binary SHA；没有coturn二进制成员可供独立重算。源码tar与固定pin已核验。
- **三平台发行包内部build-info与二进制逐字节复验：待验。** 6个平台/发行artifact已核API和上传日志；本次未下载这些大型包，未独立读取包内build-info。云端packager成功并核canonical source/run/attempt/lock。

## 复验入口与交付

脚本均位于本会话scratch，只操作证据文件与固定源码：

- [verify_archives.py](<C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch/verify_archives.py>)：`python -B "C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch/verify_archives.py"`。
- [verify_logs.py](<C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch/verify_logs.py>)：`python -B "C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch/verify_logs.py"`。
- [verify_turn.py](<C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch/verify_turn.py>)：`python -B "C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch/verify_turn.py"`。
- [verify_bindings.py](<C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch/verify_bindings.py>)：`python -B "C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch/verify_bindings.py"`。
- [verify_provenance.py](<C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch/verify_provenance.py>)：`python -B "C:/Users/HEI/.fastctx/world/conversations/codex-0423ba75/scratch/verify_provenance.py"`。

按上述顺序运行即可从原归档、API回执与固定Git blob复验；不下载已有原ZIP，不执行Cargo、应用或网络/媒体测试。[完整同名JSON](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/427-ornova-profile-evidence.json>) 保存全部测试清单、方法和文件hash、18份场景日志hash、逐场景回收、11个artifact元数据及9类反例结果。
