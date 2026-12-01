# 395：同批准流切换 manager/wire 实施记录

## 实施前方案、owner、精确基线与写集

- owner：codex-db6a796b，独立实现，不派生或联系代理。
- R=C:/Users/HEI/Desktop/MoFo-Remote(2)；W=R/.temp/agent-worktrees/oreach-395-stream-manager；分支 codex/current-stream-manager。
- CONTRACT_SHA=dc900a0e5c7e79733f580f946cfe52a2ec3be6d4；ORNOVA_PROFILE_SHA=73d5bd3d1b03d756addfb58aeb238d81abfdf8dd；实际初始 HEAD/BASE_SHA=cdb3e4a8ebb59b209cc81587c6f7e7953847a504。从该固定对象新建 W，不使用浮动 dev。
- 已全文读取395含末尾执行补充、581行最终设计、CLOUD-ONLY、394/350/359/360/374/379/403/404/406/409报告和384/411/412/418任务。C0实际类型 stream_backend/stream_primitives/stream_v2 已核对。
- 初始 git status 干净，git diff --check 通过；所有现有目标源码、测试、Cargo.toml 的 index/worktree 均 LF；新增文件 UTF-8/LF。
- 源码写集仅任务395列出的 core/media_manager、core/tailnet_media 及职责清晰的新小模块；coordination.rs/control_plane/transport.rs 仅协议profile传递；tests/media/manager 新stream_change/stream_wire/stream_support和必要既有回归；core/Cargo.toml仅测试注册。
- 411 route、412 client、396/397平台实现均由其他owner独占。本任务只消费公共trait，不写media-api、media-client、media-transport、FFI/shared app/平台/Ornova/锁/工作流。父仓只写本报告且不提交。
- 本机仅Git、源码和Python文件静态/mock；不运行Cargo/rustfmt/任何编译、Node/Java/服务/应用/浏览器/媒体。临时脚本/日志在 C:/Users/HEI/.fastctx/world/conversations/codex-db6a796b/scratch。不push/dispatch/cancel，不clean/reset--hard/rm-rf。

方案：

1. 核实际manager/auth/control reader/worker/Stop及Tailnet/Ornova创建点，先以scratch源码绑定Python复现旧parser、重复pair、固定UDP源和wire墓碑四个阻断。
2. 保持旧构造默认兼容，新增StreamAdaptersV2配置入口；读取真实协商profile，严格v2 envelope与独立有界邮箱，只由既有唯一reader分派；Tailnet46981 server-first与46980共用approval owner。
3. 首次及每次新流使用不可变RevisionEvents和新stream_signal；session级错误保持完整停止；Stop短state锁先锁存，再取消并释放输入；worker追踪唯一stream_job，等待真实join再回收。
4. 实现独立change/status、幂等和256上限、固定阶段/总期限；客户端prepare保流、drain/join、route proof、commit ACK、restart、真实host/decoder/匹配首帧及最终ACK；host登记prepare窗口并在实际join/activate后确认。
5. 回调/terminal按原始revision隔离；累计统计offset、首帧一次及新FPS窗口；失败按是否已drain决定保流或完整Stop。
6. 编写实际Rust manager/wire回归并注册，运行本机允许的Python源码绑定时序/静态检查。云端编译/format/Rust/媒体执行由父集成另行安排，精确记录待验。
7. 按M1/M4小提交，精确git add/commit --only；交完整SHA、相对合同文件/hash、RUNTIME_SHA候选及FFI/公共UI/锁/云端测试接线delta。


## 实际交付与提交

实现与回归源码已完成。分支 `codex/current-stream-manager`，独占工作树干净。按顺序集成三个完整提交：

1. `919382341821d4267f66cc78bf2035b010bc50cf` — feat: 实现同批准流切换管理与认证协议。
2. `215bc79eb6990b4d22692a993140234913427a74` — test: 补充流切换管理与认证通道回归。
3. `99d4a114b410b27a7a7a48b75e720b5bc9176fe3` — fix: 对齐路由代次与客户端重启接缝。

RUNTIME_SHA 候选为 `99d4a114b410b27a7a7a48b75e720b5bc9176fe3`。三个提交均精确 git add/commit --only；父仓仅本报告未提交。最终相对 BASE 为32个文件；相对 CONTRACT 为33个文件，其中 `engine/Cargo.toml` 只有 BASE 已带入的父集成 Ornova pin，本任务未修改该文件或 Cargo.lock。

后续核对了411最终 `bc8a6403feaa020734be6212cb661512a086e605` 与412最终 `71905bfa595a244ed082164d5f3f615d603eb75b` 的真实接口，只读其源码与报告，未拣选、改写或联系owner。第三提交修复了实际接缝：412拒绝复用operation_id，因此每笔交易分配新OperationId；411的RouteEpochEvents由本manager固定key闭包接收，动态check_stream_mtu在prepare前由后台调用；C0 packet_size/max_datagram_size为u32，显式转换usize头长常量。

## 已实现调用链与语义

- `requests.rs → stream_change.rs` 实际处理独立 change/status；先校验本地target/session，随后同ID幂等、冲突、revision和业务能力。最多256个请求记录，拒绝记录也保留；语法/类型/版本错误仍InvalidInput，当前目标的业务拒绝返回完整v2状态。普通Stop后null查询返回停止状态，精确ID仍可保留历史诊断。
- `authorization.rs` 在into_media之前读取真实DirectSession getter；manual、coordination/punch和真实TurnAllocation创建点显式传profile，诊断保持Legacy。`ControlWire`只在协商v2时解析严格具名envelope，原offer/pair和旧Tailnet心跳继续由唯一reader分派。独立stream邮箱16，有界重复响应缓存；错误身份/陈旧交易不会作为解析失败撤销有效授权。
- Tailnet默认46980保持原Context/Request/Pending/Accept/Confirm/Ready字段；新增46981 server-first，两秒整体bootstrap截止，read后才核Reader.source/netmap peer。同Service审批和active owner，不创建第二份批准。连接46981失败且没有发送应用字节时才回原46980；成功连接后的无效问候不降级重试。原保活/身份维护/最大批准期限继续运行。
- 单worker追踪一个交易stream_job，幂等回包另有最多一个有界发送任务。worker继续处理终结、lease/hold健康和stop；不持state/auth/global锁等待平台、wire、join或observer读取。Stop先在state短锁锁存、推进stop_epoch和取消源，再释放输入/interrupt；真正任务返回后才走原stop清理链。
- 初始revision1及每个restart都使用固定StreamKey的RevisionEvents；session/stream终结槽分离。流信号OR会话信号，旧流取消源不复位。所有旧revision统计/错误/terminal双重检查；全局Surface/Capture、route真实I/O、授权/transport错误保持完整停止。
- 实际成功链：后台路径预算复核→prepare→ready→输入ReleaseAll→旧client interrupt/stop/join→旧ticket retire→route.quiesce→commit→host drain_and_arm返回HostQuiescent→host route.quiesce/activate→committed→client activate→新operation/signal/key/ticket→ClientStreamControl.restart→真实host receipt和同ticket decoder/呈现快照→result→host.finish/ACK→再次读取同ticket并核当前decoder→worker锁下发布Applied。成功不调用request_stop、route.close/open、authorize或take_route。
- prepare拒绝/超时保留旧流，晚到permit必须abort_prepare；abort不能证明旧流可用时完整停止。drain后的失败、缺回执或最终ACK超时完整停止，cleanup_pending直到真实join/hold释放后才清除。
- 三类回执只来自HostStreamControl.observe及ClientStreamObservation.read，核permit、session serial/config revision、实际RTSP归一编码目标、有理FPS、实际尺寸和同sink/decoder/frame/PTS；不从请求或setup生成回执。decoder恢复使旧首帧失效，ACK之后还重读一次。累计统计使用offset，帧号去重器与实测FPS窗口每流重置；v1 FirstFramePresented每媒体目标只发布一次。

## 父FFI必须应用的精确装配 delta

原 `MediaManager::new`、`configure(MediaAdapters)` 与MediaAdapters字段布局保持源兼容。新增公开API（均可从 `oreach_core::media` 使用）：

```rust
pub fn configure_stream_v2(&self, adapters: StreamAdaptersV2) -> MediaResult<()>;
pub fn configure_stream_route_validation(
    &self, validation: Arc<StreamRouteValidation>,
) -> MediaResult<()>;
pub fn stream_route_events(&self) -> Arc<StreamRouteEvent>;
pub type StreamRouteValidation = dyn Fn(&RouteLease) -> MediaResult<()> + Send + Sync;
pub type StreamRouteEvent = dyn Fn(&StreamKey, MediaChannel, MediaError) + Send + Sync;
// 两个只读getter返回C0类型，不需装配层猜测或复制请求profile：
RouteTransport::media_control_profile() -> StreamControlProfile;
TailnetMediaOwner::media_control_profile() -> StreamControlProfile;
```

在 `engine/ffi/src/assembly/windows.rs` 和 `android_assembly/{runtime,route,host}.rs` 保留既有client、host与factory/observation registry的同一Arc。每次实际批准领取transport/owner后、host.prepare/client.start之前，构建同一proxy并装配：

```rust
use oreach_core::media::{MediaManager, StreamRouteEvent};
use oreach_media_api::*;
use oreach_media_transport::{GameStreamProxy, RouteEpochEvents, RouteStreamConfig};
use std::sync::Arc;
struct EpochEvents(Arc<StreamRouteEvent>);
impl RouteEpochEvents for EpochEvents {
    fn connection_closed(&self, key: &StreamKey, channel: MediaChannel, error: MediaError) {
        (self.0)(key, channel, error);
    }
}
// profile在移动transport字段之前读取；Tailnet则从当前owner读取。
let profile = transport.media_control_profile();
let stream = RouteStreamConfig::negotiated(
    profile, Arc::new(EpochEvents(manager.stream_route_events())),
);
let proxy = Arc::new(GameStreamProxy::new_quic_readers_with_stream_control(
    transport.session, transport.lease, requirements, incoming,
    transport.datagrams, stream,
)?);
// Tailnet同样使用new_tailnet_with_stream_control(binding, lease, requirements, stream)。
// 原base.route/RouteSlot、close_transport仍引用此proxy，不能创建第二个owner。
let path = proxy.clone();
manager.configure_stream_route_validation(Arc::new(move |route| {
    path.check_stream_mtu(route).map(|_| ())
}))?;
manager.configure_stream_v2(StreamAdaptersV2 {
    host: Some(existing_host.clone()),
    client: Some(existing_client.clone()),
    route: Some(proxy.clone()),
    observation: Some(existing_observation.clone()),
})?;
```

上述 `existing_host/client/observation` 指平台同一实际后端及factory登记表的Arc；按角色可留无关项None。Android Host包装需向原AndroidHostBackend委托四个HostStreamControl方法及observe/finish，Tailnet host使用当次namespace的同实例。Windows RouteSlot原GameStreamRoute仍绑定此proxy。未安装所需getter/重配/缓存核验符号、没有v2 route或没有路径检查时保持明确Unsupported。初始化过早装配的旧proxy检查会在新授权替换时清除，必须按每次批准重新配置。

411的实际预算包括video_overhead及音频/控制上限；不能只做packet_size+18，也不能缩小1400上限掩盖真实PMTU不足。父装配现有requirements.negotiate(size)预检需改为negotiate_for(size, profile)。本任务的后台validate调用check_stream_mtu，避免在请求state锁内等待路径查询。

父I1公共UI继续按设计/406实现同一owner及input barrier：先捕获target/input epoch、pause并等待在途input、内部ReleaseAll、提交唯一change，按精确request_id轮询status；prepare保流失败恢复输入，Applied才开放新输入代次。停止先retireCurrent，失败状态的cleanup_pending交原Stop追踪。新sink音量从同会话平台状态恢复。以上FFI/UI/平台文件均由父集成/396/397落地，本报告给出的delta没有在395越界代写。

## 本机实际验证与云端待验

- scratch `baseline_395.py`：5个固定Git源码锚点及4个旧阻断条件回放通过；包括旧parser cancel、重复pair attempt、固定UDP源、wire墓碑。分类为source_bound_mock_only。
- `validate_395.py`：15项Python源码绑定/内存时序与写集检查通过，0失败/错误；保存32个阶段×撤销原因轨迹和8种证据组合。新operation identity直接对照412固定提交；C0 u32字段、动态MTU和RouteEpochEvents消费路径有对应检查。
- `syntax_395.py`：36份Rust源码/测试语法树解析通过，0错误。复用既有只读Python解析依赖，没有编译/类型检查。
- `tests/media/manager/check_static.py`：71文件检查通过，新增API/测试target登记通过；`engine/ci/check_static.py`：435文件UTF-8/LF、TOML、Python AST与固定vendor来源检查通过。
- 最终提交diff --check通过；全部交付Git blob与工作区及验证时SHA256一致。原C0/media-api、411/412实现目录、FFI、平台、app、Cargo.lock相对BASE无差异。
- 本候选实际云端run/attempt/artifact：无。本机未执行Cargo/rustfmt、Rust/native/媒体或socket测试；未push/dispatch/cancel。C0/Ornova的历史云端成功不能计作本候选成功。

新增实际Rust回归源码共17项：media_stream_change 13项；media_stream_wire普通3项及需双tsnet环境的独立1项。普通回归真实运行认证QUIC wire/manager，平台媒体与route资源使用受控后端；Tailnet入口使用已有真实testcontrol/双Node批准与维护路径，仍以受控媒体后端检查manager时序。411真实route socket和412真实cached restart/HTTPS回归仍需在合并候选分别运行。

真正云端命令（父集成应用锁和最终格式后，在同候选执行）：

```text
cargo +1.100.1 fmt --manifest-path engine/Cargo.toml --all --check
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked -p oreach-core --test media_manager_lifecycle --test media_manager_pairing -- --test-threads=1
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked -p oreach-ffi --test media_registry -- --test-threads=1
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked -p oreach-core --test media_stream_change -- --test-threads=1
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked -p oreach-core --test media_stream_wire -- --skip tailnet_server_first_profile_and_revocation_at_stream_stages --test-threads=1
cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked -p oreach-core --test media_stream_wire tailnet_server_first_profile_and_revocation_at_stream_stages -- --exact --ignored --nocapture --test-threads=1
```

最后一条放在现有testcontrol/双tsnet服务仍存活的hosted步骤中，沿既有 `OREACH_TSNET_TEST_LIBRARY/CONTROL/AUTH_KEY`、`OREACH_MEDIA_CLOUD_ACK=hosted-runner` 和真实 `GITHUB_ACTIONS/RUNNER_ENVIRONMENT`。普通wire命令明确过滤该1项；独立命令必须实际执行1项且零ignored，不能将默认忽略算通过。保留原Tailnet consent/保活/拒绝/普通新批准、QUIC/Tailnet/MTU、native_loading、411 stream_epoch及412 stream_restart入口。工作流执行名单需追加13+3+1项并保存同source/run/attempt/日志来源。

锁仅由父集成按418同来源产物处理，本任务无锁delta；Cargo.toml只注册两个core测试target。代码格式审阅/类型编译及真实客户端/host媒体S1验收尚待云端，395单独完成不代表完整S1媒体验收完成。

## 精确源码清单与SHA256

下表相对BASE的本任务32文件；相对CONTRACT还包括前述继承的engine/Cargo.toml。摘要取最终RUNTIME_SHA的Git blob。

| 文件 | SHA256 |
|---|---|
| `engine/core/Cargo.toml` | `2bfadf91ad6c6154e640aa0cd4c26a51d6addd548e5cd668e1ade22428048fe3` |
| `engine/core/src/control_plane/transport.rs` | `9381728c74f4c081ea411c744804967d4f005b5105c02fe1d27813465cb9a568` |
| `engine/core/src/coordination.rs` | `0ec1907f970697e7499a658ba016200c412865bb7a81b4fb7b6890ed5e319128` |
| `engine/core/src/media_manager/authorization.rs` | `f6469072165faa781476565c01f89981a4061c237f36c6b5b751cc2fb732b458` |
| `engine/core/src/media_manager/cancellation.rs` | `0de7144ede65f41f9526c8ae8acb4ff314d66aeecf8141110ba93f9431e6aabe` |
| `engine/core/src/media_manager/control.rs` | `6d584337680e89516e34122bd5802c74d7af43961307d0a69ed8fefdef45c995` |
| `engine/core/src/media_manager/control_reader.rs` | `2d0acfffe1a41543163e359123b1216961f4adcb949952752386b092c2c9c170` |
| `engine/core/src/media_manager/dependencies.rs` | `ec20d6a817a5046d537685e0db62b2b67654cce73eebbe50c36a87f85aad9d45` |
| `engine/core/src/media_manager/events.rs` | `e9e72c741ad46e7985bfff43adf862b7c15b3dceccafd52ec6ad8aabf6cc09ef` |
| `engine/core/src/media_manager/mod.rs` | `1cc221badacfbb56fb3a5270a932f85aca276bfe728e1bcfc32605ab07249d8a` |
| `engine/core/src/media_manager/operations.rs` | `46e3da4b7a8ff1df349b5956ce4b77f69a73d9f84dea3da73cff5cc2e59847b4` |
| `engine/core/src/media_manager/requests.rs` | `eb840703232424438a706b47a619f3b2517567160600037ec24a222750f32f79` |
| `engine/core/src/media_manager/state.rs` | `8c56d9cb3fb253dec35e1b456c39f789d200fd9b574c0d610865c44c5410e9eb` |
| `engine/core/src/media_manager/stream_change.rs` | `b6b6e459d783f1f065c78bc1bad9aa0f3a58e3e0412512b6e2bceee60068b61c` |
| `engine/core/src/media_manager/stream_client.rs` | `62f5499d13d6eb0cae2aeaa1e6150f37f1f89d68699aee6c15b8a493f585a45f` |
| `engine/core/src/media_manager/stream_events.rs` | `14a037b071008da48f68f6f9f5529ea1d7a27a129029a9434e23c8559d629e80` |
| `engine/core/src/media_manager/stream_features.rs` | `3ce09d95d2a3d06f83a0d65af7589b9e8ad65892d89db878203ea59c847d779d` |
| `engine/core/src/media_manager/stream_host.rs` | `abca005f38de9ef30c86ea6b74dede1ab5f8be54b921a856634485d6ba1395e0` |
| `engine/core/src/media_manager/stream_job.rs` | `1276f778e865d1414b511128042d64c32260e24eb90f07043098a7bd38df84ae` |
| `engine/core/src/media_manager/stream_receipts.rs` | `f7ee79a468170be03ec743146d08183a302dd595681e09befc40e41a460abe65` |
| `engine/core/src/media_manager/stream_state.rs` | `62d06c1ccb7b624e003cdc4f708e7093b90f13088e4aa48b7f0e69a30814c1b1` |
| `engine/core/src/media_manager/stream_wire.rs` | `3fcab466c5e1ad1adf8990716dacfc62a792c9c3669faa276f4de1b17f4b68ae` |
| `engine/core/src/media_manager/worker.rs` | `c87a6a6c4c9def8105997c4cef9f3ddbaf5fc7e13d7198b4469b058581d5f5c9` |
| `engine/core/src/tailnet_media/bootstrap.rs` | `77b281fea343a7fa67d64915609e7530c8ec290ece57c5f0ab72930c3b55899f` |
| `engine/core/src/tailnet_media/handshake.rs` | `e3fed2ed979ce947b4bd28e23827361c59ae3bbfb7b90de5f23e4555b66ad6b0` |
| `engine/core/src/tailnet_media/mod.rs` | `82e53ffca1b6830e548a2f17fababe4cdcc2cc6863e7ddbe20a50aef9cc98cdc` |
| `engine/core/src/tailnet_media/service.rs` | `6094c6eab91633580eee7a10ce14a76e8dbc60dba45578ed88ce8112a0a2c1db` |
| `engine/core/src/tailnet_media/session.rs` | `a9557930571ccf870264e7f462cda4974165ec016f310c9ab757cbf8730bb1de` |
| `tests/media/manager/check_static.py` | `15fec46b13608779e0e3c7d58e3763756ba218be6eaba48ea39a7ec889a1f1ed` |
| `tests/media/manager/stream_change.rs` | `29ae1ffff8f668cd3916870ba5ef6ba3fe1ce4ded9b2ca1e68e6d024a4423ed4` |
| `tests/media/manager/stream_support.rs` | `0e7d1dbe9536c8fdb71cb4a746b9d42d055c252d5f502760ae0d2687c3af77d8` |
| `tests/media/manager/stream_wire.rs` | `6b000d4a8e5cf527b4c249850dea700eec127bc9f051aa1c65e231128b8293ef` |

## 临时证据与复核

临时目录 `T=C:/Users/HEI/.fastctx/world/conversations/codex-db6a796b/scratch`：

- `395-baseline.json`、`baseline_395.py`：固定基线锚点/条件回放。
- `validate_395.py`、`395-validation.log`、`395-validation.json`：15项检查与40条具名模型轨迹，明确rust_executed=false。
- `syntax_395.py`、`395-syntax.json`：Rust语法静态结果。
- `395-source-hashes.json`：最终验证源码摘要。
- `deliver_395.py`、`395-delivery.json`：最终Git blob/工作树/基线差异/测试方法/写集核验。

本报告仅留在父仓指定路径，未提交父仓。未派生或联系任何代理。
