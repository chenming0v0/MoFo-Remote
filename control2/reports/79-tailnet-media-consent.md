# 79：Tailnet 双方媒体批准、可撤销租约与可信交接

2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；实现仓库：`Chenova-Oreach`。

## 交付状态

已实现独立 Tailnet 媒体批准服务、真实 tsnet TCP 批准和 offer/pair 控制流、会话租约、一次性 Rust owner 交接，以及10项仅云端执行的测试源。两端都必须明确同意 `media_session`，同一 tailnet 成员身份本身不授予媒体权限。

本轮完成源码审查、Rust 格式/语法解析、Go 格式检查、Python AST、拟增加的 Cargo 片段解析、用例集合和文件 hash 核验。没有进行本机编译、类型检查或网络/媒体测试，也没有 GitHub 运行结果。**主流程必须先增加下文的 Cargo 依赖和测试登记并更新锁文件，才能编译这份交付；随后在真正 GitHub hosted runner 验证。**

没有 Git 写入、提交、推送、代理通信或派遣。本轮没有修改72控制面续租、74/75 FFI与平台、78原生来源/构建、77驱动、media-v1模型/ABI、media-transport实现或已有QUIC/MTU门禁。最终基线对比观察到 `engine/core/src/control_plane/renewal.rs` 有并发外部变更；该文件不属于79修改清单。

## 实施前方案及依据

开始编辑前完整读取任务79、根PLAN、CLOUD-ONLY、UI-REQUIREMENTS、报告58/65/71/72/73及相关任务、冻结media-v1合同；核对core的tailnet_reference、tunnel、routes、media_manager全部模块、Rust/Go真实tsnet socket、netmap与TailnetBinding、原有六路/FIN云端测试。

原TS只提供 `transport_socket`，manager的授权、控制读者和route kind固定为QUIC。方案为增加独立 `tailnet_media` 服务，将身份、帧IO、业务批准、租约和生命周期分层，并在manager内部复用现有媒体DTO及配对流程。原QUIC的公共API签名保留。

修改前目标core源码是UTF-8/LF，无BOM，范围内 `git diff --check` 通过。开工SHA256基线：

`C:/Users/HEI/.fastctx/world/conversations/codex-c41881ec/scratch/baseline79.json`

## 关键架构决定

### 身份、批准与租约

- 身份来自当前 `Runtime/Node` 的真实socket：`local_address` 与原生 `read().from`。连接源IP必须在本Node的真实netmap中唯一对应一个在线stable peer ID，且本机IP属于当前登录节点。
- 会话持有实际Runtime对象，绑定runtime epoch、登录generation、两端地址、stable peer、媒体role、session ID及媒体generation。后续选线和租约继续核对这些绑定；原生注销机制更新登录代次，旧选择和旧批准不能在重登录后恢复。
- 应用消息不携带可自证的 `peer_id`，未知字段拒绝解析。`expected_peer_id` 是本机批准时核对已解析身份的条件。`client_epoch/host_epoch` 用来关联本次业务对话，远端发送的epoch不充当身份凭据。
- 随机会话ID和host route ID由现有 `rand_core::OsRng` 生成128位随机值，编码为32位小写十六进制。没有新增密码、签名或密钥交换算法，机密性和隧道身份由现有WireGuard/tsnet提供。
- client只有在本机 `connect.user_confirmed=true` 且用途为media_session时发申请；host必须核对session、revision、stable peer和grant后明确接受。双方确认完成才创建manager内的SessionLease。
- 状态为 `connecting → pending → accepted（host）→ active`，终态为 `rejected/cancelled/expired/closed`；终态不复活。媒体选线一次性消费；新尝试须重新请求routes并建立新session。
- host同一申请的原始revision=1接受动作可幂等；拒绝、过期和撤销后不能再次接受。每Engine最多8个未关闭控制连接和4096个申请记录，终态记录保留用于拒绝session重放，达到上限返回busy并要求重新创建Engine。

### 业务批准与控制帧

复用已有4字节大端长度加JSON正文，正文上限65536字节。原始帧缓冲和发送序列化使用Zeroizing，PIN不进入日志或会话查询。所有业务消息都在实际tsnet TCP连接上流动。

批准顺序：`Request → Pending → 本机Accept → Accept → Confirm → Ready`。首条请求有 `schema_version=1/session_id/client_epoch/requested_grant`；Pending/Accept/Confirm/Ready携带同一个Context：`schema_version/session_id/client_epoch/host_epoch/generation/max_datagram_size`。双方媒体generation初始为1，新批准使用新session，不在旧session提升权限。失败发送 `Reject {code}` 并关闭；本机拒绝帧由批准线程唯一发送，查询和身份复核不会抢先截断拒绝结果。

双方在Context中明确确认当前tsnet完整UDP载荷容量65507字节；它来自现有原生tsnet UDP容量合同，包含媒体10字节封套，**不是实测公网PMTU**。平台继续传入真实媒体载荷要求，代理保持原有超限/发送失败检查。新增六路用例使用1400音频/控制上界并验证0/1/512/1024/1320/1400字节；这些实际运行结果仍待云端。

批准线程持有唯一Reader；成功后将Reader移动给manager控制读者，随后批准线程只负责身份复核与保活。manager继续使用冻结的 `MediaOffer` 和 `PairingMessage`，验证role、session/generation以及配对media/attempt。Tailnet心跳是内部附加JSON类型，QUIC收到该类型会拒绝，不改变media-v1模型或ABI。

### 期限与撤销

| 项目 | 当前实现 |
|---|---|
| 申请有效期 | 60秒，单调Instant |
| 首帧/Pending/最终确认等待 | 各5秒 |
| 心跳发送 | 每10秒，激活后立即发送首个 |
| 双向存活 | 40秒；接收消息及对端确认本端新序号都必须推进 |
| 最长会话 | 从申请开始8小时，之后重新批准 |
| 身份复核 | 正常每500ms，单次原生snapshot预算1000ms |
| Active身份缓存期限 | 3秒，超期租约失效 |
| 控制IO | 读取按100ms切片；写入含锁竞争合计2秒 |
| Service stop | join等待2秒，busy保留句柄和stopping状态 |
| manager控制读者close | 2秒，busy保留JoinHandle供重试 |

本机cancel/disconnect、退出、stop或owner drop同步撤销本地批准并触达原生cancel/close；取消不获取网络读写锁。对端收到EOF/原生错误后撤销；静默丢包受40秒双向期限约束。peer移除在真实netmap复核时撤销，主动领取/使用binding也会重新查身份；没有宣称netmap通知的零延迟。

停止时先撤销再互斥新建监听/申请，避免停止扫描后插入新会话。busy时保留Service/manager/平台owner；调用方须再次停止，完成route、后台线程及平台资源回收后才能释放长期owner。会话对lease只持Weak，避免 `session → lease → guard → session` 强引用环。

## 本机JSON入口与状态

以下是Engine内部请求合同，供71/74/75整合。后端HTTP API仍以既有OpenAPI为权威，本报告不新增另一份后端API定义。

先由可信平台装配同一个MediaManager，并完成Tailscale登录。host调用：

```json
{"op":"listen","port":46980}
```

操作名为 `tailnet_media`；省略port使用46980，port=0用于动态监听测试。成功返回 `source=tailscale/listening=true/address/protocol=oreach-tailnet-media/1`。监听仅在本Node真实Tailnet地址开放，不代表自动批准。

client调用操作名 `routes`：

```json
{"target_device_id":"真实stable-peer-id","include_tailscale":true,"requested_grant":"media_session","tailscale_port":46980}
```

媒体默认TCP；显式传UDP会拒绝。选线grant为media_session，30秒有效。原诊断/transport_socket保持原行为及默认UDP，TS路线拒绝用Ornova公钥替代stable peer。

client明确同意后调用操作名 `connect`：

```json
{"route_id":"本次选线返回值","target_device_id":"真实stable-peer-id","requested_grant":"media_session","user_confirmed":true}
```

异步返回示例形状：

```json
{"status":"media_pending","state":"connecting","source":"tailscale","grant":"media_session","session_id":"随机32位十六进制","route_id":"本次线路","peer_id":"真实stable-peer-id","role":"client","media_ready":false}
```

host和client均通过操作名 `tailnet_media` 查询：

```json
{"op":"sessions"}
{"op":"get","session_id":"本次session"}
```

Pending及后续view提供 `protocol/source/grant/status/state/revision/session_id/route_id/peer_id/peer_name/peer_device_id/role/generation/local_generation/current_node/local_ip/peer_ip/expires_at/transport/media_ready`。其中 `current_node` 是当前Runtime epoch；`expires_at` 是便于UI显示的估算时间，授权依据是单调期限。不会生成profile_id或peer_public_key。host和client的route_id不同，session_id一致；host本地route_id由本机生成。

host本机用户接受：

```json
{"op":"accept","session_id":"本次session","expected_revision":1,"expected_peer_id":"申请view中的stable-peer-id","expected_grant":"media_session","user_confirmed":true}
```

host拒绝、任一端取消、停止监听与会话：

```json
{"op":"reject","session_id":"本次session","expected_revision":1,"expected_peer_id":"申请view中的stable-peer-id"}
{"op":"cancel","session_id":"本次session"}
{"op":"stop"}
```

只有双方确认完成且manager的lease已登记，view才返回 `status=media_authorized/state=active`。终态返回 `status=media_terminated`，带具体state及error。`media_ready=false` 保留到真实媒体呈现流程自行确认，不把批准成功显示成已出画面。

此入口没有写入旧Engine的连接status；71应轮询 `tailnet_media get/sessions`，以session和route关联结果。现有FFI/UI若仍只读旧status，必须按下节接入新来源后才会显示TS媒体会话。

| 错误 | 触发与处理 |
|---|---|
| permission_denied | 缺少明确同意、grant/角色/peer不符；重新取得用户选择 |
| stale_generation | revision或业务Context不符；重新查询/申请 |
| authorization_denied | 本机或对端拒绝；新会话重新申请 |
| authorization_expired | 单调期限/双向保活失效；新会话重新批准 |
| identity_changed | 当前登录身份/peer/netmap地址失效；重新查询身份和路线 |
| route_unavailable / route_expired | 原选择已消费、已过期或登录代次已变；刷新routes |
| duplicate_request | 曾使用的session ID重放；生成全新申请 |
| busy | 活动会话、容量或回收尚未完成；保留owner并完成停止/重试 |
| invalid_state | 未到可领取阶段或owner已领取；等待授权或使用已有owner |
| transport_closed / timeout / cancelled | 原生连接结束、等待超时或本机取消；查询终态后重新申请 |
| not_found / invalid_input / unavailable | 无申请、字段/版本无效或服务未就绪；按入口实际状态处理 |

异步连接错误在get/sessions的error字段可见；同步请求仍使用现有 `core::Error {code,message}`。远端Reject错误码只作为本次错误显示，不授予权限。

## 平台可信Rust交接与74/75接线

入口：`Engine::take_tailnet_media(&self, route_id: &str) -> core::Result<TailnetMediaOwner>`。

owner不实现Deserialize或Clone，只可对本Engine已批准route领取一次。提供：

```rust
owner.lease() -> Arc<SessionLease>
owner.binding() -> core::Result<oreach_media_transport::TailnetBinding>
owner.role() -> MediaRole
owner.route_id() -> &str
owner.validate() -> core::Result<()>
owner.snapshot() -> serde_json::Value
owner.cancel()
```

binding返回实际TunnelEngine、Node、stable peer、local/peer IP及双方确认容量。lease来自本机已批准的manager授权，普通JSON没有创建lease或注入指针的路径。控制读者始终由同一manager持有，平台不得再次启动批准TCP读者。`take_media_transport`和原QUIC ApprovedMedia/authorize接口继续服务QUIC。

74/75按以下顺序接线：

1. 在Engine创建/生命周期中装配同一个 `MediaManager`；平台可信初始化tsnet后登录，host启动 `tailnet_media listen`。Surface/Capture及平台权限仍走既有注册与确认流程。
2. 已批准状态按 `source=tailscale` 分支取 `take_tailnet_media(route_id)`，从owner取lease/binding，构造 `GameStreamProxy::new_tailnet(binding, lease.clone(), requirements)`。不要调用QUIC的take_transport，也不要用诊断socket包装媒体授权。
3. 将proxy作为 `MediaAdapters.route`，`route_kinds`包含 `RouteKind::Tailnet`；`close_transport`接proxy.shutdown，保留实际host/client backend、host_hooks、host_base_port以及平台hold。无需再次调用manager.authorize，79已经安装批准与控制读者。
4. host走现有 `media.host.prepare`；其真实offer通过该tsnet控制流发送。client从同一个manager取得 `received_offer()` 后走现有client.start。Moonlight/Sunshine配对继续使用现有PairingControl和attempt校验，PIN经受保护控制流发送。
5. 长期保存owner、proxy、lease与平台资源所有者；cancel先撤销，随后route close/manager stop/shutdown。任何busy/timeout都保留这些对象和既有platform pin，继续回收成功后再释放owner。owner的Drop会取消批准，不能把它作为短生命周期临时变量。
6. 74/75需将异步media_pending与新的get/sessions结果接到各自UI/FFI；现有 `engine_media_authorized` 若只依赖旧status，不会自动识别79会话。可信owner留在Rust内，语言边界仍使用平台已有受控句柄方式。

71共享层需要显示真实Tailnet来源、stable peer名称与ID、申请用途和期限；按钮提交view中的session/revision/peer并显式确认grant。媒体申请失败或重试先刷新routes；终态关闭当前确认页面。资料不得写入official/self_hosted的profile或公钥字段。

## 依赖与CI接线：交主流程实施

固定实现依据：Rust 1.100.1；Go 1.27.1；Tailscale v1.104.1；当前Oreach manifest的Ornova rev为 `a4d54b7a04332cadab93d780a6eec67c275f83a0`；rand_core 0.6.4/getrandom、serde 1.0.229、serde_json 1.0.154、zeroize 1.8.2。本轮没有调整这些版本。

本地核对的官方Tailscale源码是 `.temp/media-plan36/tailscale-9a522a9786c97eb7910c01ccb7bd66557b04c910`，锁记录为同目录 `tailscale.lock.json`，归档SHA256为 `f109474384d2cb9c302e9f05883579d9e08f205255434c8bbad78100ba981e3e`。新测试采用其真实 `testcontrol.Server.AllNodes/AddRawMapResponse`，向实际netmap下发 `PeersRemoved`，不mock租约失效。

在 `Chenova-Oreach/engine/core/Cargo.toml` 的**已有** `[dependencies]` 增加一行：

```toml
oreach-media-transport = { path = "../media-transport" }
```

在同文件末尾追加测试目标：

```toml
[[test]]
name = "tailnet_media_transport"
path = "../../tests/media/transport/tailnet_media_consent.rs"
```

其他三个core/tests目标由Cargo自动发现。主流程在云端更新并审查Cargo.lock；新的core依赖需要进入oreach-core的锁文件依赖列表。正式门禁使用整合后固定SHA和 `--locked`，不在验证时偷偷改manifest/lock。

CI新增独立Ubuntu hosted job或在已有同类job增加步骤；保留原来的QUIC/MTU/五项Tailnet/FIN门禁。以下为**源码已检出到仓库根、工具链已按上面版本安装**时的准确步骤片段，由主流程合入workflow：

```yaml
- name: Tailnet explicit media consent and lease
  shell: bash
  env:
    EXPECTED_OREACH_SHA: ${{ github.sha }}
  run: |
    python -B tests/media/transport/tailnet_media_cloud.py \
      --oreach "$GITHUB_WORKSPACE" \
      --work "$RUNNER_TEMP/tailnet-media-79" \
      --oreach-sha "$EXPECTED_OREACH_SHA"
- name: Upload Tailnet consent evidence
  if: always()
  uses: actions/upload-artifact@v4
  with:
    name: tailnet-media-consent-79
    path: ${{ runner.temp }}/tailnet-media-79/evidence
    if-no-files-found: error
```

job须设置 `runs-on: ubuntu-24.04`、合理整体timeout；Python建议复用现有3.12.8工具版本。不能手动伪造GITHUB_ACTIONS/RUNNER_ENVIRONMENT以在本机执行。新入口核对真实hosted环境、Linux、固定HEAD和干净工作区，工作目录必须在源码外且不存在；固定Rust/Go工具，复制现有native源码到临时目录，增加独立testcontrol测试包，保持go.mod/go.sum只读。

入口执行四个core测试target的 `cargo +1.100.1 test --locked --no-run`，构建真实tsnet动态库，启动官方testcontrol+DERP/STUN，逐target运行 `--include-ignored --test-threads=1`。每项精确名字、总数、零ignored和零filtered都必须匹配；最后验证Go模块未改写。超时清理对应子进程组。证据为日志、result.json、SHA256、原生库hash、固定manifest/lock/schema/ABI源hash；失败不得产生passed结论。

Windows/Android平台类型编译仍加入74/75对应云端任务；该Linux入口验证core/批准/传输，不替代各平台整合构建。

## 云端10项用例与待验

| target | 用例 | 验证内容 |
|---|---|---|
| tailnet_media_consent | tailnet_explicit_consent_rejection_cancel_and_fresh_retry | 诊断不提升、两端明确同意、错peer/revision/grant拒绝、明确Reject、旧route不可复用、pending取消、新申请、一次性交接、租约撤销 |
| 同上 | tailnet_pending_expires_and_never_revives | 真实等待生产60秒，过期申请不可重新接受/领取 |
| 同上 | tailnet_live_lease_survives_initial_window_and_logout_revokes | 真实保活65秒，注销立即失效，重登录旧lease/route仍失效 |
| 同上 | tailnet_stop_busy_retains_owner_until_cleanup_retry | 实际批准后close回调返回busy，owner仍在、租约撤销、再次停止完成回收 |
| tailnet_media_control | tailnet_real_offer_pairing_bytes_and_generation_isolation | 两真实Engine/tsnet控制流传offer、prepare/armed/completed；session/generation与completed重放隔离，取消关闭两端 |
| tailnet_media_faults | tailnet_missing_confirmation_and_unacknowledged_lease_expire | 无Confirm不授权；持续合法单向心跳但ack不推进，40秒仍过期 |
| 同上 | tailnet_wire_replay_spoofing_and_wrong_offer_are_rejected | 真实peer发送伪造身份字段、旧session重放、错误role/session/generation offer被拒绝 |
| 同上 | tailnet_netmap_peer_removal_revokes_without_waiting_for_heartbeat | 官方testcontrol实际PeersRemoved，8秒内撤销host并关闭对端 |
| tailnet_media_transport | tailnet_approved_lease_six_channels_fin_and_revocation | 批准所得真实lease/binding驱动三TCP三UDP、FIN后反向字节、1320/1400载荷、取消与端口重绑定 |
| 同上 | tailnet_approved_failure_releases_ports_and_old_lease_stays_revoked | 实际TS端口冲突、已绑定端口清理、双端撤销、旧owner/binding不可再用 |

这些用例的授权均来自真实两节点业务批准。控制流用例复用既有manager的后端fixture观察配对调用；它不声称执行Sunshine/Moonlight。六路用例复用已有loopback端点字节工具，lease来自79实际批准，不调用旧测试中的人工lease生成辅助函数。busy用例故意让关闭回调返回busy来检查所有者保留。

需继续运行原 `tests/media/transport/run_cloud.py` 的tailnet五项（含FIN）和quic/MTU门禁、原manager lifecycle/pairing，以及平台74/75类型构建。真实编码/解码、FramePresented、连续播放、声音和输入回传仍由独立云端交互媒体验收；新证据固定写 `media_presented=false/input_feedback_verified=false`。

## 精确修改清单

以下均相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。

既有8个文件：

| 文件 | 修改 |
|---|---|
| engine/core/src/lib.rs | Service生命周期、tailnet_media请求分派、切换/断开/注销/关闭撤销 |
| engine/core/src/routes.rs | media_session的TS TCP选线、一次性消费、异步申请及并发disconnect隔离 |
| engine/core/src/media_manager/authorization.rs | QUIC与Tailnet guard内部适配 |
| engine/core/src/media_manager/control.rs | TS真实Reader/Writer适配和内部Heartbeat类型 |
| engine/core/src/media_manager/control_reader.rs | 保活消息验证及失败撤销 |
| engine/core/src/media_manager/requests.rs | 根据当前授权route kind检查能力 |
| engine/core/src/media_manager/state.rs | 共享authorize_parts、内部authorize_tailnet、控制读者有界join |
| engine/core/src/media_manager/worker.rs | 按授权kind打开实际route |

新增16个文件：

| 文件 | 职责 |
|---|---|
| engine/core/src/tailnet_media/mod.rs | JSON入口与可信TailnetMediaOwner |
| engine/core/src/tailnet_media/protocol.rs | 版本化业务消息、Context、保活及随机ID |
| engine/core/src/tailnet_media/wire.rs | 有界帧IO、唯一Reader、独立取消 |
| engine/core/src/tailnet_media/identity.rs | 实际源地址/netmap/登录代次绑定 |
| engine/core/src/tailnet_media/session.rs | 批准状态、单调租约、墓碑、一次领取 |
| engine/core/src/tailnet_media/service.rs | 监听、并发登记、有界停止、保活与manager安装 |
| engine/core/src/tailnet_media/handshake.rs | 业务申请/同意/确认流程；无自造密码握手 |
| engine/core/src/tailnet_media/control.rs | manager控制适配 |
| engine/core/tests/tailnet_media_consent.rs | 4项批准/撤销/期限/停止用例 |
| engine/core/tests/tailnet_media_control.rs | 1项实际offer/pair控制用例 |
| engine/core/tests/tailnet_media_faults.rs | 3项真实连接故障用例 |
| engine/core/tests/support/tailnet_media.rs | 实际两Engine/两Node批准辅助 |
| engine/core/tests/support/tailnet_media_raw.rs | 真实socket非法业务帧辅助 |
| tests/media/transport/tailnet_media_consent.rs | 2项批准lease驱动六路/清理用例 |
| tests/media/transport/tailnet_media_cloudcontrol/control_test.go | 官方testcontrol/DERP/STUN和真实peer移除 |
| tests/media/transport/tailnet_media_cloud.py | 独立hosted云端执行与证据入口 |

另更新本报告 `control2/reports/79-tailnet-media-consent.md`。没有修改manifest/lock/workflow、原测试support、原有transport测试或实现。

## 静态验收与证据

- 本任务24个源码/测试/入口文件均UTF-8/LF，无BOM与行尾空白；22个Rust文件通过限定文件列表的rustfmt检查，未递归格式化其他模块。
- 新Go文件gofmt检查通过；Python只做AST解析，未导入/执行云端runner。
- 内存拼接上述Cargo两段并经tomllib解析；四个target合计10个用例与runner的REQUIRED集合严格一致。
- 修改范围的只读 `git diff --check` 通过；77个基线文件中，79的8个既有文件及外部并发renewal.rs发生变化，其余基线保持hash一致，包括media-api、media-transport源、manifest/lock及基线记录的ABI头。
- 审查了拒绝响应与身份复核竞态、stop与新申请竞态、异步错误可见性、单向ack期限、owner/lease引用关系和busy保留句柄。运行效果需以上述云端结果为依据。

静态证据位于：

- `C:/Users/HEI/.fastctx/world/conversations/codex-c41881ec/scratch/baseline79.json`
- `C:/Users/HEI/.fastctx/world/conversations/codex-c41881ec/scratch/changed79.json`
- `C:/Users/HEI/.fastctx/world/conversations/codex-c41881ec/scratch/validation79.json`
- 同目录 `rustfmt79.log`、`gofmt79.log`、`diff-check79.log`。

这些是静态记录，不替代云端编译/运行证据。

## 供主流程发布的Issue文本

标题：`feat: 接通 Tailnet 双方媒体批准与可信租约交接`

正文：

> TS诊断socket目前不能作为媒体授权。79新增真实tsnet源身份绑定、双方明确media_session批准、可撤销租约和实际offer/pair控制流，并提供一次性TailnetMediaOwner，包含实际lease与TailnetBinding。原QUIC入口和media-v1 ABI保持兼容。
>
> 整合需要给core增加oreach-media-transport路径依赖、登记tailnet_media_transport测试目标并更新锁文件。74/75使用同一MediaManager，从source=tailscale的已批准route领取owner，装配new_tailnet及close_transport；71接入tailnet_media get/sessions和明确审批UI。busy/timeout保留owner与平台资源，完成回收后释放。
>
> 在真正GitHub hosted Ubuntu执行79独立入口的10项用例，保留原Tailnet五项/FIN、QUIC/MTU与manager门禁，并在74/75云端完成平台构建。源码静态交付已完成；云端类型编译、真实运行和音视频呈现验收尚待执行。详细文件、接口和命令见control2/reports/79-tailnet-media-consent.md。

本轮仅提供Issue内容，未向外部发布。
