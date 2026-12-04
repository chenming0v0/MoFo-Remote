# 74：Windows共享媒体入口与可信控制面接管

## 交付状态

2026-11-29。任务74独占范围的实现、测试源码、静态复核及交接完成，供主代理审核关闭。Windows正式入口已注入71的共享`MediaPlatformPort/MediaContent`，通过新增UniFFI可信route接管入口复用65同Engine、同MediaManager、同AuthenticatedSessionRef与唯一RouteTransport，继续使用66真实Windows后端。

本轮没有执行Rust/Kotlin/C++应用编译、测试runner、Sunshine/Moonlight或本项目应用，没有安装任何媒体组件，没有Git写入/提交/推送，没有联系或派遣代理。完整编译、首帧及输入反馈由主代理统一在真正云端验证。`assembly/route.rs`未编辑，`windows.rs`的DatagramRequirements及MTU等待/协商片段与开工副本逐字节一致；73后主集成仍需处理该策略的兼容。

## 实施前方案及基线

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`。先完整读取任务74、CLOUD-ONLY、UI-REQUIREMENTS及报告65/66/71，在本报告写入方案后才修改源码。原逻辑：71完成共享媒体申请/审批及首帧状态门控，Windows没有注入port；66独立窗口只能创建手动邀请。已有可信`take_media_transport`、`authenticated_session`、真实host/client/route/sink可以直接复用。

1. 核对共享MediaPlatformPort、MediaContent、生命周期store及66原生assembly/Canvas/input实现，记录行尾、diff与SHA256基线。
2. 新增平台中立接管标识和UniFFI入口，在同Engine内验证profile/route/session/peer/key/role/generation/grant；领取唯一RouteTransport，保留原可信引用，不再创建邀请或authorize。
3. 实现Windows共享port，authorization阶段准备真实HWND/Canvas，返回原始OperationAccepted；Application所有者跨四导航保持，手动邀请保留为高级入口。
4. 取消与开始等待并发，释放必须Closed/join/unregister后才dispose，busy保留所有者，UI退出转Application scope回收；输入只发送当前media，失焦/关闭/停止ReleaseAll，DPAPI按profile隔离。
5. 增加映射、并发取消、回收失败及可信边界测试源码，执行静态语法/行尾/hash/边界与限定diff检查；云端编译运行命令交主代理。

初始113个文件记录于 `C:/Users/HEI/.fastctx/world/conversations/codex-95cfeed3/scratch/baseline74.json`；目标UTF-8/LF，无BOM/CR，限定`git diff --check`通过。开工文件副本位于同scratch的`original/`。

## 实际接口与可信接管

新增公开UniFFI类型位于`oreach_engine::assembly`，Kotlin生成包仍为`io.github.chenming0v0.oreach.ffi`：

```rust
pub struct MediaRouteBinding {
    pub profile_id: String,
    pub route_id: String,
    pub session_id: String,
    pub peer_device_id: String,
    pub peer_public_key: String,
    pub role: PlatformMediaRole,
    pub generation: u64,
    pub grant: String,
}
pub fn Engine::media_route_takeover(
    self: Arc<Self>, binding: MediaRouteBinding,
) -> Result<u64, EngineError>;
```

生成Kotlin为`Engine.mediaRouteTakeover(binding): ULong`。返回值是本次assembly授权任务编号，不是media_id；随后沿用66的`mediaAuthorizationStatus(id)`、`mediaStartAuthorized(id, options, surfaceId)`、`mediaAuthorizationCancel(id)`、`mediaAuthorizationRelease(id)`。没有新增普通JSON授权操作。非Windows暂返回unsupported；binding参数适合后续Android复用。

可信流程：

1. `ControlBinding::read`保存同Engine当前`AuthenticatedSessionRef`，每次validate同时核对保留引用及当前引用的有效性、route/session/peer/key/grant。
2. profile和role没有公开引用getter，本实现直接读取Rust内部`engine.inner.request("status", "{}")`生成的当前快照，精确匹配profile、route、control_session/session、peer/key、role、generation、media_session、media_authorized、media_ready=false及official/self_hosted、ornova/0.2、quic-v1。这份状态由core生成，壳仅传待核对标识。校验前后再次验证原引用。
3. 独立授权线程执行`take_media_transport(route_id)`一次；先把真实取消句柄和lease descriptor记入Job，再校验lease有效性及session/peer/generation，任何后续失败仍可撤销和回收。
4. client先等同manager的`received_offer()`且验证offer与lease，再交`incoming.take`，继续66的`GameStreamProxy::new_quic_readers`。host直接交接。没有第二套acceptor/datagram读者，没有第二次authorize。
5. `media_start_authorized`在启动前再次验证可信引用及内部status；同Job的短start锁拒绝重复启动，cancel不取得这个锁。真实OperationAccepted在Rust保留，原样返回给Kotlin及71。
6. release即使壳丢失start返回值，仍使用Rust保存的media_id/generation发stop并等待Closed，再join授权线程、完成manager回收与proxy shutdown，busy保留原对象。沿用58 Closed语义：原生backend/sink/控制读者回收完成后才发布Closed；整体引擎退出仍通过shutdown_media完成所有manager工作线程join。

未修改`trusted.rs`、`lib.rs`、platform、核心、manifest或Gradle；当前工作区已有所需Windows普通依赖，本轮无需提供范围外建议补丁。外部并行任务增加的Android入口与本轮模块独立，主代理需统一类型编译。

## Windows共享入口与所有权

- `WindowsMediaPlatformPort`实现71全部方法；`NativeSharedMediaBackend`使用同DesktopEnginePort，正式start调用route takeover，手动`begin()`不进入此路径。Native请求仍由66短借用计数在锁外执行。
- `DesktopWindow`给OreachApp注入port及WindowsMediaContent，正式申请/批准、状态、四导航、主题、设备页、服务器账户优先级继续使用原共享代码。顶部原手动入口改名“高级 · 手动媒体邀请”，打开期间禁用正式媒体可用性，两个入口共享原生独占保护。
- port收到authorization后，在等待target前创建独立AWT Canvas/真实HWND，使用同Engine DLL和platform token注册。它由Application scope持有，窗口不属于导航分支或MediaContent组合生命周期。MediaContent展示共享状态并可将画面窗口置前。
- 默认client为1280×720/30fps/H.264、静音；host使用真实枚举的首个显示器并允许此次明确批准的输入。当前Windows host真实音频能力仅muted，音量控制没有合同，volumeAvailable=false。PIN没有可信当前attempt查询，pairing字段保持null。
- OperationAccepted原样交71，71继续只认真实FirstFramePresented或带呈现计数/时钟的snapshot。普通连接、授权Ready与原生start返回都不显示Streaming。
- 输入开关同时要求71的`canControl`、当前media/generation、可信offer对应键鼠能力；每批`media.input`核对schema与accepted_count。输入关闭排空队列/ReleaseAll后移除监听；失焦ReleaseAll不再被播放状态过滤。停止并发发送取消及输入释放，后端stop承担授权已撤销时的最终按键释放。全屏通过66的原HWND无边框切换。
- Application task持有start，即使Compose调用者取消，迟到的授权编号与OperationAccepted仍入账。interrupt完成取消信号后与Canvas/start/offer等待并行，不等待start锁；release等待starting结束、stop/Closed、native release，再unregister、dispose。任一失败保留同owner及窗口供重试。
- `onUiDetached`立即投递Application任务：并发interrupt/disconnect、等待start、stop/Closed/release，busy每秒重试；auth=null也disconnect待批准连接。资源回收期间available=false。主窗口关闭必须先成功完成共享与高级入口回收，再shutdown engine、退出。
- profile隔离在Rust可信绑定后生效：`ScopedSecrets`将旧内部键前加`profile/<base64url(profileId)>/`，直到完全回收才清除；仍通过66二进制callback/base64封装/DPAPI加密持久化。旧高级手动邀请保留原namespace。没有持久化或打印PIN、私钥、邀请。

## 测试源码及静态结果

新增16项Kotlin测试（`WindowsMediaPlatformPortTest`11、`SharedMediaMappingTest`5）：真实ID/ULong映射、错误session/role/generation拒绝、授权时Canvas先于start、挂载等待取消、takeover迟到编号、start中取消后Accepted回收、调用者取消后的Application owner、native release busy、stop失败、unregister失败、旧target/无首帧输入禁用、UI退出与busy重试、host不创建Canvas、可信offer键鼠能力、真实显示器选项。使用受控backend/surface只验证状态与所有权，不宣称真实媒体成功。

新增5项Rust测试源码：逐字段绑定与缺字段拒绝、精确u64 generation及diagnostic禁止升级、host角色/未Streaming、profile配对namespace隔离（Windows单测）、没有可信会话时壳DTO/普通JSON不能造出route（独立ffi集成测试）。未删改原66三份测试文件；它们SHA256保持基线。

实际已运行的全部为静态文件检查：

- `check_shared_static.py`：25个源码/测试/说明文件完整tree-sitter Rust/Kotlin语法树、Python AST、UTF-8/LF/BOM/末尾换行/尾空白、接线及边界检查通过。修整DesktopInputMapper匿名focus listener写法后，所有目标完整语法树通过，不需旧成员解析fallback。
- 66个保护文件保持基线：共享`app/src`、trusted.rs、Gradle、paths.rs和secrets.rs。`route.rs`当前SHA256也与开工一致，MTU片段逐字节一致。
- 临时`review74.py`静态复核生产函数中的Application归属、取消不等start、Closed/join/释放顺序、可信offer输入门控、原测试保留及云端门禁通过。
- 现有绝对路径`rustfmt 1.100.1 --edition 2021 --config skip_children=true --check`检查本轮7份Rust通过；未调用Cargo/rustup或安装工具。
- 限定范围`git diff --check`通过；新增未跟踪源码由上述静态检查覆盖。对开工副本逐文件比较，21份Oreach文件及本报告为本轮改动。

证据均在 `C:/Users/HEI/.fastctx/world/conversations/codex-95cfeed3/scratch/`：`baseline74.json`、`original/`、`validation74.json`、`review74.py`、`review74.json`、`changes74.json`。validation含每份检查文件SHA256及并行变化；changes只列本轮文件。

并行外部变化已识别：`engine/Cargo.toml`、`engine/Cargo.lock`、`engine/ffi/src/lib.rs`、`engine/ffi/src/platform/android.rs`、`engine/ffi/src/platform/registry.rs`。本轮没有写入、还原或格式化它们；没有用全仓diff冒认这些修改。

## 主代理集成与云端待验

1. 审核本轮21份文件，并与71共享入口、65/72控制面、66原生装配整合。73独占route和协议MTU完成后，由主代理单独协调windows.rs的DatagramRequirements；本轮保留的1400音频/控制上界仍是运行前需核对的接缝。
2. 在真正GitHub托管Windows环境生成最新Engine DLL及UniFFI绑定，确认MediaRouteBinding与mediaRouteTakeover出现；使用当前Windows普通依赖及锁文件，stage真实Sunshine、MoonlightClient、WindowsSink和tsnet包。没有要求本机编译或运行。
3. 执行以下云端命令（相对Chenova-Oreach）：

```bash
cargo test --locked --manifest-path engine/Cargo.toml -p oreach-ffi --lib assembly::control_plane::tests -- --test-threads=1
cargo test --locked --manifest-path engine/Cargo.toml -p oreach-ffi --test media_route_takeover -- --test-threads=1
cargo check --locked --manifest-path engine/Cargo.toml -p oreach-ffi --all-targets
cargo clippy --locked --manifest-path engine/Cargo.toml -p oreach-ffi --all-targets -- -D warnings
python -B tests/media/app/windows/run_cloud.py --role unit --install C:/cloud/package --private-data C:/cloud/private-unit --evidence C:/cloud/evidence-unit
bash ./gradlew --no-daemon --stacktrace :app:desktopTest
```

4. `run_cloud.py --role unit`包含原66测试与新增16项测试，强制GITHUB_ACTIONS=true、RUNNER_ENVIRONMENT=github-hosted、Windows且非hei1491；保留JUnit XML。Rust/Kotlin类型编译和这些测试在本轮未执行，原因是只允许主代理统一云端运行且本轮禁止Git写入，未以旧ref结果替代。
5. 两个独立真实云端Windows交互桌面通过71正式设备/协助请求、另一端批准来验证首帧≥30秒、四导航切换、配对/offer/start中取消、Closed后注销、busy重试、输入关闭/失焦的远端OS反馈、全屏/DPI/resize、账号撤销和重连。执行步骤位于`tests/media/app/windows/README.md`。原66 `--role host/client`验证高级手动邀请，不能代替共享控制面入口。
6. 保存真实呈现计数、脱敏状态、PNG/hash及资源回收日志；profile隔离用同peer不同profile验证DPAPI不串读。音频当前静音、PIN视图为空，应按实际能力验收。

## 精确改动文件

以下路径相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，另有本报告：

1. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopWindow.kt`
2. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopMediaSecrets.kt`
3. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputMapper.kt`
4. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopMediaLifecycle.kt`
5. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaBackend.kt`（新）
6. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaSurface.kt`（新）
7. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPort.kt`（新）
8. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaContent.kt`（新）
9. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaFixture.kt`（新）
10. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPortTest.kt`（新）
11. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaMappingTest.kt`（新）
12. `engine/ffi/src/assembly/api.rs`
13. `engine/ffi/src/assembly/authorization.rs`
14. `engine/ffi/src/assembly/windows.rs`
15. `engine/ffi/src/assembly/mod.rs`
16. `engine/ffi/src/assembly/control_plane.rs`（新）
17. `engine/ffi/src/assembly/control_plane_tests.rs`（新）
18. `engine/ffi/tests/media_route_takeover.rs`（新）
19. `tests/media/app/windows/check_shared_static.py`（新）
20. `tests/media/app/windows/run_cloud.py`
21. `tests/media/app/windows/README.md`

签名：小辰 / 任务74，2026-11-29。实现与静态复核完成；云端类型编译和真实Windows媒体运行待主代理按本报告统一验收。
