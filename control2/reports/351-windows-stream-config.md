# 351：Windows 启动流配置与自动解码

## 修改前记录

- 执行者与独占 owner：本会话 `codex-a5d978ee`，不派生或联系代理。
- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。
- S0_SHA 与实施基线：`14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4`；已核对本地 Oreach dev 及实际公共合同源码。
- 实施工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-351-windows-stream-config`，分支 `codex/windows-stream-config`，从固定 SHA 新建。创建前该目录不存在；创建后工作树与暂存区干净、base diff 为空、`git diff --check` 通过。
- 目标既有文件 `git ls-files --eol` 均为 index LF / worktree LF；编辑保持 UTF-8/LF，不作整文件换行转换。
- 已完整读取任务 351 及文末主代理补充、350 全文、338/327/330/294 报告、CLOUD-ONLY、HANDOFF 冻结段、STATE 最新段，以及 S0 四份配置源码和 MediaPlatformPort/MediaState/MediaStore。
- 已核对生产链：平台 start → 一次 takeover → Surface.ready → 授权 READY → 可信 offer → backend.start；Rust 再逐条核对可信 offer、decoder、Surface 与 route。media-client 在实际启动失败后沿原 cleanup 停止并释放 native/sinks。AUTO 已有完整接线，当前正式装配仍为 false。

## 实施方案（源码修改前落盘）

1. 平台只持有一个公共 StreamConfigurationOwner；客户端 start 在首次 withContext/await 前 begin，保存不可变 StreamStartAttempt。新增小模块连接冻结请求、能力、错误阶段与 owner，平台既有锁和 Application 启动任务继续管理资源。
2. 新增 WindowsStreamCapabilities，以同一 codec record 联合匹配 H.264/8-bit/SDR 的宽、高、FPS。本次可信 offer 与重新读取的本机 capabilities 绑定原 attempt；每个共享候选均保留 Host/Client 来源及拒绝原因。当前 Windows decoder 的 INT_MAX 是未知上限，仅开放已存在的默认 720p30 合同，高档等待精确模式证据，不能由软件 720p60 自检外推全部候选。
3. 已验证偏好交由 S0 StreamConfigurationPolicy.options 序列化，真实 start 使用冻结值。默认保持 720p30/8000，超清提交 14000kbps；音频按双方真实能力，播放初始音量仍为 0。预算与编码目标分开，未确认字段保持 null。
4. 真实 OperationAccepted 后 submitted，匹配原授权/target 的实际呈现后 streaming。停止、启动失败及迟到回调使用原 key；完整释放后才 closed，busy 保留可重试资源。当前流 changeCurrent 直接复用公共 owner 的 Unsupported，不触发媒体停止。
5. 正式 WindowsSinkOptions.prefer_d3d11va 改 true，经已有 WindowsSinks/Video::run 进入 VDS_AUTO，保留软件回退、native_input=false 和 initial_audio_volume=0。
6. 补充 Kotlin 配置/平台/序列化测试源码及 Python 来源/接线静态检查；本机只执行 Python 静态、文件/hash、Git。云端编译、Kotlin/Rust 执行、真实 Windows 两轮媒体与 GPU 证据由父集成安排。
7. 人工复核 diff 和实际错误/清理交错，限定路径提交，记录完整 SHA、工作树状态、云端入口及 S1/S2 阻断。

## 精确拟改写集

以下路径均相对上述实施工作树，实际提交仅取需要修改的文件：

- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaBackend.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPort.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfiguration.kt`（新增）
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamCapabilities.kt`（新增）
- `engine/ffi/src/assembly/windows.rs`（只改 sink options 装配）
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfigurationTest.kt`（新增）
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPortTest.kt`
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaMappingTest.kt`
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaFixture.kt`
- `tests/media/windows-host/test_stream_config.py`（新增）
- `tests/media/windows-host/README.md`
- `engine/host/windows/README.md`

父仓仅写本报告；临时检查脚本和证据仅写 `C:/Users/HEI/.fastctx/world/conversations/codex-a5d978ee/scratch`。不推送、dispatch、合并或发布。公共源码、host max_fps/config、native sink、vendor/ABI/锁与 workflow 均维持既定独占边界。

## 已实现行为与精确接线

以下均位于前述实施工作树：

| 文件 / 函数 | 实际行为 |
| --- | --- |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPort.kt:44` | 单个公共 `StreamConfigurationOwner` 作为 `streamConfigurationPort`，公共 Store 持续收集同一状态。 |
| 同文件 `start:90` / `startOwned:114` | 客户端 begin 位于首个 withContext 前；不可变 attempt 交 Application scope。调用者取消不丢弃原生迟到编号。可信 offer 到达后重新读取本机能力，停止检查后验证冻结偏好，再调用唯一的 backend.start。Host 不 begin 客户端配置。 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfiguration.kt:14` | 连接原 attempt/key、公共 capabilities 和 validateForStart；失败保留冻结偏好、阶段及原因。所有 submitted/streaming/failed/closed 都使用原 key，不读取最新 attempt 认领旧回调。 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamCapabilities.kt:10` / `matchingCodec:49` | 五个共享候选各有 Host/Client 记录、真实读取时刻、授权/attempt 来源和拒绝原因。同一条 H.264/8-bit codec 同时匹配宽高 FPS。来源标 LegacyOfferEnvelope，不冒充精确配置探测。 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaBackend.kt:83` | clientOptions 接收冻结偏好和真实音频交集，调用公共 JSON 构造器；default v1 全字段保持，超清真实提交 14000kbps，自定义预算不 clamp。 |
| `WindowsMediaPlatformPort.kt:195` / `present:267` | OperationAccepted 后且未停止才 submitted；匹配同授权和 target、实际 canPresent 才 streaming。运行错误进入 Failed，confirmed 始终没有伪造值。停止中迟到 Accepted 仍保留 target 用于 media.stop/join，但不回填配置 target/Submitted。 |
| `WindowsMediaPlatformPort.kt:230` | release 等待启动任务完成、原 native stop/join/release、Surface 注销/关闭全成功后才 closed；busy 时保留旧状态与资源，允许重试。Closed 清除确认态，并按 S0 保留请求/错误诊断。 |
| `engine/ffi/src/assembly/windows.rs:64` | 唯一 Rust 差异为 prefer_d3d11va=false→true；native_input=false、initial_audio_volume=0 保持。 |

当前配置修改直接使用公共 owner 的 `changeCurrent`：旧 target 返回目标失效，当前 target 返回不支持当前会话修改；两者均为 Unsupported，不经 MediaStore.control 的异常停止路径。显式 saveNextStart 原子增加 revision，旧 revision 拒绝覆盖新选择，活动 submitted/phase 不变。

Windows decoder 本轮仅接受真实可用、实现为 `moonlight-ffmpeg-h264` 且同一包络覆盖的默认 720p30。INT_MAX 和任意有限 max_fps 都不提供精确高模式证据；即使其他可信 host 声明高档，本机缺对应证据仍拒绝。当前 Windows host 上限继续 720p30。源显示尺寸仍仅用于原输入几何，不填实际编码尺寸。

## 原链与静态复核结果

临时证据根为 `C:/Users/HEI/.fastctx/world/conversations/codex-a5d978ee/scratch`。

| 检查 | 结果 / 证据 |
| --- | --- |
| 新增来源与接线检查 | `tests/media/windows-host/test_stream_config.py` 8 项通过；输出 `351-source-tests.txt`。验证冻结时机、同 owner、公共 JSON、真实 ClientStart、逐条能力、停止/回收、AUTO 和冻结原链。 |
| 反例检查 | `351-static-review.py` 对 8 类仅内存源码变体全部拒绝：退回默认参数、错误 begin、停止中回填、漏 closed、使用最新偏好、忽略精确模式证据、忽略 FPS 上限、恢复强制软件。未修改工作树去运行变体。 |
| 语法与文件规范 | 改动的 8 个 Kotlin 文件及 1 个 Rust 文件通过 Python tree-sitter；Python AST、12 文件 UTF-8/LF、无 BOM/尾空白、diff --check 通过。结果 `351-static-review.json`。不等同类型检查或执行 Kotlin/Rust。 |
| 实际源码参数复核 | 从基线旧 clientOptions 提取原 JSON，与当前公共 options 的键/表达式逐字段比较；stereo/muted 默认值一致，14000 仅改变 bitrate_kbps。记录于 `351-static-review.json.payloads_from_source`。 |
| 固定上游来源 | 复用 Sunshine 738edb6 归档并重新核验 SHA256 `c87d9ef6bf52c0948b510beed3db379d2dad7f3fcea1a4218b4b40079dfd66bb`；8 个参考源码摘要与350证据一致。RTSP 1219–1243 的网络预算归一和 video.cpp 3433–3450 的固定1080p60 probe 已核对。 |
| 原授权/输入/清理 | `351-review-boundaries.py` 精确比较 8 段原代码：interrupt、stopNative、音量/输入/全屏控制、detach/retire/shutdown、加载、输入发送、Surface ready/授权等待、源显示几何均与基线一致。 |
| 冻结文件 | 公共 S0、core/media-api/media-client、host lib/config、native sink/video/capabilities/vendor 与基线逐字节相同；Rust 装配仅一处布尔量变化。 |
| 既有来源检查 | Windows `test_encoder_selection.py` 8 项通过；`tests/media/windows-host/check_static.py` 通过，结果 `351-host-static.json`；`engine/ci/check_static.py` 405 文件通过。 |
| 云端测试发现 | 调用正式 `windows_platform_tests.expected_tests` 的纯源码枚举，发现全 desktop 69 项，其中新配置类15项；结果 `351-review-boundaries.json`。这里只证明入口发现，不是测试运行结果。 |

人工审查确认原 single takeover、同 Surface 注册、authorization 检查、音频交集、0音量、键鼠释放及完整清理行为保留。新增读取能力后有停止检查，避免能力等待结束后发起新 native start；迟到窗口失败回调按原平台 Owner 身份拒绝。

测试中的两处既有断言同步修正：默认立体声 fixture 支持音量控制，应断言 volumeAvailable=true 且 volume=0；虚拟显示器 ID 必须解析 JSON 的 display_id 再比较，原 contains 检查会被反斜杠转义破坏。后者已用 Python JSON 序列化复核：原子串不匹配、解码字段相等。业务音量与虚拟显示器选择未改。

## Kotlin 云端用例与入口

新增配置类：`io.github.chenming0v0.oreach.desktop.media.shared.WindowsStreamConfigurationTest`，15 项。覆盖默认双方来源及未确认状态、当前 host 拒绝60/90/120/144、720p120与1080p60不能拼接、codec/位深拒绝、INT_MAX/有限上限不代表精确证据、首次 dispatcher 前冻结、takeover/Surface/offer/capabilities/native 五处等待中保存、下一次新批准使用14000、旧授权/target/窗口回调不回填、活动 Unsupported 不停止、过限和旧 revision 拒绝、本机能力刷新、错误offer/native错误、取消、迟到Accepted、busy注销重试和入口失败回收。

配套 `SharedMediaMappingTest` 共7项（新增2项默认 v1/预算测试），`WindowsMediaPlatformPortTest` 共16项（新增1项本机无播放能力时静音）。本轮合计新增18项 Kotlin 测试源码。继续保留 `TailnetMediaPlatformPortTest` 2项、`WindowsRemoteSurfaceTest` 3项。

父集成在真正 Windows hosted 环境：

1. 构建同一候选的正式 native producer 和 Windows 应用，执行 `:desktopApp:test` 全部测试；实际 Kotlin 类型/运行与 Rust Windows 编译尚待此步骤。
2. 正式 `windows-control2.yml:187` 配置为运行全量测试，`scripts/release_media/windows_platform_tests.py:22` 从源码发现并在89–95行拒绝缺项/跳过。父集成仍应显式将新配置类列为必需类并核验15项、0失败、0跳过。
3. 局部 `tests/media/app/windows/run_cloud.py:34` 的 unit 过滤名单尚无新类，父集成须添加 `*WindowsStreamConfigurationTest`。本任务没有写公共脚本/workflow。
4. 定向诊断命令：`./gradlew :desktopApp:test --tests '*WindowsStreamConfigurationTest' --tests '*WindowsMediaPlatformPortTest' --tests '*SharedMediaMappingTest' --tests '*TailnetMediaPlatformPortTest' --tests '*WindowsRemoteSurfaceTest'`。正式最终验收仍执行完整任务及原有 JUnit 来源门禁。
5. 同候选默认720p30两轮真实配对、AUTO实际软件回退、解码/呈现、默认静音与音量、观看/控制、失焦ReleaseAll、stop/join和新批准重连；另一轮预算14000必须检查真实ClientStart参数。现有 `tests/media/windows-host/run_lifecycle.py --harness ... --install ... --output ...`、renderer、B-frame reorder 和 host端口/PID/取消/子进程/证书门槛继续运行。
6. 有实际 GPU 的云端才验硬解，保存同 session 的 AVHWDeviceContext 类型、adapter 和帧。AUTO=true、本机hardware字段或普通hosted软件成功均不作为硬解证据。

## S1 / S2 与实际交付状态

- 第一阶段源码已接通真实新连接配置、能力/错误状态和 AUTO 请求；当前默认仍为720p30，8000/14000是请求网络预算，远端实际编码目标保持未确认。编译与媒体运行待父集成云端验收。
- S1 尚缺 manager/双端认证控制的同批准 restart 交易、streamRevision/requestId 回执与有界预期断流处理。当前 changeCurrent 保持 Unsupported，不调用 stop→start 或复活租约。
- S2 尚缺固定 Sunshine 的受控精确 tuple probe、实际 encoder session 回执及受审核来源/集成变更；Windows client 同样缺 AUTO 对高模式的精确配置证据。本轮不提高 host max_fps，不移除 max_stream_resolution，不发布120/144支持。
- 实际120/144吞吐还缺合格云GPU/活动显示/源新帧→编码→网络→解码→呈现同session两轮证据，按350第10节验收；普通hosted功能绿色不能关闭此项。

本机执行始终为源码/文档、Git、Python 静态/JSON/文件/hash；没有运行编译器、Gradle、Rust/Cargo/rustfmt、Java、Node、Sunshine、Moonlight、媒体或 Windows 应用。

## 最终提交与交付文件

- 完整提交：`71849b4eed5865393133aa2ea08481173d27d5ea`。
- 标题：`feat: 接通 Windows 启动流配置与自动解码`；正文详细记录行为、静态验证和云端待验。
- 父提交与 S0_SHA：`14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4`。
- 分支：`codex/windows-stream-config`；工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-351-windows-stream-config`。
- 四个新文件逐路径暂存，使用 `git commit --only -- <12个明确路径>` 提交。共12文件、654行新增、28行删除，完整 diff 保存于 `scratch/351-change.diff`。
- 提交后工作树和暂存区均干净，无残留；提交路径与报告拟改写集完全一致，12文件内容 hash 与审查证据逐项相符。证据 `scratch/351-final-state.py` / `scratch/351-final-state.json`。
- 父仓唯一写入为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/351-windows-stream-config.md`，由父集成收录；未提交父仓、未推送或触发云端。

实际提交文件（相对上述工作树）：

1. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaBackend.kt`
2. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPort.kt`
3. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamCapabilities.kt`（新增）
4. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfiguration.kt`（新增）
5. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaFixture.kt`
6. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaMappingTest.kt`
7. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPortTest.kt`
8. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfigurationTest.kt`（新增）
9. `engine/ffi/src/assembly/windows.rs`
10. `engine/host/windows/README.md`
11. `tests/media/windows-host/README.md`
12. `tests/media/windows-host/test_stream_config.py`（新增）

第一阶段限定源码、静态审查、精确提交与报告已完成；真实编译、Kotlin运行及AUTO媒体回归待父集成云端，120/144和同批准动态修改保持上述明确阻断。
