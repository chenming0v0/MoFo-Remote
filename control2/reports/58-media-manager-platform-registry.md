# 58：媒体manager/FFI平台注册阶段B

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 交付状态

在独占白名单完成媒体管理层、真实媒体授权/手动邀请接口、可信控制流与配对分发、FFI平台注册、测试源和接线patch。九个media.*操作直接消费45 DTO与冻结trait；默认无伪成功backend。core入口与manifest、57读者装配改动仅存为patch，未写入对应owner文件。

本轮已做源码静态解析、格式、LF/BOM/空白、冻结哈希、ABI符号以及patch逐hunk内存应用检查。Rust类型检查、链接、Clippy、Rust测试、真实平台设备运行和GitHub dispatch均未执行。实现交付不等同四方向媒体验收通过。

## 读取与实施前确认

完整读取任务58、CLOUD-ONLY、任务37、45/49/53/52报告、231行media-v1合同、media-api/src全部源文件、486行冻结C头、core现有lib/session/lifecycle及三端EnginePort；另只读核对51客户端、52 host、54/55 sink、56 capture桥和57当前路由接缝。

方案先确定授权/管理器/控制流/平台registry职责，再核对源码和行尾后实施。初始目标源码均LF，git diff --check无CRLF问题。基线记录：`C:/Users/HEI/.fastctx/world/conversations/codex-27f7f3a0/scratch/baseline58.json`。

## 实现行为

### 授权、offer与配对

- `ApprovedMedia::from_authenticated`仅接真实Ornova DirectSession，逐项要求Grant::MediaSession、预期peer key相同、独立user_confirmed。SessionLease构造guard私有，管理器不接受调用方自造lease/guard，更不从DTO恢复授权。
- 49 authenticated_session仍是diagnostic_echo，没有自动升级。`ManualMediaInvitation::create/accept/connect`与core/FFI平台专用邀请方法复用实际mTLS和本机Engine身份，提供可以装配的独立手动媒体路径。
- 一次独立授权固定角色和初始generation=1；停止撤销整个认证session，重新授权创建新session。media/operation/wire ID进程单调，不复用。
- host先open控制流；实际host准备、route.open和bind成功后发送真实MediaOffer。client独占读者校验并缓存，`received_offer`/FFI `media_offer`供平台取得。client.start必须完整匹配该offer，不能只用session/generation替换证书或能力。
- 同一控制流承载MediaOffer与PairingMessage，都是冻结DTO的u32大端长度+JSON（最大64KiB）。没有新增握手前缀或私有密码协议。host首条offer使流在网络可见；client分离该流后将剩余唯一acceptor交02。DATAGRAM读者始终只有02持有。
- PairingControl以真实登记lease的Arc身份和peer/session/wire ID/generation/attempt关联分发。host arm完成后立即armed；submit PIN独立future等待，completed/cancel由另一受限任务处理，不排在PIN等待之后。PIN写入仅完成提交operation；配对完成来自可信client completed，经HostHooks再交host确认。
- 每会话一个attempt；取消后停止并重新授权准备。重复completed、旧attempt、旧generation、替换PIN均拒绝。media.pair返回当前同一PIN提交operation，重复请求不重复写上游。

### 管理器与停止

- 完整分派media.capabilities、host.prepare、client.start、pair、input、snapshot、events、cancel、stop。异步操作先分配ID，快照保留全部操作终态；Error以完整RequestFailure JSON跨FFI，避开原core Error::new的512字节截断。
- 单进程client占位覆盖starting/stopping；单manager活动角色。InputBatch整批验证并只调用一次backend.input；accepted_count必须等于整批长度。停止先停止新输入、ReleaseAll，再cancel route/control及interrupt。
- 后台线程驱动start、配对、事件和停止，不持Engine全局锁等待后端future。cancel可直接触达并发interrupt。先等启动/配对退出，再client/host stop与回调join、route.close、会话dispatcher shutdown、释放管理器pin、关闭认证transport并join控制读者，最后Closed。host路径先close route再停进程。
- stop失败保留busy占位、backend/route/platform资源及回收阶段；下一次media.stop分配新的重试operation。未完成回收不发Closed。未完成stop重复请求返回同一operation ID。
- 事件日志512项，回调队列256项，另保留一个终结事件槽；配对输入队列8条、并发任务最多2个、attempt邮箱最多2条。拥塞明确触发错误与回收。分页/gap符合冻结游标规则。
- 只有FramePresented推进Streaming与FirstFramePresented；frame_index去重；ConnectionStarted/FrameDecoded/Statistics不能制造首帧。停止后回调不进入新上下文，host只报告HostActive。

### 平台registry与可信初始化

- 同一个oreach_engine导出七个冻结register/acquire/unregister/release符号。Engine.platform_token为随机非零查表令牌；ID/pin为独立不复用编号，不是地址。JSON请求不接收原生地址。
- Windows检查IsWindow与GetWindowThreadProcessId属于本进程。Android登记时确认Surface或56 HostCaptureBridge类型，capture调用isAuthorized；只保留JavaVM/GlobalRef/ANativeWindow，JNIEnv仅借用当前调用。
- unregister先标失效并通知manager停止；有pin返回busy，拒绝新acquire；join后释放pin再重试注销。Android释放时JavaVM attach，失败保留条目重试。其他token不能取用或释放本Engine对象。
- registry数量64、pin数量256；关闭失败保留manager/资源所有者，避免FFI对象析构后释放仍被回调使用的引用。平台壳必须使用返回错误的shutdown_media，成功后才销毁HWND/关闭Engine。
- UniFFI增加configure_platform_official和configure_platform_tailscale专用本机初始化；参数来自随包配置/私有目录，不通过Engine::request接受远端库路径。手动邀请与适配器装配保留为可信Rust平台接口，JNI/Compose入口由相应owner接入。

## 精确修改路径

以下相对 `Chenova-Oreach`：

- `engine/core/src/media.rs`。
- `engine/core/src/media_manager/{mod,authorization,cancellation,control,control_reader,dependencies,events,operations,pairing,requests,state,worker}.rs`。
- `engine/ffi/src/{lib,trusted}.rs`。
- `engine/ffi/src/platform/{mod,abi,registry,windows,android}.rs`。
- `engine/ffi/tests/media_registry.rs`。
- `engine/native/registry/README.md`。
- `tests/media/manager/{README.md,check_static.py,integration.patch,transport-integration.patch,patch-bases.json,support.rs,lifecycle.rs,pairing.rs,real_windows_host.rs}`。
- 本报告：`control2/reports/58-media-manager-platform-registry.md`。

没有修改core/lib.rs、core/Cargo.toml、ffi/Cargo.toml、session/lifecycle、控制面、根Cargo、media-api/media-client/media-transport或平台host/sink、UI/Gradle/CI。没有Git写、联系或派代理，没有本机安装、编译、运行或调试媒体程序。

## 接线签名与patch

`tests/media/manager/integration.patch`修改目标：

1. core/src/lib.rs：pub mod media、共享MediaManager槽位、media请求入口、实际info能力和shutdown先停止媒体。
2. core/Cargo.toml：media-api、Tokio sync/macros及两项云端integration test。
3. ffi/Cargo.toml：media-api/tunnel/serde_json/zeroize/rand_core、Android jni0.21.1，以及Windows真实host测试依赖/入口。

`tests/media/manager/transport-integration.patch`修改57的quic.rs/route.rs，只新增 `Quic::from_owned_session` 与：

```rust
GameStreamProxy::new_quic_readers(
    session: ornova::MediaSession,
    lease: Arc<SessionLease>,
    requirements: DatagramRequirements,
    accept: ornova::MediaAcceptor,
    packets: ornova::MediaDatagrams,
) -> MediaResult<Self>
```

不能调用原new_quic再与管理器抢读者。host授权后incoming.take立即可取；client等待received_offer后再take。正式平台装配还需注册media-transport/media-client/client平台workspace成员，根Cargo/revision/lock由主代理负责。

管理器主要签名：

```rust
MediaManager::new(Arc<dyn PlatformAccess>) -> MediaManager
MediaManager::configure(MediaAdapters) -> MediaResult<()>
MediaManager::authorize(ApprovedMedia) -> MediaResult<RouteTransport>
MediaManager::received_offer() -> MediaResult<MediaOffer>
MediaManager::pairing_control() -> Arc<dyn PairingControl>
MediaManager::request(&str, &str) -> MediaResult<String>
MediaManager::shutdown() -> MediaResult<()>
```

MediaAdapters分别注入真实HostBackend、ClientBackend、GameStreamRoute；HostHooks的bind_route/pairing_completed接52已存在接口；close_transport接57 GameStreamProxy::shutdown，确保会话级dispatcher join。51 MoonlightClient构造器注入manager.pairing_control及54/55 NativeSinkFactory；VideoSink/AudioSink由真实factory/51生命周期驱动。本轮未替其他owner实现backend。

## 验证结果与云端命令

本机仅通过fastctx执行：

- rustfmt --edition 2021 --config skip_children=true --check：独占Rust源和测试源码解析/格式通过。
- `python -B tests/media/manager/check_static.py`：31个交付源/文档文件的LF/BOM/末尾换行/空白、Python AST、JSON、九请求、七符号、授权/offer边界检查通过；两份patch逐hunk在内存应用成功，修改后的TOML解析通过。
- git diff --check：白名单目标通过；新文件另由静态脚本检查。
- core/lib.rs、core/ffi manifest、session/lifecycle、media-v1、冻结C头及media-api所有源码SHA256与开工基线相同。根engine/Cargo.toml在并行工作中由外部从dbc2145更新Ornova revision至f1ba4df，观察到哈希变化；本任务没有写入该文件。

证据：scratch的baseline58.json、scope-check58.json；patch目标哈希在交付目录patch-bases.json。static checker打印static-only-passed，不宣称编译/运行成功。

主代理在真正GitHub托管云端应用patch、完成依赖更新后执行：

```bash
cargo test --manifest-path engine/Cargo.toml -p oreach-core --test media_manager_lifecycle --test media_manager_pairing -- --test-threads=1
cargo test --manifest-path engine/Cargo.toml -p oreach-ffi --test media_registry -- --test-threads=1
cargo clippy --manifest-path engine/Cargo.toml -p oreach-core -p oreach-ffi --all-targets -- -D warnings
```

Windows有实际显示器及52受控Sunshine包时，设置OREACH_MEDIA_INSTALL_ROOT、RUNNER_TEMP、可选OREACH_MEDIA_MANAGER_EVIDENCE后执行：

```bash
cargo test --manifest-path engine/Cargo.toml -p oreach-ffi --test media_manager_windows_host -- --ignored --test-threads=1 --nocapture
```

真实入口直接消费WindowsHost+GameStreamProxy+真实mTLS，验证两轮prepare/Ready/stop/Closed/端口回收，未launch媒体，结果明确presented_frames=0。其他测试也使用真实QUIC认证/控制通道；client/route受控部分仅用于生命周期故障注入，不认领真实平台呈现。

## 剩余集成与确切未验证项

- 应用上述patch并通过云端Rust类型/链接/Clippy/测试；当前工作区源码有意等待主代理接线，不能按未接manifest的状态认领可编译。
- 49/Onexus媒体批准扩展由原owner完成；独立手动媒体接口已提供。JNI/Compose入口调用与visible批准UI仍在平台owner范围，须使用专用可信方法和后台线程。
- 真实客户端首帧、输入后远端画面、音频、Android GlobalRef/Surface/Projection撤销与四方向E2E尚未运行。由主代理整合51/54/55/56/57后在真正云端验收。
- 端口冲突真实返回PortInUse并停止整会话；重试通过重新批准和host新base配置重新prepare，两个端点仍使用同一个新offer端口，不单边降级。
