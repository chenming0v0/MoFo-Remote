# 379：Moonlight 目标 FPS 真实配置接受接缝

## 修改前记录

- 独占 owner：本会话 `codex-1be744e2`；不派生或联系其他代理。
- 父仓 R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`，开始HEAD `781b489d39410e4680f85d90c1e55626cb18534d`；父仓唯一写入为本报告。
- 精确实施基线：`ed1cc4bb1dfd77535b9ddf042530163b54b98fc5`（368 原提交）。
- 指定工作树 W：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-379-real-config`；分支 `codex/moonlight-real-config-probe`。
- 只读原型：`C:/Users/HEI/Desktop/MoFo-Remote(3)`。临时脚本/证据 T：`C:/Users/HEI/.fastctx/world/conversations/codex-1be744e2/scratch`。
- 已全文读取任务379、CLOUD-ONLY、368/350/351报告及368任务；已核对固定 vendor 的 initialize/completeInitialization/reset/pull/Pacer、compat符号映射、正式 Video 和 renderer_smoke 的非testOnly调用链、正式 CMake 和静态检查入口。
- 368工作树基线干净，`git diff --check`通过；目标源码 index/worktree 均LF。本报告、新文件和源码修改保持UTF-8/LF，不转换无关文件。

## 源码修改前方案

1. 固定 Moonlight 的原版注释要求已连接 common-c，但本工程 compat/Limelight.h 将九个函数隔离为 oreach_ml_*，实际 wait/poll/wake/complete 由 MoonlightBridge 实现；Windows DLL不链接 common-c 网络实现。正式 Video 和 renderer_smoke 已使用该桥及 FFmpegVideoDecoder(false)。本次复用现有桥，不新增解码、渲染或Pacer算法，不修改vendor。
2. 每个候选先创建合法独占桥和非空私有事件接收器，再创建 FFmpegVideoDecoder(false)，传入完整 H264/8-bit/SDR 1280×720@30/60/90/120/144、VDS_AUTO/RS_AUTO、vsync/frame pacing。Pacer::initialize直接消费目标FPS。桥增加私有等待观察，仅在实际pull线程进入空队列阻塞后确认配置接缝完成；失败、超时和异常均保留具体原因。
3. 生命周期作用域保证桥先于decoder存在、晚于decoder销毁。停止桥→上游decoder析构唤醒/join→Pacer回收→codec/renderer释放→resetDecoder→桥销毁→窗口→SDL。无真实输入送入此配置探测，初始化仍用固定上游720p60样本；不把样本FPS说成目标FPS吞吐。
4. 使用新来源版本 `moonlight-ffmpeg-h264-auto-config-v2`；仅按从30起连续成功、完整tuple且已回收的候选投影有限包络，遇洞立即截断。hardware按已发布候选的真实结果保守汇总。旧auto-sample-v1固定只允许30，未知来源继续拒绝高档。WindowsStreamCapabilities仅对合法新包络标记ConfigureAccepted，host可信offer交集不变。
5. 保留owners_mutex、active只读缓存、输出身份及5秒TTL、失败替换旧成功；探测期间输出变化继续使整轮无效。诊断记录初始化、pull就绪、目标配置接受、清理完成及明确未测吞吐，完整说明固定样本与FPS消费者。
6. 复用正式native构建源，新增独立mode_probe云端执行场景与必要CMake注册；验证实际桥等待/退出、初始化失败后的回收、重复候选、active隔离和包络洞。新增/更新对应Python纯静态及mock反例、Kotlin配置测试。临时复现/审查脚本仅写T。本机仅Python文件/归档/hash/静态/mock和Git；云端编译/运行入口交父集成执行。
7. 人工review、冻结边界/hash/LF、相关静态检查完成后，在W精确路径git add及git commit --only。报告给出相对368的实际进展、上游/桥证据、提交SHA、路径、云端待验及持续120FPS的剩余事实。

## 独占拟改写集

以下均相对W，仅提交实际需要的文件：

- `engine/client/windows/native/mode_probe.h`、`mode_probe.cpp`，必要新增 `mode_probe_session.h/.cpp` 等小型私有模块。
- `engine/client/windows/native/capabilities.cpp`、必要时 `capabilities.h`。
- `engine/client/windows/native/moonlight_bridge.h`、`moonlight_bridge.cpp`（仅私有等待观察接缝）。
- `engine/client/windows/CMakeLists.txt`（仅必要共用构建源/验证目标注册）。
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamCapabilities.kt`。
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfigurationTest.kt`。
- `tests/media/windows-client/check_mode_probe.py`、`test_mode_probe.py`，必要新增私有日志检查辅助模块。
- `tests/media/windows-client/mode_probe/`下独立云端C++场景/入口及说明；`tests/media/windows-client/CMakeLists.txt`仅注册该独立目标。

禁止写Windows应用owner、生产输入、host/Sunshine、Android、共享UI、workflow、平台必需名单、其他reorder/smoke测试、冻结C sink ABI、media-api v1、engine/media-client及固定vendor/来源hash。无push/dispatch/cancel、clean/reset --hard/rm -rf。真实编译、媒体及120FPS验收尚待云端。


## 相对368实际完成的接缝

379已将368的样本模式初始化替换为正式非testOnly配置路径。每条候选真实调用的代码链为：独占合法MoonlightBridge → `FFmpegVideoDecoder(false)` → 原AUTO硬件选择/软件回退 → renderer → `Pacer::initialize(window, mode.fps, ...)` → FFDecoder线程 → 自有bridge空队列等待。只有初始化成功、确认pull阻塞、没有renderer错误且析构回收完成，才能成为本进程当前配置接受记录。本轮交付源码和云端可执行入口，尚无本提交的真实运行记录。

不需要修改vendor或冻结ABI：原版common-c的“必须已连接”前提已被工程现有compat隔离，实际生产和本次probe使用同一自有pull桥。368报告将“原版必须已连接”的约束直接套到此DLL，遗漏了现有桥；379已依据实际链接和正式调用链纠正这一判断。

| W内文件/位置 | 实际改动 |
| --- | --- |
| `engine/client/windows/native/mode_probe_session.cpp:8` | 新私有ProbeSession，合法事件回调、独立计数器、bridge先注册、非testOnly decoder后创建；析构按stop→decoder.reset/join→resetDecoder执行，成员最后销毁bridge。 |
| 同文件`:32` | 全tuple输入及正式AUTO、RS_AUTO、vsync/frame pacing；初始化成功后保存实际backend/hardware，并等1秒确认pull阻塞；失败/异常有具体原因。 |
| `engine/client/windows/native/moonlight_bridge.cpp:62` / `:74` | 锁内观察实际空队列等待；waitForIdlePull只等状态，不提交帧、不改变既有stop/interrupt/pending谓词。原submit、complete、send/opaque身份和reorder代码逐字节保留。 |
| `engine/client/windows/native/mode_probe.cpp:53` | 维持SDL独占闸门并补充bridge占用闸门；串行五候选完整初始化/回收后才进入下一条。 |
| 同文件`:119` / `:132` | 用完整tuple、顺序、configured条件计算连续前缀；首档失败无能力，90失败则最多60，即使120/144成功也不能跨洞。hardware只在已发布前缀全部实际硬解时为true。 |
| 同文件`:142` | 诊断版本2逐项输出codec/bit_depth/HDR、宽高/FPS、initialize、pull_ready、cleanup、fps_configure_accepted、真实backend/hardware和失败原因；明确throughput_measured=false。 |
| `engine/client/windows/native/capabilities.cpp:58` | 新来源仅输出单条720p有限连续包络；原active分支、5秒缓存/输出身份、异常和失败替换旧快照完整保留。 |
| `desktopApp/.../WindowsStreamCapabilities.kt:25` / `:77` | 新auto-config-v2必须是单条H264/8-bit/SDR/1280×720，max_fps严格是30/60/90/120/144数字之一；字段缺失、错误、重复或混合包络拒绝。仅已覆盖且client available的记录标ConfigureAccepted；host仍是可信offer合同。 |
| `tests/media/windows-client/mode_probe/` | 独立C++云端场景、共用生产源的CMake目标、显式云端runner和说明；不改renderer/reorder及workflow。 |

旧`moonlight-ffmpeg-h264-auto-sample-v1`仍只允许原720p30并保留LegacyOfferEnvelope。旧`moonlight-ffmpeg-h264`整数或有限包络仍仅默认30；未知config版本不接受。配置成功不会填confirmed或实测FPS，真正启动仍沿原Video再次initialize。host仍受原可信offer限制；本任务不提高host能力。

## 固定上游、样本和桥的精确证据

上游Moonlight Qt为`a85f933ed0bcdefd47e70719a3b8d2f98b840897`；归档`R/.temp/media-plan36/moonlight-qt-a85f933ed0bcdefd47e70719a3b8d2f98b840897.tar.gz` SHA256为`71a912104daf4c9a35ec85dfb40f0af215051d9c229f4cb0d3d45fc35a405cc7`。本轮重新核验36个vendor文件及5个shader与manifest/归档一致。common-c头来自`b618ef257573b49d779ed8bf47ff1f46deca7154`，未链接其网络VideoStream实现。

以下vendor路径相对`W/engine/client/windows/vendor/moonlight-qt/`：

- `app/streaming/video/ffmpeg_videosamples.cpp:6`：固定720p60 H264测试AU。368的390字节SPS解析为H264 High、8-bit、1280×720、固定60FPS；本轮重新验证承载该样本的vendor文件与原归档逐字节一致。样本AU hash沿用已核验来源`88574f0944de7261ceefe37cf35ad16be975f61264ff8ff542b5116f0bbd9ede`。
- `app/streaming/video/ffmpeg.cpp:494`：保存宽高及目标frameRate；`:535`向codec传尺寸和90kHz包时基；`:593`用上述固定样本解码/testRenderFrame。FPS不是通过更换样本验证。
- 同文件`:710`、`:721`：非TestFrameOnly才创建真实Pacer，调用`initialize(params->window, params->frameRate, ...)`；`:729`创建真实FFDecoder线程并拒绝创建失败。
- 同文件`:1195`、`:1204`、`:1217`：`m_TestOnly=false`下即使需要separateTestDecoder，也先测样本，再reset并用完整目标参数进入NoTesting正式路径；因此上游true返回前经过真实Pacer路径。
- `app/streaming/video/ffmpeg-renderers/pacer/pacer.cpp:298`：保存`m_MaxVideoFps=maxVideoFps`、读取真实显示刷新率；`:339`保留原vsync源失败回退，`:357`真实prepareToRender；`:418`目标FPS用于渲染队列历史窗口，`:248`用于pacing丢帧策略。配置接受遵循上游既有fallback语义，不声明显示器达到目标Hz。
- `ffmpeg.cpp:1867`：无输入时调用LiWaitForNextVideoFrame，失败/唤醒后再检查退出条件；`:274`先设置quit、LiWakeWaitForVideoFrame、join，再删除Pacer、free codec、删除renderer。`pacer.cpp:48`唤醒并join其vsync/render线程，再释放队列。
- `W/engine/client/windows/compat/Limelight.h:3`：九个Li函数在DLL内改名为oreach_ml_*。`native/moonlight_bridge.cpp:186`起是对应本工程实际定义，wait/poll直接调用合法active bridge的take；wake到条件变量。CMake`:23`目标链接自有bridge和固定decoder/Pacer，未编入common-c网络源。
- `native/moonlight_bridge.cpp:46`：CAS保证单桥；`:62`条件变量在空队列阻塞；`:85`wake与`:86`stop唤醒，`:89`resetDecoder只能在上游join后完成待输入。379只增加等待观察，复用原清理协议。
- `W/engine/client/windows/native/moonlight_video.cpp:16`、`:36`、`:41`、`:71`：正式流同样先bridge、后非testOnly decoder、同AUTO参数和退出顺序。`tests/media/windows-client/renderer_smoke.cpp:72`、`:77`、`:98`通过正式C sink直接配置/提交已有H264夹具，没有common-c网络连接；现有非testOnly路径已客观存在。

H264/8-bit/SDR通过上游`VIDEO_FORMAT_H264`表示，DECODER_PARAMETERS没有独立位深/HDR字段。五条候选尺寸始终1280×720，frameRate为30/60/90/120/144；其真正目标FPS消费者为Pacer。probe从不向bridge发送视频，完整网络/解码/呈现吞吐需独立真实流验收。

## 静态、mock和审查结果

证据根T见修改前记录；所有下列结果都为源码/文件或Python检查，没有运行编译器、Java/Gradle、Node、FFmpeg、EXE/DLL或媒体窗口。

| 检查 | 结果和证据 |
| --- | --- |
| 新旧来源及反例单测 | `test_mode_probe.py`16项通过，保留旧sample-v1反例；新32种候选组合全部检查首洞截断，缺项/重复/乱序、未pull/未回收、错误codec/位深/HDR、错误来源/消费者、伪造吞吐、实际backend差异均覆盖。`T/379-final-mode-probe-tests.txt`。 |
| 固定来源/归档 | `check_moonlight.py --archive ...`通过：36vendor、5shader、9pull函数、冻结ABI与真实接线。`T/379-upstream-archive.txt`。 |
| 原生静态入口 | `check_static.py`通过60个C/C++/Rust/Kotlin语法文件，UTF-8/LF及冻结导出不变。另对本次2个shared Kotlin文件直接tree-sitter解析通过。`T/379-final-native-static.txt`、`T/379-review.json`。 |
| engine既有静态门禁 | 409文件通过，UTF-8/LF、TOML、Python AST、绑定配置一致。`T/379-engine-static.txt`。 |
| 精确review | `T/379-review.py`确认17个文件精确写集、hash/LF/语法；20个关键冻结文件逐字节一致；缓存刷新、输出身份、frame identity/reorder保持基线。14种内存源码变体全部拒绝，包括恢复testOnly、强制软件、跳过pull/join、跨洞、固定144、active重探、输出/失败缓存遗漏和错误包络。 |
| 云端runner mock | 7组纯Python反例：合法记录、旧来源、未回收、跨洞、缺记录、子进程失败、子进程超时；所有subprocess完全mock，未启动程序。失败清除旧成功摘要，本机guard拒绝前没有subprocess调用。`T/379-runner-mock/`明确为mock产物，不能计作云端证据。 |
| Kotlin入口发现 | 正式`windows_platform_tests.expected_tests`发现desktop共80项，本配置类26项；原21项保留，新增5项覆盖新版本前缀、无效/多包络、高档真实请求仍未confirmed、host/失效阻挡、缺档及未知版本。`T/379-test-discovery.json`。未执行Kotlin。 |
| host旧静态门禁 | 8项中6项通过、2项失败，均为368旧来源断言；完整输出`T/379-legacy-host-contract.txt`。该文件在379写集之外，保留原样并由父集成更新，不能把整套门禁记为全绿。 |

本次没有对子代理派发或联系。没有push/dispatch/cancel或修改主工作区；源修改仅在W。

## 父集成接入与仍需真实云端执行的项目

1. 先将368原提交及本提交按顺序集成到同一候选。更新`tests/media/windows-host/test_stream_config.py`两处旧断言：`:73`测试保留完整tuple/可信offer/旧来源拒绝，将`:93`“全局禁止ConfigureAccepted”改为仅有效auto-config-v2覆盖时允许、旧sample仍Legacy；`:141`测试保留host720p30/可信offer/cleanup断言，将`:150`起旧testOnly固定30要求换为`mode_probe_session.cpp`非testOnly+合法bridge+Pacer/连续前缀新合同。可直接复用379的`check_mode_probe.verify_sources`检查客户端来源。无需改变host产品代码。
2. 真正Windows云端依现有正式native producer构建；`OREACH_WINDOWS_MEDIA_TESTS=ON`或`tests/media/windows-client/run_cloud.py --build <build> --prefix <固定依赖> --build-only`会同时构建独立mode_probe_validation。该目标复用生产全部源、定义、包含路径和链接依赖，私有测试不增DLL导出；生成shader先由生产目标完成。
3. 显式运行`python -B tests/media/windows-client/mode_probe/run_cloud.py --binary "<build>/中文 空格媒体验证/mode_probe_validation.exe" --output <evidence>/mode-probe --require-software`。无硬解云机要求两轮全部五候选实际backend=SDL/hardware=false；GPU机省略require-software并按每条真实结果记录。须收集mode-probe.log及mode-probe.json；此runner不在现有workflow自动调度/产物名单内，由父集成接入。
4. 独立云端场景检查实际bridge无帧阻塞/wake/stop、真实C++32种投影、正式owner+AUTO decoder活动查询隔离、SDL dummy窗口缺失Win32 WM信息造成的真实renderer初始化失败及逐候选回收、SDL子系统初始化故障替换旧成功及恢复、窗口/SDL/全局设置/bridge清理。180秒进程超时或任何失败都不写成功摘要。尚无本提交编译及该场景实际执行结果。
5. 同候选生产DLL继续跑既有abi_loader，保存导出能力JSON与全部OREACH_DECODER_MODE_PROBE诊断，并用`check_mode_probe.py --log <log> --require-config --require-software`核验真实DLL来源，GPU环境去掉require-software。require-config会明确拒绝历史sample-v1日志。独立EXE通过不能代替同源DLL验证。
6. 执行`:desktopApp:test`并由正式清单gate检查80项、本类26项、0失败/skip（双机条件用例仍依既有规则单列）。定向诊断为`:desktopApp:test --tests '*WindowsStreamConfigurationTest'`。保留原renderer/reorder、首帧、默认静音/音量、输入、两轮stop/reconnect和正式应用AUTO回退验收；379没有改其入口。
7. 输出设备变更、同ID驱动重置、实际活动媒体帧/输入不受影响仍需真实云端环境复核；原输出identity与5秒TTL失效逻辑未更改。隐藏探测窗口的输出配置不能代表未来任意GPU/显示器，正式启动继续二次initialize。没有实际输出刷新率/吞吐承诺。
8. 客户端配置接缝源码已经补齐，不需解冻vendor/ABI。host高档配置证据和合格GPU/显示设备另由父集成推进。持续120/144FPS仍缺350报告第10节的同候选/同session完整捕获→编码→网络→解码→呈现两轮证据；本任务不宣称120FPS已验收。


## 最终提交与交付

- 完整源码SHA：`41ec0caf10944cf2af3d78296d5174571be78bcf`。
- 父提交：`ed1cc4bb1dfd77535b9ddf042530163b54b98fc5`，与任务指定368基线一致。
- 分支：`codex/moonlight-real-config-probe`；工作树W见修改前记录。
- 标题：`feat: 接通 Moonlight 目标帧率真实配置探测`，附中文专业详细正文。
- 17个精确路径git add后，用`git commit --only -F <T/379-commit-message.txt> -- <17个明确路径>`提交；758行新增、74行删除。
- 提交内容hash与最终review逐项一致，工作区及暂存区干净；`git diff --check <368> <379>`通过。完整diff为`T/379-change.diff`，最终核验为`T/379-final-state.json`。
- 父仓唯一写入本报告，未提交父仓。没有推送、dispatch、取消任务、派生或联系代理。

实际提交路径（相对W）：

1. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamCapabilities.kt`
2. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfigurationTest.kt`
3. `engine/client/windows/CMakeLists.txt`
4. `engine/client/windows/native/capabilities.cpp`
5. `engine/client/windows/native/mode_probe.cpp`
6. `engine/client/windows/native/mode_probe.h`
7. `engine/client/windows/native/mode_probe_session.cpp`
8. `engine/client/windows/native/mode_probe_session.h`
9. `engine/client/windows/native/moonlight_bridge.cpp`
10. `engine/client/windows/native/moonlight_bridge.h`
11. `tests/media/windows-client/CMakeLists.txt`
12. `tests/media/windows-client/check_mode_probe.py`
13. `tests/media/windows-client/mode_probe/CMakeLists.txt`
14. `tests/media/windows-client/mode_probe/README.md`
15. `tests/media/windows-client/mode_probe/cloud_main.cpp`
16. `tests/media/windows-client/mode_probe/run_cloud.py`
17. `tests/media/windows-client/test_mode_probe.py`

限定源码、静态/mock验证、精确提交及交接报告已完成。真实Windows构建、26项Kotlin运行、同源DLL配置/AUTO/活动及首帧stop回归仍待父集成云端执行；host两项过期静态断言需其owner先迁移。配置接受与持续吞吐分开，尚未验收120FPS。
