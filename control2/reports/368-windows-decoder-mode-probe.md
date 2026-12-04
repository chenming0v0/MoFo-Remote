# 368：Windows Moonlight 候选模式探测与高帧率闸门

## 修改前记录

- 独占 owner：本会话 `codex-908cb019`；不派生或联系代理。
- 父仓 R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`，开始 HEAD `044a870c6c9ac1bb2992b11555ee3f12f0a4843a`；父仓只写本报告。
- Oreach 实施基线：`b0ebf9d3051b31efcaab4696a283404e31cb0b67`，包含 351 整合 `cdb69751a86877b93757032d71474b80ee84e8e5` 与 367 测试接线。
- 指定工作树 W：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-368-decoder-modes`；分支 `codex/windows-decoder-mode-probe`，从上述固定基线新建。
- 只读原型：`C:/Users/HEI/Desktop/MoFo-Remote(3)`。临时脚本/证据 T：`C:/Users/HEI/.fastctx/world/conversations/codex-908cb019/scratch`。
- 已完整读取任务 368、CLOUD-ONLY、350/351/359 报告、351 任务及 S0 补充，并核对 HANDOFF 冻结段、STATE 最新段、真实 native/desktop/v1 JSON 源码及固定 Moonlight testOnly 路径。
- 主 Oreach 工作区/暂存区干净，`git diff --check` 通过；拟改既有源码 index/worktree 均 LF。本报告与新增文件使用 UTF-8/LF，保留既有行尾，不进行整仓转换。

## 方案（源码修改前落盘）

1. 将 native 能力中的单次强制软件 720p60 自检拆为小型 `mode_probe` 模块；在无 sink owner、独占 SDL 资源的工作线程，串行以正式同样的 VDS_AUTO/RS_AUTO、vsync/frame pacing 请求，探测 H264/8-bit/SDR 1280×720 的 30/60/90/120/144。每条保存完整 tuple、initialize 结果、实际选中 backend/hardware 和证据缺口；不拼接独立最大值。
2. 固定 Moonlight `a85f933ed0bcdefd47e70719a3b8d2f98b840897` 的 `ffmpeg.cpp:497` 仅保存 FPS；710–734 的 pacer/decoder thread 被 TestFrameOnly 跳过；`ffmpeg_videosamples.cpp:6` 样本固定720p60。因此执行任务18行的备用路径：提供可运行的真实 AUTO 探测与诊断，但所有高档保持禁用，不生成 ConfigureAccepted 或吞吐结论。
3. 隐藏窗口仅属于本次探测；保留真实 renderer 初始化，decoder 作用域在 window/SDL 之前退出。已有 SDL video/events/audio 占用时不重入；沿原 `owners_mutex` 排除 sink create/destroy 并发。恢复 FFmpeg 日志和 SDL renderer hint，避免原全局状态残留；异常清空本轮能力，不复用旧成功。
4. 缓存只存在本进程。活动时仅返回缓存并安排下一次 idle 刷新；idle 用显示设备/输出配置身份及5秒有效期失效，环境变化前后不一致则不发布成功。长度查询/读取复用同快照；真实启动仍执行原 initialize。
5. v1 schema/导出不增加字段：使用固定 implementation 来源版本 `moonlight-ffmpeg-h264-auto-sample-v1`，只发布单条1280×720@30默认包络，基线失败则无 codec。该来源明确是样本/资源探测而非 FPS 配置接受。逐候选诊断通过本机 SDL 日志输出，不塞进 implementation 字符串或冻结统计结构。hardware 仅在成功实例调用上游 isHardwareAccelerated() 后记录。
6. WindowsStreamCapabilities 严格识别新来源的完整默认包络，对不完整、改大的新来源记录拒绝；旧 moonlight-ffmpeg-h264/INT_MAX 仍只允许原默认30；其它来源不因有限 max_fps 获得精确证据。可信 host offer 仍逐条联合匹配。
7. 增补 Kotlin 候选/来源/错误与生命周期回归源码；新增 Python 纯静态来源门禁及临时候选/缓存/资源模型复现。更新两个既有 native 来源检查中的过时 INT_MAX 要求，保持原默认/stop/回收断言。云端运行入口和真实逐候选/首帧/stop验收要求写入本报告，本机只运行 Python 静态/mock。
8. 人工复核 diff、上游hash、冻结边界与 LF；仅在 W 精确路径提交，英文前缀+中文专业标题/正文。报告最终列 SHA、修改文件、静态结果、云端待执行以及解锁高档所需最小接口。

## 拟改写集

以下路径相对 W；仅提交实际需要的文件：

- `engine/client/windows/native/capabilities.cpp`、必要时 `capabilities.h`
- `engine/client/windows/native/mode_probe.h`、`mode_probe.cpp`（新增）
- `engine/client/windows/CMakeLists.txt`（仅源注册）
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamCapabilities.kt`
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfigurationTest.kt`
- `tests/media/windows-client/test_mode_probe.py`（新增纯静态/来源检查；必要辅助模块同目录）
- `tests/media/windows-client/check_moonlight.py`（仅将原 INT_MAX 来源断言接到新真实合同，避免正式门禁继续要求旧实现）
- `tests/media/windows-host/test_stream_config.py`（替换旧客户端 INT_MAX 固定断言，保留默认/停止/回收及 host 合同）

不改 host/Sunshine、input/window/PiP、worker、共同domain/UI、workflow、media-api v1、冻结C sink布局/签名、engine/media-client、Moonlight vendor算法与来源锁。无推送/dispatch/取消、无本机编译/媒体运行。

## 新字段 / 导出边界

本轮无需新 C 导出或 v1 字段。新增 C++ 私有 tuple 与样本结果只用于能力投影及日志。由于现有 testOnly 不验证 FPS，本版本来源严格限制默认30。未来若需启用高档，须由主集成先确认真实 FPS 配置接受接缝及新来源版本；本版本不得仅抬 max_fps。


## 实现结果与源码位置

本轮按任务第18行交付真实可达的受控探测接缝和诊断。固定上游没有 FPS 配置接受检查，因此没有启用60/90/120/144。默认30在 AUTO 样本/资源探测成功时保持可用；失败返回具体原因，正式启动保留原二次 initialize 和软件回退。

| W 内文件 / 位置 | 行为 |
| --- | --- |
| `engine/client/windows/native/mode_probe.h:9` | 固定来源版本及五个完整 tuple；每条保存 initialized、实际 hardware/backend、失败或证据缺口。没有独立 width/height/fps 最大值拼接。 |
| `engine/client/windows/native/mode_probe.cpp:36` | 每个候选新建上游 `FFmpegVideoDecoder(true)`，请求 VDS_AUTO/RS_AUTO、vsync/frame pacing；实例退出后才探测下一条。成功仅记录 `fps_not_validated_by_test_only`。 |
| 同文件 `probe_decoder_modes:81` | SDL 被占用直接拒绝；本线程创建/销毁隐藏窗口与 SDL。decoder、window、video subsystem 按嵌套作用域依次释放；Opus/audio 同样回收。恢复 FFmpeg 日志级别和 SDL renderer hint 的有效值。 |
| 同文件 `decoder_probe_environment:112` | idle 查询桌面名称、显示设备/monitor身份、位置、分辨率、刷新率、位深和旋转，发现变化使快照失效；无可确认输出时返回不可用。 |
| `engine/client/windows/native/capabilities.cpp:17` | 原 owners_mutex 继续覆盖整个查询。idle 在输出身份变化、5秒到期或上次活动读取后刷新；探测前后输出变化则拒绝发布。失败无条件替换旧成功。active 只使用缓存，并标记下次 idle 刷新，不调用 Win32输出查询、SDL、decoder或日志。 |
| 同文件 `capabilities:48` | 可用时只发布 H264/8-bit/SDR 1280×720@30；不可用时 `codecs=[]`，reason含具体失败。hardware取默认30成功实例的上游实际选择；音频、input、max_sessions等v1结构保留。 |
| `desktopApp/.../WindowsStreamCapabilities.kt:13` | 继续消费本次本进程 media.capabilities 与可信 host offer。新来源必须精确符合默认包络，缺字段/抬上限/错误codec或位深/HDR都拒绝；旧来源仍只接受默认30，任意外来有限max_fps不构成高档证据。 |
| 同文件 `unavailableReason:51` | 桌面输出变化、资源忙、初始化失败、探测异常及没有空闲快照映射为具体中文原因。 |
| `tests/media/windows-client/check_mode_probe.py` | 纯来源检查及已有云端日志检查；检查五条tuple、实际初始化结果/后端、证据层级及保守投影。通过原check_moonlight接入既有source gate。 |

没有增加 C 导出、media-api字段或更改 vendor。新增能力 implementation 仅为来源版本；逐候选对象留在 native 缓存与 `OREACH_DECODER_MODE_PROBE` 日志中。每条日志含 process_id、进程内递增probe_id、单调时间、五条实际结果及 `fps_configure_accepted=false`。

### v1 与缓存固定合同

- 新来源 `moonlight-ffmpeg-h264-auto-sample-v1` 只能产生单条 `(h264,1280,720,30,[8],hdr=false)`；不得在同版本下抬max_fps或分辨率。hardware随实际选择变化，不作为解锁帧率的依据。
- 该来源仍映射 `LegacyOfferEnvelope`。本次实际尝试每个FPS入参，但没有目标FPS被完整配置接受的证据；不标记 `ConfigureAccepted`。默认30延用已有产品合同，并由真实启动复检。
- 只有从本进程受控 native 查询获得的 local JSON进入此路径；名字不是远端可信标记，也不是防篡改认证。host记录继续由 checkedHostOffer和原Rust可信offer逐条校验，不解释为客户端probe来源。
- 旧 `moonlight-ffmpeg-h264` 的INT_MAX或有限包络仍只允许默认30；空记录、错误来源、旧probe版本、只有高档记录无法补齐默认。即使所有五条样本成功，本版本也只发布30，所以候选有洞不会放行未验证项。
- 快照不落盘、不跨进程复用。5秒是重查上界；显示设备/monitor/config变化在下一次idle读取立即触发重查。没有系统设备变更事件订阅或实时driver generation观察，同ID驱动重置/环境选项变更由5秒重查及真实启动initialize兜底。
- 活动时不查询设备以免扰动流；读到的是旧快照，下一次idle强制刷新。原ABI不携带目标HWND/输出身份，隐藏探测窗口选中的输出不能代表未来任意窗口的GPU，正式启动/窗口变化仍复用原initialize/reset逻辑。本轮没有发布高档，不能将快照解释成GPU性能保证。

## 固定上游确切证据

固定 revision `a85f933ed0bcdefd47e70719a3b8d2f98b840897`。复用 R 下 `.temp/media-plan36/moonlight-qt-a85f933ed0bcdefd47e70719a3b8d2f98b840897.tar.gz`，SHA256 `71a912104daf4c9a35ec85dfb40f0af215051d9c229f4cb0d3d45fc35a405cc7`；36个vendor文件、5个shader、冻结ABI hash与现有manifest一致。

以下路径相对 W 的 `engine/client/windows/vendor/moonlight-qt/`：

| 上游文件 / 行 | 已核实内容 |
| --- | --- |
| `app/streaming/video/ffmpeg_videosamples.cpp:6` | 内置H264样本固定720p60。Python直接解析390字节AU的SPS：profile_idc=100、level_idc=32、8-bit、1参考帧、1280×720；num_units_in_tick=1000、time_scale=120000、fixed_frame_rate_flag=1，时序为60FPS。AU SHA256 `88574f0944de7261ceefe37cf35ad16be975f61264ff8ff542b5116f0bbd9ede`。此为源码比特解析，不是媒体执行。 |
| `app/streaming/video/ffmpeg.cpp:494` | 保存请求宽高和 `m_StreamFps=params->frameRate`。535–539设置codec尺寸和90kHz packet时基，没有按候选FPS配置/验证codec framerate。 |
| 同文件 `579`、`593–699` | 真实avcodec_open2、发送固定样本、至多5次接收重试、调用testRenderFrame。测试的是同一份样本，未按30/90/120/144生成输入。 |
| 同文件 `710–734`、`1194–1202` | testOnly选择TestFrameOnly并直接返回；Pacer::initialize及真实pull decoder线程在非TestFrameOnly分支，候选FPS没有经过真实pacer配置路径。 |
| 同文件 `256–306` | 析构reset先join decoder线程、销毁pacer，再free codec context，最后前后端renderer。本轮decoder作用域在隐藏窗口之前结束；异常栈展开同样释放自有资源。 |
| 同文件 `1622–1753` | AUTO先尝试上游硬件路径，再按原逻辑尝试软件。没有更改选择算法或强制指定软件decoder。 |
| `app/streaming/video/ffmpeg-renderers/sdlvid.cpp:145–215` | `DECODER_PARAMETERS.testOnly=true`会跳过renderer创建与Pump/Flush；本轮使用false以创建真实SDL renderer，前置SDL独占检查保证上游清理的事件仅属于本次探测。 |
| 同文件 `600–635`；`renderer.h:215–222` | SDL testRenderFrame检查像素格式/必要的硬件copyback；默认testRenderFrame直接true。没有持续present、vsync或FPS吞吐测试。 |
| `ffmpeg-renderers/d3d11va.cpp:469–701`、`704–706` | 实际创建device/swapchain/render resources及AVHWDeviceContext，prepareDecoderContext绑定该硬件context。 |
| `ffmpeg-renderers/dxva2.cpp:77–124`、`571–605` | 实际DXVA2设备/硬件context和renderer初始化。 |
| `app/streaming/video/ffmpeg.cpp:62–65` | isHardwareAccelerated读取成功选择的hwConfig或选中codec的HARDWARE capability；本轮只有initialize成功后读取。 |

上游Session compat的OverlayManager不保存renderer引用，Pacer路径未运行，probe不创建MoonlightBridge或设置正式observerWindow。SDL软件renderer内部仍会访问Session::get()->flushWindowEvents，但运行时其SDL video/events全由probe线程创建；已有任意相关SDL子系统则不进入。

## 验证结果与证据文件

证据根 T 为修改前记录的本会话scratch。完整命令、stdout/stderr与hash在 `T/368-final-checks.py`、`T/368-final-checks.json`及各日志。

| 检查 | 结果 |
| --- | --- |
| `tests/media/windows-client/test_mode_probe.py` | 9项通过：来源接线、全部样本成功仍非FPS证据、缺项/重复/顺序、旧来源/抬上限、伪造配置接受、候选有洞、默认失败、输出失效、hardware/software证据。均为静态/Python mock。 |
| `tests/media/windows-host/test_stream_config.py` | 8项通过；原冻结偏好、可信offer、AUTO、默认、首帧、停止回收断言保留，仅迁移旧客户端INT_MAX来源要求。 |
| `tests/media/windows-client/check_moonlight.py --archive ...` | 固定归档、36 vendor、5 shader、9 pull函数、源接线通过。 |
| `tests/media/windows-client/check_static.py --dependency-path ...` | UTF-8/LF、ABI导出与57个既有/新增C/C++/Rust/Kotlin文件语法通过；新增两份shared Kotlin另由tree-sitter直接解析通过。语法解析不替代编译/类型检查。 |
| `tests/media/windows-host/check_static.py`、`engine/ci/check_static.py` | 既有host静态门禁通过；engine 407文件通过。 |
| `T/368-static-review.py` / `.json` | 10个文件精确写集、hash/LF/语法；SPS比特解析；18类错误包络；32种候选初始化组合；9步缓存模型；10种内存源码变体全部拒绝；18个关键冻结文件与基线逐字节一致。 |
| 正式 `windows_platform_tests.expected_tests` | 发现全desktop 75项，本类21项，原15项保留、新增6项；367已接入本类，全源码枚举会拒绝新增用例缺项或skip。这里是发现检查，不是JUnit实际运行。 |

临时缓存模型覆盖：长度/读取复用、TTL到期、输出身份变化、活动期间完全不调用环境/probe、活动后idle强制刷新、probe失败替换旧成功、probe期间输出变化拒绝发布。静态反例覆盖AUTO退回强制软件、跳过真实renderer、伪造hardware、移除SDL占用闸门、active重新probe、仅成功才更新缓存、抬max_fps、移除输出变化校验、删除默认/包络校验。

新增Kotlin方法：

- currentAutoSampleSourceAllowsOnlyDefaultAndNeverClaimsConfigureAccepted
- currentSourceRejectsInflatedIncompleteAndUnsupportedEnvelopes
- missingOldAndForeignProbeSourcesCannotSupplyCandidateEvidence
- sampleCandidateHolesAndLaterSuccessCannotEnableHighModes
- failedAutoProbeReplacesOldSuccessAndHighRejectionNeverStartsNative
- nativeProbeFailureExplainsWhyCurrentCapabilitiesWereInvalidated

## 云端执行入口及尚待运行的事实

本任务禁止dispatch，以下交主集成用本提交构建出的同源producer执行。本轮没有真实运行数据；不能将Python样例日志计入云端AUTO软件回退结果。

1. 保留当前正式Windows构建/`:desktopApp:test`与367 gate，核验本类21项、0失败/skip，完整desktop清单75项按原规则验收。定向入口：`./gradlew :desktopApp:test --tests '*WindowsStreamConfigurationTest'`。新Python测试可用 `python -B tests/media/windows-client/test_mode_probe.py`；源码gate已由原check_moonlight调用新verify_sources，无workflow改动。
2. 真正Windows云端运行现有 `abi_loader.exe <同源oreach_windows_media.dll绝对路径>`，保存stdout能力JSON与stderr完整日志；该入口通过真实capabilities导出触发全部候选。无硬解云机上用 `python -B tests/media/windows-client/check_mode_probe.py --log <实际日志> --require-software` 验证五条AUTO initialize成功、实际backend=SDL/hardware=false、每条FPS配置接受仍false、发布仅30。GPU机不要使用require-software，按实际选中后端记录。
3. 用现有 `tests/media/windows-client/run_cloud.py --build <云端目录> --prefix <同源依赖> --hardware` 进入AUTO的两轮renderer/首帧/stop/reorder回归。该参数最终将sink hardware请求置1，表示AUTO，不能仅凭参数或smoke摘要认定硬解/软件后端。真实session须额外保存事件8的decoder_name与同session帧；既有smoke事件日志未保存statistics payload。
4. 正式Windows应用351的装配已AUTO，按351/350执行默认720p30两轮真实配对/首帧、默认静音/音量、停止join、新批准重连。旧 `live_sinks.py:108` 仍传0强制软件，因此单独运行原run_live_cloud不能作为AUTO回退证据；此处归365/主集成范围，本轮没有改写。
5. 原生真实补验：同进程idle连续查询应只有同一个probe_id；持有活动owner期间重复查询，不能出现新probe日志、窗口/SDL事件清理或decoder重建，现有帧/输入继续；完整stop/cleanup/destroy后再读产生下一代probe。idle修改输出/断开monitor后重查；探测中输出变化或初始化失败要得到不可用及空codec；长度调用/读取不保留过期成功。当前提交提供来源检查、缓存mock及可观测probe_id，活动窗口和设备副作用仍需云端实际验证。
6. 本版本不发布HEVC、10-bit、HDR或高于720p的能力，应用配置目录拒绝非720p和60/90/120/144；高host offer不能绕过客户端闸门。保留现有B-frame身份、renderer、host端口/PID/取消/子进程/证书与清理回归。
7. GPU硬解与真实持续120/144按350第10节：同候选、同session、真实GPU/活动显示、源新帧→编码→网络→解码→呈现、两轮固定观测窗口。当前只有样本/资源探测入口，不提供这些性能证据。

## 高档解锁所需最小接口

本轮真实缺口位于固定 `FFmpegVideoDecoder::completeInitialization` 的 TestFrameOnly早退。仅新增日志字段、重复固定720p60样本或把返回true改名为ConfigureAccepted都不能关闭缺口。

后续须主集成审核一个受控的“配置探测”入口：复用同一上游选择、renderer、真实Pacer初始化路径，在独占/无活动媒体环境下接受完整tuple，明确拆开“完成目标配置”与“启动依赖已建立common-c连接的pull线程”，提供确定的成功/失败与清理结果；必要时使用与目标tuple相符且来源锁定的码流或同session真实流复核。不能直接在空连接上开启上游pull线程，也不另写pacer或解码算法。此接缝涉及当前冻结上游初始化边界，本轮未擅自实现。

接口确认并有逐候选真实证据后，才可设计新的来源版本或受审schema，按从30开始连续通过的候选上限投影，遇洞截断。实际吞吐仍独立验收。当前版本保留30且拒绝高档是执行任务备用路径后的明确交付状态。


## 最终提交与交付清单

- 完整提交：`ed1cc4bb1dfd77535b9ddf042530163b54b98fc5`；父提交：`b0ebf9d3051b31efcaab4696a283404e31cb0b67`。
- 分支：`codex/windows-decoder-mode-probe`；工作树为修改前记录的 W，提交后工作区/暂存区干净。
- 标题：`feat: 添加 Windows 解码候选探测与证据闸门`。10文件、643行新增、61行删除，逐路径暂存并以 `git commit --only -- <10个明确路径>` 提交。
- 提交内容hash与最终静态审查逐项一致；完整diff `T/368-change.diff`；最终Git/文件核验 `T/368-final-state.json`。
- 父仓唯一交付为本报告，由主集成收录；没有提交父仓、整合dev、推送或触发云端，也未派生/联系代理。

实际提交路径（相对 W）：

1. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamCapabilities.kt`
2. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfigurationTest.kt`
3. `engine/client/windows/CMakeLists.txt`
4. `engine/client/windows/native/capabilities.cpp`
5. `engine/client/windows/native/mode_probe.cpp`
6. `engine/client/windows/native/mode_probe.h`
7. `tests/media/windows-client/check_mode_probe.py`
8. `tests/media/windows-client/check_moonlight.py`
9. `tests/media/windows-client/test_mode_probe.py`
10. `tests/media/windows-host/test_stream_config.py`

已完成限定范围内实现、静态/mock验证、来源审查、精确提交和报告。真实编译/Kotlin运行、云端AUTO逐候选与活动/stop回归尚待主集成；上游目标FPS配置接受接缝与持续120/144性能验收仍为明确未完成项。
