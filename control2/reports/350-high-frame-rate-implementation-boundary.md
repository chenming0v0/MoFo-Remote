# 350：120FPS 与流配置实施边界、共享合同及后续分工

日期：2026-12-02。结论基于固定源码、归档核验及只读 GitHub 资源查询；本轮交付实现合同及 351/352 任务书，未实现或实测 120FPS。

## 1. 基线、owner 与执行记录

- 独占 owner：本任务会话 `codex-cd209d3b`，未派生或联系代理。
- 父仓 `R = C:/Users/HEI/Desktop/MoFo-Remote(2)`，开始时 HEAD `e1ca10de5cacf753ea0fac9620ab0240ba5a1da2`；其他任务已有改动保留。
- 只读源码工作树 `W = C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-350-hfr-plan`，分支 `codex/high-frame-rate-boundary`，从 Oreach 当前 `dev=71a4df200c0598da40a419c9f1cc0418111d10b6` 创建。338 已在该基线集成。后文 `W/` 是此绝对路径，不指浮动的主工作区。
- 原型 `P = C:/Users/HEI/Desktop/MoFo-Remote(3)`，只读。
- Sunshine 源码 `S = C:/Users/HEI/.fastctx/world/conversations/codex-6b158180/scratch/sunshine`，复用 338 的源码，不重复下载。
- 本轮证据 `T = C:/Users/HEI/.fastctx/world/conversations/codex-cd209d3b/scratch`。
- 先读任务 350、CLOUD-ONLY、HANDOFF 冻结边界、288/338 全文及最新 STATE，先在本报告写基线/方案/owner，再建立上述分析工作树。初始父仓与 Oreach 的 `git diff --check` 通过，目标 Markdown 为 UTF-8/LF。
- 正式写集只有本报告、`R/control2/tasks/351-windows-stream-config.md`、`R/control2/tasks/352-android-stream-config.md`。临时脚本和证据只写 T。W 不修改、不暂存、不提交。
- 本机仅源码/文档、只读 Git/GitHub、Python 文件/归档/hash/静态分析。没有 Rust/Cargo/Gradle/Node/Java/ADB、媒体运行或编译，没有推送、dispatch、clean、reset --hard、rm -rf。

## 2. 可实施结论与真实阻断

| 目标 | 当前可实施范围 | 先决条件 / 阻断 |
|---|---|---|
| 让连接前的码率/帧率偏好进入真实启动 | 现有 v1 `StreamOptions` 已完整承载；双方壳删除固定值，按可信 offer、本机 decoder 和产品有限模式表校验后调用原 `ClientStart` | 先由父集成落地第 7 节 S0 共享合同。当前 Windows host 仍只允许 720p30，不能把偏好保存说成当前生效 |
| Windows 硬件自动解码及软件回退 | 正式装配 `prefer_d3d11va=false` 改为现有 AUTO 路径，保留上游软件回退；不需改冻结 sink ABI 或 media-client | 真实 backend 选择、软件 fallback、720p30 生命周期须云端验证 |
| Android 按首次协商配置编码器 | 现有 Android launch/RTSP 钩子可调自有 JNI 胶水，在同 CaptureId、Projection、VirtualDisplay 下重配编码器 | 设备精确模式查询、codec configure/start、旧 drain 回收、几何同步须一起改；不是第二次消费 consent |
| Windows 120/144FPS 支持声明 | 固定上游接受流目标参数，但当前进程没有精确高帧率模式 probe/query 接口 | 现有 probe 是 1080p60，显示刷新率和 Found encoder 都不能证明 720p120。保持补丁/锁冻结时不得虚增 offer.max_fps；须先落实第 8 节 S2 |
| 当前会话修改 FPS/分辨率/码率 | 没有可直接调用的 Moonlight 热改接口；可设计受控的流级 restart | 当前 `media.stop` 撤销批准/route，Windows host 遇 disconnect 也结束授权。须先落地 S1 语义合同；351/352 不各自改 manager |
| 向远端 UI 确认实际编码参数 | v1 回执只表示操作/首帧，统计没有宽高/FPS/编码目标码率 | 完整回执需版本化的新查询/控制消息；不得把 setup 入参、HTTP 200 或首帧转换成远端参数回执 |
| 实际持续 120FPS | 代码通路和上述合同完成后才进入性能验收 | 当前未落实合格云 GPU/高刷新显示/Android 真机；详第 10 节 |

因此 351/352 的第一阶段是可配置的**新连接**，默认仍为 H.264、1280×720@30、8000kbps、8-bit SDR、packet_size=1024。同批准动态修改是明确独立的前置合同工作，不能夹带进两个平台任务中。

## 3. 源码证据索引

### 3.1 从正式 UI 到 GameStream

| 精确位置 | 已确认行为 |
|---|---|
| `W/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaState.kt:37` | `streamOptions` 固定 1280×720、30、8000 |
| `W/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt:156` | `startIfReady` 等真实授权/Surface，取可信 offer，173 行将固定 options 传给 `bindings.startMedia` |
| `W/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaBackend.kt:81` | `clientOptions` 同样固定 720p30/8000 |
| `W/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPort.kt:96` | `startOwned` 一次领取 route、等 Surface/授权、读 offer，158 行构造 client options，174 行 start。虚拟屏入口 169 行也固定 720p30 |
| `W/engine/media-api/src/types.rs:202`、`requests.rs:23` | `StreamOptions` 和 `ClientStartRequest` 已含 width/height/fps/bitrate；无需为“初次启动选值”增加字段 |
| `W/engine/media-api/src/validation.rs:138` | fps 允许 1..240 是参数边界，不是设备能力 |
| `W/engine/media-api/src/checks.rs:118` | 对同一条 host codec capability 联合判断宽、高、FPS、位深/HDR；没有码率能力字段 |
| `W/engine/core/src/media_manager/requests.rs:52` | offer 必须逐字段等于可信控制流收到的 offer，再检查本机 decoder、Surface pin 和 route；不得修改客户端 offer 绕过 max_fps |
| `W/engine/media-client/src/session.rs:170` | 再检 sink/route/MTU，创建 native client 和 sink，传 options；真实配对、applist、launch 后 start；Busy 时仅为同 app 尝试 resume |
| `W/engine/media-client/native/portability.c:129` | options 转换为 `STREAM_CONFIGURATION`；fps 1..240；154 行把 `clientRefreshRateX100` 设成请求 fps×100，**不是测得的客户端刷新率** |
| `T/moonlight-embedded/libgamestream/client.c:700` | `gs_start_app` 发 `mode=WxHxFPS`；高于 60 置零只针对 NVIDIA GFE，不是 Sunshine。`client_bridge.c:18` 的 `gs_init(..., true)` 允许不在服务端模式表的请求，不构成模式支持证据 |
| `T/moonlight-common-c/src/SdpGenerator.c:323` | RTSP 写 viewport、maxFPS 和 configuredBitrate；此值是请求 |
| `W/engine/media-client/native/callbacks.c:10`；固定 common-c `src/VideoStream.c:327` | sink.setup 的 width/height/fps 来自 `StreamConfig`，不是 SPS/host 返回的实际编码配置 |

正式统计已比 288 时前进：`W/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiRemoteProjection.kt:49` 用 `PresentedFrameRate` 提供真实呈现采样 FPS，其余缺值仍为 null。不要恢复原型的随机统计或用请求 FPS 填统计。

原型 `P/js/phone-session.js:91/232`、`P/js/session.js:214` 有 30/60/90/144，没有 120；正式 `RemoteOperationPanel.kt:368` 和 `RemoteControlCenter.kt:293` 也未列 120。原型质量预设为自动、高清 8Mbps、超清 14Mbps、原画 30Mbps，自定义可到 500Mbps；它们不是已存在的生产策略。

### 3.2 Windows Sunshine 的五层证据

固定上游 `738edb646494753fed1a4e4155389ae8e6e11fba`，归档 SHA256 `c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb`，本轮与 lock 及 S 中八份文件逐字节重验。

1. **probe**：`S/src/video.cpp:3416` 的 `validate_encoder` 固定测试 `1920,1080,60,6000`；`validate_config:3321` 创建编码会话、转换 dummy image、编码 IDR并检查包。证明该候选在该配置下能初始化并产出测试帧，不证明持续 60，更不证明 120/144。`probe_encoders:3662` 选择实际后端，`Found H.264 encoder` 输出最终选择。338 对最终名称和 hardware 的映射可继续用。
2. **serverinfo**：`S/src/nvhttp.cpp:1254–1321` 输出 `ServerCodecModeSupport`、版本、端口、配对、当前 app；没有支持分辨率/FPS模式表。可用 HTTP 服务也不代表 probe 成功。`MaxLumaPixelsHEVC` 是兼容字段，不能当 H.264 的模式能力。
3. **launch/resume**：`nvhttp.cpp:487` 读 `mode`，515 行调用 `cap_stream_resolution`；1428/1543 行在无活动流时配置显示并重新 probe。重新 probe 仍是上述固定测试。200/gamesession=1/sessionUrl 证明控制请求接受，未确认所请求 FPS 的编码会话已成功。
4. **RTSP ANNOUNCE**：`S/src/rtsp.cpp:1147` 读宽高、cap 后读 maxFPS；clientRefreshRateX100 与请求 FPS 相差超过 1% 就舍弃。1219–1243 行按 FEC、音频及包开销调整编码码率；随后 alloc/start/200。`S/src/stream.cpp:2345/2371` 只是启动 audio/video 线程；视频线程 2211 行还需等 ping 后才进入 capture，因此 RTSP 200 不是编码确认回执。
5. **实际编码**：`S/src/video.cpp:3265` 选择 `encoder_for_config`；`make_avcodec_encode_session:2235` 以实际 config 设 width/height、framerate/time_base，2501 行还应用 max_bitrate。初始化/首个 IDR是实际采用参数的证据入口，持续编码吞吐需计数和时钟。NVENC 等路径也须从成功的实际 session 取证。

`W/engine/host/windows/src/config.rs:125` 保留 `capture=ddx`、`max_stream_resolution=1280x720`、`dd_configuration_option=disabled`。`cap_stream_resolution` 是按比例缩小并向偶数对齐，**不是超限拒绝**；只抬客户端宽高会让请求值与编码值分离。初期保持 720p，不把大分辨率请求展示为已实现。

`W/engine/host/windows/src/display.rs:53` 只用 `ENUM_CURRENT_SETTINGS` 填 DisplayInfo，未发布刷新率或受支持模式；即便新增 `dmDisplayFrequency`/QueryDisplayConfig，它也只是当前显示源频率。上游 `S/src/platform/windows/display_base.cpp:136` 从 DXGI 取得的刷新率也是源状态。`minimum_fps_target` 是最低捕获节拍策略，重复帧不能证明新内容吞吐。

**软件回退的边界**：338 实现了启动/重新 probe 时按 NVENC→QSV→AMDVCE→MediaFoundation→software 尝试；高分辨率/FPS的实际编码 session 初始化失败后，不存在已证明的“自动换软件继续”保证。`capture` 使用已选 encoder；AVCodec 的一次 fallback retry 是同 codec 的参数回退。351 必须保留启动回退；高模式失败应报实错，只有未来 S1 明确交易才可再次尝试更低模式/软件。

**Windows 客户端仍强制软件**：`W/engine/ffi/src/assembly/windows.rs:63` 为 `prefer_d3d11va=false`；经 `engine/client/windows/src/sink.rs:109` 到 `native/moonlight_video.cpp:38`。true 进入上游 `VDS_AUTO`，可尝试硬件并保留软件 fallback。`native/capabilities.cpp:17–53` 的能力自检是软件 720p60，max_fps=INT_MAX 只是整数范围，不能成为 120 选项的证据。

## 4. Android 捕获与首次协商的实施合同

### 4.1 现有真实时序

`ProjectionConsent` → `ProjectionService.onStartCommand:60` 先前台服务 → 单次 getMediaProjection → `HostCaptureBridge.registerCallback` → 本机 registry CaptureId → manager/Android host prepare → `sunshine_core_adapter.cpp:92` JNI `prepare(JJJZZ)` → `HostCaptureBridge.prepare:81` 消费一次 guard → `EncoderBridge.configure:41` 创建并启动720p30/8Mbps编码器 → `createVirtualDisplay:93` → 音频/输入 → 返回 capabilities → native probe → listener → offer → client 配对/launch → `prepare_display` → RTSP `accept_stream` → `video::capture`。

三点不能漏：

- Java 编码器和 VD 在 offer 之前已运行，client options 还没到；把 configure 参数化但不改变后续接线仍不会生效。
- Android 固定补丁 `W/third_party/media/patches/sunshine-android/0001-android-platform-lifecycle.patch:150/186` 在 launch/resume 调自有 `prepare_display`；`AndroidApps::execute` 又调用一次。该函数必须幂等。
- 同补丁489行的 `accept_stream(config.monitor, config.audio)` 位于 RTSP 码率归一后、session alloc/start 前。这是首次流真实编码配置的最小接缝，不需要改补丁或冻结 C ABI。

### 4.2 建议的最小执行顺序（352）

1. 建立自有 `AndroidStreamMode`/`EncoderSelection`，包含 width/height/fps、codec name、码率区间、来源和已完成的检测阶段。有限候选先为720p的30/60/90/120/144；允许以后加入明确的其他分辨率，不能对所有组合取独立最大值。`areSizeAndRateSupported`、Surface color、Baseline、码率上下界/对齐逐候选检查。查询是设备声明；configure/start 是接受该配置；两者均不是实测吞吐。
2. 用同一套选择算法生成 `CapturePreparation` 与真正 `EncoderBridge` 的候选，避免前者宣称 A、实际却选 B。对要发布的模式可在创建 VD 前顺序 configure/start/release 自有编码器验证资源可用性；无图像输入时不能声称已通过 IDR。至少真实默认 prepare 保留720p30成功；任何模式生产时仍按精确 tuple 复核并处理 configure 失败。
3. `HostCaptureBridge.prepare` 保留一次性 consent/一次 VD 和默认 bootstrap。`prepare_display` 只核验已授权 capture、所请求 tuple、HDR/音频，记录待启动配置；不得在每次调用重建 VD，也不得从 launch 取不存在的最终 bitrate。
4. `accept_stream` 取归一后的 `video::config_t`；验证与 launch 待选宽高/FPS一致、codec/颜色/音频仍满足既有合同，session_count=0，再调用新增**私有 JNI 方法** `configureStream(width,height,fps,encoderBitrateKbps)`。该方法不是公共 `oreach_media_v1.h` ABI；保持原 prepare/readVideo/stop 的外部签名。
5. 若只是相同 mode 的首次 bitrate 应用，向同编码器 setParameters；否则串行执行：关闭该次输入映射/释放手势 → 主线程 `display.setSurface(null)` → 旧 encoder 停 drain/join、清空旧 AU → 释放旧 encoder Surface/Codec → 按精确协商参数创建并 start 新 encoder → 主线程对**同一个 VD**执行 resize 和 setSurface → 重查 CaptureId/授权/停止标志 → 请求 IDR → 发布新编码配置/几何 revision。编码器可只允许一个并发实例；不假设设备支持双 encoder。
6. 此重配不得调用现有 `HostCaptureBridge.interrupt()`/`stopAndJoin()`，因为它们会置 live=false、结束音频/VD/Projection。另设 encoder-only 的生命周期方法。系统撤销/停止与重配竞争时优先撤销，不能重新挂回 Surface或回填成功；部分重配失败进入现有统一失败回收，禁止假回滚。
7. `video_mediacodec.capture` 使用已接受配置和同 revision 的 encoder；touch_port 用真实编码尺寸。首个新 IDR/SPS/PPS 后才消费新帧，丢弃旧队列/迟到回调；readVideo 不得读到已释放实例。已有 requestSyncFrame 的PTS边界、Annex-B规范化、无B帧、队列上限保留。
8. `setBitrate` 现状存在 native `clamp(500,20000)` 和 Java 上限截断且返回 void。新逻辑必须检查最终编码目标区间，失败返回错误；若保留策略裁剪，保存裁剪后值与原因。UI请求的网络预算和最终编码目标要分开，不能回填同一个值。v1远端回执缺口依第6/8节处理。
9. FPS必须同时处理Surface输入节拍：官方 `T/aosp-api34/MediaFormat.java:499–524` 说明 `KEY_FRAME_RATE` 是输入PTS/码控提示，并非实际实时速率；755行的 `KEY_MAX_FPS_TO_ENCODER` 才限制Surface输入帧率（float，按目标Android API检查可用性，API29+使用公开键）。`KEY_REPEAT_PREVIOUS_FRAME_AFTER` 在无新帧时重复一次旧帧，不证明真实内容更新。352要配置目标frame-rate与可用的max-fps-to-encoder，保留PTS/重复标识和实际计数；不能用capture-rate的时移语义或只改重复间隔伪造高帧率。旧API缺少可验证限速路径时保留基线模式，高FPS候选不发布。

API34依据已经对照官方 AOSP tag `android-14.0.0_r1`：`T/aosp-api34/MediaProjection.java:177` 明确二次 createVirtualDisplay/重复 getMediaProjection 的 SecurityException 条件；303行的官方回调示例直接使用同 VD 的 resize/setSurface。`VirtualDisplay.java:80/95` 两者保留同 mToken。这里允许切换的是**同捕获 owner 内真实编码器的输入 Surface**；客户端注册的呈现 Surface、SurfaceId、PiP挂载身份均不变。最终 stop 才 release VD、停止 Projection；完整新会话重新弹系统授权，不能重用旧 Intent。

参考源码：

- [AOSP API34 MediaProjection](https://github.com/aosp-mirror/platform_frameworks_base/blob/android-14.0.0_r1/media/java/android/media/projection/MediaProjection.java)
- [AOSP API34 VirtualDisplay](https://github.com/aosp-mirror/platform_frameworks_base/blob/android-14.0.0_r1/core/java/android/hardware/display/VirtualDisplay.java)
- [AOSP API34 MediaFormat](https://github.com/aosp-mirror/platform_frameworks_base/blob/android-14.0.0_r1/media/java/android/media/MediaFormat.java)

### 4.3 输入与客户端能力必须同步

- `W/engine/host/android/native/input_android.cpp:19–26` 有鼠标初值640/360、边界1279/719及归一分母，不能只改 touch_port。
- `DisplayInputGeometry.kt:8` 固定 VIDEO_WIDTH/HEIGHT；`AccessibilityInputBridge.activate/updateGeometry/map` 未接视频尺寸。用同一不可变几何快照携带 videoWidth/Height、captureWidth/Height、displayWidth/Height、rotation、mappingRevision；输入队列旧 revision 丢弃，尺寸切换先释放手势。
- 映射公式按真实视频宽高和捕获区域计算 contain scale 与黑边，视频坐标先去黑边，再映射捕获区域。API34必须等 `onCapturedContentResize`；当前源码要求 capture尺寸等于默认display且默认显示被请求，部分区域/无法确认的情况保持输入不可用。不能从新编码分辨率反推捕获区域，也不新增未知原点的单应用控制。
- `HostCaptureBridge.onDisplayChanged:223` 用当前 encoder尺寸 resize，同 callback 更新源几何；不再写死720p。旋转只改变捕获区域时不自动改变协商视频格式；协商重配与源几何变化分开序列化。
- 两端客户端当前以 offer.display 作为远端尺寸：Android `MediaCoordinator:166`，Windows `WindowsMediaPlatformPort:145`。它是源显示信息，不是已确认的视频尺寸。共享合同区分 sourceGeometry、requested/observed videoGeometry，保持输入参考坐标和 PiP/viewport正确，不用offer尺寸填“实际分辨率”。
- `MoonlightCapabilities.java:41` 只查720p30、1080p60、2160p60，故Android作客户端时120也被manager挡住。352需逐 tuple 查询上游实际选中decoder，并保留 `MoonlightDecoder.setup:64` 的实际选中实现二次检查；不能把720p120与4K60合并成4K120。

`engine/host/android/integration.md` 中固定720p、旋转必停止、API34全禁输入等部分文字已落后于当前源码；352按实际实现同步其独占文档，不能拿旧说明覆盖已经存在的resize输入闸门。

## 5. 当前批准能否直接重启流

**当前公开路径不能。**

- `operations.rs:23` 活跃媒体再次 ClientStart 返回 Busy。
- `Running.request_stop:235–240` 同时取消 run.signal、auth.guard、auth.wire、route；`Authorization.cancel:57` 还取消底层媒体传输或 Tailnet owner。
- `worker::stop:352` 停backend、关route和transport、释放平台hold并auth.close；`MediaStore.retire:96` 还执行 disconnect/Tailnet cancel。
- Windows `worker.rs:828` 观察 CLIENT DISCONNECTED就发PeerClosed，触发整套停止。配对取消用的 `Worker::restart:701` 是重启Sunshine进程/排空stdin的专用恢复，不是用户画质切换。
- native client `client_bridge.c:38` 拒绝重复configure和已cancelled句柄；只能stop/destroy后create新句柄。普通 `launch(resume=true)` 只恢复同app，不保留产品批准或route。
- 固定 `Limelight.h` 提供Start/Stop/Interrupt/IDR等，没有公开的分辨率/FPS/bitrate热改接口。Java `EncoderBridge.setBitrate` 是host本地方法，不是远端控制合同。

**有价值的底层复用点**：`engine/media-client/src/session.rs:138` 的client cleanup只清native/sink，不自行取消SessionLease/RouteLease。未来manager可在保留有效授权/route/平台登记的受控交易中调用现有backend stop、再start新native句柄。仍需双方协商预期断流、回调代次和回执；不能单方面把现有Stop改成不撤销。

## 6. 冻结范围具体意味着什么

| 改动 | 冻结 v1 C sink ABI 是否必须变 | 其他必须先改变的合同 |
|---|---|---|
| 初次ClientStart传不同合法参数 | 否 | App共享偏好/能力/状态合同S0 |
| Windows AUTO硬解、上游软件fallback | 否 | 无新增媒体动作；需准确选择观察与云端回归 |
| Android同capture首次RTSP参数重配 | 否 | 自有JNI/host内部状态及几何；不改锁定上游补丁 |
| 让质量按钮保存下次连接配置 | 否 | 明确NEXT_START回执；活动流即时动作保持不可用 |
| 同批准流级restart | 不必改frame/sink布局；可复用stop/create/setup | **必须新增manager/API动作和双端认证控制交易**，生命周期语义超出冻结范围，父集成先处理S1 |
| 完整精确模式、来源、实际参数回执 | 不应塞入现有统计/implementation | v1DTO `deny_unknown_fields`；新增版本化查询/消息或新schema，生成器/测试/双端一致；不是仅改UI |
| Windows基于真实probe发布120/144 | 可保留现有C sink ABI | 需精确上游probe/实际session观察接缝S2；当前受控Sunshine integration/补丁/hash冻结时无此数据 |

“所有冻结文件不动 + 两平台立刻获得同批准动态切换 + 完整远端生效回执 + Windows真实120能力声明”不能同时满足。可行替代为S0后实施351/352的启动配置、30FPS回归和真实错误；S1/S2在父集成另立范围后继续。不能新增不被生产调用的假动作来填补缺口。

## 7. S0：父集成先落地的最小共享合同

S0不是350的源码改动；父集成先串行实现、审阅、提交并将确切SHA作为351/352共同基线。两个平台owner不得编辑 `app/src/commonMain/**`、`app/src/commonTest/**` 或共享Rust合同。S0须在344相关共享视觉文件交还后整合，不能抢写。

建议在 `W/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/StreamConfiguration.kt` 建立下列应用内部类型（不进入v1 JSON）：

| 类型 | 必需字段及语义 |
|---|---|
| `StreamPreference` | `revision:Long, width:Int, height:Int, fps:Int, bitrateKbps:Int, qualityPreset:String?`。H264/8bit/SDR/1024由序列化器固定；audio继续来自双方真实能力。默认720p30/8000 |
| `StreamMode` | width/height/fps，作为整体比较；不是三个独立最大值 |
| `StreamModeEvidence` | mode、codecImplementation、host/client角色、`DeviceDeclared / ConfigureAccepted / LegacyOfferEnvelope`、来源时刻/owner、unsupportedReason；声明和实测分开。未知值不补true |
| `StreamConfigurationCapability` | `modes:List<StreamModeEvidence>`、可接受网络码率区间及来源、`canConfigureNextStart`、`canChangeCurrent=false`、原因。remote v1只能提供保守包络，不能伪造远端详细probe来源 |
| `StreamAttemptKey` | sessionId、authorization generation、MediaTarget?、本地attemptRevision；target未返回前仍能关联同一次启动 |
| `StreamConfigurationState` | `nextPreference`、`submittedPreference`、`attempt`、`phase`、`capability`、`confirmed:ConfirmedStream?`、`error`；next变化不修改submitted和confirmed |
| `ConfirmedStream` | 各自带来源的可空 `encodedWidth/Height, encoderTargetFps, encoderTargetBitrateKbps, decodedWidth/Height, encoderName, decoderName`；同attempt、时间、确认阶段。无host回执时对应字段为空 |
| `StreamChangeResult` | `SavedForNextStart(revision)`、`Unsupported(reason)`、未来的`Pending/Applied/Failed`。Saved不等于Applied；OperationAccepted/首帧也不能生成完整Applied |

平台接缝命名固定如下，S0只定义接口和默认不可用实现，平台任务实现：

```kotlin
interface StreamConfigurationPort {
    val streamConfiguration: StateFlow<StreamConfigurationState>
    suspend fun saveNextStart(value: StreamPreference): StreamChangeResult
    suspend fun changeCurrent(target: MediaTarget, value: StreamPreference): StreamChangeResult
}
// MediaPlatformPort增加可选getter，缺实现的平台仍可编译：
// val streamConfigurationPort: StreamConfigurationPort? get() = null
```

- 配置观察的`phase`固定为`Idle / Starting / Submitted / StreamingUnconfirmed / Confirmed / Failed / Closed`，不替换原媒体MediaPhase。start冻结副本时Starting，收到OperationAccepted时Submitted，首帧时StreamingUnconfirmed，完整S1证据齐备才Confirmed；v1阶段允许始终没有完整confirmed。saveNextStart只改next，活动Unsupported保持原phase与当前流；真正启动失败记录Failed，完整回收后Closed。
- `saveNextStart` 只保存经结构校验的下次偏好。没有可信offer时不是“能力已支持”；建立连接后做精确交集。`start` 创建owner时、第一次await之前冻结submitted；之后更改next只影响下一次。失败不偷偷降档重连。
- `changeCurrent` 在351/352首阶段总是返回Unsupported，保持当前媒体不变；此预期结果不能送入 `MediaStore.control` 的通用异常→stop路径。
- `StreamConfigurationStore.kt`（新增）统一收集可选port状态、处理下次偏好及错误。`MediaStore.kt`、`MediaPlatformPort.kt`、`MediaState.kt`仅父集成接线。
- S0统一维护有限候选模式目录：先720p30，追加720p60/90/120/144必须有当前host和本机decoder相应证据。不能因为列表里写了120就启用。原生v1 envelope逐条匹配，禁止把不同条目的最大值混合；新host要保证向v1投影的包络不会启用未验证的产品候选，有洞则保守缩小，完整精确矩阵留S1。
- 初期共享可配置网络预算为2000–20000kbps这一**产品策略**，平台还需按实际可接受范围缩小；8000默认，高清=8000、超清=14000。原画30000超出首阶段Android策略，应显示不可用并给具体原因；不得把30000静默映射成20000。自动=默认策略，无动态带宽算法时不能展示ABR已启用。这些新映射须在S0提交中明确，不照抄原型随机倍率。
- Mbps只在UI边界×1000一次；序列化全链kbps，MediaCodec最后×1000为bps。`requestedBudgetKbps`、`encoderTargetBitrateKbps`、`measuredBitrateMbps`三者独立。
- UI公共接线：`ui/integration/UiRemoteProjection.kt`、`UiActions.kt`、`UiFormalRemoteMount.kt`、`ui/session/RemoteSessionContract.kt`、`RemoteSessionModels.kt`、`RemoteControlCenter.kt`、`RemoteOperationPanel.kt`均属S0/父集成。用单一能力目录生成两端FPS项并包含120候选；未确认值显示“待确认”。连接前设置及显式“下次连接”编辑可用，当前会话`setQuality/setFps/setBitrate`在S1前保持无即时应用能力。
- `RemoteStatistics.framesPerSecond`继续来自当前target的呈现计数/单调时钟，不能用confirmed.encoderTargetFps代替；停止/旧target/迟到revision不回填。

S0验收：默认序列化逐字段不变；30/60/90/120/144过滤、不同分辨率能力不能拼接；14Mbps=14000kbps；过限失败；next/submitted/confirmed隔离；旧target/迟到回调丢弃；活动Unsupported不停止现有流。共同测试由父集成在 `W/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/StreamConfigurationTest.kt` 和 `W/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteStreamConfigurationTest.kt` 实现并仅云端执行。

## 8. S1 / S2：为完整目标补齐的具体合同

### S1：同批准restart与确认值（父集成独占，先决范围变更）

建议新动作 `media.stream.change` 和 `media.stream.status` 使用独立版本化payload，至少带 schema版本、MediaTarget、requestId、expectedStreamRevision、StreamOptions。不得给v1 MediaSnapshot/Statistics偷偷加字段。双方认证控制流新增具名的prepare/ready/commit/result交易，包含wireMediaId、授权generation、requestId、streamRevision和精确参数；对旧端明确Unsupported。

状态顺序：Stable → Validating → PeerPrepared → Draining → Starting → AwaitingConfirmedFrame → Applied；失败返回具名阶段/原因，停止/撤销优先。保持真实授权guard、route lease、CaptureId、呈现SurfaceId；使用新的流级取消源及回调revision，不重置已cancelled对象，不把流revision混用为授权generation。先ReleaseAll并join旧client，再创建native client/sink并走真实launch/resume；对端只在匹配requestId、旧streamRevision、有效租约和有界期限内把预期disconnect视为重配，其他断线仍完整stop。失败若旧编码器已释放，报告流中断并统一回收；不宣称旧流自动恢复。

S1核心写集由父集成先规划：`engine/core/src/media_manager/{requests,state,operations,worker,control,control_reader,events}.rs`、相关control/Tailnet消息与FFI方法、`engine/media-api`生成器/schema/模型、共同契约测试。`engine/media-client`和冻结sink布局应优先复用；只有确需新增底层方法时另列解冻，不默认重写。Windows host针对预期disconnect的改动由351在S1落地后消费，Android内部重配由352消费，不同时改公共文件。

Applied至少需要同交易的host“实际session配置成功”回执、实际decoder输出尺寸，以及新流首帧呈现；FPS的配置采用值和实测速率分开。host编码目标码率不得由client预算反推。停止时仍执行原完整撤销，route/授权不可因提供restart而变成可复活。

### S2：Windows精确模式probe（父集成先落实上游/构建边界）

现有受控Sunshine没有任意tuple probe请求或确认事件。最小可信方案是对固定738edb6增加**受控集成胶水**：复用现有 `validate_config`，针对有限产品模式逐项尝试真实编码设备/session和IDR，输出带probe id、tuple、选中backend和成功/失败的结构化结果；实际capture中成功创建encoder session后另发stream配置确认。基础upstream文件仍从固定归档取，改动体现在显式patch，并更新integration/hash/来源门禁。不能仅解析Creating日志或用独立FFmpeg能力替代Sunshine。

该方案需要解开 `engine/host/windows/upstream/*`、stage构建/来源hash等冻结范围，350/351当前均无此写权。父集成可先另行实现S2，提供精确文件、接口、版本、提交和云端证据后再派351的HFR阶段；若继续冻结，351保持720p30真实能力与可配置码率，把120/144清楚列为能力探测阻断。

探测结果按实际输出/adapter、driver、encoder和本进程实例失效；launch重新probe改变backend时须重新确认，不复用启动时的hardware/tuple承诺。有限模式整体存储，不能把最大宽高/FPS拼成未测组合。编码初始化成功只允许标“可请求”，实际120吞吐仍走第10节。

## 9. 351/352 的互斥分工与交付顺序

1. 父集成先S0，共同源码/公共UI/公共测试单一owner；344写集未交还时不抢写。将S0提交SHA明确写入派发说明。
2. 从包含S0的同一dev分别创建 `R/.temp/agent-worktrees/oreach-351-windows-stream-config`（`codex/windows-stream-config`）和 `R/.temp/agent-worktrees/oreach-352-android-stream-config`（`codex/android-stream-config`）。各任务书列精确写集、测试、受限提交；不以350分析分支做源码提交。
3. 351独占Windows壳、Windows sink/装配和Windows host自有逻辑；352独占Android壳、Android host/client胶水及Android几何。共享app/core/media-api/media-client、锁、vendor、patch、workflow全部排除。
4. 两平台先交启动配置及错误/默认回归；父集成负责云端workflow新测试名单、来源门禁以及整合，不让两平台同时修改workflow或shared-ui-contract。
5. S1/S2分别提交审阅后，才派发后续动态切换/Windows120阶段。任务351/352要求遇到缺依赖列出具体阻断，不自行造同名接口、复制共享模型或改冻结文件。
6. 报告区分源码完成、云端功能通过、模式配置接受、真实120吞吐通过；不同层级不互相替代。

## 10. 云端验证与当前可用资源

### 10.1 本轮重新核实的资源

- GitHub REST确认 `chenming0v0/Chenova-Oreach` owner.type=`User`、default_branch=`main`；`GET /repos/chenming0v0/Chenova-Oreach/actions/runners` 返回 `total_count=0`，保存在 `T/350-runners.json`。这只枚举该接口可见的已登记self-hosted，不代表标准hosted池不存在。
- 当前W的 `.github/workflows/media-control2.yml:367/1335` 使用windows-2022；Android为ubuntu-24.04上的API34 x86_64模拟器，876行固定`c2.android.avc.decoder`，双AVD为SwiftShader。没有已接通的GPU runner/group或Android真机入口。
- 294报告中的旧同session证据：Windows软件30FPS；标准Windows2022/2025 VDD在testsigning预检拒绝安装。该历史结论按其run/SHA保留，本轮未重新执行设备测试；338自动host编码器已替代294描述的生产强制软件编码，但Windows客户端强制软件仍存在。
- 当前没有已授权组织GPU larger runner、相应计费/仓库访问、WDDM和可捕获≥120Hz桌面证据，也没有云机房Android≥120Hz硬编/硬解真机。合规VDD还缺原生满足启动策略的真实GitHub-hosted环境；不降低签名、testsigning门禁。

### 10.2 普通hosted即可验证的内容

| 场景 | 云端入口 / 要求 | 可交付证据 |
|---|---|---|
| 共享配置及v1序列化 | Shared UI公共测试、双平台测试；不修改默认payload | 候选交集、单位、保存/请求/确认隔离、Unsupported不杀流、旧target拒绝 |
| Windows启动/错误 | `tests/media/windows-host/run_lifecycle.py`、`lifecycle.rs`、`host_harness.rs`；正式platform测试 | 自动选择实际software fallback；真实配对/可信offer；720p30下不同网络预算；越限拒绝；cancel/端口冲突/子进程退出/join |
| Windows客户端 | `engine/ffi/src/assembly/windows.rs` AUTO配置，原renderer、B-frame reorder回归 | AUTO在无硬件环境实际回退；同session decoder选择、真实首帧、音量/输入/窗口/PiP相关平台行为 |
| Android首次配置 | 新 instrumentation沿ProductionHostDeviceHarness、FormalMediaHost/ClientTest、HostSystemTests入口 | 同CaptureId、VD实例及唯一create计数；不同预算/设备真实支持的mode；失败无假Applied；系统onStop与重配竞争；旧Intent二次create拒绝 |
| Android输入 | DisplayInputGeometryTest、实际点击反馈、旋转/黑边/部分捕获 | video/capture/display三套尺寸和revision同步；边缘/黑边/拖动释放/迟到事件验证 |
| stop→新批准→重连 | 原双端host-pair及Windows完整live | 旧lease确实失效，完整Closed/join后新会话重新授权；Android重新consent。不是同批准restart |
| 生效观察 | 当前确认字段不足时保持null；S1后真实host/decoder回执 | 否定用例：HTTP成功但encoder失败、setup参数与实际视频不同、旧revision回执不能Applied |

普通hosted只在设备实际允许的模式跑正例，120/144无能力时跑拒绝用例。不能硬改模拟器声明让120必过。新增测试类须由父集成加入现有必需名单并核验实际执行数/0 skip，不能只提交未被CI调用的测试。

### 10.3 真实120/144验收合同

- 固定同一候选SHA、producer来源、包/锁/hash和run/attempt。每段证据带sessionId、wireMediaId、授权generation、streamRevision、host/client模式及具体encoder/decoder实现。
- Windows：真实GPU和driver/adapter LUID、WDDM、Sunshine实际硬编session、Moonlight实际D3D11VA/DXVA2 context（AUTO请求不等于实际选中）、源和目标的活动显示模式/有理刷新率，真实可捕获桌面。VDD若使用，须实际枚举并回读目标120/144Hz且原安全门禁通过。
- Android：云端真机型号/SoC/API、当前Display.Mode/刷新率、当前Capture/VirtualDisplay、实际MediaCodec名和hardware/software属性、尺寸/率支持及实际format；温控/省电变化记录。Google API AVD、SwiftShader、软件codec只作功能回归。
- 同一正式网络session跑捕获→编码→传输→解码→呈现，使用按源vblank产生的唯一可视帧标识，区分源内容更新和重复送出的相同画面。跨机器时钟不直接相减；速率分别用本机单调时钟，身份按帧标识关联。
- 两轮，每轮30秒，预先固定首帧后3秒预热及后续12秒观测窗口；逐帧记录源更新、编码AU/PTS、接收/解码/呈现身份及单调时间，附逐秒与滑动10秒速率、p50/p95/p99间隔、队列积压/丢帧、音频与输入结果。不能事后挑一小段补绿。
- 120目标按实际速率报告；120.000配置和119.88Hz实测分开。若验收口径为持续至少120，119.88不能四舍五入记120；144单独测，120成功不外推144。
- `FramePresented`/Present成功是渲染器提交证据；显示侧无丢帧还需DWM/PresentMon或Android SurfaceFlinger/FrameTimeline等同session trace。Android当前decoded事件在onRendered补发（MoonlightRenderer:106），不能用其时间差宣称独立解码延迟；现有host.frames_received编码计数也不是源新帧计数。
- 当前快照没有实际网络bitrate/FPS所有阶段时钟；通过云端诊断记录补足，并与业务回执分开。静态检查、编译绿色、软件截图、文件解码120FPS各自不能关闭整个网络session的120验收。

## 11. 本轮验证、交付与待实施项

- `T/350-verify-sources.py`：重验Sunshine、moonlight-common-c `b618ef2`、moonlight-embedded `33142e5` 三个归档与正式lock；Sunshine八文件与338源码字节一致，common-c含VideoStream.c在内四文件及embedded client.c已由归档取出核验；官方AOSP API34三份源保存hash。结果 `T/350-source-evidence.json`。
- `T/350-static-contract.py`：34项源码存在性/顺序/常量/接口边界检查通过；9项明确标为proposed_contract_model的判定样例通过，包括能力不可拼接、144不可由120推导、Stop后授权不可复用、下次偏好不改当前值、Mbps换算。结果 `T/350-static-contract-results.json`。这些未执行Rust/Java/媒体。
- `T/350-runners.json`：本次只读资源查询；历史设备证据引用 `R/control2/reports/294-120fps-hardware-runner-feasibility.md`，未伪装成本轮硬件实测。
- 交付文件：本报告、351 Windows启动配置任务书、352 Android协商配置任务书。两任务书给出S0依赖、精确函数/写集、执行顺序、测试、CLOUD-ONLY与限定commit规则；父集成审核后派发，本轮不派发。
- 最终交付检查 `T/350-verify-delivery.py` / `T/350-delivery-check.json`：351列12条、352列28条允许文件，交集为空；现有路径/新增标记、17处取证文件引用、三文档UTF-8/LF/无BOM/尾空白和代码围栏通过；分析工作树仍固定71a4df2且暂存区/工作区干净。父仓并行任务新增内容未纳入本轮写集，未做任何提交。

完成的是实施边界和可执行合同。S0共享源码、351/352源码、S1动态重启/回执、S2 Windows高帧率probe以及真实120/144云端验收均为后续工作，不能标为本轮已经实现。
