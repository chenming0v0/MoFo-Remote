# 同批准流级切换 v2：可实施合同（394 proposed contract）

本文是待父集成复审的实现合同。固定 Oreach 源码 `56cbaae80a43895fd6259bc86fea5be226d44dd7`；方案尚未实现。395/396/397是未派发草案。父集成先提交公共合同并填写完整 `CONTRACT_SHA`，三份草案才可执行。

路径约定：`R=C:/Users/HEI/Desktop/MoFo-Remote(2)`，`O=R/Chenova-Oreach`，`N=R/Chenova-Ornova`，`X=R/Chenova-Onexus`，`P=C:/Users/HEI/Desktop/MoFo-Remote(3)`只读。下列源码路径除显式N/X外均相对O；行号指固定Git对象。模型及取证在 `T=C:/Users/HEI/.fastctx/world/conversations/codex-f28aa789/scratch`。本机只执行Git、文档及Python文件/静态mock；编译、格式工具、应用、设备、服务、媒体均留真正云端。

## 1. 源码结论与必须新增的接缝

| 固定源码定位 | 当前真实行为 | 本合同决定 |
|---|---|---|
| `engine/core/src/media_manager/operations.rs:163,235`；`worker.rs:352`；`authorization.rs:57` | request_stop取消run、授权、wire、route；worker随后stop/join、close_transport、释放hold、auth.close | 保留完整Stop；新增流交易，不调用request_stop做成功切换 |
| `engine/media-client/src/session.rs:138,480` | stop只interrupt当前Session，wait_start，native.stop、sink.close、native.destroy、清slot；不cancel lease/route | 复用真实stop/join；同一lease/route/Surface可传给新的Session |
| 同文件`:269`；manager `pairing.rs:61,203`；Windows `worker.rs:558,655` | 每次start先pair.prepare；manager只接受一次attempt；Windows已有提示或未提交PIN均拒绝后续流程 | 需要最小media-client重启接缝：重新验证已有配对身份后list/launch/resume/start，不能原样再次ClientBackend.start |
| `engine/media-transport/src/route.rs:218,232,283` | wire ID禁止重开，close保留墓碑；RouteState还监视创建时OperationContext.cancellation | route操作必须绑定会话取消源；保持同一RouteLease，新增可替换的流资源，不close/open旧wire ID |
| 同目录`udp_proxy.rs:64,80,161` | 本地Moonlight UDP源及Tailnet peer地址固定首次映射；只退出线程才清空 | 必须join旧流转发线程、清队列/内核残包、重建流映射；不能直接复用映射 |
| 同目录`quic.rs:43`、`tcp_proxy.rs:34,66` | QUIC只有一个acceptor和DATAGRAM reader；TCP EOF正常，但真实复制错误发BackendEvent::Error | 保留会话级QUIC读者，给流转发事件加代次；有界quiesce中旧连接关闭不污染新流，真实transport错误仍全停 |
| manager `control.rs:16,248`、`control_reader.rs:10,28` | untagged Pair/Offer/Heartbeat；解析错取消guard，第二个offer也取消 | 不给v1添加试探消息/未知字段/第二个offer；协商必须在进入旧解析器之前完成 |
| Windows `observation.rs:129`、`stream_modes.rs:71`、`worker.rs:832` | 无身份CLIENT DISCONNECTED永久retire模式收集器，PeerClosed后cleanup进程和route | 不能只吞掉PeerClosed；新增有session身份的断开/已join观察和期望窗口，分开当前流证据与进程模式表失效 |
| Android `native/apps_android.cpp:37,48`；`CaptureStreamConfiguration.kt:47` | session_count=0且未accepted才允许首次RTSP；Kotlin accepted不能再次configure | 新增一次性重配permit；旧native session join后才消费；不重置授权/Projection consumed/stopped标志 |
| Windows `native/moonlight_bridge.cpp:115`；Android `MoonlightRenderer.java:95` | 有真实解码/呈现帧身份，没有传出真实输出尺寸的公共回执 | 增加独立本机观察查询，不向冻结C event、sink或v1 Statistics塞字段 |

基线差异：360编码成功session观察和374 Android RTSP/trace接线已存在；379报告中的`FFmpegVideoDecoder(false)`及`mode_probe_session.cpp`并未在固定提交出现。此基线`engine/client/windows/native/mode_probe.cpp:41,155`仍是`decoder(true)`且`fps_configure_accepted=false`。父集成若接入379，须单独复审其SHA及冲突；本合同不能据报告启用本机Windows高FPS。

S1首批支持范围：同一媒体目标、同一批准、同一应用、同一捕获/呈现对象；H.264/8-bit/SDR，720p有限30/60/90/120/144目录与双方真实能力求交；网络预算2000–20000kbps。音频模式、codec、位深/HDR、packet_size、display/app本批保持启动值；尝试改变这些值返回`unsupported_option_change`。默认仍720p30/8000。能力目录不是吞吐保证。

## 2. 独立本地API

### 2.1 路由与身份

沿现有`Engine.request(String,String)`：`engine/ffi/src/lib.rs:86`已经把`media.*`送到同一MediaManager；core `lib.rs:171`/`media.rs:83`同样可达。新增`media.stream.change`和`media.stream.status`分支，无需新增UniFFI方法。新payload根`schema_version=2`，新类型使用独立`StreamSchemaVersion`，不能复用只接受1的SchemaVersion。v1 Snapshot/Statistics/Event/OperationKind、MediaTarget、StreamOptions以及C sink布局与字段集逐字节冻结。

身份分工：

- `target`是原v1 MediaTarget整体，含schema_version=1、media_id、generation。media_id为本机manager句柄，两端不相等。
- `session_id`必须等于该Running.auth.lease.descriptor.id；`target.generation`是authorization generation，同批准固定，禁止拿它当流序号。
- `request_id`是客户端为一次切换生成的32位小写hex随机ID；客户端重试同一请求必须复用ID及完整内容。
- `expected_stream_revision`是乐观并发比较值，独立于偏好revision、启动attemptRevision、host config_revision、decoder recovery和授权generation。
- `stream_revision`初始1；manager的next_revision分配新值，成功commit后成为当前值。已分配但prepare失败的编号可以跳过；旧编号不重用。停止后不能在同Running再分配。
- 线上的`wire_media_id`来自原可信offer.media_id，保持不变；远端不能用本机target.media_id定位另一进程的Running。

### 2.2 完整请求示例

`media.stream.change`全部字段如下，未知字段拒绝。options是完整v1 StreamOptions的值，不增加字段。

```json
{
  "schema_version": 2,
  "session_id": "11111111111111111111111111111111",
  "target": {"schema_version": 1, "media_id": 42, "generation": 1},
  "request_id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "expected_stream_revision": 1,
  "options": {"width": 1280, "height": 720, "fps": 30, "bitrate_kbps": 14000, "codec": "h264", "bit_depth": 8, "hdr": false, "audio": "stereo", "packet_size": 1024}
}
```

`media.stream.status`全部字段：request_id=null查询当前交易/最近终态，非null查询精确请求。关闭后仍可读保留的诊断；不能为查询重建资源。

```json
{
  "schema_version": 2,
  "session_id": "11111111111111111111111111111111",
  "target": {"schema_version": 1, "media_id": 42, "generation": 1},
  "request_id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
}
```

两入口统一返回`StreamStatusV2`，完整Pending示例：

```json
{
  "schema_version": 2,
  "session_id": "11111111111111111111111111111111",
  "target": {"schema_version": 1, "media_id": 42, "generation": 1},
  "request_id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "outcome": "pending",
  "phase": "awaiting_receipts",
  "stream_revision": 2,
  "applied_revision": null,
  "from_stream_revision": 1,
  "to_stream_revision": 2,
  "requested": {"width": 1280, "height": 720, "fps": 30, "bitrate_kbps": 14000, "codec": "h264", "bit_depth": 8, "hdr": false, "audio": "stereo", "packet_size": 1024},
  "capability": {"control_version": 2, "route_epoch_version": 2, "can_change_current": false, "reason": "change_in_progress"},
  "current_stream_usable": false,
  "cleanup_pending": false,
  "remaining_ms": 5000,
  "observed": {"host": null, "decoder": null, "first_presented": null, "measured": null},
  "missing_evidence": ["host_session_parameters", "decoder_output_dimensions", "first_new_frame"],
  "error": null
}
```

说明：`current_stream_usable`表示当前仍可用于交互的已确认流；drain起到Applied为false，即使新帧已经出现也不表示全部参数确认。`remaining_ms`为本机单调时钟计算，终态为null，不跨主机比较绝对时间。`applied_revision`只代表本轮已完成严格确认；切换开始清空，历史成功在请求记录中保留。初次v1启动没有完整回执时仍为null。

成功示例中的码率仅为示意实测来源值；实现必须读真实RTSP和编码器，不能复制这里的数值或公式：

```json
{
  "schema_version": 2,
  "session_id": "11111111111111111111111111111111",
  "target": {"schema_version": 1, "media_id": 42, "generation": 1},
  "request_id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "outcome": "applied",
  "phase": "stable",
  "stream_revision": 2,
  "applied_revision": 2,
  "from_stream_revision": 1,
  "to_stream_revision": 2,
  "requested": {"width": 1280, "height": 720, "fps": 30, "bitrate_kbps": 14000, "codec": "h264", "bit_depth": 8, "hdr": false, "audio": "stereo", "packet_size": 1024},
  "capability": {"control_version": 2, "route_epoch_version": 2, "can_change_current": true, "reason": null},
  "current_stream_usable": true,
  "cleanup_pending": false,
  "remaining_ms": null,
  "observed": {
    "host": {"source": "sunshine_encoder_session", "process_instance": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", "session_serial": 2, "config_revision": 7, "probe_round": 3, "encoder": "libx264", "backend": "software", "rtsp_budget_kbps": 14000, "rtsp_encoder_bitrate_kbps": 11800, "accepted": {"width": 1280, "height": 720, "fps": 30, "encoder_bitrate_bps": 11800000}, "actual": {"width": 1280, "height": 720, "fps_num": 30, "fps_den": 1, "encoder_bitrate_bps": 11800000}, "first_idr_pts_us": null},
    "decoder": {"source": "avcodec_receive_frame", "sink_instance": 12, "decoder_serial": 1, "frame_index": 3, "pts_us": 100000, "coded_width": 1280, "coded_height": 720, "visible_width": 1280, "visible_height": 720, "implementation": "moonlight-h264-software"},
    "first_presented": {"sink_instance": 12, "decoder_serial": 1, "frame_index": 3, "pts_us": 100000, "monotonic_us": 9090000},
    "measured": null
  },
  "missing_evidence": [],
  "error": null
}
```

所有observed对象由内部`StreamKey`关联后投影，不能由本地change请求提交。host完整字段集如上；Android source=`mediacodec_output_format`，process_instance为capture生命周期随机ID、session_serial为native流序号，probe_round=null，backend为实际codec名字/实现类别，config_revision是CaptureStreamConfiguration代次。`actual`各成员可null；不能因此删除字段或用accepted回填。decoder缺任何尺寸时整个decoder为null，已有的帧计数仍可在v1观察。measured非null时固定字段为`{"stream_revision":2,"frames":60,"window_us":2000000,"presented_fps":30.0}`，来自客户端当前revision实际呈现计数/单调时钟，不从目标fps生成。

先drain后缺回执超时的完整回复例（停止任务仍在join，因此cleanup_pending=true）：

```json
{
  "schema_version":2,
  "session_id":"11111111111111111111111111111111",
  "target":{"schema_version":1,"media_id":42,"generation":1},
  "request_id":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "outcome":"failed","phase":"stopping","stream_revision":2,"applied_revision":null,
  "from_stream_revision":1,"to_stream_revision":2,
  "requested":{"width":1280,"height":720,"fps":30,"bitrate_kbps":14000,"codec":"h264","bit_depth":8,"hdr":false,"audio":"stereo","packet_size":1024},
  "capability":{"control_version":2,"route_epoch_version":2,"can_change_current":false,"reason":"session_stopping"},
  "current_stream_usable":false,"cleanup_pending":true,"remaining_ms":null,
  "observed":{"host":null,"decoder":null,"first_presented":null,"measured":null},
  "missing_evidence":["host_session_parameters","decoder_output_dimensions","first_new_frame"],
  "error":{"code":"receipt_timeout","stage":"awaiting_receipts","detail":"新流实际参数与首帧回执未在期限内齐备","retryable":false}
}
```

旧peer返回的完整安全拒绝例：

```json
{
  "schema_version": 2,
  "session_id": "11111111111111111111111111111111",
  "target": {"schema_version": 1, "media_id": 42, "generation": 1},
  "request_id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "outcome": "unsupported",
  "phase": "stable",
  "stream_revision": 1,
  "applied_revision": null,
  "from_stream_revision": 1,
  "to_stream_revision": null,
  "requested": {"width": 1280, "height": 720, "fps": 30, "bitrate_kbps": 14000, "codec": "h264", "bit_depth": 8, "hdr": false, "audio": "stereo", "packet_size": 1024},
  "capability": {"control_version": 1, "route_epoch_version": 1, "can_change_current": false, "reason": "peer_stream_change_unsupported"},
  "current_stream_usable": true,
  "cleanup_pending": false,
  "remaining_ms": null,
  "observed": {"host": null, "decoder": null, "first_presented": null, "measured": null},
  "missing_evidence": [],
  "error": {"code": "peer_stream_change_unsupported", "stage": "validate", "detail": "本次批准未协商流切换v2", "retryable": false}
}
```

字段约束：所有顶层字段均必需，nullable必须显式null。outcome=`idle|pending|applied|unsupported|rejected|failed|stopped`；phase=`stable|validating|preparing|peer_prepared|draining|committing|starting|awaiting_receipts|finalizing|stopping|closed`。无任何交易时request_id/from/to/requested=null、outcome=idle；`rejected`用于stale_revision/busy/request_conflict/mode_not_supported，`unsupported`用于协议/适配器/选项不支持，`failed`带准确阶段和`current_stream_usable`，停止终态为stopped。error固定`code,stage,detail,retryable`，不复用需要扩枚举的v1 MediaError。

语法/大小/版本无效仍沿现有FFI请求失败通道返回InvalidInput；不存在或跨session target沿现有StaleHandle/StaleGeneration拒绝，不能暴露另一个目标状态。可定位当前目标的业务拒绝返回上述v2对象，不送入`MediaStore.control`的异常→stop路径。

同ID同内容：返回原交易当前状态，不重复副作用；同ID异内容：request_conflict。不同ID且有进行中交易：busy。先校验session/target，再做幂等查找，再比较expected revision。记录保留到Running关闭回收；用本会话最多256次尝试的明确产品上限避免无界累积，达到上限拒绝新请求且保留当前流，不能逐出旧ID后再次执行它。没有自动重试/自动降档/隐式保存next偏好。

## 3. 旧端安全的版本协商

### 3.1 当前没有可用的通用feature发现

- 旧media控制消息见§1；第二个offer不能用于刷新能力。
- Tailnet `engine/core/src/tailnet_media/protocol.rs:14,24,49`的Context/Request/Heartbeat也deny_unknown；握手`:105`在批准前收到额外业务消息直接失败。不能塞可选字段或先发hello到46980。
- 固定Ornova `1c2c613f3a61eea277e22368598407875ee8a011`，`impl/src/transport/admission.rs:12,38,50`严格解析；`grant.rs:21`只认单项media_session/diagnostic_echo。requested_features是授权用途，不是可附加的codec/流切换能力。邀请`impl/src/invite.rs:32`同样严格。
- 只读Onexus参考HEAD `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`：`server/src/api/devices.rs:17,97`与`cf-edge/src/devices.ts:9,38`没有peer媒体features；server capabilities里的relay/punch是服务能力。当前注册字段也严格。不能据此推定peer支持。

### 3.2 采用的最小bootstrap（需父集成先实施）

**QUIC：新增应用明确选择的ALPN，保持现有Ornova授权报文。**

1. Ornova新增`MediaControlProfile::{Legacy, StreamV2}`配置，只允许真正装配v2 reader的Oreach显式选择；默认Legacy，其他Ornova消费者不能自动宣称Oreach协议。
2. 新Oreach媒体客户端TLS ALPN列表为`["oreach-media-control/2", 原PROTOCOL]`；新host按同序支持。旧host选原PROTOCOL；旧client只提供原PROTOCOL，新host也选原值。enrollment ALPN及诊断grant不变。
3. Ornova从真实TLS handshake_data读取所选ALPN，随`Established -> SessionParts -> DirectSession`保存，只读`media_control_profile()`返回；manual、ticketed/punch、relay三条建立路径全部传递，不用邀请中的自报字符串代替。
4. Oreach `ApprovedMedia::build`在into_media前读取结果，传给Auth/ControlWire和RouteTransport。Legacy parser保持原样；StreamV2 parser才接受新具名envelope。现有第一条媒体双向流仍由host打开、先发原offer，单reader分派，不能再抢一个acceptor。
5. ALPN在授权建立前选择。已经运行的v1批准保持v1；change直接Unsupported且零新wire消息。不会为一次修改重新授权或断开当前流。

需要改的N路径：`impl/src/transport/{tls,connect,listener,session,media,mod}.rs`、`impl/src/transport/relay/session.rs`及新`media_profile.rs`；`impl/src/lib.rs`导出类型；准确调用点在connect建立Established、listener接受Authorized后、relay构造会话处统一核所选协议。现有public方法保留Legacy默认；新增同参数再附`profile: MediaControlProfile`的`DirectListener::{bind_with_grant_profile,from_socket_trusted_profile}`、`DirectSession::{connect_with_grant_profile_cancellable,connect_candidates_with_grant_profile_cancellable}`、`RelayAllocation::{connect_with_profile,accept_with_profile}`，旧函数仅转发Legacy，禁止进程全局开关影响诊断或其他消费者。

Oreach opt-in必须落到真正建立TLS的调用点：manual在`media_manager/authorization.rs:225,261`；协调host/client在`engine/core/src/coordination.rs:86,112`；relay在`engine/core/src/control_plane/transport.rs:441,449`。coordination新增带profile的listener/connect内部入口，保留原公开入口Legacy默认；transport仅media_session分支选择StreamV2并传递，punch复用同候选socket不改变协议。仅在ApprovedMedia读取profile而不修改这些调用点会永远协商成v1，不能算已接通。Oreach升级`engine/Cargo.toml`及云端回填lock；契约测试覆盖老/新两两、manual/协调/punch/relay及诊断隔离。Onexus在此方案**不需要改字段或数据库**：其grant、邀请和选线仍原协议，媒体feature在真实端到端TLS协商后确定。若父集成改选控制面广告，必须另开X的API/schema/双实现/迁移范围，不能在本草案偷偷塞字段。

**Tailnet：独立v2入口，禁止向旧46980发送扩展试探。**

- 保留46980旧服务；新增46981 v2 listener，与旧listener共用同一个媒体审批/active互斥owner。使用同一真实netmap peer ID/源IP核验，不另授媒体权。
- 新client在创建批准申请前尝试连接46981，先只读server greeting。旧host没有该listener时，连接失败且未发送任何应用字节，然后使用46980原握手。46981成功连接后如greeting无效/超时则本次v2不可用，不向该socket发送v1或未知探针；可向用户呈现协议错误，不能把授权拒绝自动重试成另一请求。
- greeting和selection仅在专用端口使用；之后执行既有Request/Pending/Accept/Confirm/Ready的审批语义与身份校验，v1 Context不加字段，所选profile存Session私有字段。批准期间不允许媒体交易；READY后装配v2 ControlWire。46981不可达时普通v1仍可新建媒体，活动change明确Unsupported。

```json
{"schema":"oreach.media.bootstrap","version":2,"kind":"hello","nonce":"cccccccccccccccccccccccccccccccc","control_versions":[2]}
```

```json
{"schema":"oreach.media.bootstrap","version":2,"kind":"select","nonce":"cccccccccccccccccccccccccccccccc","control_version":2}
```

新最小消息为以上两条，帧仍u32BE长度+JSON、64KiB上限，bootstrap单独2秒截止、nonce只绑定此socket；不把bootstrap当作批准。固定`engine/tunnel/src/session.rs:205`的Socket只暴露local_address，真实对端源要在read后通过Reader.source取得。因此host在专用listener接受socket后先发送公开版本/nonce，读到select后才调用Identity::from_source校验netmap并进入Request；hello不包含身份凭证、不创建Session/lease。新client读取greeting时核真实返回源是选定peer后select。后续完整审批重复核身份，双端均在Ready后才能媒体活动。不需要假设尚不存在的Socket.remote_address方法。新Oreach同时接受旧客户端在46980按原样工作。实现路径：`tailnet_media/{protocol,service,handshake,session,control,mod}.rs`与新增`bootstrap.rs`；统一profile通过`authorize_parts`流入Auth。Tailnet不经过Ornova，不依赖Onexus在线。

### 3.3 READY/offer后的同一feature与交易协议

只在bootstrap选定StreamV2时收发此hello，两运输格式一致：

```json
{"schema":"oreach.media.features","version":2,"session_id":"11111111111111111111111111111111","generation":1,"wire_media_id":77,"role":"host","features":{"stream_change":2,"route_epoch":2,"host_receipt":2,"paired_restart":2}}
```

client同字段role=client，features中的host_receipt=0（角色不提供），paired_restart=2必须基于本机已加载可选符号，stream_change=0表示其required适配器缺失。双方只认自己支持的完整组合：控制v2+route_epoch2+host的host_receipt2+client的paired_restart2+本机decoder观察接口。缺项为Unsupported。合法hello中未知feature键可忽略的规则仅属于新v2协议，不外推到v1。role/session/generation/wire ID或重复且内容变化的hello拒绝；每批准feature冻结，不在媒体活动中重新协商版本。必要精确模式由prepare实际验证，hello不伪装设备能力表。

事务envelope完整示例：

```json
{
  "schema":"oreach.stream-control","version":2,
  "session_id":"11111111111111111111111111111111","generation":1,"wire_media_id":77,
  "request_id":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","from_stream_revision":1,"to_stream_revision":2,
  "body":{"kind":"prepare","options":{"width":1280,"height":720,"fps":30,"bitrate_kbps":14000,"codec":"h264","bit_depth":8,"hdr":false,"audio":"stereo","packet_size":1024}}
}
```

其他body白名单（各行完整字段集，envelope固定不省略）：

| kind / 方向 | 字段 | 语义 |
|---|---|---|
| prepare C→H | kind, options | 校验精确tuple、当前流/应用、receipt能力、授权及route，arm有界permit；不drain |
| ready H→C | kind, permit_id, old_session_serial, prepare_ttl_ms | 准备成功，旧host断开窗口已登记；permit_id为host随机32hex |
| commit C→H | kind, permit_id, old_client_joined | old_client_joined必须true；client已停止并join旧native，不能据客户端布尔跳过host真实join |
| committed H→C | kind, permit_id, old_host_joined, route_revision | host实际旧session join且route启用新epoch，route_revision=to；三条件成立才允许client新建 |
| receipt H→C | kind, permit_id, host | host对象字段集见§2.2；可先发送缺实际字段的观察，再用同session_serial/config_revision完整更新；严格单调，禁止把旧configured重新贴key |
| result C→H | kind, permit_id, status, missing_evidence, error | status=applied或failed；applied之前client本地三类证据齐备；failure带阶段与原因 |
| result_ack H→C | kind, permit_id, status | 同status确认，host清交易窗口；client收到applied ACK并再核租约才公开Applied |
| abort C→H | kind, permit_id, reason | 仅client尚未drain时撤销准备；permit尚未到达时为null |
| aborted H→C | kind, permit_id, old_stream_usable | 真实确认旧流未受影响；若已经断开/回收则false，双方进入完整Stop |
| rejected H→C | kind, code, detail | prepare阶段的模式/状态拒绝，不改变当前流 |

以上字段中的error为§2.2错误对象或null，missing_evidence为字符串数组，status/reason/code为协议固定枚举，ttl只取双方固定上限的较小值，不能由远端延长本机总截止。每条入站先匹配Auth，再匹配Running.wire ID、交易key/permit/当前阶段，才调用平台。旧revision、重复result/receipt、跨session消息均不能覆盖当前观察或触发新start。重复prepare/commit/result返回相同已保存响应；同key异options拒绝为request_conflict。语义stale返回rejected或丢弃旧reply，不作为transport解析错去cancel当前有效授权；真正破坏帧格式/认证来源则保持原fail-closed。

## 4. manager对象、签名、锁与执行顺序

### 4.1 独立扩展接口（父集成先固定）

以下为拟新增Rust签名；不是已存在代码。定义在新`engine/media-api/src/stream_v2.rs`及`stream_backend.rs`，原v1 DTO文件不改。所有future沿已有MediaFuture，阻塞native/pipe调用放既有后台执行器，不放控制读者线程。

```rust
pub struct StreamKey {
    pub context: MediaContext,       // 本地context；wire序列化不发送本地media_id
    pub request_id: Option<String>,  // 初始流None；切换必须Some
    pub revision: NonZeroU64,
}
pub struct StreamPrepare {
    pub key: StreamKey,
    pub from_revision: NonZeroU64,
    pub options: StreamOptions,
}
pub struct StreamPermit {
    pub key: StreamKey,
    pub permit_id: String,
    pub old_session_serial: u64,
}
pub trait HostStreamControl: Send + Sync {
    fn supported(&self) -> bool;
    fn prepare(&self, lease: Arc<SessionLease>, request: StreamPrepare,
        operation: OperationContext) -> MediaFuture<'_, StreamPermit>;
    fn drain_and_arm(&self, permit: StreamPermit,
        operation: OperationContext) -> MediaFuture<'_, HostQuiescent>;
    fn observe(&self, permit: &StreamPermit) -> MediaResult<Option<HostStreamObservation>>;
    fn abort_prepare(&self, permit: StreamPermit) -> MediaFuture<'_, bool>;
    fn finish(&self, permit: StreamPermit) -> MediaFuture<'_, ()>;
}
pub trait ClientStreamControl: Send + Sync {
    fn supported(&self) -> bool;
    fn restart(&self, request: ClientStart, key: StreamKey,
        operation: OperationContext) -> MediaFuture<'_, MediaSessionId>;
}
pub trait RouteStreamControl: Send + Sync {
    fn supported(&self, route: &RouteLease) -> bool;
    fn quiesce(&self, route: Arc<RouteLease>, from: NonZeroU64)
        -> MediaFuture<'_, RouteQuiescent>;
    fn activate(&self, route: Arc<RouteLease>, proof: RouteQuiescent,
        key: StreamKey) -> MediaFuture<'_, ()>;
}
pub trait ClientStreamObservation: Send + Sync {
    fn supported(&self) -> bool;
    fn arm(&self, key: StreamKey) -> MediaResult<ObservationTicket>;
    fn read(&self, ticket: &ObservationTicket) -> MediaResult<Option<DecoderObservation>>;
    fn retire(&self, ticket: ObservationTicket) -> MediaResult<()>;
}
```

具体返回对象：HostQuiescent含permit、旧session_serial、old_host_joined=true、释放输入完成标志；RouteQuiescent为不可Deserialize的一次性本地proof，含route Arc身份、旧revision和后台join完成标志。ObservationTicket含StreamKey、单调factory预约号，factory创建sink时一次性绑定native owner handle；DecoderObservation含ticket、sink_instance、decoder_serial和§2实际输出/呈现字段。外部JSON不能构造上述proof或lease。HostStreamObservation含StreamKey、permit及§2的host对象，来源由平台生成。不新增通用事务框架。

`MediaAdapters`增加四个Option：`host_stream/client_stream/route_stream/client_observation`。默认None为明确Unsupported。与原host/client同一个Arc实例、同一个route proxy、同一个sink factory观察登记表装配，不制造第二个媒体owner。`HostHooks`的bind_route只初次使用。Windows `assembly/windows.rs`、Android `android_assembly/{runtime,host,route}.rs`的接线由父集成独占。

### 4.2 manager字段

- `Auth`：新增不可变ControlProfile、`peer_features: Mutex<FeatureState>`、独立`stream_messages`有界邮箱（16），继续保留唯一reader和原pairing邮箱。received_offer仍只填一次。
- `Running.signal`改明确语义为session_signal（可保留字段名）；route.open、host.prepare、原配对都用它。新增`stream_signal: Arc<StreamCancellation>`由worker持有，每流新建；它OR会话signal，绝不reset旧取消源。
- `RunState`增加`stream: StreamState`：current_revision、next_revision、phase、current_options、initial_client_spec（SurfaceId/可信offer/应用，不含可变next）、active_transaction、completed_requests、current_observation_ticket、stream_origin_statistics、ever_presented、input_paused、retiring_revision。
- `StreamTransaction`保存request原文规范值、from/to、permit、phase、绝对本机截止、stop_epoch_at_accept、old_client_joined、old_host_joined、route_quiescent证明、host/decoder/presented观察及missing_evidence；一条Running最多一个。另持`change_cancel`（OR session_signal），仅供prepare/drain_arm等交易后台任务；cancel旧stream_signal不能取消正在执行的交易，新client.start的OperationContext必须使用新stream_signal，不能绑定交易完成后即回收的change_cancel。
- `callback_tx`载荷改内部`CallbackEnvelope::{Session(BackendEvent), Stream{revision,request_id,event}}`，terminal槽也携带相同标记。v1 BackendEvent/C Event不加字段。
- 新`RevisionEvents { weak_run, revision, request_id, stream_signal }`在每次client创建前分配，捕获值不变。`emit`先检查context和会话stop，再投递；worker出队再次比对当前revision/retiring_revision。不能读取最新revision给旧事件贴标签。
- 会话事件用`SessionEvents`：transport、Surface/Capture撤销、host进程退出及授权错误永远有权触发完整Stop，不能被旧流过滤器吞掉。平台产生的有身份流观察走专用接口/队列。
- first start同样用RevisionEvents(revision=1)，v2 observer也在初次factory.create前arm。修改只覆盖第二次start会让首轮旧callback仍绕过隔离。host在初次prepare时把原MediaContext和初始revision1装入私有stream ledger，首个真实alloc记录serial与paired client/app；切换prepare只能引用这个已存在的current stream。初始key的request_id/permit为None，不伪造一次切换交易。

统计：原v1计数保持媒体目标生命周期累计，不在切换时倒退。旧stream join后清`last_decoded/last_presented`帧号去重器，同时保存累计offset；新native Statistics的各个累计量先按offset投影，不能沿用max造成第二流统计停滞。首新帧记在v2；v1 FirstFramePresented对同media_id只发布一次（ever_presented），phase可沿原WaitingForFrame→Streaming，不增加v1枚举。实测FPS窗口必须在新revision重新采样，不能跨drain空档混算。

### 4.3 锁、任务和停止线性化

- 保留一个`oreach-media-manager`线程和其current-thread Tokio runtime。新增一个可追踪的stream_job，模拟现有starting的生命周期；worker每轮继续处理terminal、lease/hold健康与stop，不能在主循环直接await长drain/pipe/新start。
- `request_change`只短锁校验和入队；long job返回带key/stop_epoch的阶段完成消息，由worker推进状态。任何job完成后都重查stop、lease、route、hold和key。
- 锁顺序：操作输入用`io_gate -> state`；request_stop先短持state设stop/Stopping并推进stop_epoch，释放后再取io_gate ReleaseAll。不持state、auth、全局sessions锁等待I/O、join、wire.send或平台主线程。
- stream_job不直接发布Applied；唯一worker在state锁下同时检查终结标志和回执门槛。`request_stop`先在线性化点锁存stop，再发取消，所以即使取消唤醒有调度延迟，晚到成功也不能写活。
- stop立即取消session_signal和当前/正在回收的stream_signal，interrupt backend、原guard/wire/route不变；worker等待已派生job真正join，再执行原worker::stop。超时不能丢弃job/hold或谎报Closed，返回failed/stopping+cleanup_pending，保留资源供原Stop重试。
- 流取消不调用auth.guard.cancel、wire.cancel、route.cancel、close_transport、PlatformHold drop。两种取消源不可互换。
- 输入：正式平台controller在本地能力/请求校验通过后、发送change前先pause本地输入队列，丢弃旧队列代次、等待在途input调用退出并发送ReleaseAll；prepare期间旧音视频继续。manager在真正drain时短持io_gate再次ReleaseAll并设置input_paused。准备被拒绝时恢复原输入队列，新流Applied后才开放新队列；不能只检查不变的MediaTarget。manager在input_paused时拒绝普通input，由共享输入层当作预期暂停处理，避免异常进入通用Stop。内部ReleaseAll允许执行。平台的音量/全屏/Surface owner继续存在；新sink恢复本会话当前音量，初次启动仍0。已知旧peer/适配器缺失的本地Unsupported在pause之前返回。

### 4.4 一次交易的精确调用顺序

| 顺序/phase | client worker | host worker / 原生线程 | 不可提前发生的事 |
|---|---|---|---|
| 0 stable | 当前媒体实际在播，revision=1；验证协议/adapter/options/expected revision/Surface | 当前host流serial已知且lease有效 | 缺支持时零wire消息、零ReleaseAll |
| 1 preparing | 平台已完成本地input barrier后提交change；manager分配request/to并发prepare，旧音视频继续 | 验证tuple及本机状态，HostStreamControl.prepare在平台owner登记permit与旧serial窗口，再发ready | 不停止旧encoder，不改route映射 |
| 2 peer_prepared | 平台输入已暂停；manager重核stop/租约/hold，在io_gate内再次ReleaseAll并标input_paused/retiring_revision | ready窗口仅允许匹配旧serial的一次正常断开 | 不能把所有PeerClosed/进程错误改成成功 |
| 3 draining | cancel旧stream_signal、ClientBackend.interrupt；await ClientBackend.stop，成功意味着native/sink/callback join；保留run/route/hold | 观察旧session断开；不会关进程/Projection | join未成功不能创建新native；旧callback不改状态 |
| 4 committing | client RouteStreamControl.quiesce(old)成功；发送commit(old_client_joined=true) | drain_and_arm：实际stop/join匹配旧session、释放host输入；route.quiesce；核授权；route.activate(to)；安装下一RTSP一次性permit；发committed | commit ACK前禁止launch，新host必须真实old_host_joined |
| 5 starting | client route.activate(to)；创建全新stream_signal和RevisionEvents；observer.arm；ClientStreamControl.restart用保存的lease/route/offer/Surface+新options | 匹配原paired client/app的launch/resume、RTSP consume permit；成功encoder观察与key绑定 | 禁止再次take_route/authorize/host.prepare/创建Projection/VD |
| 6 awaiting_receipts | 接收host receipt；轮询绑定ticket的真实decoder尺寸，收新首帧；不全则Pending | configured只经可信wire发送，Android允许实际字段暂缺 | ConnectionStarted/setup accepted/单独首帧均不足Applied |
| 7 finalizing | 三类证据齐备后发result(applied)，等待ACK | 重核授权及当前host session仍存活；finish permit，保存终态，发result_ack | ACK不能恢复已撤销授权 |
| 8 stable | 收ACK、最后重核stop/key/lease/hold，发布Applied并恢复输入 | 下一prepare允许新request/to | 第二次切换不能重用旧permit/config观察 |

本批截止建议值（父集成可按云端测量调整常量）：prepare 5s；client drain 10s；host commit/join 10s；restart 15s；receipt 10s；final ACK 5s；本机整笔60s硬截止。ready的准备有效期20s，从host arm起算，重复ready不续命。commit被接受后转整笔期限，不能无限延长。原native HTTP单操作30s仍存在；manager提前超时时必须interrupt并保留join任务，不能以future被丢弃当作完成回收。

prepare拒绝/超时且未drain：发送abort或等待host准备期限到期；旧host未断开则恢复stable并返回拒绝，当前媒体继续。S1不提供独立“取消切换”本地动作，用户停止仍走media.stop，不能把v1 media.cancel混作保流撤销。abort的permit=null表示ready尚未收到：host先按完整交易key标记aborting并取消change_cancel，等待prepare任务返回；若晚到返回permit，再调用abort_prepare并清窗口，不能把晚到ready发成新承诺。新prepare在旧准备任务已回收前返回busy。已drain的任一失败、超时、配对缓存失效、mode被重新probe否决、缺强制回执：明确`current_stream_usable=false`，进入原完整Stop。S1不实现自动回滚旧编码器，也不暗中重新批准。

用户media.stop、撤销、SurfaceLost、CaptureRevoked、Tailnet身份/线路断开在任一阶段优先；不等待peer ACK才停止。即使上一步已收齐回执，stop先锁存就不能发布Applied。网络失败不能被当作“旧端不支持”继续掩盖。Tailnet独立maintain/heartbeat与控制面renewal在交易期间持续，原live/max授权期限不暂停、不延长；流切换不能重置批准年龄。

### 4.5 共享Kotlin owner与平台可调用入口

父集成在C0一并固定这些应用内部签名；I1再接实际请求/状态消费。原MediaPlatformPort.streamConfigurationPort类型保留，新增公共controller实现该接口，使用原StreamConfigurationOwner的同一StateFlow，不新建第二个owner。

```kotlin
data class CurrentStreamKey(
    val attempt: StreamAttemptKey, val target: MediaTarget,
    val requestId: String, val fromStreamRevision: ULong, val toStreamRevision: ULong?,
)
interface CurrentStreamTransport {
    suspend fun request(operation: String, payload: String): String
}
data class InputPauseToken(val target: MediaTarget, val inputEpoch: Long)
interface MediaInputBarrier {
    fun capture(target: MediaTarget): InputPauseToken?
    suspend fun send(token: InputPauseToken, action: suspend () -> Unit): Boolean
    suspend fun pause(target: MediaTarget): InputPauseToken
    fun resume(token: InputPauseToken)
}
// StreamConfigurationPort新增可选val inputBarrier: MediaInputBarrier? get() = null
// controller拥有并暴露唯一barrier；未接S1的平台仍返回null。
// StreamConfigurationOwner新增：
// fun attachCurrent(key: StreamAttemptKey, target: MediaTarget, streamRevision: ULong): Boolean
// fun beginChange(target: MediaTarget, value: StreamPreference, requestId: String): CurrentStreamSubmission?
// fun observeChange(key: CurrentStreamKey, status: CurrentStreamStatus): Boolean
// fun retireCurrent(key: StreamAttemptKey)
class CurrentStreamConfigurationController(
    private val owner: StreamConfigurationOwner,
    private val transport: CurrentStreamTransport,
) : StreamConfigurationPort
```

`CurrentStreamSubmission`含key与冻结options，`CurrentStreamStatus`按§2严格解析；父集成把Pending/Applied和精确错误结果加入应用内部StreamChangeResult及currentChange字段，不向v1 JSON扩字段。controller的changeCurrent在首个await前冻结value/attempt/target；已有status取得的engine stream_revision作为expected，未知先查询但不能在await后重新读取nextPreference冒认请求。beginChange仅允许当前target、非停止且无进行中交易；saveNextStart只更新nextPreference。observeChange按原attempt+request_id+from/to更新，迟到的初次streaming回调不得把Confirmed或新currentChange覆盖。submittedPreference仍保留初次启动值，本轮requested单独存currentChange。

Windows `WindowsMediaPlatformPort.kt:44–45`现直接返回owner；改为返回持有同owner的controller，平台transport委托SharedMediaBackend.request。Android `AndroidMediaPort.kt:34`同样从coordinator.streamConfiguration.owner接controller，transport委托现native.request。两个新平台文件仅负责这些适配与生命周期，不自己重新实现交易状态机。轮询随当前媒体Owner/Application scope存活，每次查询绑定原key；启动/停止期间的迟到query不重新挂载Surface。controller错误由StreamConfigurationStore接收，不经MediaStore.control的通用stop处理。

MediaInputBarrier是公共controller持有的每媒体目标小型串行闸门，随同owner注入StreamConfigurationStore，再由已有MediaStore交UiInputSender使用。输入在UI事件入队时capture原target/epoch，真正调用Engine.request前send再次核token；send用独立协程Mutex覆盖一次在途请求，pause取得同Mutex、推进epoch并标paused后返回，因此此前在途已结束、旧排队token全部失效。resume仅CAS恢复同target/epoch且未停止的token，不复用旧token。该锁不涉及Rust state/io_gate，也不等待媒体stop。平台委托请求，无需从Rust回调UI或再创建批准。

controller本地校验后pause、通过原媒体input直接发送一次ReleaseAll（内部释放不走已暂停的普通输入闸门），成功才发送唯一的media.stream.change；不新增未定义的drain许可API。未知版本先status并本地Unsupported，输入保持。peer prepare拒绝则恢复旧流的新输入epoch；drain后失败交原Stop。共享UiInputSender所有生产输入通路必须使用同barrier；正式Windows native_input=false保持。若实际平台还有独立发送通路，先让父集成把该准确文件纳入单一owner并消费同barrier，不能在多个闸门之间猜测完成。音量由平台现Session状态保存，在新sink创建接缝恢复当前值，不从旧native已清空的对象读取。Surface失效的真实media.stop不经过controller事务取消。

## 5. route复用的实际实施合同

原RouteLease可保留，但其当前内部流资源不可原样复用。选择保留外层`GameStreamProxy/RouteState/RouteLease/RouteDescriptor`和端口保留权，新增`StreamRouteEpoch`拥有本轮取消源、jobs、UDP队列与映射、TCP连接集合及revision。旧epoch永远取消并join，新epoch新建。原RouteState.stop只用于完整停止；close墓碑规则不变。

1. 首次route.open以session_signal和SessionEvents创建，profile=v2时从revision1起启用v2封套；不在活动v1 route中途切换帧格式。`RouteStreamControl.supported`对v1返回false。
2. TCP本地固定监听器/UDP固定本地端口由RouteState的PortBindings持有，流线程借用/克隆；现有Reservation直接移给jobs的所有权需拆开。quiesce关闭接收闸门、停止旧epoch所有复制/队列线程、join并回收旧TCP；不shutdown QUIC/tsnet Node或控制wire。
3. client旧native.stop已join后，旧UDP发送源消失；转发线程全部退出后排空固定loopback接收socket至WouldBlock，旧队列丢弃，再允许新epoch学习第一次新native源。不能只在活跃读线程旁把mapping设None。host到Sunshine的本地UDP socket在旧host session join后换新临时端口，旧socket保留到新socket绑定完成以避免端口复用，然后关闭；迟到旧host报文不会被标成新revision。
4. Tailnet固定host监听端口/本轮外层UDP socket可保留，但其peer映射仅由同peer且revision匹配的新包重新建立；旧revision不得先更新net.peer。TCP header必须核revision再connect本地host。QUIC `take_acceptor/take_datagrams`仍各一次，dispatcher从registry查当前epoch，不重新take。
5. v2 DATAGRAM精确布局：`[2:u8, channel:u8, wire_media_id:u64BE, stream_revision:u64BE, payload...]`，头18字节；v1仍10字节。接收旧revision/未激活epoch直接丢弃，不能转投新队列。队列对象固有revision，发送前再核epoch，不能在出队时用“最新revision”给旧payload重新封装。
6. v2 TCP header为独立严格对象`{"schema_version":2,"media_id":77,"generation":1,"stream_revision":2,"channel":"rtsp"}`，长度头/分包方式不变；v1 header原样。控制主wire不在本route TCP池里，不被quiesce关闭。
7. `limits.rs`、RouteState.check_payload、QUIC接收检查、Tailnet max_datagram_size和诊断封套长度统一由协商profile决定18/10。重新核实际PMTU；不能只改编码头留下10字节预算。当前1024若不能装入已测路径，prepare即拒绝；本批不在切换中偷偷改packet_size。
8. 旧epoch主动关闭产生的连接级取消/EOF仅结束旧epoch任务，需带revision；会话级transport断线、真正I/O故障、所有权丢失仍SessionEvents→完整Stop。不得吞所有tcp_proxy::report错误。

推荐函数拆分：`RouteState::quiesce_stream(from)`、`RouteState::activate_stream(proof,key)`、`StreamRouteEpoch::join()`；`GameStreamProxy`实现RouteStreamControl；`control.rs`新增独立v2编解码而非放宽v1；`udp_proxy::start_channel`取固定epoch Arc，`quic::start`保留单读者并按封套revision选当前epoch。此处是对现实端口/旧包问题的必需改动，不是接口名称替换。

## 6. 平台与native最小改动

### 6.1 公共Moonlight客户端：395父集成独占

`MoonlightClient`同一inner/slot实现ClientStreamControl。抽取当前run中的configure及list/launch/start公共步骤，初次start保留原pair流程；restart只在旧slot清空、key已commit、lease/route/Surface有效时执行。保留同一client_unique_id及`gamestream/v1/<peer>/`原secret store，不能创建临时身份。

新增**私有可选导出**`oreach_media_client_revalidate_pairing_v2(uint64_t handle, oreach_media_error_v1*)`，新本地头`native/client_stream_control.h`声明，不进入冻结`oreach_media_v1.h`或其生成器。实现位于自有client_bridge.c：在新句柄configure后、未launch状态下调用既有ensure_server；要求固定证书存在、真实HTTPS serverinfo确认paired、现offer证书一致，失败直接PairingFailed/CertificateChanged，**不得调用gs_pair**。只核验已有身份；不调用manager pair.prepare，不清旧attempt，不复位旧native。

`NativeLibrary::load`可选加载该符号，缺失不影响v1启动；`ClientStreamControl.supported=false`使切换在drain前Unsupported。restart随后复用原list/select和launch(false)，仅同app Busy才launch(resume=true)，再真实LiStartConnection。若配对缓存被撤销则整笔失败并完整Stop，不自动弹PIN/换批准。冻结C sink保持全部大小、函数指针与事件kind不变；新增导出名单由父集成单独管理，不“重生成”v1 ABI掩盖差异。

### 6.2 Windows host：396

新增私有`stream_change.rs`在原WindowsHost工作线程串行处理Prepare/DrainArm/Abort/Finish；maintenance持续检查原lease、display、进程和停止。Sunshine进程、job、证书、display owner和route保持；`Worker::restart`是配对故障专用，禁止用来切流。

当前无远端指令可安全给stdout日志贴交易ID；需要Windows受控Sunshine集成3最小胶水：

- 新增仅父进程可达的本地命名管道，随SunshineProcess启动创建，随机名称/当前用户DACL、校验子进程PID、Job所有权，不占配对stdin。父进程持pipe句柄至进程stop/join。消息白名单`arm/drain_arm/abort/finish/query`，每条携带随机permit_id和旧session_serial；不在日志写凭证或管道认证材料。
- 受控源码新增`src/oreach_stream_change.{h,cpp}`；在`nvhttp.cpp`launch/resume成功认证的paired client_cert/unique_id、appid、tuple处关联一次性permit；在`rtsp.cpp::cmd_announce`已归一参数且alloc前核tuple/原始网络预算，消费permit；给`stream::session_t`增加内部单调session_serial和permit关联（不发送指针）。这些是生命周期/观察胶水，编码选择和pacer算法不改。
- 上游固定归档`738edb6`的真实位置：`src/rtsp.h:84`已有launch.id/unique_id/client_cert；`rtsp.cpp:621`clear在stop/join后erase；`stream.cpp:789`的CLIENT DISCONNECTED发生在stop之前，不能当join证明；`stream.cpp:2294`实际join视频/音频/control，随后input::reset；`rtsp.cpp:1288`alloc入口。新drain_arm应投到RTSP owner事件循环，不能在持有其session_slots锁时重入session_count/terminate_sessions。
- 新`OREACH_STREAM_SESSION_V2`白名单事件包含event=`allocated|disconnected|joined|configured|failed`、session_serial、permit_id（非安全凭据）、process_instance、对应config_revision/probe_round；joined只在session线程join与输入reset完成后发。configured复用360成功encoder session的观察数值，带真实session关联；AVCodec从成功context取、NVENC从SDK成功后的保存参数取。launch请求入参不能生成configured。
- `ExpectedDisconnect`包含key、permit、old_serial、剩余一次计数、截止、old_joined。只有当前有效交易中**该旧serial**的正常断开被消费；不同serial、重复物理断开、进程退出、capture/encoder失败及超时保持原Stop。重复同一带序号日志事件去重，不算第二次断开。
- 必须同时修`Scanner::line`对断开永久retire的行为：v2有身份预期断开清旧stream观察，保留可重新probe的进程collector；未知/非预期断开仍retire。旧v1包没有串号，不能启用该窗口。stdout EOF、子进程退出、真实停止仍永久retire。新launch的probe从begin重建表并再次核tuple，旧表不代替新结果。
- 受控补丁、before/after hash、stage metadata/integration marker同步；公共upstreams.lock只由父集成合并396交付的明确hash delta，不让396与397同时写锁。新的HostPaths/Scanner可识别integration2与3：2继续普通v1启动，host_stream.supported=false；3必须核新pipe握手与session观察才可宣称支持。旧包不能因只有360配置日志就启用窗口。

### 6.3 Android host：397

`AndroidHostBackend`实现HostStreamControl，经新私有host v2 command/query函数进入native Host。新`native/stream_change.{h,cpp}`与`src/stream_change.rs`负责白名单命令、状态和观察；保留现有10个v1导出。新私有接口由平台自身头声明并在其loader声明，不改冻结C sink。

- Host新增`stream_serial/current_stream/next_permit`，初始流serial1；native `prepare_display/accept_stream`将“首次未accepted”与“合法permit且旧session已join”两种路径明确分支。不能简单删`stream_accepted`判断。
- 新受控hook在`stream::session::join`之后和RTSP slots移除之后通知joined；`stream::session::alloc`处消费对应permit。Android现`apps_android.cpp:21`terminate直接stop_request；仅匹配预期旧session的流结束走stream结束通知，系统撤销、app终止和非预期断开保持完整stop。需要Android受控补丁新增这个回调，按来源hash精确交付。
- Kotlin `CaptureStreamConfiguration`保留bootstrap/首次configure；新增`armReconfigure(permitId, fromConfigRevision)`和`configurePrepared(permitId,width,height,fps,encoderBitrateKbps,sourceRefreshRate)`。native旧session已经join后才arm/consume；`accepted`不被外部任意复位。permit一次性、同CaptureId与原授权、stopped/consumed不清零。
- 每次配置都先暂停输入并ReleaseAll/抬手势。同mode可复用原encoder的setParameters+清AU+新IDR；变mode沿既有detach→join旧drain→releaseCodec→new encoder→同VD resize/attach→再次核授权→publish revision/geometry→IDR。保留Projection、唯一VirtualDisplay、音频capture；不调用Host::join/stopAndJoin或重新consent作为切换。
- 新native流绑定accepted_stream.revision；新Video capture读取long[3]并拒绝旧revision。配置与几何revision分别记录，不与业务stream_revision混用。
- `EncoderBridge.observation():123`的width/height/fps/bitrate来自入参/setParameters成功，属于accepted。`output_*`在`:167`真实INFO_OUTPUT_FORMAT_CHANGED才来自codec；同mode setParameters不保证刷新output bitrate。本轮不能把旧outputFormat的码率重新贴新revision；旧观察在consume permit时失效，需新的实际查询/输出事件且来源能证明本次变更。
- 若新revision只能拿到accepted和首IDR、output fps/bitrate缺失或陈旧，host receipt的actual对应值=null，Pending至截止后Failed+完整Stop。父集成若希望把这种情况定义为“部分确认且继续播放”，应另立显式PartialApplied合同，不能在397自行放宽Applied。

### 6.4 客户端实际尺寸的独立观察：396/397

不用setup的VideoFormat.width/height，也不用offer.display或Surface大小。每平台新增本机私有getter `oreach_{windows|android}_sinks_observation_v2(owner, buffer_v1, error_v1)`；getter返回新JSON，不借用旧Statistics payload。Rust factory持`ObservationRegistry`：manager arm预约key→factory.create固定绑定native owner handle→read查询该handle→close成功后retire；旧owner观察无法被新ticket认领。没有可选getter时Supported=false。

- Windows：在`MoonlightBridge::decoded(AVFrame*)`已有有效opaque_ref与accepted校验之后，读取真实AVFrame.width/height/crop及FrameTag的64位frame_index/PTS，绑定decoder_serial和sink_instance。initial sample因无生产FrameTag不计。presented来自现有SDL/D3D成功呈现，必须与该frame/tag对应。观察缓存由bridge持锁复制到getter，owner销毁后不可读；不能用窗口readback尺寸当decode尺寸。
- Android：`MoonlightRenderer.onRendered`核source==observedCodec、同recoveries和有效Surface后，由专用观察步骤读取**该MediaCodec的getOutputFormat**宽高/crop，绑定Stamp.frame/pts与decoder_serial；report的decoded/presented来自真实OnFrameRenderedListener。读取格式不能持stampsLock再取recoveryMonitor而反转`observeCodec`的锁序；先取可验证快照、释放锁读格式、再核同codec/recoveries，失败保持缺项。getOutputFormat不可用或尺寸缺失则Pending，不反射上游setup缓存尺寸代替。
- decoder重建/恢复增加decoder_serial，之前首帧和尺寸证明清除；新实际frame才可确认。coded_width/height在本文表示输出缓冲的裁剪前尺寸；visible_width/height扣除合法crop，用visible尺寸匹配host实际编码输出。负crop/尺寸矛盾为真实失败。
- factory释放的是这轮sink额外pin；manager长期PlatformHold及应用Surface登记一直持有。Android PiP保留原Surface，Windows保持同HWND。Surface真的撤销立即全停，不偷偷注册新Surface接着播放。

### 6.5 私有边界的具体数据形状

本段是拟新增本机接口，不能把这些消息发送给现有旧端解析器。所有私有导出是可选附加符号，必须由同SHA安装清单核验；使用现有Bytes/Buffer/Error传递字节，不修改这些结构布局。

```c
int32_t oreach_media_client_revalidate_pairing_v2(uint64_t handle, oreach_media_error_v1* error);
int32_t oreach_windows_sinks_observation_v2(uint64_t owner, oreach_media_buffer_v1* output, oreach_media_error_v1* error);
int32_t oreach_android_sinks_observation_v2(uint64_t owner, oreach_media_buffer_v1* output, oreach_media_error_v1* error);
int32_t oreach_android_host_stream_command_v2(uint64_t handle, const oreach_media_bytes_v1* request, oreach_media_buffer_v1* output, oreach_media_error_v1* error);
```

getter只有buffer读取，不触发配置/创建；BufferTooSmall重读不得变更状态。host command的幂等键由key+kind+permit确定，因此首次执行成功后因输出缓冲不足重读不能重复drain。正常需要的缓存仅本交易各阶段响应，不引入通用RPC框架。

Windows pipe与Android native command共用如下本机交易上下文，完整arm示例：

```json
{"schema":"oreach.host-stream.local","version":2,"kind":"arm","session_id":"11111111111111111111111111111111","generation":1,"wire_media_id":77,"request_id":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","from_stream_revision":1,"to_stream_revision":2,"permit_id":"dddddddddddddddddddddddddddddddd","old_session_serial":1,"options":{"width":1280,"height":720,"fps":30,"bitrate_kbps":14000,"codec":"h264","bit_depth":8,"hdr":false,"audio":"stereo","packet_size":1024}}
```

其他命令沿相同context/key/permit，kind=`drain_arm|abort|finish|query`时无options字段且严格按kind解析。`initialize`仅host prepare调用，字段为schema/version/kind/session_id/generation/wire_media_id/stream_revision=1；在同进程/Host handle一次性装入ledger。回复统一schema/version/kind/request_id/permit_id/session_serial/status/error/observation，observation为§2 host对象或null，error为§2错误或null。status=`prepared|joined_and_armed|aborted|finished|pending|failed`；不能以prepared回复承诺旧session已join。

Android HostCaptureBridge新增私有公开JNI方法：

- `armStreamChange(permitId:String, expectedConfigRevision:Long):Boolean`，descriptor=`(Ljava/lang/String;J)Z`；旧native session joined之后调用，只登记同capture许可。
- `configurePreparedStream(permitId:String,width:Int,height:Int,fps:Int,encoderBitrateKbps:Int):String`，descriptor=`(Ljava/lang/String;IIII)Ljava/lang/String;`；bridge取真实sourceRefreshRate，调用CaptureStreamConfiguration.configurePrepared。首次RTSP原`configureStream(IIII)`不变。
- `streamObservation():String`，descriptor=`()Ljava/lang/String;`；返回实际当前输出，旧输出不能因查询而变新鲜。

client getter完整形状如下；未观察到实际输出时decoder与first_presented均为null，其余字段保持。native_context是冻结C Context已有的三个身份数值，完整session关联来自Rust ticket，不能从getter自报会话重建lease。

```json
{"schema_version":2,"owner":12,"native_context":{"media_id":42,"wire_media_id":77,"generation":1},"decoder_serial":1,"decoder":{"source":"avcodec_receive_frame","frame_index":3,"pts_us":100000,"coded_width":1280,"coded_height":720,"visible_width":1280,"visible_height":720,"implementation":"moonlight-h264-software"},"first_presented":{"frame_index":3,"pts_us":100000,"monotonic_us":9090000}}
```

Rust的ObservationRegistry只在factory.create真正返回native owner后把ticket→handle登记，失败返回路径先保留owner以便cleanup；读取与close串行，移除登记在native destroy与pin释放成功之后。表内同时最多一个active native sink，上一ticket不可切换绑定到新handle。Windows/Android getter里的decoder_serial与两份帧数据都来自同一锁下快照。

## 7. 回执可信来源与Applied判定

| 层级 | 生成位置 | 可以证明的内容 | 不可用于替代 |
|---|---|---|---|
| requested | 本地v2 change不可变options | 用户请求与网络预算 | host实际参数 |
| RTSP accepted | Sunshine cmd_announce，原归一逻辑前保存configuredBitrateKbps，归一后config.monitor.bitrate；Android374 apps_android trace | 原始预算、FEC/音频/包开销处理后的目标；tuple接受 | codec实际输出 |
| encoder session actual | Windows360成功AVCodec/NVENC session；Android本次codec实际outputFormat | 各自来源的宽高、目标fps有理数、编码目标bitrate_bps | 持续FPS/实际网络带宽 |
| decoded output | Windows成功avcodec_receive_frame+FrameTag；Android真实render callback对应codec.getOutputFormat | 当前sink、当前decoder serial、真实帧输出尺寸 | setup/offer/窗口尺寸 |
| first presented | 现有FramePresented成功路径+同ticket/frame identity | 新流已有真实呈现 | 参数全部采用或稳定吞吐 |
| measured | 当前stream_revision实际呈现计数差/单调时间差 | 此窗口呈现FPS | encoder目标fps |

Windows360的`round/revision`、Android的`config_revision/encoder_instance`都作为source identity保留，不能直接等于业务stream_revision。平台从当前session/permit生成观察→host manager验证key/lease/旧join/新serial→现有已认证ControlWire发送receipt→client唯一reader匹配Auth/wire/交易→worker保存。QUIC认证来自原mTLS身份与媒体grant；Tailnet来自原批准Session、真实稳定peer/netmap身份、同socket和保活。该链证明“来自当前批准peer的观察”，不声称硬件远程证明。

严格Applied条件全部为真：

1. 同一target/session/authorization generation仍有效，stop未锁存、Surface/Capture有效、route epoch=to，旧client和host已join，新start成功且未报告terminal。
2. host receipt的process_instance/session_serial/permit对应新流；accepted tuple/原始预算与本次请求相等；actual宽高、fps_num/fps_den、encoder_bitrate_bps均非null，且和实际RTSP归一目标一致。FPS用有理数精确比较；bitrate与RTSP目标×1000比较，不与用户网络预算直接相等。后端额外限幅/模式不一致应报告observed_mismatch，不能隐式Applied。
3. decoder当前serial的真实visible宽高等于host actual与请求，且至少一条已解码帧身份与first_presented的sink_instance/decoder_serial/frame_index/pts匹配。统计回调不能制造首帧。
4. 客户端result(applied)已获相同交易host ACK；发布瞬间再次核stop/lease/key。measured FPS可null，不是Applied门槛；目标120配置Applied也不表示120持续吞吐。

缺项：保持Pending和准确missing_evidence；deadline后Failed并走完整Stop，因为已经drain。明确不一致、host failed、decoder尺寸错误则立即Failed。先到首帧、后到host receipt可以累积，但只有同key/同serial才能组合。首新帧之前host就丢失/decoder恢复后旧frame不能完成交易。日志begin/configured先后错配、旧round、旧session或重发receipt均不提高证据等级。

## 8. 互斥写集与小提交顺序

本节是未来实现写集，不扩大394本轮五文件写权。`A=androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media`，`D=desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared`，`C=app/src/commonMain/kotlin/io/github/chenming0v0/oreach`；花括号列出的文件均为精确名单。新增文件标“新”。各owner在本名单内再以实际diff收敛；未列路径先交父集成调整合同，平台不能自行扩公共范围。

| owner/提交 | 精确文件 | 内容与前置 |
|---|---|---|
| 父集成 C0 | 本设计；`engine/media-api/src/{lib.rs,stream_v2.rs(新),stream_backend.rs(新)}`；`engine/media-api/schema/{stream-v2.schema.json,stream-v2-examples.json}`(新)；`engine/media-api/tools/{generate_stream_models.py,check_stream_contract.py}`(新)；`engine/media-api/tests/stream_v2.rs`(新)；`C/domain/{StreamConfiguration,StreamConfigurationOwner}.kt`及新`CurrentStreamConfiguration.kt`的§4.5声明/默认不可用实现 | 先固定Rust/Kotlin字段/签名/错误/默认值；不改v1生成表；提交完整CONTRACT_SHA，平台共用 |
| 父集成 N0 | N的§3.2精确路径及`impl/tests/media_profile.rs`(新) | 协议profile默认Legacy；新Oreach opt-in；老/新四向验证，得ORNOVA_PROFILE_SHA |
| 395 M1 | `engine/core/src/media_manager/{mod,state,requests,operations,worker,control,control_reader,events,dependencies,cancellation}.rs`；新`stream_change.rs,stream_events.rs,stream_wire.rs`；`authorization.rs`；`engine/core/src/{coordination.rs,control_plane/transport.rs}`仅profile传递；`engine/core/src/tailnet_media/{mod,protocol,handshake,session,service,control}.rs`与新`bootstrap.rs` | 消费C0/N0，单worker、取消源、协商和交易状态；不改配对旧协议来绕过cached restart |
| 395 M2 | `engine/media-transport/src/{lib,route,control,limits,tcp_proxy,udp_proxy,quic,tailnet,ports}.rs`；新`stream_epoch.rs` | 实际route quiesce/activate、固定端口所有权、18字节封套；单QUIC读者 |
| 395 M3 | `engine/media-client/src/{lib,session,ffi}.rs`；新`stream_restart.rs`；`engine/media-client/native/client_bridge.c`及新`client_stream_control.h` | 可选paired身份核验符号、restart复用真实native；只此最小media-client解冻，vendor/冻结sink不变 |
| 395 M4 | 新`tests/media/manager/{stream_change.rs,stream_wire.rs,stream_support.rs}`；原`tests/media/manager/{lifecycle.rs,pairing.rs,check_static.py}`仅针对回归；新`tests/media/transport/stream_epoch.rs`；新`tests/media/protocol/test_stream_restart.py`；`engine/core/Cargo.toml`、`engine/media-client/Cargo.toml`、`tests/media/transport/Cargo.toml`仅注册实际测试 | 源码单测及静态负例；共享合同修正回交父集成，不由平台编辑 |
| 396 W1 | `engine/host/windows/src/{worker,observation,stream_modes,process,config,lib}.rs`；新`stream_change.rs`；`engine/host/windows/upstream/{0001-oreach-controlled-host.patch,patch-hashes.json,apply_patch.py,stage.py,NOTICE.md,STREAM-MODES.md}` | Windows host集成3/pipe/有身份join/预期断开；保留配对故障重启和普通Stop |
| 396 W2 | `engine/client/windows/src/{lib,native,sink}.rs`；新`stream_observation.rs`；`engine/client/windows/native/{moonlight_bridge.h,moonlight_bridge.cpp,moonlight_video.h,moonlight_video.cpp,media_windows.cpp,windows_control.h}`；新`stream_observation.h` | 实际AVFrame观察/独立getter；不改vendor及帧重排算法；379若合入先解冲突 |
| 396 W3 | `D/{WindowsMediaPlatformPort,WindowsStreamConfiguration,SharedMediaBackend}.kt`；新`D/WindowsCurrentStreamConfiguration.kt`；新desktop测试同包`WindowsCurrentStreamConfigurationTest.kt`；新`tests/media/windows-host/{stream_change.rs,run_stream_change.py,stream_change_evidence.py,test_stream_change_evidence.py}`；原`host_harness.rs`；新`tests/media/windows-client/stream_observation.cpp` | 平台port消费公共owner/API与保持Surface/音量；实际两次切换证据；不写共享app |
| 397 A1 | `engine/host/android/src/{lib,host,native}.rs`及新`stream_change.rs`；`engine/host/android/native/{apps_android.cpp,media_android.h,sunshine_core_adapter.cpp,video_mediacodec.cpp}`及新`stream_change.h,stream_change.cpp`；`A/host/{CaptureStreamConfiguration,HostCaptureBridge,DisplayInputGeometry,AccessibilityInputBridge}.kt`；`engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java` | 一次性permit、真实session join、同Projection/VD配置、实际output回执；stop标志不可复位 |
| 397 A2 | `third_party/media/patches/sunshine-android/{0001-android-platform-lifecycle.patch,0002-stream-rtsp-dependency.patch,series}`；`engine/host/android/{stage_upstream.py,upstream-hashes.json,CMakeLists.txt,integration.md}` | Android私有生命周期hook/编译源/hash；公共锁交父集成；不接触Windows补丁 |
| 397 A3 | `engine/client/android/src/{lib,native,sink}.rs`及新`stream_observation.rs`；`engine/client/android/native/{client_android.cpp,decoder_jni.cpp,android_media.hpp}`；`engine/client/android/java/io/github/chenming0v0/oreach/media/client/{MoonlightRenderer,NativeBridge,DecoderEvents}.java`；新`StreamOutputObservation.java`；`engine/client/android/moonlight-rules.pro` | 同codec真实getOutputFormat与frame证明、getter/JNI/keep；vendor不改 |
| 397 A4 | `A/{AndroidMediaPort,AndroidStreamConfiguration,MediaCoordinator,MediaState}.kt`；新`AndroidCurrentStreamConfiguration.kt`；新androidTest对应`CurrentStreamConfigurationTest.kt`及host`StreamChangeHostTest.kt`；新`tests/media/android-host/test_stream_change.py`；新`tests/media/app/android/{stream_change_pair.py,stream_change_evidence.py,test_stream_change_evidence.py}` | 单批准双切、停止阶段、同Surface/VD；不修改374旧场景为新场景冒充通过 |
| 父集成 I1 | `engine/ffi/src/assembly/{windows,route}.rs`；`engine/ffi/src/android_assembly/{runtime,host,route}.rs`；`C/domain/{StreamConfiguration,StreamConfigurationOwner,StreamConfigurationStore,MediaStore}.kt`；新`C/domain/CurrentStreamConfiguration.kt`；`C/ui/integration/{UiRemoteProjection,UiInputSender}.kt`；`C/ui/session/RemoteSessionContract.kt`；对应commonTest新`CurrentStreamConfigurationTest.kt` | 装配同Arc四个扩展；公共owner不可变revision和输入暂停；平台不重复实现公共状态机 |
| 父集成 I2 | `engine/Cargo.toml`/`Cargo.lock`；`third_party/media/upstreams.lock.json`；`scripts/media/{windows_sunshine.py,android_stage.py}`；`scripts/release_media/{native_contract.py,windows_platform_tests.py}`；`.github/workflows/{media-control2,windows-control2,android-control2,engine-control2,shared-ui-control2}.yml`；`engine/host/windows/Cargo.toml`；`engine/client/{windows,android}/CMakeLists.txt`；`tests/media/windows-client/CMakeLists.txt`；`tests/media/{protocol,windows-client,windows-host,android-host}/check_static.py`；`tests/media/android-host/check_exports.py`；`tests/media/android-client/{instrumentation_contract.py,check_moonlight.py}`；`tests/media/app/android/stream_suite.py` | 精确收两平台hash delta、私有导出附加名单、测试注册和同SHA云端编排；不改冻结v1基线清单内容；Android host CMake只归397 |

注：新Rust模块应控制在职责清晰的小文件；本表不要求为了文件数改动无关文件。若平台增加构建源，父集成按平台提供的精确CMake delta合入，不能让平台同时修改共用workflow/锁。测试目录中的现有run_cloud/静态checker如必须扩名单，由父集成完成或先划给单一owner再固定新合同SHA。

提交顺序：C0（纯合同，默认Unsupported）→N0（协议profile）→395的M1/M2/M3/M4（每个可审阅小提交）与396 W1/W2/W3、397 A1/A2/A3/A4在C0后按互斥路径推进→父集成I1/I2→同候选云端构建与交叉平台验证。三个草案均以完整CONTRACT_SHA为执行门槛；396/397可先写消费层，但运行验收还依赖395的RUNTIME_SHA与N0。C0默认实现不能被称为S1功能完成；只有I1真实装配且新协议+真实媒体证据通过才开放can_change_current。

## 9. 测试入口、场景表与验收

394只运行T中的`stream_change_model.py`、`test_stream_change_model.py`和来源/文档检查，标记`proposed_model`。它用固定blob中的实际调用锚点约束顺序，不导入Rust、不调用编译或媒体。最终场景数量与结果见394报告，不能把模型结果折算成Rust单测/Android/Windows通过。

| 场景 | 必须观察的结果 | 真实调用绑定 |
|---|---|---|
| 旧peer/适配器缺符号/不支持选项 | Unsupported，旧target/route/lease/帧继续；wire发送数0 | control_reader:12；requests→stream新分支；NativeLibrary可选符号 |
| prepare拒绝或超时；ready丢失 | 未drain时可保持旧流；host解除permit，旧session真的断开则全停 | HostStreamControl.prepare/abort；原worker健康检查 |
| validating/preparing/peer_prepared/draining/committing/starting/awaiting_receipts/finalizing各阶段Stop | stop锁存后0新start/0Applied，已启动后台必须join；资源最终各释放一次 | operations:163→235；worker:161→352 |
| Surface/Capture撤销或Tailnet断线 | 不受预期disconnect窗口抑制，全停；晚到committed/receipt不复活 | state:262；worker:71；tailnet session.validate |
| client先drain后mode失败/host拒绝/超时 | failed/current_stream_usable=false，完整Stop；不假称原流仍在 | client session:480→138；route保留仅限成功交易 |
| 新native前旧callback；旧帧号高于新帧 | 旧revision的所有事件丢弃，新流帧去重重置，累计统计不倒退 | state:391；events:143/172/193 |
| host/decoder/首帧缺任意组合 | Pending且列缺项；截止失败；setup入参/Statistics计数不得补证据 | Windows bridge:115；Android EncoderBridge:121/167 |
| 旧revision、重复、同ID异请求、跨session/wire/授权代次 | 幂等无额外start；冲突/跨上下文拒绝；旧观察不污染 | 新StreamKey+既有context.validate_for |
| Windows预期窗口外断开；旧collector退休 | 保留PeerClosed；窗口内只匹配旧serial一次，configured只能新串号 | observation:129；worker:832；stream_modes:71 |
| 原route新native换端口；旧DATAGRAM延迟 | 基线模型复现新端口被拒；v2 quiesce后重新学习，新revision只收新包，单读者保持 | udp_proxy:80；route:218；quic:43 |
| cached pair复用 | 基线模型复现重复attempt拒绝；新私有核验只读已配对身份，缺缓存失败不走PIN | session:269；pairing:61；client_bridge:57 |
| Android第二次configure、各可达配置阶段撤销 | 基线accepted拒绝复现；permit路径可以两次；原stopped/Projection consumed不可复位 | CaptureStreamConfiguration:47；Host::join:131 |
| 8000→14000→8000两次切换 | 同批准/target/route/Surface；revision1→2→3；native/sink各新实例，Android同Projection/VD；最终普通Stop完全回收 | 全链 |
| 普通Stop及新批准再连 | 原route关闭/transport join/hold释放/auth退休，无旧资源；默认720p30/8000不回归 | worker:352–431；operations:260 |

真正云端入口（由父集成登记，394不执行）：

- 现有`cargo test --manifest-path engine/Cargo.toml -p oreach-core --test media_manager_lifecycle --test media_manager_pairing -- --test-threads=1`及`-p oreach-ffi --test media_registry`保留；注册新增`media_stream_change`、`media_stream_wire`测试target后运行，不能把测试文件只放目录不接Cargo。
- `tests/media/transport/Cargo.toml`注册并运行新stream_epoch测试，现quic_routes/quic_faults/tailnet_routes/tailnet_limits/mtu仍覆盖实际单reader/端口/断线。必须真socket测试“同lease、新native源端口”及18字节MTU边界，不能只mock trait。
- Windows沿`tests/media/windows-host/run_lifecycle.py`、`run_exact_modes.py`、`run_protocol_os.py`和正式应用live，两次同批准切换使用新`run_stream_change.py`（需396交付真实可执行入口）；保留AUTO/软件fallback、30秒/首帧、声音、输入ReleaseAll、两次新批准重连原门槛。
- Android沿374的`tests/media/app/android/stream_suite.py`保留原新批准两轮及系统stop；新增独立stream_change_pair场景验证同批准双切和原始trace。APK/R8/JNI、双ABI、必需instrumentation方法按同SHA源码发现和0skip核验。实际output缺字段导致严格确认失败要如实报，不改断言为“configured即通过”。
- 本机可运行的Python模型/静态与云端Rust、Kotlin/C++及媒体分别计数。真实非默认FPS/变mode停止阶段仅在设备确有能力时验收，能力不足记录pending_hardware；不能通过伪造能力或跳过满足合同。持续120/144吞吐仍单独按350的双轮时间窗口验收。

## 10. 父集成复审时需固定的技术选择

本合同已给出建议默认值，以下是父集成的技术决定，不是用户授权问题：

1. 接受“QUIC ALPN新增profile + Tailnet46981 server-first bootstrap”作为唯一兼容路径；确认端口46981在产品保留表可用并固定Ornova SHA。若不接受，v1活动流继续Unsupported，不能临时改用未协商hello。
2. 接受route内epoch复建、18字节v2封套及MTU/私有client paired-revalidation的最小解冻写集。若继续完全冻结media-client/transport，则当前start/pair/UDP事实使S1不可实施。
3. 接受严格Applied的actual fps/bitrate缺项在deadline后终止切换。Android实际能否提供新鲜输出值由云端设备证据决定；若需要PartialApplied，先修改公共合同及测试，不能平台局部妥协。
4. 固定CONTRACT_SHA、ORNOVA_PROFILE_SHA及是否先合入379。396以实际合同基线源码为准，不能将旧sample probe能力自动提升。
5. 确认60s整笔/5/10/10/15/10/5分段截止、prepare20s permit及最多256次尝试的产品常量；在真实云端测量后可串行调整。停止优先、缺回执不Applied和租约不可复活不随常量变化。


## 11. 父集成已固定的实施决定（403）

394最终572行版本及最终报告已复审，原owner关闭。接受§10的五项默认技术选择，旧端Legacy及严格Applied保持。379/387已实际合入Oreach36ef872，后续平台使用包含此实现的精确基线。46981已检索现有Oreach源未发现占用声明；具体listener和实际netmap身份核验由395实现。

Rust C0已在独占树提交4c17beda2df37ac78b111e4f27e73ec9b08febe6，整合为db481c1；云端合同接线58104cb6b7c4966450ef1fe819a3751012935355已推dev。Rust将request/permit ID表示为StreamRequestId强类型，JSON仍为32位小写hex；内部proof/ticket/permit不Deserialize，RouteQuiescent绑定Arc并按值消费。现阶段只固定类型与默认空适配器，不新增可运行change入口或宣称S1生效。

Kotlin C0由406独占任务准备；Ornova N0由404独占任务实现；Windows/Android真实native输出观察分别由407/408先实现固定私有JSON，后续396/397须以包含这些交付的基线继续，不能重复覆盖。CONTRACT_SHA应等待Rust云端检查及Kotlin C0集成后固定；395/396/397当前仍为未派发草案。
