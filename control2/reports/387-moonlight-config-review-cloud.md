# 387：Moonlight 真实配置独立复审与云端接线

## 修改前记录

- 独占 owner：本会话 `codex-439022d2`；不派生或联系其他代理。
- 父仓 R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；O：`R/Chenova-Oreach`。主树只读，父仓仅写本报告。
- 精确实施基线：`c71777f4e689bd853b21d69368e8c793b8b9ebe0`，经 `git rev-parse c71777f` 确认。读取时 O/HEAD 已为 `f0e76a14ca2ba02813cda5e985ea3d4d840595e2`，仍严格使用指定基线。
- W：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-387-config-cloud`；分支 `codex/moonlight-config-cloud-review`。先拣选 `41ec0caf10944cf2af3d78296d5174571be78bcf`，再独立修订。
- T：`C:/Users/HEI/.fastctx/world/conversations/codex-439022d2/scratch`。原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。
- 已全文读取任务387、CLOUD-ONLY、379/368/380报告、379任务，以及350报告第10节。
- 主树 `git diff --check` 通过，相关文本 index/worktree 均 LF。新增及修改文件保持 UTF-8/LF；创建 W 后再次检查差异和行尾。

## 修改前方案

1. 在固定基线建立指定独占工作树，拣选379；记录拣选后的完整SHA，不修改主树。
2. 独立阅读实际生产 Video、bridge、compat重命名、固定上游 FFmpeg/renderer/Pacer 与全部379改动。按注册bridge→非testOnly AUTO初始化→真实pull等待→stop→decoder析构wake/join/Pacer回收→resetDecoder→bridge/window/SDL释放逐段核对；复核异常、超时、active缓存与原submit/send/opaque/reorder身份。仅修现实缺口，保持vendor/ABI/hash。
3. 阅读现有Windows native producer、验证构建/暂存/封装和cloud_checks。将 mode_probe_validation.exe 接入同源构建、暂存、封装与独立runner执行；归档真实 mode-probe.json/log，并接入source/run/attempt/hash核验。生产DLL的abi_loader日志同时要求新配置来源和实际软件回退；独立EXE不替代DLL。
4. 保留失败诊断，180秒超时明确失败。严格检查初始化、pull及cleanup；旧sample-v1只允许30、新config-v2只发布连续前缀、吞吐仍false。
5. 在平台必需名单补379新增5项，配置类26项、完整desktop80项；保留原21项。仅迁移host静态测试两处过时客户端断言，保留host encoder.max_fps/连续前缀及所有既有门槛。
6. 执行相关Python静态/mock回归，临时脚本复现实际编排/暂存/封装和来源链，覆盖缺文件、缺方法、skip、子进程失败/超时、旧源拒绝与源码反例；不在本机运行任何编译器或媒体程序，不伪造cloud guard。
7. 最终核对写集、冻结文件hash、LF及diff，使用精确路径git add与commit --only。报告交付拣选和后续完整SHA、实际缺口及修复、静态结果、云端验收入口。真正Windows C++/Kotlin执行交父集成，不宣称持续120FPS完成。

## 独占写集

- 379实际17文件（native mode_probe/session/bridge/capabilities、WindowsStreamCapabilities及其配置测试、独立mode_probe验证器和相关CMake/Python检查）。
- 必要Windows native与验证目标构建/暂存/封装脚本、`scripts/media/cloud_checks.py`。
- `scripts/release_media/windows_platform_tests.py`仅新增5项必需方法；`tests/media/windows-host/test_stream_config.py`仅两处旧client断言；Windows客户端README。
- `.github/workflows/media-control2.yml`仅必要Windows probe部分，保留Android各段和最终gate原有needs。
- 本报告；临时复现、mock与证据仅写T。

不写383独占live_sinks/run_live_cloud/live_auto、cloud_interactive.py的live段；不写Android、扫码、Sunshine host/patch、engine/media-client、冻结ABI/vendor、UI/共享domain及根记录。不push/dispatch/cancel，不clean/reset --hard/rm -rf。本机仅Git、文件、归档/hash及Python静态/mock。


## 独立复审结论

379的真实接缝可以沿本工程既有compat和自有bridge安全进入正式非testOnly初始化，源码审查未发现需要改变vendor、冻结ABI或帧提交语义的现实缺陷。本次后续提交修复云端构建/暂存/执行/证据链缺口。该结论来自固定源码与Python模型；真实C++线程、驱动及设备运行仍由下面云端入口验收。

| 实际路径（均相对W） | 本次独立核对结果 |
| --- | --- |
| `engine/client/windows/native/mode_probe_session.cpp:8` | counters、failed先构造，bridge再注册，decoder最后构造；析构body按bridge.stop→decoder.reset→bridge.resetDecoder。成员反序释放后bridge仍晚于decoder，计数器和事件userdata活到全部decoder/Pacer线程退出。decoder构造失败时已完成的bridge成员也正常析构。 |
| 同文件`:32`；`native/mode_probe.cpp:53` | 每候选完整1280×720/FPS、H264/8-bit/SDR，AUTO、RS_AUTO、vsync/pacing与生产相同；等待实际空队列阻塞，未pull或renderer错误不会configured；窗口晚于所有候选退出，SDL晚于窗口退出。外层还原日志/hint，资源占用时拒绝探测。 |
| `native/moonlight_bridge.cpp:46`；`:62` | CAS注册独占桥；take的条件变量在锁内设置等待状态并释放锁阻塞，观察者只有在真实等待状态可见时成功。wake/stop都在锁内设置谓词后notify，析构前调用上游quit+wake，不依赖空网络连接。 |
| `compat/Limelight.h:3`；`native/upstream_ffmpeg.cpp:2`；`engine/client/windows/CMakeLists.txt:23` | 九个Li符号改名为oreach_ml_*，固定ffmpeg实际编译经自有包装，目标编入bridge及原Pacer，未链接common-c网络VideoStream源。原版“已连接”注释在本工程对应合法active bridge。 |
| `vendor/moonlight-qt/app/streaming/video/ffmpeg.cpp:710`；`:1195` | 非TestFrameOnly必经Pacer::initialize(window, frameRate)与SDL_CreateThread；若先用独立test decoder，reset后仍用完整目标参数走NoTesting。固定H264样本保持720p60，FPS配置真正消费者为Pacer，未把样本时序改成目标吞吐。 |
| 同文件`:274`、`:1867` | 退出先置quit→LiWake→SDL_WaitThread，再删Pacer、codec、renderer；pull失败回到quit循环。bridge始终活到join之后，resetDecoder在join/Pacer回收后执行。 |
| `vendor/moonlight-qt/app/streaming/video/ffmpeg-renderers/pacer/pacer.cpp:48`、`:298`；`compat/qt_types.h:93` | 保留原Pacer停止标志、队列条件变量wake和vsync/render线程join；compat wait采用adopt_lock，等待后保留调用方锁所有权。原DX vsync驱动调用可能阻塞的情况由外部180秒进程超时明确判失败，不修改上游算法或虚报回收。 |
| `native/media_windows.cpp:98`；`native/capabilities.cpp:17`、`:48` | owners_mutex覆盖完整查询/owner创建；active分支只标记下一次idle刷新和读缓存，不查询环境、不创建decoder、不触SDL。输出身份、5秒TTL、探测期间输出变化、失败替换旧成功保持。 |
| `native/moonlight_bridge.cpp:15/52/79/85`起的原逻辑；原reorder目录 | PendingFrame、submit、complete以及wake至帧身份/opaque/send/release主体与固定基线逐字节一致；原renderer/reorder/恢复/首帧/音量/输入路径保持。 |

固定Moonlight Qt revision `a85f933ed0bcdefd47e70719a3b8d2f98b840897`，归档 `R/.temp/media-plan36/moonlight-qt-a85f933ed0bcdefd47e70719a3b8d2f98b840897.tar.gz` SHA256 `71a912104daf4c9a35ec85dfb40f0af215051d9c229f4cb0d3d45fc35a405cc7`。本次独立核验36个vendor文件、5个shader和9个pull函数；冻结头、合同、sources.json及完整vendor未改。

## 实际发现与修复

1. 379的独立目标虽已进入CMake，但正式producer只复制旧6个二进制，验证器不会进入交付ZIP。现在由 `stage_validation_binaries` 必需复制 `mode_probe_validation.exe`，缺失立即失败，再走原递归PE imports、manifest、SHA256SUMS和ZIP。共源构建继续使用生产目标全部源/编译定义/包含路径/链接依赖，shader依赖保持。
2. 旧hosted仅检查`--require-software`，允许auto-sample-v1诊断通过。现在同包生产DLL的abi_loader日志同时要求`--require-config --require-software`；独立EXE不能替代此证明。
3. 原runner只把环境SHA/run/attempt写入摘要，没有验证实际producer和已运行文件。现在producer核实际checkout；消费端核同一source/run/attempt/repository/lock、producer实际checkout、固定sources.json与完整native文件hash/size；复制到隔离目录后再次比较，独立摘要回读后重验来源及原日志。保存验证器、生产DLL、所有native依赖、producer BUILD-INFO/file-manifest、来源manifest与log的SHA256。
4. 原独立runner失败会没有明确JSON，C++重定向stdout在超时前还可能缓冲。现在每次先覆盖旧状态和日志，成功/失败均写 `mode-probe.json`，明确error/error_type；180秒TimeoutExpired记录失败，C++用unitbuf即时写诊断。生产DLL ABI探测也加180秒超时。DLL配置失败仍执行独立场景收集诊断，但整体仍失败。
5. 必需平台清单补379新增5方法，配置26项、完整desktop源码发现80项，原21项保留。两处host旧客户端断言迁移；host `max_fps: encoder.max_fps()`、`.take_while(|(_, t)| t.accepted)`、默认encoder30、可信offer、默认/停止/回收保持。
6. 现有windows-native job在构建前运行相关纯Python回归，现有cloud_checks实际执行两种配置证明，原always封存及hosted artifact目录自动包含mode-probe JSON/log。workflow只增加Windows probe步骤和更新该检查名称；Android、扫码、interactive及最终gate全部其他对象与基线一致。

没有改变生产mode_probe/session/bridge相对379的算法；唯一后续C++变更为独立验证器诊断即时刷新。旧auto-sample-v1始终只允许30，新auto-config-v2仍按完整tuple及initialized/pull/cleanup三项齐全的连续前缀发布，所有配置证据的throughput_measured仍false。

## 修改文件与提交

- 固定基线：`c71777f4e689bd853b21d69368e8c793b8b9ebe0`。
- 379原交付：`41ec0caf10944cf2af3d78296d5174571be78bcf`。
- 本分支拣选提交：`1b0fd1ae8ddf16de857eb318fd9f6684e8307fd8`，父提交就是固定基线，diff与379原提交完全一致。
- 本次后续提交：`57f77c3f59d05604e873d846d8912b92b72060f2`，父提交为上述拣选；标题 `ci: 接通 Moonlight 配置探测云端验收`，14文件、728行新增、83行删除。
- 分支：`codex/moonlight-config-cloud-review`；工作树W见修改前记录。两个提交按上述顺序拣选；父集成若已经等价集成379，仅需后续提交。
- 精确路径git add与commit --only完成，工作区/暂存区干净。提交文件hash与最终review完全一致，基线到HEAD `git diff --check`通过；27个联合变更文件均UTF-8/LF。

379拣选的17文件：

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

387后续14文件（与上述重叠4项，总计27项）：

| 文件 | 变更 |
| --- | --- |
| `.github/workflows/media-control2.yml` | Windows probe静态/mock步骤和正式检查名称；现有执行、封存、上传入口复用。 |
| `scripts/media/windows_clients.py` | 实际checkout/来源manifest记录、验证器必需暂存。 |
| `scripts/media/cloud_checks.py` | producer/暂存核验、真实DLL新来源+软件回退、独立EXE执行及摘要核验、失败诊断和有界ABI探测。 |
| `scripts/release_media/windows_platform_tests.py` | 仅追加5方法，原名单保留。 |
| `tests/media/windows-client/README.md` | 更新真实配置能力和正式云端接线说明。 |
| `tests/media/windows-client/check_mode_probe.py` | 来源检查接到拆分后的runner/evidence合同。 |
| `tests/media/windows-client/mode_probe/README.md` | 正式producer、命令、证据字段、失败及平台验收说明。 |
| `tests/media/windows-client/mode_probe/cloud_main.cpp` | C++诊断即时刷新。 |
| `tests/media/windows-client/mode_probe/run_cloud.py` | 必需producer包核验、180秒执行及成功/失败JSON/log。 |
| `tests/media/windows-client/mode_probe/evidence.py` | 新增纯文件producer、runtime、日志及摘要核验模块。 |
| `tests/media/windows-client/mode_probe/mock_fixtures.py` | 新增不可执行mock数据辅助。 |
| `tests/media/windows-client/mode_probe/test_cloud.py` | 新增12项实际runner/hosted编排mock回归。 |
| `tests/media/windows-client/mode_probe/test_delivery.py` | 新增7项暂存/封装/依赖/必需名单文件回归。 |
| `tests/media/windows-host/test_stream_config.py` | 仅迁移两处旧client断言，host产品合同保留。 |

## 静态与mock验证

所有日志、脚本和hash位于T；汇总 `T/387-final-checks.json`，精确提交核验 `T/387-final-state.json`。未设置GITHUB_ACTIONS=true伪造云环境；所有媒体/编译/objdump子进程在mock用例内完全替换，文件为不可执行文本。

| 检查 | 本次结果 |
| --- | --- |
| 既有候选来源/连续前缀 `test_mode_probe.py` | 16项通过，含全部32种候选组合、旧sample仅30、未pull/cleanup及错误backend/吞吐拒绝。 |
| host启动配置 `test_stream_config.py` | 8项通过，可信offer、默认、停止、原AUTO选择及host真实上限断言保留。 |
| 新云端runner/hosted mock `mode_probe/test_cloud.py` | 12项通过：真实函数编排、同源生产DLL与EXE分别验收；错源/run/attempt/hash、缺文件/日志、旧源、子进程失败/180秒超时、陈旧成功覆盖和本机guard拒绝均验证。 |
| 新交付 `mode_probe/test_delivery.py` | 7项通过：实际暂存函数、ZIP CRC/manifest/hash、缺验证器失败、EXE独有依赖递归暂存；26必需/80发现，新增5项逐项缺失/skip/failure及源码缺方法全部拒绝。 |
| 原B-frame/reorder/同sink恢复 `reorder/test_verify.py` | 28项通过，原门槛未弱化。上述合计71项Python回归通过。 |
| 固定Moonlight来源归档 | 36vendor、5shader、9pull函数及归档hash通过，`387-final-upstream-archive.txt`。 |
| native静态/语法 | 60个C/C++/Rust/Kotlin文件语法及冻结导出通过；新增配置Kotlin两文件另作tree-sitter解析通过，`387-kotlin-syntax.json`。 |
| host/engine静态 | host原静态通过；engine413文件UTF-8/LF、TOML/Python AST及绑定配置通过。 |
| 临时独立review `T/387-review.py` | 17种内存源码反例全部拒绝（testOnly/强制软件/固定60/假pull/错误清理顺序/缺回调/跨洞/假吞吐/active重探/旧缓存/删除compat/缺shader依赖/无超时）；8种Python生命周期模型、active/TTL/输出变化/失败缓存模型通过。 |
| 冻结与边界 | 538个受保护文件逐字节匹配指定基线；包含vendor、C ABI、media-client、host/Android、共享domain/UI、383独占live文件及原renderer/reorder。workflow解析后除Windows新增probe步骤和检查名称之外完全匹配基线，最终gate needs不变。 |

完整diff `T/387-complete.diff`，后续diff `T/387-followup.diff`。一次语法检查因已有parser目录缺tree_sitter_c未完成，复用现有只读Python解析包到T后重跑通过，未安装或启动编译器。

## 父集成真正云端执行与验收入口

本任务禁止push/dispatch/cancel，真正云端执行交父集成；本轮交付中没有本提交的C++/Kotlin或设备运行结果。

1. 将上述两提交集成到同一候选SHA，由现有 `media-control2.yml` 的 `windows-native` job执行。producer入口 `python -B scripts/media/windows_clients.py`，产物 `media-native-clients-<run>-<attempt>` 内 `media-release-clients-complete.zip` 必须含 `native/mode_probe_validation.exe`、同源 `oreach_windows_media.dll`、`abi_loader.exe`、全部依赖和对应源码；BUILD-INFO source/checkout/run/attempt/lock与file-manifest/hash须一致。
2. 同job既有 `python -B scripts/media/cloud_checks.py --bundle build/media-release-clients --output build/media-hosted-evidence` 已实际接入新场景。`windows-c-abi.log` 必须由上述生产DLL产生，`decoder-auto-probe.log` 必须通过 `--require-config --require-software`。标准hosted要求五候选实际SDL/software；不能依据AUTO参数认定硬解。
3. `mode-probe/mode-probe.json` 必须status=passed，原日志包含同进程probe 1/2/3：初次成功→真实SDL初始化失败且无旧成功→恢复成功，以及完整生命周期记录。JSON里的producer/二进制/DLL/依赖/来源manifest/log哈希应与同轮ZIP和日志匹配。单项失败或180秒超时保留failed JSON/log，父集成应收取诊断而非补写成功。现有always封存的 `SHA256SUMS` 与 `SUMMARY-BUILD-INFO.json` 及 `media-hosted-evidence-<run>-<attempt>` 会收集此目录。
4. 独立诊断命令（真正Windows云端、同轮producer包）：`python -B tests/media/windows-client/mode_probe/run_cloud.py --bundle build/media-release-clients --binary build/media-release-clients/native/mode_probe_validation.exe --output build/media-mode-probe-evidence --require-software`。GPU场景去掉最后参数并记录实际backend。该独立执行不替代第2步生产DLL验证。
5. 通过正式release Windows平台入口执行 `:desktopApp:test` 并以 `scripts/release_media/windows_platform_tests.py` 验收；定向复查可执行 `:desktopApp:test --tests '*WindowsStreamConfigurationTest'`。完整源码发现80项；本配置类26项必须全通过且0 skip。完整desktop的原双机条件用例按既有环境规则单列，未启用时为79 passed/1条件skip，双机媒体仍待真实环境验收。
6. 原renderer两轮、B-frame身份、同sink隐藏恢复、首帧、默认静音/音量/输入/stop/reconnect全部仍需同候选云端通过。383继续负责实际live AUTO证据；本次没有写其live文件或联系其owner。活动期间真实视频/输入不中断、输出设备变化及同ID驱动重置仍须真实环境复核。
7. 持续120/144FPS仍缺350第10节的同候选/同session捕获→编码→网络→解码→呈现与真实设备两轮固定观测证据。本次完成目标配置接缝复审和正式云端接线，不宣称120FPS已完成。

父仓唯一写入为本报告；主Oreach工作树未改。本会话未派生或联系其他代理，未推送、触发或取消云端任务。
