# 36：上游媒体集成方案与执行交接

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。本报告的接口和拟新增文件是下一轮实现合同；源码核查已完成，媒体编译和运行结果由下列任务的 GitHub Actions 验收产生。

## 1. 路线决定与主代理下一步

保留 KMP/Compose + Rust/UniFFI。Windows host 采用**随 Oreach 安装包交付、由 Rust 管理生命周期的 Sunshine 标准可执行子进程**；Windows/Android client 共享 moonlight-common-c，分别实现原生解码和显示；Android host 提取 Sunshine 的 GameStream 服务核心，新增 MediaProjection、MediaCodec 和 Accessibility 平台实现。Ornova 负责授权、寻址和标准 QUIC 连接；媒体沿用 GameStream 的配对、RTSP、RTP/FEC、ENet、输入与加密逻辑。

**主代理应先记录的架构决定：允许一个 Oreach 用户入口在 Windows 内部启动受控 Sunshine 子进程。** 用户不用另装或打开 Sunshine/Moonlight。相较把 Sunshine 的全局对象、线程、编码器、配置和服务生命周期全部改成可重入 C ABI，这条路线最快产生真实 Windows 画面与输入。若主代理坚持所有 host 代码必须与 Rust 同进程，需要追加 Windows Sunshine 库化任务，不能把现成 main() 当库调用。Android host 的库化仍然必须做，不能省去。

立即执行顺序：

1. `37-media-00-contracts.md` 冻结接口和文件归属；35 标准传输任务先交付经授权的 QUIC session 接口。
2. `37-media-01-protocol.md`、`37-media-03-windows-host.md`、`37-media-04-windows-client.md`、`37-media-07-build-qa.md` 开始各自实现；02 传输代理在 35 接口可用后接入。
3. 用随包 Sunshine + Oreach 原生 client 在 Windows 交互桌面完成 720p30 H.264、Opus、鼠标及键盘闭环，再通过同一管线验证 QUIC。LAN 直连只用于定位上游集成问题，正式跨网路径不能绕开 35 的标准传输。
4. Android client 接 Windows host；Android host 接 Windows client，再验 Android→Android。08 tsnet 与09副屏沿独立接口推进，完成前不勾选 PLAN 对应项。
5. 最终放行必须包含 Windows→Windows、Android→Windows、Windows→Android、Android→Android，箭头表示控制端→被控端；同一个发行应用能切换两种角色。M1 诊断和 Windows 单条闭环只是中间结果。

本轮已完整读取任务36、PLAN、DECISIONS（含D007/D008）及01/02/04探索报告，核对现有引擎与实际上游；没有编译、修改现有源码、Git写入或联系其他代理。新增阅读材料仅在本组 `.temp/media-plan36/`。

## 2. 当前源码接入点

下面所有路径以本工作根为前缀；S/M/Q/A 分别指第3节固定的 Sunshine/common-c/Qt/Android 源码根。

| 当前接口或事实 | 来源 | 实现动作 |
|---|---|---|
| 引擎只导出 `Engine::new/request/shutdown` | `Chenova-Oreach/engine/ffi/src/lib.rs:26` | 保留现有 ABI，在 request 新增版本化媒体操作；系统对象走同一 ffi 模块下的窄平台桥 |
| `media_host/media_client` 现在返回 unsupported | `engine/core/src/lib.rs:150`；`engine/core/src/media.rs:3` | 用独立 MediaManager 接入，不能仅把布尔值改为 true |
| 现有 Worker 只处理 Probe，并独占 DirectSession | `engine/core/src/session.rs:33`、`:58` | 35/00 owner 交付认证 session 租约；诊断与媒体分别消费通道，禁止两个线程同时读同一接收流 |
| Android/Windows 平台调用有全局互斥 | `androidApp/.../NativeEnginePort.kt:23`；`desktopApp/.../DesktopEnginePort.kt:20` | media.start 快速返回 operation_id，后台执行；cancel/stop 不能排在一次长时间 start 后面 |
| common 只有 EnginePort/SecretStore | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/EnginePort.kt:5` | 增加媒体 DTO、状态与平台视图槽，不让 common 持有 Surface/HWND |
| 当前 Android 仅 connectedDevice 服务 | `androidApp/src/main/AndroidManifest.xml:25` | 新增 mediaProjection FGS、无障碍服务及每次授权生命周期 |
| tsnet 现在只有 false 常量 | `engine/tunnel/src/lib.rs:3` | 08实现真正用户态 socket；不得用系统 VPN 客户端替代 |

本次读取时 Oreach HEAD=`6d79e09f04df2bb52f7b9484e830c1448dc78e07`，Ornova HEAD=`125064eb18f4602e6ce8867b9b51d7ce6c87825d`。工作区有其他任务并行更新，实施前按任务边界重读目标文件。只读 `git diff --check` 未报错；既有上游有 CRLF，交付 Markdown 使用 LF，不做全仓行尾转换。

## 3. 固定上游、获取方式与许可

以下完整 SHA 为本轮实际解析、下载并阅读的固定基线，不能换成 master/main。源码归档下载地址统一为 `https://codeload.github.com/<owner>/<repo>/tar.gz/<完整SHA>`；下载后的 tar.gz SHA-256 如下。GitHub 自动源码压缩包不带子模块，必须按 gitlink 另取。

| 上游仓库 | revision | 归档SHA-256 | 用途 |
|---|---|---|---|
| SunshineStream/Sunshine（原 LizardByte/Sunshine 官方迁移源） | `738edb646494753fed1a4e4155389ae8e6e11fba` | `c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb` | Windows完整host；Android提取源 |
| moonlight-stream/moonlight-common-c | `b618ef257573b49d779ed8bf47ff1f46deca7154` | `fc32098cbffec8a5c8b01c13a434692ef563d177c647e8ca2dd02de39b833ca4` | 两平台统一客户端协议 |
| moonlight-stream/moonlight-qt | `a85f933ed0bcdefd47e70719a3b8d2f98b840897` | `71a912104daf4c9a35ec85dfb40f0af215051d9c229f4cb0d3d45fc35a405cc7` | Windows FFmpeg/SDL/D3D11与配对参考 |
| moonlight-stream/moonlight-android | `b48494cb96bff23d8886c4775cc4f39a1075495d` | `92820032a6e59306018a30e5600cf6bde5d4ab8b528f396f4a741876a6d34e3d` | MediaCodec/音频/JNI参考 |
| moonlight-stream/moonlight-embedded | `33142e58ebd576085a076f4ce24881d20b3c4ef5` | `7f3c9b385f72390c459e04a209d8bbae5ed71e1b22b80dd1044d4405af5a5039` | 只取 libgamestream HTTP/配对源文件 |
| cgutman/enet | `98dbb897ac4a7208038e0782cddedf89dcf0723a` | `3ae998c53eeaf5a4ff50076174764afa493f3517eb6aab7b1f2f0e29d8c58477` | common-c gitlink |
| sleepybishop/nanors | `a9b1636f9c98dbfdd0daeaf6982ccd24d1c30f29` | `cb12a4598d5a99f6bcc4633b684fdac7a87c7d627a81d986080840c63fd2db0f` | common-c FEC gitlink |
| LizardByte/build-deps v2026.1017.131201 | `d0ac5ef4b7673a8d8d2b03981ab5226cbf25810c` | `54f1a3e1103f7da364d1ded146b402748de70c30187ba653b2e7f7c7540cb304` | Sunshine实际FFmpeg构建配套 |
| LizardByte/libvirtualhid | `dd8153df338c6fb399ea4a048fa97b4c536f12a0` | `ac92e8929bb696bf055beae36223be887e7c9ff0e577753b5aa5a0d368868ffd` | Windows输入实际依赖与许可核查 |
| tailscale/tailscale-rs | `f4dc4d0b1c519db7d5c712c5505e016f8ff57466` | `7ca7d290c1beb489fe554aa4ebc5f1942f6a153a0b07e895a2039100efbf602a` | Windows嵌入式Tailnet |
| tailscale/libtailscale | `dacde75057ff350e146505829beff446e6823966` | `d1f63819f16818c53c8e6be6e33a976ef977a9a492bc3d6723321beb5c11ad12` | Android C ABI基线与问题参考 |
| tailscale/tailscale v1.104.1 | `9a522a9786c97eb7910c01ccb7bd66557b04c910` | `f109474384d2cb9c302e9f05883579d9e08f205255434c8bbad78100ba981e3e` | Android tsnet PacketConn桥 |

本地 S=`.temp/Sunshine`；Embedded=`.temp/moonlight-embedded`；其余完整归档与解包目录均在 `.temp/media-plan36/<repo>-<SHA>/`。Moonlight Android 原 gitlink 是 common-c `874ac9548f1bd6f095ef2b435c42cdde460e7821`，也已单独下载（SHA256=`b8f50784bea9cae40eccbc6caba4a19f6051a5055a7dc5061cd365088cf09251`）；Qt 的 gitlink 正是上述 b618ef。01统一用 b618ef，05必须据其 Limelight.h 更新JNI/回调，不能直接混入 Android 老结构体布局。Embedded 原 gitlink e44e4290…也不能覆盖本次锁定版本。Sunshine 自己使用 common-c `b4ee1cea3d19e13c0b37c26585e6b1ee174effcb`，留在它独立的构建依赖树中，不强行替换。

补充依赖已用官方 `git ls-remote`核实完整commit，07在首个CI获取并计算归档哈希：SDL2 release-2.32.10=`5d249570393f7a37e037abf22cd6012a4cc56a71`；OpenSSL 3.5.4=`c1eeb9406b6142148f267594197d853403d10208`；Opus1.6.1=`22244de5a79bd1d6d623c32e72bf1954b56235be`；Expat2.7.3=`4575e52f83e0d6d7bd24939eab8952bbc7bc358f`；curl8.16.0=`11b991232fbcaa88e2b1faecac224416b0001e35`。它们是可重复构建候选，发布前正常进行依赖安全更新审查，不能将固定版本等同于安全审计完成。

### 获取与构建锁文件

07创建 `Chenova-Oreach/third_party/media/upstreams.lock.json`：字段为 id、repository、revision、archive_url、archive_sha256、license、source_subdir、gitlinks、patch_series、build_options。`scripts/media/fetch_sources.py --lock ... --output build/media-sources --verify`只按锁文件下载、验hash、安全解包、检查必需文件；缺子模块立即失败。CI源码快照必须把依赖和补丁实体装入源码资产，不能只发一堆URL。

Sunshine gitlinks：lizardbyte-common=`f9d91e1d29b7473f58e43acde4579da4e56c4abe`，dockle=`13ef435901c2db762dc859a66272fe3460385c20`，flatpak-builder-tools=`9d86d336a39b9af38b86f114b6ce5820fe260f91`；Windows不启用 docs/flatpak 时按构建实际依赖裁去对应两项。`S/package-lock.cmake:19–159`锁定Boost1.92、build-deps、libdisplaydevice、libvirtualhid、Simple-Web-Server等；07解析其tag到commit，并锁定所有实际下载物，不在每次构建重新解析tag。build-deps的FFmpeg/x264/x265等gitlink与补丁同样归档。

### 许可与分发边界

- Sunshine、common-c、Qt、Android项目附GPLv3许可；逐文件保留原始版权和许可证，不因为接入Rust改成AGPL。Embedded `libgamestream/client.h:6–9`明确GPL-3.0-or-later；新独立Oreach接口/调度采用AGPL-3.0-only，源自上游的修改继续原许可。对只有GPLv3正文且未另有“or later”授予的文件，SPDX结论不得仅凭许可证末尾的示例文字推导“or-later”。
- GPLv3第13节允许与AGPLv3组合，保留GPL部分条款并履行组合的网络源码提供要求；安装包“关于/源码”入口和发布页链接同版本完整源码资产。[GPLv3 §13](https://www.gnu.org/licenses/gpl-3.0.en.html#section13)、[AGPLv3 §13](https://www.gnu.org/licenses/agpl-3.0.html#section13)。
- common-c 的 ENet/nanors为MIT；OpenSSL3为Apache-2.0；Opus为BSD-3-Clause；SDL2为Zlib；curl、Expat按各自许可。FFmpeg采用实际配置产生的许可，build-deps `cmake/ffmpeg/ffmpeg.cmake:60`启用了GPL，不能整体标为LGPL；禁止启用nonfree后仍发布可再分发资产。
- **libvirtualhid并非全仓MIT。** `LICENSES/license-map.md:16–26`把driver/broker/entitlement等列为LicenseRef-LizardByte-SAL-1.0。最短闭环只构建MIT库与Win32键鼠回退，设置 `LIBVIRTUALHID_BUILD_WINDOWS_DRIVER=OFF`、`LIBVIRTUALHID_BUILD_WINDOWS_BROKER=OFF`、`LIBVIRTUALHID_BUILD_TOOLS=OFF`。包内不夹带其驱动MSI、broker或受限源码；07须审计实际编译源/链接/打包清单。`src/platform/windows/windows_backend.cpp:3128/3150`保留键鼠回退，故基础键鼠不要求用户购买该驱动。
- `microsoft/Windows-driver-samples`的IDD示例是**MS-PL**，不是MIT：副屏作为独立驱动包保持MS-PL，不把示例实现复制进AGPL引擎。GPL应用仅经独立设备IOCTL协议调用。
- 输出 `licenses/media/`、`NOTICE.media.md`、`media-sbom.spdx.json`、`media-sources.tar.zst`、`SHA256SUMS`；SPDX含PackageChecksum/LicenseDeclared/LicenseConcluded和修改源对应关系；符号、源码、工具版本、补丁和实际构建配置一一对应。

## 4. 公共 Rust、FFI 与壳合同

00拥有 `engine/media-api/{Cargo.toml,src/lib.rs,src/types.rs,src/backend.rs}`、`engine/native/include/oreach_media_v1.h`、`engine/core/src/media/*`、`engine/ffi/src/media.rs`及既有核心/壳的装配改动。其他任务消费接口，不各自改公共类型。

内部接口（Rust语义签名；异步具体返回future由00统一）：

```rust
struct MediaSessionId(u64); // 进程内单调分配，不复用已停止ID
struct SurfaceId(u64);     // 本机注册表生成，不能来自远端报文
struct CaptureId(u64);     // 本机授权对象登记，不序列化MediaProjection Intent
struct PairingPin { media_id: MediaSessionId, generation: u64,
    attempt_id: String, pin: SecretPin } // 与当前已授权配对尝试绑定
struct SessionLease { id: String, peer_device_id: String, generation: u64 }
struct StreamOptions { width: u32, height: u32, fps: u32,
    bitrate_kbps: u32, codec: VideoCodec, audio: AudioMode }
struct HostOptions { display_id: String, capture: Option<CaptureId> }
trait HostBackend {
    async fn prepare(&self, options: HostOptions) -> Result<LocalGameStreamEndpoint>;
    async fn submit_pairing_pin(&self, request: PairingPin) -> Result<()>;
    async fn stop(&self) -> Result<()>;
}
trait ClientBackend {
    async fn start(&self, session: MediaSessionId, endpoint: LocalGameStreamEndpoint,
        options: StreamOptions, surface: SurfaceId) -> Result<MediaSessionId>;
    fn input(&self, session: MediaSessionId, batch: &[InputEvent]) -> Result<()>;
    async fn stop(&self, session: MediaSessionId) -> Result<()>;
}
trait GameStreamRoute {
    async fn open(&self, lease: SessionLease, offer: MediaOffer) -> Result<RouteLease>;
    async fn close(&self, route: RouteLease) -> Result<()>;
}
```

`MediaOffer`明确包含schema=1、role、GameStream base_port、协议/codec能力、配对证书指纹、由实际applist确认的app_id/app_name、display几何和input capability。已认证的业务通道传此对象；不从未信任HTTP serverinfo决定授权身份。MediaManager在配对前预留MediaSessionId并关联operation_id，ClientBackend.start消费该会话上下文，成功后返回同一ID；不能等LiStartConnection返回才创建配对所需media_id。`RouteLease`持有loopback代理监听器及取消句柄。`LocalGameStreamEndpoint`含loopback IP、http/https/rtsp端口，不暴露可任意拨号的地址给远端。

FFI仍经 `request(operation,payload)`，以下操作在 `engine/core/src/media/operations.rs`分发：

| operation | JSON输入/返回 |
|---|---|
| `media.capabilities` | 返回host/client分别的available、reason、codecs、max_sessions、input、audio、displays；编译具备和当前授权分开 |
| `media.host.prepare` | `{options, capture_id?}` → `{operation_id}`；先拿权限，Ready事件后才发布offer |
| `media.client.start` | `{session_id, offer, surface_id, options}` → `{operation_id}`；拒绝未授权或旧generation |
| `media.pair` | `{media_id,generation,attempt_id,pin}` → `{operation_id}`；PIN只在受信本地/认证会话内处理，日志脱敏 |
| `media.input` | `{media_id,events:[...]}` → `{accepted_count}`，仅表示已接收输入请求 |
| `media.snapshot` | `{media_id}` → phase、frames_received/decoded/presented、last_presented_pts、音频统计、错误和真实路径 |
| `media.events` | `{after_seq,max:64}` → 有界事件批次/最新seq；snapshot可补漏，立即返回，不在全局锁里长轮询 |
| `media.cancel` / `media.stop` | operation_id / media_id；发取消信号立即返回，Closed事件表示资源收完 |

初始phase为Idle→AwaitingPermission→PreparingHost/Pairing→Negotiating→WaitingForFrame→Streaming→Stopping→Closed；失败含stage/code/detail。只有**平台完成首次实际呈现**才发FirstFramePresented并进入Streaming，LiStartConnection返回0、RTP入站和解码成功都不能代替。HostActive单独表示被控服务在工作；观看端呈现确认作为上层状态反馈，不冒充本地渲染测量。

InputEvent固定MouseRelative、MouseAbsolute（归一化坐标+远端视频几何）、MouseButton、Wheel、Key（Windows虚拟键+扩展键标志+up/down）、Utf8Text、Touch。每批≤32、合并高频移动、保留按下/抬起顺序；发送走 `LiSend*`。focus丢失/断开释放已按键按钮；服务端收到后沿Sunshine输入解析及平台注入。Android系统返回/主页使用约定键映射并公开capability，不另造第二条加密输入协议。

### 平台对象与ABI

- `engine/ffi/src/platform/{windows.rs,android_jni.rs,registry.rs}`是唯一平台跨界层，由00拥有。业务操作用UniFFI；JNI仅注册系统对象和调用系统API桥。所有C接口带abi_version、struct_size、错误码、调用方分配缓冲，禁止跨MSVC/UCRT64释放对方分配的内存。
- Windows壳创建AWT Canvas/SwingPanel，JNI或受控JNA平台注册入口把HWND登记成SurfaceId；原生侧核对HWND属于本进程，持有/销毁顺序由壳与registry握手。04负责SDL_CreateWindowFrom或D3D11 swapchain的子视图。首轮允许引擎自管一个原生播放窗口，但最终同一应用内必须可回到共享控制UI。
- Android壳创建SurfaceView，`nativeRegisterSurface(platform_token, Surface)`在ffi做GlobalRef/ANativeWindow引用并返回SurfaceId；`nativeUnregisterSurface`等解码停止后释放。platform_token由Engine登记产生，只在本进程查表；禁止把raw pointer包装成普通远端JSON字段。
- Android MediaProjection授权Intent、Projection对象始终留在壳。ffi提供`registerCaptureBridge(platform_token, bridge)`→CaptureId；native编码器创建输入Surface，经JNI交给ProjectionService创建一次VirtualDisplay。Java对象生命周期不经过commonMain序列化。
- Android framework编解码辅助类可以放 `engine/client/android/java/` / `engine/host/android/java/`，由Gradle纳入Android源集；它们是Rust引擎调用的实现，不是KMP业务直接操纵MediaCodec。
- `MediaPlatformUi`公共接口由00定义，提供Composable视频视图、请求capture授权和打开Accessibility设置；平台实现分别位于desktopApp/androidApp的media/client或media/host目录。00独占MainActivity、Application、Main.kt、共享页面以及两平台现有EnginePort的装配。

停止顺序：停止输入→发取消→LiInterruptConnection（仅连接进行中）→等待start结束→LiStopConnection→解码/音频线程join→释放Surface→关闭代理→停止host/Projection→Closed。连接回调中不能直接重入LiStopConnection，交给管理线程。common-c `Connection.c:10–28`全局状态、`Limelight.h:561–572`非线程安全，因此每进程最多一个client媒体流；第二请求返回busy。单应用双角色表示可切换，不能擅自认领多会话并发。

## 5. GameStream复用与端口代理

### 客户端协议组成

`M/src/Limelight.h:563`的LiStartConnection只负责媒体建流，之前必须有serverinfo→PIN配对→applist→launch/resume。01提取Embedded `libgamestream/{client,http,xml,mkcert}.{c,h}`及errors/limits，使用独立CMake目标，不引入其evdev/udev/Avahi顶层构建。保留gs_pair现有密码步骤及OpenSSL调用；跨平台目录/UUID/HTTP传输适配在独立portability/http_transport文件。

Embedded `http.c:59–65`关闭了TLS检查，不能原样采用。按Q `app/backend/nvpairingmanager.cpp`的配对结果与`nvhttp.cpp:435–453`固定服务器证书语义，在HTTP适配器的SSL_CTX校验回调精确比较**已配对证书DER**，只允许该host的已固定证书；验证回调随具体连接上下文，不设置全局trust-all。配对返回的证书须通过上游挑战/签名验证后才保存；错PIN和换证书必须失败。GameStream pin与Onexus HTTPS pin、Ornova设备身份是三个命名空间。`uniqueid.dat`原来固定字符串（client.c:96）改为一次生成并持久化的随机设备值。

客户端沿用 `remoteInputAesKey/Iv`与`rikey/rikeyid`同一份值（Limelight.h:98–102），launch追加LiGetLaunchUrlQueryParameters。H.264/Opus是初始必通配置；HEVC/AV1按探测交集开启。Annex-B DECODE_UNIT所有LENTRY归并为一个完整access unit后交解码器，SPS/PPS不能丢；回调返回前复制或接管明确所有权，不能悬挂保存上游指针。队列拥塞/解码错误返回DR_NEED_IDR，帧恢复走上游控制通道。

### 配对调度合同

00拥有业务消息与状态，01执行上游客户端配对，03/06消费同一个`PairingPin`。在已接受的SessionLease内，client发送`pair.prepare {v:1,media_id,generation,attempt_id,client_unique_id,pin}`；host只保留一个当前配对尝试，完成监听/请求关联准备后回`pair.armed {attempt_id}`，client才调用上游getservercert。pin可由client生成或用户输入，只在现有认证业务通道内传递，不能写入URL日志或复用到另一attempt。此调度只安排上游PIN提交，不替代GameStream挑战/签名验证。

Windows以实际stdout字节流中的`Please insert pin: `提示为待输入信号（提示没有换行，不能只用readLine），对当前attempt向私有stdin写一次PIN。取消/超时发生在等待stdin期间时关闭本次route并重启受控host，复用持久state，清除阻塞getline和残留输入后才允许下一次配对。Android关闭PIN_STDIN，通过`nvhttp::get_pending_pairings()`取得唯一待批准请求的id，局部保存attempt→上游pairing_id映射，调用`nvhttp::pin(pairing_id,pin,name)`；它会等待握手完成，必须在后台线程执行。取消使用`nvhttp::cancel_pairing(pairing_id)`并关闭对应连接，停止路径不等该线程持锁。来源为S `nvhttp.h:171–175/248/256/338`与`nvhttp.cpp:1000–1076/1152–1204`。待批准请求为零时等待，多个时明确拒绝歧义，不能按不可信设备名猜选。

`pair.completed {attempt_id,success,error?}`只在上游密码验证返回结果后发布；`pair.cancel {attempt_id}`与会话关闭使本轮失效。00对所有消息校验media_id/generation和当前SessionLease，密钥/PIN日志脱敏；TLS证书仍按已验证的配对结果固定。

### 实际端口表

Sunshine base B默认47989；依据 `S/src/nvhttp.h:48/53`、`rtsp.h:27`、`stream.h:19–21`：

| 服务 | 端口 | 承载 |
|---|---|---|
| GameStream HTTP/serverinfo/pair | TCP B | 一连接一QUIC双向stream |
| GameStream HTTPS/applist/launch | TCP B−5 | 原始TLS字节流透明转发 |
| RTSP | TCP B+21 | 原始RTSP字节流透明转发，允许协议自己协商加密 |
| video/RTP/ping | UDP B+9 | QUIC DATAGRAM；完整保持单UDP包 |
| control/ENet/input | UDP B+10 | QUIC DATAGRAM；可靠性仍由ENet处理 |
| audio/RTP/ping | UDP B+11 | QUIC DATAGRAM |
| Sunshine管理Web UI | TCP B+1 | 仅host本机，绝不发布到远端route |

上述是本次固定Sunshine的端口，不把历史GFE的47995/48002等端口盲目打开。common-c会从sessionUrl0取得RTSP端口（Connection.c:276），从SETUP Transport解析server_port（RtspConnection.c:719）；因此不能只代理47989。

### 02的可落地转发方法

1. 最短实现使用**两端相同base B**。host先挑B，client预绑定同组loopback TCP/UDP端口；不成功则在host启动/配对前重新协商B。host与client角色同机E2E用不同loopback地址，或分机器；正式首轮按单活动角色避免本机端口争用。仅预检查端口再立即释放仍有竞态，最终bind失败必须重选并报告。
2. host Sunshine设置`bind_address=127.0.0.1`，外网只见Ornova/tsnet。client的SERVER_INFORMATION.address设本地代理IP；保留B和sessionUrl0端口。common-c连接使用RemoteAddr和RTSP URL端口，原始serverinfo/RTSP无需解密改写。若未来要两端异base，必须给common-c添加**目的端口映射钩子**，包括HTTP和ENet，不能在加密RTSP内做字符串替换。
3. TCP代理每次accept打开一个QUIC双向stream，先发有界业务头`{v:1,media_id,channel}`，远端仅映射到固定白名单本地端口；随后copy字节直到FIN，支持半关闭/取消。授权检查发生在打开本机socket之前。
4. UDP每条媒体通道建立固定的host侧已connect UDP socket，向对应Sunshine端口发送原始ping/ENet包，让Sunshine从源端口学习回包地址；回复经同一socket返回。client记录本机common-c临时源端口并回发，不能把数据写回代理自身服务端口。会话/通道独立映射，关闭即删除。
5. DATAGRAM业务封套固定`version:u8 + channel:u8 + media_id:u64(big-endian)`，后接一整个原始UDP payload。封套只做路由，不增加自制加密、重放窗口、ACK或媒体分片。35提供`max_datagram_size/send_datagram/read_datagram/open_bi/accept_bi/close`语义；实现者在其真正API上写适配，不改旧crypto协议续命。
6. 初始`packetSize=1024`、显式STREAM_CFG_REMOTE，避免loopback地址触发本地MTU启发式。依据实际捕获的最大video/audio/control UDP长度检查其加10字节封套是否≤QUIC max_datagram_size。video按16字节倍数下调；若audio/ENet仍超限，统一两端ENet MTU/限制大文本分批并重测；不能静默截断或把超长UDP拆成自定义媒体分片。`SdpGenerator.c:333–337`有加密视频对齐要求。
7. 有界队列，默认每通道≤64包，video最长排队50ms；过期视频丢弃，保留控制/音频预算，不通过可靠stream补传视频。按帧/ENet统计调整码率；QUIC负责拥塞，媒体不加第二套自制可靠机制。失网/关闭立刻停route并触发停止状态。
8. 代理仅允许已授权SessionLease中的固定peer和六路channel；不接受任意IP/端口的dial请求。跨网媒体走35完成的QUIC认证；配对服务仅在用户已接受的会话期间可达。

tsnet走同一GameStreamRoute抽象，但直接使用其TCP/PacketConn转发这些端口，无需再套QUIC。Tailnet IP不会自动接管Sunshine/common-c普通socket；该代理是必要实现。

## 6. 四个平台角色的实现细节

### Windows host：03

`engine/host/windows/src/{lib,process,config,pairing,display}.rs`负责随包资源定位、配置、进程、PIN管道与退出。子进程目录 `resources/media/sunshine/`，可写状态放应用数据目录，持久证书/配对state不写安装目录。启动用绝对路径，私有stdin/stdout句柄，Windows Job Object设置父进程退出清理；失败保留脱敏日志。

以固定版本标准入口`sunshine.exe <absolute-config> -0`（config.cpp:1543、nvhttp.cpp:1058）启用stdin PIN。只有用户接受会话后允许配对；读取实际配对请求进度，将用户确认/认证会话关联的PIN写入stdin，不能通过命令行暴露。进程重启复用state和证书；停止先终止媒体/关闭监听，再关闭Job，不能留下占端口的Sunshine。

配置明确B、bind_address、upnp=off、apps文件仅一个Desktop、capture/display选择、encoder。闭环测试强制software H.264，真实机器允许NVENC/QSV/AMF；不把CPU编码可用推导成DXGI采集可用。标准Sunshine在启动/launch时需要真实显示器和可用采集设备。管理Web UI留loopback并设随机本地凭据/仅本机来源，不转发给peer；不要求用户操作该UI。CMake沿上游 `.github/workflows/ci-windows.yml`的MSYS2/UCRT64依赖，保留完整运行资源与必要DLL。

输入沿Sunshine input::passthrough→libvirtualhid MIT Windows backend的SendInput回退，验普通交互桌面鼠标、按键、Unicode文本。管理员窗口/UAC安全桌面/锁屏受进程权限和桌面限制；需要额外服务架构才能扩展无人值守，当前不能从普通窗口测试推导通过。该限制在真实产品状态中呈现，不通过绕过权限解决。

### Windows client：04

`engine/client/windows/native/{decoder_ffmpeg,renderer_sdl,renderer_d3d11,audio_opus,window_input}.cpp`及Rust薄封装。common-c回调和配对由01；04不再编译第二套common-c。首条链使用FFmpeg H.264软件解码、SDL2 texture呈现与Opus解码/SDL音频，直接参考Q `app/streaming/video/ffmpeg.cpp:654/1900`、`ffmpeg-renderers/sdlvid.cpp`和`streaming/audio/renderers/sdlaud.cpp`，裁掉Qt Session/UI依赖；D3D11VA参考同目录d3d11va.cpp，在同一C ABI后增量实现。

Windows client原生媒体DLL允许与Sunshine同用UCRT64构建，Rust仍MSVC，仅通过窄C ABI通信；双方不得传STL/异常/FILE*。SDL窗口线程专管事件/resize，解码线程给有界帧队列；first-present在SDL_RenderPresent或swapchain Present实际成功后发，并保存匹配PTS。音视频时钟使用单调时钟；测试强制软件，不依赖hosted runner硬件解码。

### Android client：05

参考A `MediaCodecDecoderRenderer.java:678/1346/1735`和`AndroidAudioRenderer.java`，保留codec枚举、SPS/PPS处理、低延迟选项、输出帧计时这些已实现平台经验；不复制整个Moonlight Activity/设置/连接栈。实现位于 `engine/client/android/native/`与`engine/client/android/java/io/github/chenming0v0/oreach/media/client/`。Rust决定会话和codec，JNI只调用引擎平台实现。

native回调将完整access unit交MediaCodec输入；输出直接Surface，不经UniFFI逐帧ByteArray。Java适配允许DirectByteBuffer传压缩数据，所有权止于同步queueInputBuffer复制完成。minSdk24下使用可用的MediaCodec OnFrameRenderedListener（A:661）报告呈现；不要把releaseOutputBuffer调用当已经显示。Opus→PCM→AudioTrack，按设备采样率/缓冲处理，停止时flush/release。Surface销毁、旋转、切后台由05/00同一会话生命周期处理，先停止向旧Surface输出。

### Android host：06

这是**新平台移植任务**，不是对Sunshine设置ANDROID=ON。独立入口为 `engine/host/android/CMakeLists.txt`，显式源清单位于`native/source-manifest.cmake`。据S `cmake/compile_definitions/common.cmake:135–200`列入`nvhttp.cpp`、`httpcommon.cpp`、`rtsp.cpp`、`stream.cpp`、`crypto.cpp`、`input.cpp`、`network.cpp`、`config.cpp`、`file_handler.cpp`、`logging.cpp`、`globals.cpp`、`stat_trackers.cpp`及所需utility/线程头；再列入Sunshine自身固定common-c依赖树的`src/RtspParser.c`、`nanors/rs.c`、`nanors/deps/obl/{oblas_common.c,oblas_lite.c}`和Input.h/Rtsp.h/Video.h。config与上述核心文件中的桌面引用通过Android补丁及hooks隔离；不把原main/video/audio/process/display_device/confighttp/system_tray实现或顶层Linux依赖链直接编入。

新增 `sunshine_core_adapter.cpp`管理mail、task_pool、HTTP、RTSP和shutdown；`platform_android.cpp`提供线程/时钟/socket发送与输入能力；`apps_android.cpp`提供单一“Android Screen”应用；`video_mediacodec.cpp`替换video::capture/编码器探测；`audio_android.cpp`实现audio::capture。桌面display_device/process调度通过明确的平台hooks替换：launch只启动已有授权采集，cancel停止；不伪造一个成功的桌面程序启动。

最关键的复用接缝：`S/src/stream.cpp:2230/2257`调用video::capture/audio::capture；视频将MediaCodec Annex-B access unit封成 `video::packet_raw_generic`，设置channel_data=session、frame_index、frame_timestamp和IDR，写入`mail::video_packets`，沿原videoBroadcast的包化/FEC/加密发送。输入保持`stream.cpp:1263/1326`解密后`input::passthrough`，仅替换platf输入执行。参考`S/src/video.h:580–750`，不重新实现RTP/FEC/输入包格式。编码器收到mail::idr请求使用MediaCodec request-sync；回调检查确实产出IDR。

Android采集步骤固定：用户点击被控→系统录屏授权→ProjectionService进入mediaProjection前台→getMediaProjection→注册Callback→创建MediaCodec Surface→createVirtualDisplay一次→drain编码包。API34+授权token只能消费一次；尺寸变化对既有VirtualDisplay resize/setSurface，编码器重配后重发SPS/PPS/IDR；onStop/锁屏立即停媒体并释放资源。[官方MediaProjection](https://developer.android.com/media/grow/media-projection)。

AccessibilityService用户自行从系统设置启用，`canPerformGestures=true`；Touch/MouseAbsolute+按钮转换为点按/拖动，滚动到可实现手势，返回/主页走performGlobalAction，Utf8Text只对可编辑节点ACTION_SET_TEXT或明确实现的输入法桥。能力区分tap/drag/text/global-actions/relative-mouse/raw-keyboard；不支持任意硬件键盘注入、受保护界面或无人值守录屏。API24不能用API26连续stroke时，采用有界完成手势并明确拖动能力；测试覆盖真实dispatchGesture结果与UI变化。[AccessibilityService](https://developer.android.com/reference/android/accessibilityservice/AccessibilityService)。

屏幕音频：API29+使用AudioPlaybackCaptureConfiguration + AudioRecord，另取RECORD_AUDIO权限；只抓允许捕获的播放内容，同用户profile限制按系统执行。PCM喂Opus，进入Sunshine既有audio_packets队列；无权限或API24–28返回audio=false并允许明确静音视频模式，静音保活包只维持协议，不统计为已采集声音。[官方播放音频采集](https://developer.android.com/media/platform/av-capture)。

## 7. GitHub构建与真实回归

07独占顶层构建/工作流/源码归档；角色owner写各自库的CMake/Cargo和局部验收程序。沿现有Rust1.100.1、UniFFI0.33.0、JDK21、NDK28.2.13676358及仓库实际Gradle锁定值，不套用早期报告互相冲突版本。所有编译/需要编译的测试在GitHub Actions；本轮未启动任何构建。

| job | runner/资源 | 必跑内容与证据 |
|---|---|---|
| source-license | ubuntu-24.04 | 锁下载/patch、SPDX、源码归档完整性；不允许空子模块；保存依赖树和构建选项 |
| win-native | windows-2022 + MSYS2 UCRT64 + Rust MSVC | Sunshine、common-c/媒体DLL、Rust、UniFFI与完整应用包；PE依赖和C ABI调用 |
| win-software-media | windows-2022 | H.264真实样本→FFmpeg→离屏/窗口呈现校验、Opus；网络双进程协议/代理；仅这些子测试不算桌面采集通过 |
| win-desktop-e2e | 自托管Windows交互桌面runner，标签oreach-media，物理显示或预装签名IDD | 实际Sunshine采集、软件H.264、原生client显示、真实SendInput改变测试窗口；无交互桌面则失败，不能跳过后算通过 |
| android-build | ubuntu-24.04 | arm64-v8a发行库/APK，x86_64测试库；逐.so 16KB对齐和DT_NEEDED |
| android-two-emulators | ubuntu-24.04+KVM，两个x86_64 AVD | MediaProjection host→MediaCodec client与Accessibility输入，正反角色重连；API34录屏生命周期，API37权限/16KB另矩阵 |
| mixed-platform | 自托管Windows桌面+Android测试设备或可达emulator | Android client→Windows host、Windows client→Android host，各自正式包；真实arm64运行 |
| transport-tailnet | Windows+Android测试节点，受保护auth key/测试tailnet | TCP/UDP边界、身份、登录/撤销、实际媒体；记录direct/DERP而非只记Tailnet IP |
| virtual-display | 专用可重启Windows机器+签名测试驱动 | 扩展桌面拓扑、Sunshine选择新增屏、手机显示独立内容与输入映射、断开恢复 |

Windows hosted runner不承诺GPU、活动DXGI输出或可安装需重启的测试驱动；因此主代理需要准备上述Windows交互runner。这是全Windows host验收的现实资源前置，不能用合成帧替代真实捕获。软件编码解决编码器可用性，不会凭空创建桌面输出。09的虚拟屏驱动完成前，可先用专用机器的物理显示器跑最快闭环。

07创建的可执行入口（路径相对Oreach；命令只能在云端执行）：

```bash
python scripts/media/fetch_sources.py --lock third_party/media/upstreams.lock.json --output build/media-sources --verify
python scripts/media/build.py --target windows-x64 --profile release
python scripts/media/build.py --target android-arm64 --profile release
python scripts/media/build.py --target android-x86_64 --profile debug
python scripts/media/run_e2e.py --case windows-loopback --route quic --codec h264 --output build/media-evidence/windows
python scripts/media/run_e2e.py --case android-pair --host-serial emulator-5554 --client-serial emulator-5556 --route quic --output build/media-evidence/android
python scripts/media/verify_evidence.py --requirements tests/media/requirements.json --root build/media-evidence
python scripts/media/package_sources.py --lock third_party/media/upstreams.lock.json --output build/media-release
```

这些脚本是07必须实现的接口，当前仓库不存在；build.py显式调用CMake/Cargo/Gradle，缺环境非零退出。android-pair在同一AVD镜像创建两个独立实例，常用端口5554/5556；adb TCP forward**不能转发媒体UDP**，用各AVD经10.0.2.2连接runner上的QUIC测试转发器，将同一已认证QUIC的UDP包按固定两端地址转发；此步骤证明隧道媒体，公网NAT另测。录屏同意由instrumentation/UIAutomator点击实际系统对话框，拒绝路径也跑；Accessibility测试安装通过adb配置仅限测试设备，不进入发行代码。

验收统一证据：

- host测试窗口显示每次随机nonce、递增帧号和可点击按钮/文本框；由操作系统实际合成进被采集桌面，禁止直接把此图注入编码器冒充capture。
- client保存渲染目标截图/PixelCopy、解码帧摘要、呈现回调时间；检查nonce/色块/帧号变化，容忍有损压缩，不用编码前后字节哈希强等。
- client经真实LiSendMouse/Key/Utf8接口点击按钮、输入随机字符串；host测试窗口只靠OS事件更新计数/文本并落证据；更新后的画面再次通过媒体返回。控制端“accepted_count>0”不算输入成功。
- 默认720p30、连续30秒，至少60个不同已呈现帧；播放端收到第一帧≤10秒（权限和人工确认不计入），无崩溃/挂死；此为功能阈值，性能发布另记真实fps/延迟，不写虚构低延迟指标。
- 至少一次错PIN/换证书拒绝、Surface销毁、录屏拒绝/系统停止、连接中取消、断网、正常关闭、第二次连接；结束后无遗留端口/子进程/Projection/按下键。
- evidence.json字段：源码SHA、上游lock hash、系统/ABI、角色/route、display和encoder/decoder名称、presented_frames、first_frame_ms、input_expected/input_observed、audio实际采集/播放结果、授权/取消结果、截图与日志hash。每场景字段缺失就是未完成；不能以continue-on-error把硬门槛变绿。

## 8. tsnet可执行后续：08

Windows用固定tailscale-rs：Config::default_with_key_file→Device::new→is_authorized→ipv4_addr→tcp_listen/tcp_connect/udp_bind→shutdown，实际API位于 `src/lib.rs:199/233/242/260/265/276/335`。`README.md:150–153`仍明确Android不支持，因此Android不直接拉入同crate编译。

Android在 `engine/tunnel/android-go/`创建小型c-shared桥，Go1.27.1，`tailscale.com v1.104.1`，复用libtailscale启动/状态/取消思路。UDP直接调用tsnet.Server.ListenPacket返回的PacketConn（`tsnet.go:1350`），以C ABI packet_recvfrom/packet_sendto传递完整包和地址；TCP提供opaque stream handle+read/write，不能跨语言传Go指针。原libtailscale `tailscale.go:406–445`用SOCK_STREAM socketpair/io.Copy，直接套用tailscale_dial("udp")不能保证UDP边界，必须修这一适配层。

桥接口：`ts_create(state_dir,hostname)`、`ts_start(auth_key?)`、`ts_status(buffer)`、`ts_tcp_listen/dial/accept/read/write`、`ts_udp_bind/recvfrom/sendto`、`ts_cancel(handle)`、`ts_close()`；所有blocking调用有截止时间/取消，内存由调用方提供。`engine/tunnel/src/{windows,android,proxy,types}.rs`实现统一TunnelProvider。08交付注册到02路由适配的实现，00最后装配。

实际阻碍及解法：Android Go+cgo/NDK ABI与16KB对齐在CI构建；JVM/Go/Rust运行时停止顺序在emulator测；需要受保护测试Tailnet认证材料及可互达双节点；缺凭据时job明确blocked，不能仅凭编译宣称tsnet完成。登录URL通过壳浏览器呈现，状态目录私有，auth key进安全存储，不导入系统VPN。验收设置原有系统VPN仍运行，再做Oreach用户态Tailnet媒体；分别记录直连或DERP路径。

## 9. 手机副屏可执行后续：09

上游参考固定 `microsoft/Windows-driver-samples@d49bb7d72f3651952b2b6e4ad28d14fe2247eb69`：`video/IndirectDisplay/IddSampleDriver/{Driver.cpp,Driver.h,IddSampleDriver.inf}`和`IddSampleApp/main.cpp`已下载阅读到 `.temp/media-plan36/idd-source/`；完整仓库大归档下载未完成，09按固定commit获取所需文件并记录hash。官方说明：[IDD模型](https://learn.microsoft.com/en-us/windows-hardware/drivers/display/indirect-display-driver-model-overview)、[IddSample](https://learn.microsoft.com/en-us/samples/microsoft/windows-driver-samples/indirect-display-driver-sample)。

09创建 `virtual-display/driver/{Driver.cpp,Driver.h,Monitor.cpp,Monitor.h,Queue.cpp,Public.h,OreachIdd.inf,OreachIdd.vcxproj}`、`virtual-display/controller/{main.cpp,controller.vcxproj}`、`virtual-display/CMakeLists.txt`、`virtual-display/ci/{build.ps1,install-test.ps1,e2e.ps1}`。保留MS-PL驱动版权，设独立设备GUID/DeviceGroupId/硬件ID。控制器经受限设备ACL/IOCTL实现CreateMonitor、SetModes、RemoveMonitor、GetStatus，输入含monitor_id、宽高刷新率，返回OS显示设备标识；不能只创建内存buffer冒充显示器。

`engine/host/windows/src/virtual_display.rs`属于09预留文件（03不碰），暴露create/resize/remove；主代理00装配FFI `media.display.create/remove/list`。建立OS扩展显示→枚举确认独立桌面坐标→Sunshine选择该display_id→Android client呈现。手机触控坐标映射到虚拟屏的实际矩形与DPI，不能误点主屏。断开/崩溃按持久恢复记录移除本会话虚拟屏，恢复原拓扑，不删除用户已有显示器。

最先做云端WDK编译与静态InfVerif/签名检查，再在专用可重启测试机器安装测试签名包，走IddCxMonitorArrival/Departure和swapchain实际回调；Windows hosted runner不能承担必需重启或任意测试签名环境。生产交付仍需要可被目标系统接受的驱动签名及安装提权流程，[官方签名属性](https://learn.microsoft.com/en-us/windows-hardware/drivers/develop/driver-signing-properties)。没有签名/专用runner时，具体阻塞项是“驱动安装与扩展桌面运行验收”；不能靠复制主屏或通过驱动编译解除。

## 10. 文件归属与完成门槛

任务书均位于 `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/`。表内范围以 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/`为根，任务书给出完整绝对根路径和读取依据。

| 任务 | 唯一写入范围摘要 | 前置/交付 |
|---|---|---|
| 37-media-00-contracts | media-api、core/ffi接入、common媒体UI、既有平台入口/EnginePort、contracts/media-v1.md | 先冻合同；最后装配各角色与35；不占平台实现目录 |
| 37-media-01-protocol | engine/media-client、third_party/media/patches/moonlight、tests/media/protocol | GameStream配对/launch/common-c和跨平台C ABI |
| 37-media-02-transport | engine/media-transport、tests/media/transport | 依赖35认证QUIC session和00 API；实现六通道代理 |
| 37-media-03-windows-host | engine/host/windows（排除virtual_display.rs）、desktopApp/.../media/host、tests/media/windows-host | 随包Sunshine、子进程、PIN、显示/输入 |
| 37-media-04-windows-client | engine/client/windows、desktopApp/.../media/client、tests/media/windows-client | FFmpeg/SDL/Opus及最终HW加速 |
| 37-media-05-android-client | engine/client/android、androidApp/.../media/client、androidTest/.../media/client | MediaCodec/Surface/AudioTrack |
| 37-media-06-android-host | engine/host/android、third_party/media/patches/sunshine-android、androidApp/.../media/host、androidTest/.../media/host | Sunshine核心库化+Projection/Accessibility |
| 37-media-07-build-qa | 顶层Cargo/Gradle/CMake/workflow、third_party/media锁/下载/许可、scripts/media、tests/media/e2e和requirements | 所有云端构建、四方向证据与分发 |
| 37-media-08-tsnet | engine/tunnel（含android-go）、tests/media/tsnet | 双平台嵌入tsnet和实际媒体 |
| 37-media-09-virtual-display | virtual-display、engine/host/windows/src/virtual_display.rs、tests/media/virtual-display | 独立驱动/安装/OS扩展屏闭环 |

00先写接口，07再据注册表改root Cargo/CMake/Gradle；角色owner不得自行改这些共享文件。共用Manifest/MainActivity由00在06交付明确声明和接口后一次合入。所有任务禁止访问其他组目录、再派代理、与运行中代理联络；Git/云端dispatch由主代理集中执行。真实问题必须给源码路径/复现，不为理论边角扩大范围。

主代理最终检查顺序：四角色画面与输入→六通道QUIC跨网→双平台tsnet→手机扩展屏→完整包安装/升级/源码提供。任何一项没有对应真实运行证据，都在PLAN保留未完成；不得将本报告、生成的任务文件或诊断通道通过当作这些功能已经实现。
