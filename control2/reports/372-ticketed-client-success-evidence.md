# 372：修复后真实客户端携票直连成功证据

**核验结论：Oreach `835d2dca3b2854508043f9711eb36f6aee3704eb` 的 push 精确产物通过完整携票客户端 loopback 门槛；同来源 PR 的 `ticketed-punch` 也通过。** push 原始去敏证据重新执行校验器后与产物内 `verified` 完全一致，8个checkpoint、4会话/3批准、两次正向双方签票STUN→同socket QUIC/TLS、重放拒绝与host回退、取消/关闭/设备撤销和清理均成立。

整轮工作流状态另行记录：截至 `2026-12-01T21:14:18.838454+00:00`，push Engine 为 `completed/failure`，原因是 `linux` job failure，`windows`、`android` skipped；`ticketed-punch` 保持 success。截至 `2026-12-01T21:14:18.886561+00:00`，PR Engine 仍 `in_progress`，其 linux 仍在执行。此结论只确认携票job通过。

已全文读取372任务、CLOUD-ONLY、329/337/342/356最终报告及356任务，并读取全部当前 `ticketed_punch_*`、`test_ticketed_punch.py`、Rust场景、workflow和相关生产调用链。实施步骤为：核对来源及只读状态，先取API元数据再下载精确ZIP，复验来源与协议，执行纯文件/内存反例，写本Markdown及同名JSON。首次写入前父仓和Oreach的 `git diff --check` 通过；报告按UTF-8/LF写入。

父仓 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；独占写集为本报告、同名JSON及自己的scratch `C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch`。本机Oreach读取时HEAD已为 `b0ebf9d3051b31efcaab4696a283404e31cb0b67`，此次从835的Git blob导出快照执行核查。本任务未修改生产源码、已有WIP或云端运行；未派生或联系代理，未运行本机服务、网络E2E或编译。收尾时观察到其他任务仍在推进父仓和Oreach的媒体相关WIP，均保持原状。

精确来源、运行与产物如下；push是主证据。

| 项目 | push主证据 | PR补充证据 |
|---|---|---|
| run / attempt | [46743573371](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46743573371) / 1 | [46743591612](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46743591612) / 1 |
| ticketed-punch job | [142989246156](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46743573371/job/142989246156)，success | [142990162634](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46743591612/job/142990162634)，success |
| artifact | [15537704748](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46743573371/artifacts/15537704748) | [15537519429](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46743591612/artifacts/15537519429) |
| artifact名称 | `engine-ticketed-client-46743573371-1` | `engine-ticketed-client-46743591612-1` |
| ZIP大小 | 18060 bytes | 18292 bytes |
| API/log/实下载ZIP SHA-256 | `dec68bd4f3f2d657ef4b24495483dcfdb5f3dad650fd302212fc831e60b074df` | `610a96fbfcea592b1a1cfa3826aeaf62bd2b401f44a3e12523b48abc8c396def` |
| evidence JSON SHA-256 | `b24fed09489139ed738a36cc841e3c35c7809edfcda59b03974a09ee69f33fc3` | `d546583b52ef55aa84d8b61bac11c96b824a19950d6b5ed03767bef505ca6c13` |
| source SHA | `835d2dca3b2854508043f9711eb36f6aee3704eb` | `835d2dca3b2854508043f9711eb36f6aee3704eb` |
| event / checkout SHA | `835d2dca3b2854508043f9711eb36f6aee3704eb` | `c4980a18a1f6985708275bbed233982ae2a2a2d8` |
| 实际客户端步骤（UTC） | 2026-12-01 21:05:57–21:06:53 | 2026-12-01 21:06:50–21:07:24 |
| 产物状态 | `passed / complete`，exit 0 | `passed / complete`，exit 0 |

两ZIP均未过期，只含 `ticketed-client-evidence.json`，ZIP全条目CRC通过；JSON条目CRC32分别 `d9c253cf`、`ca61e400`。API的artifact workflow_run、run/job的run_attempt与head、JSON的run/source/event及上传日志的ID/大小/digest全部关联。

PR的event/checkout是历史合并提交 `c4980a18a1f6985708275bbed233982ae2a2a2d8`，GitHub提交API确认父提交为main `79cebcf1763058a877c4a862f7e2fc867ead072e` 与835；source仍为835。两次运行的68个Oreach及70个Onexus来源摘要清单完全一致。没有用当前PR可变head替代该次run的来源。

固定Onexus为 `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`，Oreach使用的Ornova为 `1c2c613f3a61eea277e22368598407875ee8a011`。对138个已记录文件逐一读取精确Git blob并重新计算SHA-256，同时按固定提交的tracked路径重建来源清单，数量和内容均一致。Onexus自身锁文件另含Ornova `b48125bf327183d352675bf034823ddd6eb9312f`；两种依赖在云端构建日志中各自对应正确的workspace。

云端日志确认GitHub Hosted Compute Agent、Azure、Ubuntu 24.04.5；工具链Rust 1.100.1、Node 24.22.3、npm 11.19.1。固定运行依赖为Wrangler 4.169.0、Miniflare 5.20261127.0-beta、workerd 1.20261127.1，产物中的版本与原package-lock一致。

push的实际步骤如下，均为success：

| 步骤 | UTC开始 | UTC结束 | 证据 |
|---|---|---|---|
| Verify ticketed orchestration and evidence regressions | 2026-12-01T21:01:23Z | 2026-12-01T21:01:24Z | success |
| Prepare pinned real runtimes and passive capture | 2026-12-01T21:01:24Z | 2026-12-01T21:01:56Z | success |
| Build fixed Onexus signer runtime and UDP service | 2026-12-01T21:01:56Z | 2026-12-01T21:05:05Z | success |
| Build actual Oreach client integration binary | 2026-12-01T21:05:05Z | 2026-12-01T21:05:57Z | success |
| Actual ticketed clients and same socket QUIC authorization | 2026-12-01T21:05:57Z | 2026-12-01T21:06:53Z | success |
| Preserve redacted ticketed client evidence | 2026-12-01T21:06:53Z | 2026-12-01T21:06:54Z | success |

job日志记录24项Python回归通过、Onexus `cargo +1.100.1 build --locked --release --workspace` 实际完成release构建、Oreach `cargo +1.100.1 test --locked -p oreach-core --test ticketed_punch --no-run --message-format=json` 实际完成test构建。随后执行 `ticketed_punch_run.py` 的真实客户端步骤。

| 云端构建产物/记录 | push SHA-256 |
|---|---|
| client | `a4922fd116d9ae494310e39b62fbe0c1689f9a8baf12c562e73306a1663d520a` |
| onexus-server | `64539dd918608522b939afa5cd6a4b13500b8a711213a6311446be8c5153e19a` |
| onexus-setup | `794c10d9ca540469ce7936406b0ba446126f378cd702a8f5c38c76124c7a346e` |
| cargo_build_messages | `c7c1f11b1c566596402ffb7187f075b303065edfe7cb3cdf4171403b10a2e0cc` |
| engine_log | `4df364dcc0f0a62d5760f2dd017baf8d21eec798222245e8f5dabc2027de6de1` |

实际Rust用例为 `ticketed_punch_clients_approve_quic_cancel_revoke_and_replay`。该用例默认标记ignored，编排明确使用 `--exact --ignored --test-threads=1` 执行；源码门槛要求日志精确包含用例名通过及 `1 passed; 0 failed; 0 ignored`，且非零退出立即失败。push和PR均保存 `engine_exit_code=0`、`panic_count=0`、`panic_locations=[]`，完整checkpoint已实际写出。

原始engine.log、capture.log、票据、HTTP正文和PCAP按既定去敏策略没有进入artifact；二进制和构建JSONL也只保留摘要。本次直接重验归档、来源hash及协议摘要；精确单项计数、零kernel丢包、原票claims/FINGERPRINT和TLS载荷断言，由已匹配源码中不可跳过的云端校验路径、实际成功步骤及完整产物共同核实。临时反例中的合成日志只用于测试拒绝门槛。

push的8个checkpoint严格按下表顺序完成（全部时间为UTC，session列为去敏SHA-256）：

| checkpoint | UTC | session SHA-256 |
|---|---|---|
| `pending_cancelled` | 2026-12-01T21:06:04.256099Z | `2ed27938e654daff659c2abd48f5e991430238e1b84ada2f97b4c54ecc1dbd8d` |
| `primary_authorized` | 2026-12-01T21:06:36.669207Z | `5dc19c4ada7c9b13366987ef39df81f38fcd886fd5ef3fc0fd7ab4817b2fb847` |
| `primary_closed` | 2026-12-01T21:06:36.735765Z | `5dc19c4ada7c9b13366987ef39df81f38fcd886fd5ef3fc0fd7ab4817b2fb847` |
| `replay_fallback_authorized` | 2026-12-01T21:06:44.781152Z | `1323a62c8b7dbc5e88e74116236909fe3afe3b8510ac6725825839a3bb905d9f` |
| `replay_closed` | 2026-12-01T21:06:44.847453Z | `1323a62c8b7dbc5e88e74116236909fe3afe3b8510ac6725825839a3bb905d9f` |
| `revoke_authorized` | 2026-12-01T21:06:52.802521Z | `3c94dd2b123e0d8697cc663afdb4c307ad7d75636eed0a09a2fec91a00fbcf8b` |
| `device_revoked` | 2026-12-01T21:06:52.865141Z | `3c94dd2b123e0d8697cc663afdb4c307ad7d75636eed0a09a2fec91a00fbcf8b` |
| `engines_shutdown` | 2026-12-01T21:06:52.966013Z | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |

37条HTTP摘要包含：capabilities 11、registered 2、created 4、accepted 3、grant 6、candidates 6、closed 3、device_revoked 1、http_error 1；observer_error为0。四会话均属于同一对已注册设备，client摘要为 `7eb4fb8495e923726d221720ace69ee2a0fa5b5935461ac2fb2565f0b87e4ed7`，host/目标设备摘要为 `a7f6dcb3e192b34e7a799bce98f84bbb42df06f137de6b6a125389c5a342f71e`。撤销事件准确命中host。

| 会话 | 创建/批准/签票/候选/关闭次数 | 实际门槛与终态 |
|---|---|---|
| 待批准取消 | 1/0/0/0/1 | connect返回cancelled或authorization_denied；双方无认证引用、旧route领取transport失败、重新批准失败，然后写pending_cancelled |
| 首次正向 | 1/1/2/2/1 | 双方签票、同socket STUN→QUIC/TLS、双向会话绑定DATAGRAM；关闭后双方租约/保留引用失效，DATAGRAM/open_bi拒绝，旧route不可再次领取 |
| 跨会话重放回退 | 1/1/2/2/1 | 双方收到首会话仍有效的完整原响应；错误票未使用，被截留新票未发包；合法host回退和双向数据通过，关闭拒绝门槛与首会话相同 |
| 目标设备撤销 | 1/1/2/2/0 | 再次双方签票与同socket QUIC/TLS；撤销准确目标设备，双方旧租约/引用失效，transport取消、DATAGRAM/open_bi拒绝，最后shutdown |

两次正向的4个请求均逐项绑定HTTP票据摘要、会话、设备、批准时间、期限、候选代数1、UDP端口、事务和XOR-MAPPED-ADDRESS。端点均为127.0.0.1，Rust验票服务端口58843。

| 正向阶段 / 设备 | 客户端端口 | STUN transaction | 签票→请求→回复→候选（Unix秒） |
|---|---:|---|---|
| primary_authorized / host | 36887 | `8155898654e866c5337e7a1d` | 1796159192.556772 → 1796159192.557628 → 1796159192.557715 → 1796159192.572251 |
| primary_authorized / client | 34364 | `2af7e41cbae5734f323ed1ff` | 1796159194.179178 → 1796159194.180163 → 1796159194.180242 → 1796159194.196915 |
| revoke_authorized / host | 37778 | `feb3a13726544f2710a54ef3` | 1796159208.738976 → 1796159208.739742 → 1796159208.739821 → 1796159208.751268 |
| revoke_authorized / client | 49264 | `3ef2caa38ce5281e976dcaf1` | 1796159208.944182 → 1796159208.945038 → 1796159208.945114 → 1796159208.957875 |

4张正向票据均为不同摘要，原始完整响应与下发响应摘要一致，期限均为 `1796159220`。4个响应的来源为58843、目的端口与请求源端口一致，事务一一对应，XOR映射等于该设备实际loopback socket；生产候选逻辑据此只保留host，不重复添加srflx。完整票据摘要、响应摘要、报文摘要、JSON索引和精确时间见同名JSON的 `cloud_runs.push.correlation.positive_stun_links`。

| 建连场景 | 同socket端口对 | 授权前校验窗口内双向QUIC包数 |
|---|---|---|
| 首次正向 | 36887 ↔ 34364 | 11 + 13 = 24 |
| 错会话响应拒绝后的host回退 | 60770 ↔ 49075 | 11 + 20 = 31 |
| 设备撤销前正向 | 37778 ↔ 49264 | 12 + 15 = 27 |

完整捕获摘要为138包：4个携票Binding Request、4个Binding Success、45个Binding Indication、85个QUIC；Indication不计作携票或QUIC。以上各窗口的QUIC双向流与该会话候选端口一致，Rust在写authorized前还核验真实TLS的session/grant/route/peer device ID/公钥、双方lease session ID，以及带session ID和方向的双向DATAGRAM。三次建连共完成6次应用数据报发送并接收比对。

重放发生在新会话批准之后、候选发布之前，两端分别保持完整原响应和原票摘要一致：

| 设备 | 重放Unix秒 | 原票剩余有效秒数 | 原票再次发送 / 被截留新票发送 |
|---|---:|---:|---|
| host | 1796159200.669148 | 19.330852 | 0 / 0 |
| client | 1796159200.836513 | 19.163487 | 0 / 0 |

客户端 `PunchGrant::from_response` 按session/device拒绝该跨会话响应；`request_punch_grant` 返回无可用票后保留合法host路径。全捕获期仅出现两次正向会话的4张票，重放会话两张被截留新票在关闭后也未被发送。回退成功不替代正向携票成功门槛。

356修复已进入该次实际构建：Rust场景SHA-256为 `8d2686a0daa03e1d8936553a59db06f760829285b94a3963466cf2357ad1612e`，与356交付一致；关闭等待同时检查双方QUIC取消与双方Engine认证引用失效，原10秒窗口及全部拒绝断言保留。首次关闭HTTP回执 `1796159196.6842642` 后到 `primary_closed=1796159196.7357647` 约51.50ms；重放会话关闭约51.24ms；设备撤销回执 `1796159212.8141446` 后到 `device_revoked=1796159212.8651414` 约51.00ms，三条关闭/撤销链实际完成。356旧失败run只到primary_authorized，本轮已到engines_shutdown。旧run未存panic位置，仍不反推其具体panic行。

目标设备撤销之后另有一条DELETE返回401（`1796159212.8383362`），随后device_revoked与engines_shutdown均完成；原摘要仅保存路径hash，本报告保留该记录，不猜测具体URL。目标撤销成功回执和Rust旧对象拒绝断言独立成立。

抓包门槛要求tcpdump退出0且统计精确为 `0 packets dropped by kernel`，否则不能到passed。清理代码对本次Runtime管理的进程组执行TERM/KILL并wait，失败会上抛；push与PR的 `cleanup.remaining_process_groups=0`。

临时Python校验通过24项原有回归（0失败、0错误、0跳过），并对push真实归档的内存副本及专用mock运行34个明确拒绝反例。网络和真实子进程由审计钩子与外层mock禁止，写入限制在scratch，审计没有网络/进程启动事件。

| 反例 | 实际拒绝码 | 输入性质 |
|---|---|---|
| 错误撤销设备 | `wrong_device_revoked` | push证据内存副本 |
| 关闭checkpoint错会话 | `revoked_wrong_session` | push证据内存副本 |
| 创建目标错设备 | `session_device_pair_mismatch` | push证据内存副本 |
| 缺少第四会话 | `four_client_sessions_required` | push证据内存副本 |
| 缺少批准回执 | `three_approved_sessions_required` | push证据内存副本 |
| 正向响应被改写 | `positive_response_modified` | push证据内存副本 |
| 候选代数错配 | `candidate_contract` | push证据内存副本 |
| STUN来源端口错配 | `stun_not_candidate_socket` | push证据内存副本 |
| STUN目的端口错配 | `stun_wrong_destination` | push证据内存副本 |
| STUN事务错配 | `stun_success_missing` | push证据内存副本 |
| XOR映射错配 | `stun_mapping_not_observed_socket` | push证据内存副本 |
| STUN使用过期票 | `stun_outside_ticket_lifetime` | push证据内存副本 |
| 同socket缺少一个方向QUIC | `quic_did_not_reuse_candidate_socket` | push证据内存副本 |
| 重放早于批准 | `replay_outside_approved_session` | push证据内存副本 |
| 重放晚于授权 | `replay_outside_approved_session` | push证据内存副本 |
| 重放原票已过期 | `replay_ticket_already_expired` | push证据内存副本 |
| 重放候选早于原响应 | `replay_candidate_order` | push证据内存副本 |
| 重放来源会话错配 | `replay_not_from_other_real_session` | push证据内存副本 |
| 重放完整原响应被改写 | `replay_response_not_original` | push证据内存副本 |
| 重放会话关闭后迟发被截留新票 | `unattributed_or_replay_ticket_sent` | push证据内存副本 |
| 重放原票被再次发送 | `client_ticket_not_sent_once` | push证据内存副本 |
| 合法host回退socket错配 | `quic_did_not_reuse_candidate_socket` | push证据内存副本 |
| 缺少关闭checkpoint | `engine_checkpoints_incomplete` | push证据内存副本 |
| 非零退出伪装passed | `engine_test_failed` | push证据内存副本 |
| 存在残留进程组 | `process_cleanup_not_zero` | push证据内存副本 |
| 门控关闭仅有普通host成功 | `production_punch_gate_disabled` | push证据内存副本 |
| 单项测试非零退出 | `engine_test_failed` | 合成日志门槛测试 |
| 零项测试 | `engine_exact_test_count` | 合成日志门槛测试 |
| 单项被ignored跳过 | `engine_exact_test_count` | 合成日志门槛测试 |
| 错误测试名 | `engine_exact_test_name` | 合成日志门槛测试 |
| 缺少测试汇总 | `engine_exact_test_count` | 合成日志门槛测试 |
| 抓包存在丢包 | `capture_dropped_packets_or_missing_statistics` | 抓包进程mock |
| 抓包缺少丢包统计 | `capture_dropped_packets_or_missing_statistics` | 抓包进程mock |
| 抓包进程非零退出 | `capture_failed` | 抓包进程mock |

PR补充核验也重新执行同一校验器，得到完整8个checkpoint、4会话/3批准、4个STUN请求及4个匹配回复、2个跨会话原响应拒绝；139包摘要中QUIC81、Indication50。两正向同socket双向QUIC分别25和22包，回退27包；exit0、panic0、清理0。PR的阶段、source/event区别和全部摘要独立保存在同名JSON。

本轮通过范围为GitHub-hosted loopback上的真实双Engine→真实CF签票→真实Rust验票STUN→同socket QUIC/TLS及生命周期链。临时Worker配置明确 `PUNCH_ENABLED="true"`，11次能力摘要均punch=true、relay=false、普通stun_endpoints为空；默认配置未设置PUNCH_ENABLED，生产标志仍false，未部署。公网NAT/跨网络真机、媒体捕获/编码/解码/呈现及硬件媒体未在本轮运行，`public_nat_verified=false`、`hardware_media_verified=false`。本任务未重复351/360媒体验收。

可复验的来源位置如下；链接固定到本次提交，行范围同时写入JSON。

| 来源位置 | 门槛 |
|---|---|
| [Oreach/tests/transport/ticketed_punch_run.py:37](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/tests/transport/ticketed_punch_run.py#L37-L64) | 固定来源、锁文件、实际compiler-artifact与二进制摘要 |
| [Oreach/tests/transport/ticketed_punch_run.py:123](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/tests/transport/ticketed_punch_run.py#L123-L129) | 抓包进程退出0及kernel丢包精确为0，随后解析PCAP |
| [Oreach/tests/transport/ticketed_punch_run.py:132](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/tests/transport/ticketed_punch_run.py#L132-L149) | 实际可执行文件按exact/ignored执行指定单项测试 |
| [Oreach/tests/transport/ticketed_punch_run.py:199](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/tests/transport/ticketed_punch_run.py#L199-L227) | 退出码/诊断/抓包/测试计数/跨层校验/清理均成功后才写passed |
| [Oreach/tests/transport/ticketed_punch_checks.py:27](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/tests/transport/ticketed_punch_checks.py#L27-L31) | 实际日志必须为1 passed、0 failed、0 ignored及精确测试名 |
| [Oreach/tests/transport/ticketed_punch_checks.py:39](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/tests/transport/ticketed_punch_checks.py#L39-L79) | 四会话、三批准、同一对已注册设备与目标撤销 |
| [Oreach/tests/transport/ticketed_punch_checks.py:95](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/tests/transport/ticketed_punch_checks.py#L95-L185) | 完整checkpoint、真实票据、同socket、原响应重放和host回退 |
| [Oreach/tests/transport/ticketed_punch_proxy.py:31](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/tests/transport/ticketed_punch_proxy.py#L31-L98) | 创建/批准/候选/关闭回执绑定与原始响应观察 |
| [Oreach/tests/transport/ticketed_punch_capture.py:11](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/tests/transport/ticketed_punch_capture.py#L11-L43) | STUN事务、USERNAME摘要、FINGERPRINT与XOR映射解析 |
| [Oreach/engine/core/tests/ticketed_punch.rs:36](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/engine/core/tests/ticketed_punch.rs#L36-L114) | 明确申请/批准、真实TLS身份、租约会话与双向数据报 |
| [Oreach/engine/core/tests/ticketed_punch.rs:116](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/engine/core/tests/ticketed_punch.rs#L116-L161) | 356关闭等待与旧租约/引用/transport/route拒绝 |
| [Oreach/engine/core/tests/ticketed_punch.rs:163](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/engine/core/tests/ticketed_punch.rs#L163-L225) | 四会话顺序、取消、关闭、重放、设备撤销和shutdown |
| [Oreach/engine/core/src/control_plane/candidates.rs:61](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/engine/core/src/control_plane/candidates.rs#L61-L134) | 客户端拒绝错会话/设备/期限的真实PunchGrant |
| [Oreach/engine/core/src/control_plane/candidates.rs:193](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/engine/core/src/control_plane/candidates.rs#L193-L287) | 真实Ornova携票探测与loopback映射去重 |
| [Oreach/engine/core/src/control_plane/transport.rs:161](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/engine/core/src/control_plane/transport.rs#L161-L229) | 真实设备请求签票与拒绝响应后的合法回退 |
| [Oreach/engine/core/src/control_plane/transport.rs:337](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/engine/core/src/control_plane/transport.rs#L337-L381) | 同UDP socket采集票据候选及候选回执校验 |
| [Oreach/engine/core/src/control_plane/transport.rs:462](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/engine/core/src/control_plane/transport.rs#L462-L514) | 同socket QUIC与TLS grant/session/peer校验 |
| [Oreach/engine/core/src/control_plane/established.rs:36](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/engine/core/src/control_plane/established.rs#L36-L46) | 认证引用来自DirectSession的真实TLS身份 |
| [Oreach/engine/core/src/control_plane/established.rs:128](https://github.com/chenming0v0/Chenova-Oreach/blob/835d2dca3b2854508043f9711eb36f6aee3704eb/engine/core/src/control_plane/established.rs#L128-L140) | 25ms生命周期轮询后撤销引用并取消transport |
| [Onexus/tests/cf_punch_checks.py:88](https://github.com/chenming0v0/Chenova-Onexus/blob/012538b12decc6b16ce09b2f1e9fbf7b61c7edfe/tests/cf_punch_checks.py#L88-L108) | CF响应及票据claims的session/device/peer/probe/期限/端点绑定 |
| [Onexus/tests/cf_punch_runtime.py:96](https://github.com/chenming0v0/Chenova-Onexus/blob/012538b12decc6b16ce09b2f1e9fbf7b61c7edfe/tests/cf_punch_runtime.py#L96-L128) | 整组TERM/KILL、wait与清理失败传播 |
| [Onexus/cf-edge/src/punch-config.ts:14](https://github.com/chenming0v0/Chenova-Onexus/blob/012538b12decc6b16ce09b2f1e9fbf7b61c7edfe/cf-edge/src/punch-config.ts#L14-L22) | 默认关闭，仅显式true并配置有效时声明能力 |

原始去敏归档、GitHub日志/API响应、精确来源快照和临时验证材料全部保存于自己的scratch。以下为主要入口，所有材料路径/大小/SHA-256均已写入同名JSON的materials；138个来源文件逐项摘要在source_verification。

| 材料 | SHA-256 |
|---|---|
| [push-artifact-15537704748.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/push-artifact-15537704748.zip>) | `dec68bd4f3f2d657ef4b24495483dcfdb5f3dad650fd302212fc831e60b074df` |
| [push-ticketed-client-evidence.json](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/push-ticketed-client-evidence.json>) | `b24fed09489139ed738a36cc841e3c35c7809edfcda59b03974a09ee69f33fc3` |
| [push-job.log](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/push-job.log>) | `0ff394c9399ea645956674630be312f0e65d790db2664c7a81c4ea6bfc21053f` |
| [pr-artifact-15537519429.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/pr-artifact-15537519429.zip>) | `610a96fbfcea592b1a1cfa3826aeaf62bd2b401f44a3e12523b48abc8c396def` |
| [pr-ticketed-client-evidence.json](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/pr-ticketed-client-evidence.json>) | `d546583b52ef55aa84d8b61bac11c96b824a19950d6b5ed03767bef505ca6c13` |
| [collect_sources.py](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/collect_sources.py>) | `1e1f7eac80bb0cb2168ec6185f2531c96025c8de3026ee3a77e5c66a9d38fbc8` |
| [audit_protocol.py](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/audit_protocol.py>) | `7d8a4ba79351d80892db3cc75b3fbefbd1a3b7dde65c5020a49bbcdd27ed1089` |
| [verify_372.py](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/verify_372.py>) | `614af2a3e9c710c3e092aa05f524a848620f3c386d620e2587c8a6d5aaf867cb` |
| [372-offline-validation.json](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/372-offline-validation.json>) | `de459acec5979df62a0d97fcbe0fa2eddd9223a63b6f548357d99d621c34a774` |
| [source-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/source-verification.json>) | `d11c4bb2065a6ce348afff23cbeb6637a65294ef691d2b9921adc18013098f9a` |
| [regression-24.log](<C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/regression-24.log>) | `7d891c854c02f51fc577e1038379522f870d9013f714491e65f781cf082a1f8c` |

复验命令（第一条只读本地Git对象，第二条仅文件/内存/mock；均不联网、不运行服务或构建产物）：

```bash
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/collect_sources.py"
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-58df51fb/scratch/verify_372.py"
```

结构化报告：[372-ticketed-client-success-evidence.json](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/372-ticketed-client-success-evidence.json>)。核验已完成；父仓交付仅本Markdown和同名JSON，生产代码无修改、未提交、未推送、未dispatch或取消运行。
