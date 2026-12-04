# 430：核心流切换真实云端编译与回归交付

状态：完成本任务核心云端验收。最终SHA `eb996027f0a52bdbb93ed67e6cf6c96e714c9294`，分支 `codex/stream-core-cloud`；远端精确指向同一SHA，工作树干净。
指定工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-430-core-cloud`；完整基线 `c54f1f50214a627b6411c2516042206b0f4b41a7`。
最终运行：[Current stream manager control2 / 46772167426 / attempt 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46772167426)。GitHub API确认ubuntu-24.04、GitHub Actions runner；固定Rust 1.100.1。format、实际compile、8项合同、18项普通manager/wire以及原生命周期/配对4项全部通过，所有已执行测试零失败、零ignored。

## 实施方案与执行约束

先全文读取430、CLOUD-ONLY、395报告、428任务/报告和实际工作流、证据脚本，核对428执行树核心修复及固定基线。修改前检查diff与LF；固定SHA推送后核已有运行；格式失败采用真实run的rustfmt.diff，核验run/attempt/head、API size/digest、ZIP CRC和补丁写集，再提交新SHA重跑。编译/测试失败完整读取相关原日志，只修复实际失败。临时Python脚本分别验证源码绑定、历史逻辑反例和原始云端证据。

本机只执行Git、Python源码/文件/归档/hash/CRC及GitHub编排。未本机运行Cargo、rustfmt、Rust/C++、服务、socket或媒体；未伪造CI环境。独立执行，未派生或联系代理。只推送自己的指定分支，未创建/合并PR、未推dev/main、未取消其他运行。父仓仅这两份报告，未提交父仓。

## 真实失败、修复与提交

- `bbfee549cbca63499b2c4edf2aedcbb9679059b3` — style: 回填核心流切换云端格式
- `eb996027f0a52bdbb93ed67e6cf6c96e714c9294` — test: 修正流选项拒绝夹具并覆盖原管理链

首轮固定基线因Rust格式失败，28个Rust补丁路径全部属于授权写集。API归档来源/大小/SHA256/CRC和format-review内SHA/run/attempt/diff摘要全部匹配；本机git apply回填，未运行格式器。格式前后词元差异仅排版、尾逗号、use排序与闭包成对花括号。

第二轮已真实编译成功并通过合同8项，manager为7通过/8失败，wire未执行。首个失败为测试把packet_size=1000当作合法的Unsupported业务变更，但固定v1/v2参数合同要求256..=1024且16倍数，1000被正确判InvalidInput；用例panic未清理活动客户端，后续出现Busy。将夹具改为合法且不同于原流的1008，增加request.validate断言，保留Unsupported、保流与时序断言。没有放宽公共校验或阶段截止。

同一云端入口追加既有media_manager_lifecycle和media_manager_pairing，单独保留legacy-manager.log并严格核对4项方法。固定公共v2类型、四traits、v1、schema/生成器、FFI、平台、client/route及来源锁/Cargo.lock未变；父FFI签名delta：无。

## 运行与产物链

| Run / attempt | Source SHA | 结论 | Artifact ID / bytes | ZIP SHA256 |
|---|---|---|---|---|
| [46771351377 / 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46771351377) | `c54f1f50214a627b6411c2516042206b0f4b41a7` | failure | 15551767762 / 93935 | `bd560fa7696e0b2f504c8ca027cf85498ae4fa4954574e1415e2157c7c8840f6` |
| [46771726041 / 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46771726041) | `bbfee549cbca63499b2c4edf2aedcbb9679059b3` | failure | 15552292446 / 10359 | `4acab20e0ae913215f7d96dd70fb8cfdcb1bc19694fc5e7198bf69b187eb55a6` |
| [46772167426 / 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46772167426) | `eb996027f0a52bdbb93ed67e6cf6c96e714c9294` | success | 15553621278 / 11814 | `7e40fb7cdd5e32484966fc37a4eb64ba5c928b03bfa6f096e6efe036503f8c12` |

原始归档、API run/jobs/artifacts JSON、完整step日志ZIP与校验清单均保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-1bae51ec/scratch/run-<id>-attempt-1/`。每个artifact都核验API来源、size、SHA256 digest与ZIP成员CRC；最终evidence中的全部91份源码摘要对照最终Git blob，实际测试方法对照该SHA的测试函数。

各轮完整step日志ZIP：

- run 46771351377 / 1：SHA256 `9f5c7055e00a7a43ef06134d0357d596432260e8124e1c5667cc73b21ffef57e`；size 179605 bytes。
- run 46771726041 / 1：SHA256 `f6ddf512b8978804258c8cfe97c60d587c4f05c6f9547acb05458d1fd515ec4e`；size 33361 bytes。
- run 46772167426 / 1：SHA256 `461c6cb50fec2cf24e8a9d44e9887a21889e9c61c0c1dffd74563c8513c318c1`；size 33800 bytes。

最终artifact内文件：

| 文件 | bytes | SHA256 | CRC32 |
|---|---:|---|---|
| `contract.log` | 2472 | `99b398322d852880768dc1511803d2d4d3345a0383e9586aeb250733a989cb3a` | `53e13604` |
| `evidence.json` | 13144 | `e36a23ca785203e0211cfc137247f0c2de4ad824811f68610577008daf3fbf5d` | `14792b48` |
| `format.log` | 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` | `00000000` |
| `legacy-manager.log` | 1648 | `4cc917f6091f7e5c665ae33eb089c42e73624e495f55039fffa5b40620c1d747` | `a4d6e9c5` |
| `manager.log` | 15466 | `645441316f5ec85bf9c3a4deb984a148948f44f47d0aff42921df5a56b239fd8` | `c4617378` |

## 实际Rust v2合同：8/8

1. `independent_v2_examples_match_rust_and_semantic_contract` — ok
2. `missing_actual_output_or_same_frame_never_becomes_applied` — ok
3. `pending_and_late_measured_values_cannot_claim_success` — ok
4. `rational_fps_and_large_frame_identity_are_preserved` — ok
5. `route_join_proof_binds_resource_identity_and_new_revision` — ok
6. `stopped_without_change_preserves_pending_cleanup_and_closed_identity` — ok
7. `unsupported_options_do_not_change_the_original_start_contract` — ok
8. `versions_ids_unknown_fields_and_required_nulls_stay_strict` — ok

## 实际普通manager/wire：18/18

1. `accepted_stop_and_awaiting_receipts_revocation_cannot_publish_applied` — ok
2. `after_drain_restart_failure_closes_session_and_preserves_error` — ok
3. `attempts_are_bounded_without_evicting_old_request_ids` — ok
4. `changed_path_mtu_rejects_before_drain_on_either_endpoint` — ok
5. `final_ack_is_required_and_decoder_recovery_invalidates_collected_frame` — ok
6. `missing_each_receipt_cannot_apply_and_receipt_timeout_stops` — ok
7. `ordinary_stop_without_change_returns_a_valid_stopped_snapshot` — ok
8. `prepare_rejection_syntax_identity_busy_and_stale_are_non_destructive` — ok
9. `prepare_timeout_joins_late_work_and_aborts_without_draining` — ok
10. `route_epoch_errors_ignore_retiring_key_but_stop_current_stream` — ok
11. `stop_retains_hold_and_cleanup_pending_until_real_join_completes` — ok
12. `stop_surface_capture_and_transport_revoke_win_at_each_long_stage` — ok
13. `two_changes_preserve_approval_route_hold_and_retire_old_callbacks` — ok
14. `unconfirmed_prepare_abort_stops_instead_of_reopening_input` — ok
15. `unexpected_host_disconnect_remains_a_session_stop` — ok
16. `features_are_frozen_and_changed_hello_closes_authenticated_session` — ok
17. `legacy_change_sends_zero_bytes_and_missing_adapters_keep_stream` — ok
18. `strict_envelopes_ignore_stale_identity_phase_and_reject_invalid_fields` — ok

## 实际原生命周期/配对：4/4

1. `cancellation_first_frame_generation_and_retry_keep_ownership` — ok
2. `no_media_consent_and_diagnostic_grant_are_rejected` — ok
3. `revoked_idle_authorization_retains_dispatcher_until_cleanup_retry` — ok
4. `real_authenticated_control_arms_before_pin_wait_and_rejects_completed_replay` — ok

原395的13个manager和3个普通wire方法均完整保留；新增manager2项、Rust合同1项均已实际运行。双tsnet专用方法仍保留，普通wire输出1 filtered out、0 ignored，不计入18项。

## 源码复审与验证

复审覆盖普通新批准和原配对、stop/join/hold释放、旧callback固定revision隔离、同批准双切与唯一route/operation、旧peer默认零扩展字节、两端动态MTU预检、阶段/总截止和取消、未确认abort、三类回执、最终ACK后decoder重读。临时Python完成16项源码绑定及4条join时序/2条历史修复记录，读取原Git反例；日志校验器用原始通过日志和原始失败日志验证，并拒绝6类损坏副本。它们均为静态/内存/文件验证，未计入Rust通过数。

云端与本机静态检查均保持UTF-8/LF；引擎435文件、manager72文件检查通过。最终diff --check和保护写集检查通过。

## 精确变更文件

| 文件（相对工作树） | bytes | 最终Git blob SHA256 |
|---|---:|---|
| `.github/workflows/stream-manager-control2.yml` | 3587 | `ac598e54ae18df5f75884c08e7225f12790c65b88f3b1198935d321a45282c89` |
| `engine/core/src/control_plane/transport.rs` | 19428 | `922ab8ae10350b0f4279ee0531e472fced230a29e047f9852705c5ab75c9ad4b` |
| `engine/core/src/coordination.rs` | 5796 | `f50e84b5afb88f56ca3a352427da4802740cc49179d7f871048047c40fbbcf2e` |
| `engine/core/src/media_manager/cancellation.rs` | 1321 | `4cea16e9696e25afb0aa434a495d75cc4f553052fa0be2a4753bcb07e0eb1711` |
| `engine/core/src/media_manager/control.rs` | 9177 | `36474565e053395489e73dee335a9ed30948127791aa7e497791e04b71e66a05` |
| `engine/core/src/media_manager/control_reader.rs` | 3437 | `e0dd68e456f9c5306e6488af407f1a80248ea2078973e5630a0e7bbb7f433945` |
| `engine/core/src/media_manager/events.rs` | 11005 | `254a7ea723dcfe9aaa108478c6c20d8745f3ab1326a456eab389e7e8326d4d10` |
| `engine/core/src/media_manager/mod.rs` | 2016 | `6133c28d9d8265b80c86698de453152a19037cc7c6c7b30a87e52eeb32d90f6e` |
| `engine/core/src/media_manager/operations.rs` | 10561 | `cd70d05df127aa624e6d51c57926c46c6ff7bd29df215d86d2d30d57940328c6` |
| `engine/core/src/media_manager/requests.rs` | 10820 | `bd94837004293bd668de447df5b94a9115e7776ff6ddd45de599b95e7d4f47ad` |
| `engine/core/src/media_manager/state.rs` | 17655 | `930b02d1d3d38548a188d0708e319aba605bf2f29a24d30626c2adcf001b7d0a` |
| `engine/core/src/media_manager/stream_change.rs` | 12972 | `aa33d1d6c06391d2fc446791ab33b432b8acd765a274695dd6f9dc8f2dd16e79` |
| `engine/core/src/media_manager/stream_client.rs` | 13000 | `ad6b925008770b0e98746395a1a9f2768b8af6f8e84a890cedff72b52a077bca` |
| `engine/core/src/media_manager/stream_events.rs` | 6526 | `863e4a3a1ca849f826c1122678f2222b47bf264c66e9f36d119fd035761151e3` |
| `engine/core/src/media_manager/stream_features.rs` | 4624 | `40ba01e6bf801652756418e1fcb0ec8f235c2164b56e71effeba24f0b84b4630` |
| `engine/core/src/media_manager/stream_host.rs` | 18810 | `fe20f41faecc261ea7470bfa849ae09c8a545e66b3af3218caf6d45ee944f27f` |
| `engine/core/src/media_manager/stream_job.rs` | 11971 | `755b7a9ea4acaa00bf6f6e823746db78e3b63d255cc0fdf288ed81f29480dd1c` |
| `engine/core/src/media_manager/stream_receipts.rs` | 7338 | `d40f3f298fbdef0c1d1fea64d3b5fe8edc91e63867b40396e282382b8d5b1c4f` |
| `engine/core/src/media_manager/stream_state.rs` | 4748 | `04b3cd3bc0d0c161c8e0c92bda473bd38f9683ccea1bd25cab067df22fbd98c1` |
| `engine/core/src/media_manager/stream_wire.rs` | 5941 | `0b6fb8dd0449cb416cd5b6c512822a525617099a1ca9d2c22590f144518bf7e4` |
| `engine/core/src/media_manager/worker.rs` | 18789 | `cf97173624e317fa8c3055fd20a53191a985ffd4e2d22c11bca2256f8caec316` |
| `engine/core/src/tailnet_media/bootstrap.rs` | 4562 | `543a818283a7c1cadc6d3b6c7e6c21e55e1b15b5b3d30055600b7b6c65be920e` |
| `engine/core/src/tailnet_media/handshake.rs` | 11299 | `438a4808db30da581f3ca84166faa3a95347481c9849fdd482ddf541046f728c` |
| `engine/core/src/tailnet_media/mod.rs` | 5181 | `83539669ccda863cc5984ad0744a6b62261a8187bf972ad3841dad6417f1bb29` |
| `engine/core/src/tailnet_media/service.rs` | 17613 | `60d0c243d7c279ca2a672c31207049f075c9e54cf53a9b9ace51de1fc689770c` |
| `engine/media-api/src/stream_validation.rs` | 8044 | `ab269458a001cdd23e2fafdd92007715962da1dd569dca52c9135bb16351821d` |
| `tests/media/manager/cloud_stream_evidence.py` | 4018 | `2df7ae4cd0564483c016af1157e1f5f8b65936c2881442712c100bc8c3e2ce15` |
| `tests/media/manager/stream_change.rs` | 18147 | `1a5640f4586f0a77050553fe9e0bb5af6e91bbc245d24a3b9b69053137d08a6a` |
| `tests/media/manager/stream_support.rs` | 24275 | `77b41f0feb0fdbe6006db00341e855e75fc6fd062a12943673fffb74b12411dc` |
| `tests/media/manager/stream_wire.rs` | 18186 | `412765585baa3ef18be706b1756b9c65d80f3e6e580273f94f1844d7a4ec31b4` |

## 明确待验的实际媒体范围

- tailnet_server_first_profile_and_revocation_at_stream_stages：需另一条真实双tsnet/testcontrol环境，当前明确过滤1项，不计通过或ignored成功。
- 父FFI同实例四adapter装配、平台真实编码/解码/同帧呈现及输入恢复。
- 424 route/client实际资源和396/429平台设备接线在父最终整合候选上的验收。

本轮普通manager/wire使用真实认证QUIC和实际Rust管理链，但媒体/route适配器为受控后端。合同及受控manager的通过结论与平台真实媒体S1验收分别记录。

详细机器可读结果、每个artifact成员hash/CRC、完整提交和文件清单见同目录 `430-stream-core-cloud.json`。临时脚本与原证据路径、摘要也已列入JSON。
