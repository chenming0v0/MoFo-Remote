# 424：公共 route/client 复审、整合与云端测试接线

## 执行前方案

- owner：codex-2daca41e；独立执行，不派生或联系代理。
- 固定基线：84608b77fb68748d7b46919da8a9ccf46c511749。
- 独占工作树：C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-424-adapter-integration；分支 codex/stream-adapter-integration。
- 临时文件：C:/Users/HEI/.fastctx/world/conversations/codex-2daca41e/scratch。
- 已全文读取 424 任务、CLOUD-ONLY、581 行 stream-change-v2 设计、403/409/411/412 任务及最终报告。上下文压缩后重读 424 任务。
- 编辑前工作树干净，git diff --check 通过；生产、测试及现有相关 workflow 为 index/worktree LF，无待处理 CRLF 差异。

1. 复审固定六个提交的生产调用路径、旧 v1 兼容和真实测试源码；用临时 Python 源码绑定/内存时序验证 route join/排空/停止和 client slot/取消/只读配对逻辑。只修现实影响本需求的问题。
2. 顺序拣选 411 四个提交 fb32136a8a8d187b9c2679e4ad360954ab11baf4、482c3902763d5dea031cc24b691a2797ac7b2fc3、0a7c689eae23fd9ceacbf32e7b137295ff326faa、bc8a6403feaa020734be6212cb661512a086e605，以及 412 两个提交 f3157402a6b0d0873b414af36a95b823183037d7、71905bfa595a244ed082164d5f3f615d603eb75b。记录对应新 SHA。
3. 接入 route 库4/预算1/QUIC8/Tailnet3精确方法和零 skip 门禁，保留原 transport/MTU/FIN；Tailnet 在原真实控制环境生命周期内执行。接入两份 mock DLL、Rust stream_restart 12 项、原 native_loading、静态检查及独立私有导出核验。
4. 沿现有真正 hosted Windows producer/媒体环境接入 cached_restart_native.py 的一次 PIN、8000→14000→8000 及负例；保持同 SHA/run/attempt/hash 来源绑定及失败归档。
5. 执行允许的 Python 静态/mock/文件检查和 Git diff 审查，精确 git add/commit --only 分小提交；报告完整 SHA、精确文件、已验/待验、父装配最小 delta 及云端命令/数量。

限定写集：原 411/412 的生产/测试文件；tests/media/transport/run_cloud.py 及其验收/结果脚本；tests/media/protocol/CMakeLists.txt 和必要 Windows 动态测试 driver、私有 client 导出核验；实际 route/media/native workflow 仅上述接线和门禁。父仓仅本报告且不提交。core、media-api、共享 app、平台 host/native/sink、Java/Kotlin、公共来源锁/catalog/Cargo.lock/FFI 装配及根 QA 均不写。

本机只做 Git、Python 文件/hash/归档/静态/mock、GitHub只读。Rust/C/C++编译、格式器、服务、真 socket、应用及媒体均留父集成在真正云端执行；本任务不 push/dispatch/cancel。

## 最终状态

限定整合与云端接线已完成；9个提交均在指定temp树，工作区干净。最终HEAD：`a7966d212486add70b4d2cd816d61b87c3a377ff`。父源码dev未写入，本报告未提交。未派生/联系代理，未push/dispatch/cancel，未进行本机编译、格式器、动态媒体库加载、真socket或媒体运行。

本次实际执行的是Python源码/文件/时序模型和静态解析。新增Rust/C++、真实QUIC/Tailnet、Windows动态库和HTTPS测试源码及门禁已接通，真实结果待父集成以最终候选同SHA运行。本交付不构成manager/两平台完整S1装配或decode/present验收。

## 顺序提交与拣选映射

| 原来源 | 424拣选后完整SHA | 内容 |
|---|---|---|
| `fb32136a8a8d187b9c2679e4ad360954ab11baf4` | `d000043817b36ba5ae747de62375b3e717b51a3e` | refactor: 分离媒体路由固定端口与流资源 |
| `482c3902763d5dea031cc24b691a2797ac7b2fc3` | `2357e29e6188420a71f0d52876fb1771a759c584` | feat: 实现同路由流代次回收与激活 |
| `0a7c689eae23fd9ceacbf32e7b137295ff326faa` | `0e7b279a0ea56e57009334ad12e444684b7fc83b` | fix: 固定排队包代次并收紧流端口释放 |
| `bc8a6403feaa020734be6212cb661512a086e605` | `9ee46e828cffdc3dae6188535c37f45c2cbf5289` | test: 增加流路由双切与停止隔离回归 |
| `f3157402a6b0d0873b414af36a95b823183037d7` | `8623259abe85e27a5e45fc84abca120fea9413dd` | feat: 支持同批准客户端缓存重启 |
| `71905bfa595a244ed082164d5f3f615d603eb75b` | `7a31e997395c383c83d91c14713d155077947b45` | test: 覆盖缓存重启与配对撤销回收 |

后续提交依次为：

- `2ec16ec15761136fca0c08afed10ddf8b69a829a` — test: 接通流路由云端回归与精确结果门禁。
- `e0e39dd2effca12096c1846c31a85901f0aa7af5` — test: 补充双重启后普通新批准兼容回归。
- `a7966d212486add70b4d2cd816d61b87c3a377ff` — test: 接通云端客户端重启与HTTPS验收。

## 生产调用路径复审结论

1. `GameStreamProxy::open → RouteState::start → StreamRouteEpoch::start`保存同一RouteState/RouteLease和PortBindings。原构造入口全部默认Legacy；v2仅由显式协商构造入口选择。QUIC acceptor/datagrams仍各take一次，切换重建epoch不会重新领取读者。
2. `quiesce_stream`在close_gate内取消旧epoch，关闭/清空其队列，真实join Jobs后才对固定UDP读至WouldBlock并拒绝旧TCP backlog，最后签发RouteQuiescent。`activate_stream`消费绑定Arc/from/key的证明，再排空交易间隙残包；host新三路临时socket全部绑定后才释放旧端口。每个TCP复制scoped子线程由其job等待；旧epoch关闭不等于关闭控制wire/QUIC会话/Node。
3. UDP队列和packet固定入队revision，发送使用packet.revision；QUIC按profile/revision选择epoch。Tailnet先验批准peer，再验wire/channel/profile/revision，之后才建立peer映射。v1/v2数据报头分别10/18字节；v2严格独立TCP头拒绝未知/重复字段。MTU各路径按profile计算，固定packet_size不足明确拒绝。
4. close在后台join前同步锁存不可复位Stop；activate/quiesce与join共用生命周期闸门，registry关闭、租约取消及墓碑都阻止复活。流连接结束带创建时StreamKey；实际会话断线和真正I/O错误仍进入会话停止路径。
5. `ClientBackend::start`和`ClientStreamControl::restart`共用同一个MoonlightClient inner/slot。start保持原pair.prepare/PIN；restart在旧slot清空后检查原lease/route Arc、Surface、可信offer、新request/revision/operation/cancel/events，消费首轮成功保存的关联。新Session/native/sink/events各自新建。
6. stop路径保持interrupt→wait_start→native.stop→sink.close→native.destroy→slot清空。阻塞调用返回后重核取消/lease/route/terminal；失败不保存可重启关联，回收失败保留旧slot供stop重试。首轮成功、双重启和普通新批准仍走各自明确入口。
7. 私有revalidate导出仅加载原缓存五项，校验client identity和DER对应可信offer，再走固定证书HTTPS serverinfo并确认paired；没有PIN、身份生成、写入/删除缓存或HTTP降级。Rust可选加载该符号；缺符号保留11项v1加载和普通start，restart为Unsupported。

复审未发现需要额外修改411/412生产实现的现实问题；最终生产文件与两份固定来源提交完全一致。实际补强集中于云端未执行新target的缺口、精确结果门禁、普通新批准回归，以及真实HTTPS驱动的私有目录/初始化与清理失败证据。

## 精确文件清单

以下38项均相对唯一工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-424-adapter-integration/`，为固定基线到最终HEAD的完整Git差异。完整每提交文件表及SHA256见scratch的424-final-delivery.json。

- `.github/workflows/media-control2.yml`
- `.github/workflows/media-transport-control2.yml`
- `engine/media-client/Cargo.toml`
- `engine/media-client/native/client_bridge.c`
- `engine/media-client/native/client_stream_control.h`
- `engine/media-client/src/ffi.rs`
- `engine/media-client/src/lib.rs`
- `engine/media-client/src/session.rs`
- `engine/media-client/src/stream_restart.rs`
- `engine/media-transport/src/control.rs`
- `engine/media-transport/src/lib.rs`
- `engine/media-transport/src/limits.rs`
- `engine/media-transport/src/ports.rs`
- `engine/media-transport/src/quic.rs`
- `engine/media-transport/src/route.rs`
- `engine/media-transport/src/stream_epoch.rs`
- `engine/media-transport/src/tailnet.rs`
- `engine/media-transport/src/tcp_proxy.rs`
- `engine/media-transport/src/udp_proxy.rs`
- `tests/media/protocol/CMakeLists.txt`
- `tests/media/protocol/cached_restart.rs`
- `tests/media/protocol/cached_restart_cloud.py`
- `tests/media/protocol/cached_restart_evidence.py`
- `tests/media/protocol/cached_restart_mock.cpp`
- `tests/media/protocol/cached_restart_native.py`
- `tests/media/protocol/cached_restart_support.rs`
- `tests/media/protocol/client_stream_exports.py`
- `tests/media/protocol/run_restart_cloud.py`
- `tests/media/protocol/test_restart_cloud.py`
- `tests/media/protocol/test_stream_restart.py`
- `tests/media/transport/Cargo.toml`
- `tests/media/transport/cloud_evidence.py`
- `tests/media/transport/run_cloud.py`
- `tests/media/transport/stream_epoch.rs`
- `tests/media/transport/stream_epoch_codec.rs`
- `tests/media/transport/stream_epoch_support.rs`
- `tests/media/transport/stream_epoch_tailnet.rs`
- `tests/media/transport/test_cloud_evidence.py`

## 实际本机验证

| 验证 | 结果 | 边界 |
|---|---|---|
| scratch/audit_adapter_sources.py | 10项通过 | 固定基线Git blob及当前源码锚点、内存时序；复现旧UDP源固定、wire墓碑、重贴revision风险、重复pair attempt阻断；不是Rust或socket |
| tests/media/transport/test_cloud_evidence.py | 4项通过 | 精确方法/汇总/过滤；10种缺项、重复、ignored、失败等拒绝样例；源码名单与Tailnet停止顺序 |
| tests/media/protocol/test_stream_restart.py | 13项通过 | 源码约束/内存模型，含14个逐阶段取消或失败子场景与4种缓存缺失模型 |
| tests/media/protocol/test_restart_cloud.py | 6项通过 | 12项Rust实际方法清单、两库/CMake/workflow、私有导出与v1分离、5类来源变化和13类不完整证据拒绝 |
| scratch/mock_native_driver.py | 11个替身场景通过 | 成功+host启动/create/configure/pair/revalidate/select/start/frame/close/host stop故障，检查替身资源回收及失败证据；无DLL/网络 |
| 原transport/static_check.py | 通过 | 固定来源、原FIN、依赖锁策略和云端门禁保持 |
| 原protocol/check_static.py | 通过 | 49文件，冻结v1 ABI仍11项；其自身syntax_files=0，语法另由下项完成 |
| Tree-sitter + Python AST/TOML/YAML | 23份Rust/C/C++/头语法、所有改动Python/TOML与2份workflow通过 | 静态解析，不是类型检查/编译 |
| Git/摘要/写集 | 38文件UTF-8/LF/无BOM、diff --check；782个保护路径零Git差异 | 依赖不变；生产源码匹配复审的411/412；最终工作区干净 |

所有临时脚本/JSON均在 `C:/Users/HEI/.fastctx/world/conversations/codex-2daca41e/scratch/`：

- `audit_adapter_sources.py` / `424-source-audit.json`：源码绑定和基线阻断复现。
- `mock_native_driver.py` / `424-native-driver-mock.json`：驱动控制流替身结果。
- `424-static-check.json`：各文件SHA256、23份语法名单、782个保护路径。
- `424-cherry-picks.json`：六个原SHA到新SHA映射及各提交文件。
- `424-final-delivery.json`：完整9提交、38文件/摘要、最终HEAD和工作区状态。

## 云端入口、精确数量和待验

### Route

现有 `.github/workflows/media-transport-control2.yml` 的transport矩阵继续使用真正ubuntu-24.04、Rust1.100.1、Go1.27.1、Python3.12.8、固定Ornova `b48125bf327183d352675bf034823ddd6eb9312f`。准确入口保持：

```bash
python -B "$GITHUB_WORKSPACE/Chenova-Oreach/tests/media/transport/run_cloud.py"   --source "$GITHUB_WORKSPACE" --work "$RUNNER_TEMP/media63-$ROUTE"   --route "$ROUTE" --oreach-sha "$OREACH_SOURCE_SHA"
```

ROUTE分别为quic/tailnet；work必须是新的独立目录。launcher在其真实workspace内执行：

```text
cargo +1.100.1 test --locked -p oreach-media-transport --lib -- --test-threads=1
cargo +1.100.1 test --locked -p media-route-cloud-tests --test stream_epoch v2_fixed_packet_ -- --test-threads=1
cargo +1.100.1 test --locked -p media-route-cloud-tests --test stream_epoch quic_ -- --include-ignored --show-output --test-threads=1
cargo +1.100.1 test --locked -p media-route-cloud-tests --test stream_epoch stream_epoch_tailnet:: -- --include-ignored --show-output --test-threads=1
```

必需数量依次4/1/8/3，均零failed/ignored。分组的filtered数精确11/4/9，只对应另两组已登记方法；三个组覆盖全部12个stream_epoch方法。库4及预算1在两个矩阵中各跑一次。保留原QUIC13项（含faults/MTU）、Ornova PMTU4项、Tailnet5项（含FIN/socket/limits）、Go bridge/ABI及原Tailnet consent流程。QUIC矩阵Rust合计30项；Tailnet路由Rust合计13项，另保留其consent/Go测试。

Tailnet新3项在原testcontrol启动、动态库已构建且测试认证环境已设置后执行，位于control-stop之前；每个真实Rust测试在调用中创建并登录两Node，完成后才关闭Node。不能把三项移到launcher返回之后补跑。results.json分别保存unit/stream_budget/stream_quic或stream_tailnet；原日志和校验和在成功/失败均归档。

新精确方法名由cloud_evidence.STREAM_TESTS冻结如下：

**unit（4项）**

- `stream_epoch_codec::queued_payload_keeps_enqueue_revision_and_cancel_cannot_reopen_it`
- `stream_epoch_codec::strict_stream_header_preserves_fragment_tail_and_legacy_rejection`
- `stream_epoch_codec::v1_and_v2_envelopes_keep_exact_layout_and_revision`
- `tests::mtu_headers_and_queue_budgets_follow_frozen_contract`

**budget（1项）**

- `v2_fixed_packet_mtu_uses_eighteen_bytes_without_shrinking`

**quic（8项）**

- `quic_close_and_revocation_win_activation_races`
- `quic_connection_events_keep_original_key_and_session_failure_is_terminal`
- `quic_legacy_default_keeps_wire_v1_and_rejects_stream_control`
- `quic_owned_readers_constructor_reuses_dispatcher_after_switch`
- `quic_proofs_are_bound_current_and_cannot_revive_close`
- `quic_real_host_io_failure_remains_session_terminal`
- `quic_same_lease_two_switches_new_sources_fixed_ports_and_single_reader`
- `quic_strict_headers_and_wrong_epoch_never_connect_host`

**tailnet（3项）**

- `stream_epoch_tailnet::tailnet_mtu18_rejects_oversize_and_close_is_final`
- `stream_epoch_tailnet::tailnet_same_lease_two_switches_keep_ports_and_mtu18`
- `stream_epoch_tailnet::tailnet_stale_packet_cannot_capture_new_peer_port`

### Windows Rust / 动态ABI

`.github/workflows/media-control2.yml` windows-native沿原windows_clients.py生产构建自动构建两份专用库，准确路径为 `build/media-clients/native-build/bin/oreach_restart_mock.dll` 和 `oreach_restart_legacy.dll`。两库没有install，也不加入正式包名单。准确入口：

```text
python -B tests/media/protocol/run_restart_cloud.py --bundle build/media-release-clients --fixtures build/media-clients/native-build/bin --output build/media-hosted-evidence/restart
```

driver先验证同SHA/run/attempt/lock完整生产包及冻结11项v1+独立私有符号，再设置绝对路径OREACH_RESTART_MOCK_LIBRARY、OREACH_RESTART_LEGACY_LIBRARY、OREACH_PROTOCOL_LIBRARY、OREACH_WINDOWS_MEDIA_LIBRARY。它实际分别运行：

```text
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked --target x86_64-pc-windows-msvc -p oreach-media-client --test native_loading -- --test-threads=1
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked --target x86_64-pc-windows-msvc -p oreach-windows-media --test native_loading -- --test-threads=1
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked --target x86_64-pc-windows-msvc -p oreach-media-client --test stream_restart -- --test-threads=1
```

精确1+1+12项，零失败/忽略/过滤，分别保存原生client、Windows sink和stream restart日志。原两项方法为load_ucrt64_library_from_rust_and_call_frozen_abi、msvc_loads_ucrt64_windows_sinks。12项精确方法：

- `abandoned_restart_future_is_still_joined_by_stop`
- `cancellation_at_each_native_restart_stage_waits_for_cleanup`
- `changed_actual_app_and_terminal_success_never_create_a_restartable_stream`
- `failed_native_or_sink_join_keeps_slot_busy_until_stop_retry_succeeds`
- `failure_at_each_native_restart_stage_reclaims_every_owner`
- `initial_pair_then_two_cached_restarts_keep_approval_route_surface_and_identity`
- `missing_optional_symbol_keeps_original_start_and_rejects_restart_before_drain`
- `missing_or_changed_cache_fails_without_second_pin_or_identity_rewrite`
- `restart_checks_v2_datagram_overhead_before_allocating_native`
- `restart_rejects_unrelated_resources_keys_and_reused_operation`
- `restart_waits_for_old_slot_join_and_destroy`
- `revoked_lease_route_or_surface_cannot_be_restored_by_a_new_request`

现有 `media-hosted-evidence-<run>-<attempt>` always产物包含restart/results.json、三个日志、源码/库摘要和SHA256SUMS。缺任一库/符号/方法即失败，不以编译完成代替执行。生产v1集合、生成器和ABI头未改。

### 真正 Windows native / HTTPS

同一个media-control2.yml的interactive job消费本次run/attempt的media-native-clients与media-windows-sunshine包，经原prepare_interactive.py验证后，等待原hosted_desktop/prepare.py真实桌面/音频准备成功，再执行：

```text
python -B tests/media/protocol/cached_restart_cloud.py run --inputs build/interactive-input --preparation build/media-interactive-preparation --output build/media-cached-restart-evidence --private <RUNNER_TEMP>/cached-restart-private
python -B tests/media/protocol/cached_restart_cloud.py verify --inputs build/interactive-input --preparation build/media-interactive-preparation --output build/media-cached-restart-evidence
```

包装器调用真实cached_restart_native.py，使用上述已验证包里的oreach_media_client.dll和受控Sunshine.exe。重新绑定三份包BUILD-INFO/SHA256SUMS、source/run/attempt/lock、两个实际二进制hash及12份相关源码hash，收集每次新句柄的首压缩访问单元摘要；host私有状态目录明确设置给受控Sunshine。必需6项检查：

- `one_pair_two_new_native_restarts`：一次实际PIN、三个不同native句柄、8000→14000→8000、每轮真实H264访问单元。
- `all_five_missing_cache_entries_fail_without_writes`：本地ID、peer ID、client cert、private key、server DER五项分别缺失都拒绝且不补写。
- `changed_offer`：-19。
- `host_revoked_cached_pair`：真实host删除配对状态但保持证书，-16。
- `changed_tls_certificate`：真实TLS服务端换证，-19。
- `cancel_in_https_serverinfo`：在真实HTTPS握手等待中interrupt，-22。

结果必须满足client已关闭、host已退出、日志reader已join。新gate是必需步骤，skipped或失败会使现有windows-media-gate失败。`media-cached-restart-<run>-<attempt>`在成功/失败always上传公开结果；只白名单复制evidence.json，私有证书/密钥/PIN及原始native日志留RUNNER_TEMP。该证据证明公共native/HTTPS控制和压缩访问单元，不是平台decode/present、manager交易或完整route epoch媒体。

### 尚待父集成实际执行

最终集成候选需在真正云端完成上面Rust/C++/DLL/socket/HTTPS全部命令。格式同样待云端，可在对应源码树运行 `cargo +1.100.1 fmt --manifest-path engine/Cargo.toml -p oreach-media-client -p oreach-media-transport --check` 并按云端结果处理；本机未运行格式器。当前没有本424候选的云端run/attempt/artifact，以上均为已接线必验项。

## 父集成最小装配 / 锁 / 平台 delta

- `engine/ffi/src/assembly/windows.rs:72` 与 `engine/ffi/src/android_assembly/runtime.rs:69`：保留同一个Arc<MoonlightClient>，原v1 client取client.clone()，C0 StreamAdaptersV2.client取同一Arc。该基线MediaAdapters尚无v2字段，消费395最终承载StreamAdaptersV2的接口，不新增第二个client owner。supported必须在drain前作为本次协商能力门槛。
- Windows `assembly/windows.rs:389,406` 与Android `android_assembly/route.rs:52,74`：在批准时从395真实协商profile构造RouteStreamConfig::negotiated(profile, events)，改调用new_quic_readers_with_stream_control / new_tailnet_with_stream_control；继续传唯一已分离reader，同一proxy Arc同时登记原route与StreamAdaptersV2.route。原RouteSlot仍引用该proxy；若父接口需要经RouteSlot转发扩展，必须委托同一个current，不新建代理。
- 两平台当前prepare等待仍调用requirements.negotiate(size)，接v2后须使用negotiate_for(size, profile)；交易prepare再次调用proxy.check_stream_mtu(route.as_ref())。当前生产audio/control上界均1400，v2需要真实max_datagram至少1418；例如实测1414必须拒绝，不能沿用v1的1410预算或临时改小声明。固定video1024+overhead64+header18需至少1106。这些平台装配路径由父/平台owner修改。
- 395依次完成旧client native/旧host session真实stop/join，再quiesce(route, from)；host activate后committed，client收到后activate，再用新OperationContext/cancellation/RevisionEvents调用restart。route.open仍绑定会话级取消源和SessionEvents。RouteEpochEvents只把原key的连接级终止送入395预期旧流窗口；真正会话错误保持完整Stop。
- 396/397交付后，在原同host/sink factory上登记StreamAdaptersV2.host和.observation，保留Surface/长期hold及当前音量/模式恢复；实际host join/新session/decoder/present回执仍由两平台和manager验收。该基线Windows factory初始音量为0，Android用默认options，新的sink恢复现会话状态由平台接缝负责。
- 本424没有新增Cargo依赖或锁更新需求。`engine/Cargo.toml`现有Ornova固定为73d5bd3d1b03d756addfb58aeb238d81abfdf8dd；独立transport云端按其原固定来源b48125bf327183d352675bf034823ddd6eb9312f运行，二者未被悄悄替换。主engine Cargo.lock、transport Cargo.lock、upstreams.lock、sources catalog及冻结v1导出表均保持。
- 私有导出只有 `oreach_media_client_revalidate_pairing_v2`。Windows本次两处实际库核验已接；父若将同能力带入其他平台安装验收，可使用tests/media/protocol/client_stream_exports.py的独立CLIENT_STREAM_V2/check_symbols核验既有导出解析结果，不能把它并入冻结CLIENT 11项或重生成旧ABI。生产CMake无需额外源列表，因为实现仍在原client_bridge.c。

## 最终核对

- `engine/Cargo.lock` SHA256：`0efafe5216f066e6112df1e67e1c3db254bf408967a374611141ec7b435a18fa`。
- `tests/media/transport/Cargo.lock` SHA256：`7af36f067a53c0f881a9256f348408cf18a2a4e4b324cb5bb7ab51db6b5397ef`。
- `third_party/media/upstreams.lock.json` SHA256：`87fbcce5be5b4ee82c711db07af328b9610f64d1e89ea610ba129b53a81e19c6`。
- `engine/native/include/oreach_media_v1.h` SHA256：`9c8756f1ac35ad92ec86fe9a4f8ddbd4b61fecc7c774e5ab150ff4ed33e30885`。
- `scripts/release_media/native_contract.py` SHA256：`0997dfc61e96829e50d156fd39738f3b06281979f9a90ae6be5fd90a4ea24284`。

最终提交后核对38文件内容与静态检查manifest完全一致、9提交文件集可追溯、工作区干净。整合者应使用上述完整SHA顺序，真实云端结果仍待父集成发起与验收。
