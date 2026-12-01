# 374：Android 协商配置独立复审与云端接线

## 修改前方案、基线与独占范围

- owner：本会话 `codex-329935e1`。独立执行，不派生或联系其他代理。
- 固定基线：Oreach `b0ebf9d3051b31efcaab4696a283404e31cb0b67`；352 原提交 `2926b3e1d4546b879f30fc557daf2f9df427f0a6`，原父 `14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4`。
- 指定工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-374-stream-review`；分支 `codex/android-stream-cloud-review`。先从固定基线建树并拣选352，后续修复另行提交。
- 父仓仅写本报告；源码可写352实际27路径、直接对应的Android instrumentation/host-pair编排/结果核验脚本，以及ProjectionService真实系统调用计数。workflow仅Android配置直接接线。其余公共domain/UI、扫码/MainActivity、Windows、vendor/锁/补丁冻结。
- 已完整读取374、352含S0追加、350/352/359/358报告、CLOUD-ONLY。主Oreach初始无diff；352的27个提交blob全部无CRLF。后续文本保持UTF-8/LF，提交前后执行diff --check与逐文件字节检查。

实施顺序：

1. 全文阅读27文件与当前13轮host-pair、client instrumentation及必需用例门禁，按真实调用顺序审查初次await冻结、single takeover、accepted先保存、旧attempt/sessionSerial、失败/取消/释放与PiP同Surface。
2. 对照Java/Kotlin/C++签名和所有readVideo调用者/夹具/R8规则；核精确codec tuple、码率单位、Surface FPS公开键、BT709/no-B、CSD/IDR/PTS、输入几何和同VD停止竞争。发现实际缺陷先用scratch Python文件/内存/mock复现，再实施限定修复。
3. 将配置7项、host2项、几何现4项接入同SHA动态源码测试清单并严格校验方法/0skip；保留原有必需类和现有13轮。追加正式Phone新批准8000→14000码率、muted/stereo及普通AVD可达input_paused阶段真实MediaProjection.stop，严格核验trace/配置revision/首IDR/呈现/真实点击/Unsupported仍播放。
4. 完善always失败留证，保留源码/run/attempt、APK/JNI及hash、原始日志/JSON/XML；静态/mock检查与真实Android执行明确区分。仅精确允许路径commit --only，报告完整拣选和后续SHA、全文件与复现证据，交父集成复审推送。

本机仅编辑、Git与Python文件/静态/mock操作；禁止编译和任何设备/应用/媒体运行。不推送、dispatch或取消运行，不等待后续run。真实120/144吞吐及不支持的高mode阶段保留为待硬件。

352复审清单（相对于指定工作树）：

- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfigurationTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/ProductionHostDeviceHarness.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometryTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/HostSystemTests.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamConfigurationHostTest.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfiguration.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaCoordinator.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/MediaState.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/AccessibilityInputBridge.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CapturePreparation.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/CaptureStreamConfiguration.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/DisplayInputGeometry.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightCapabilities.java`
- `engine/client/android/java/io/github/chenming0v0/oreach/media/client/MoonlightDecoder.java`
- `engine/host/android/integration.md`
- `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderBridge.java`
- `engine/host/android/java/io/github/chenming0v0/oreach/media/host/EncoderSelection.java`
- `engine/host/android/native/apps_android.cpp`
- `engine/host/android/native/input_android.cpp`
- `engine/host/android/native/media_android.h`
- `engine/host/android/native/sunshine_core_adapter.cpp`
- `engine/host/android/native/video_mediacodec.cpp`
- `tests/media/android-host/README.md`
- `tests/media/android-host/check_static.py`
- `tests/media/android-host/test_stream_config.py`


## 独立复审结论与具体修复

352已在指定新树成功拣选，完整拣选SHA为`842216ecf7f180f248471384624299d21364e8d2`，父提交精确为`b0ebf9d3051b31efcaab4696a283404e31cb0b67`。拣选文件集合与原352的27路径完全相同，无冲突。后续修复在该拣选之上，未混入352旧树或主checkout。

逐文件已全文阅读上述27源码/测试/文档，并复核当前13轮workflow、cloud_pair、正式Phone/音量/PiP编排与验收。实际修复的验收缺口：

1. 新配置7项、host2项与几何4项未进入实际client instrumentation名单。新增按同SHA源码类体生成的方法清单，保留原10类46项，当前13类59项；同文件系统类不会被误计，既有类新增方法自动计数，重复类/方法失败。
2. 旧双端通用`passed`只查OK摘要，错方法或skip文本能被误收。新增配置路径逐项核对准确class/method、开始/结束状态、runner终态及进程退出码，身份准备方法也严格校验；生成JUnit XML并在suite再次读取原始输出。原13轮的名单和既有PiP/音量/授权合同保持原样。
3. 原配置快照仅用stage命名，第二次批准会覆盖第一轮准备观察。现保留按attempt命名的prepared/streaming/closed快照，绑定来源、批准上下文、真实统计；正式双轮要求不同session/CaptureId/trace-id。
4. 352的码率断言只有低于预算/不等于8000，无法发现与RTSP实际值不同的错误目标。现native直接记录已归一的RTSP参数与两次prepare_display次数，校验JNI请求、codec采用值、native上下文/revision逐字段一致；请求预算仍单独保存。
5. 352缺少实际getMediaProjection次数以及配置入口的完整失败留证接线。ProjectionService/HostCaptureBridge在真实系统调用点写trace事件，计数从原始事件取得；debug JSONL与logcat双份留存。日志锁只写事件，不等待主线程；consent、callback及资源释放语义未改。

另在本次新增留证代码的复审中修正保存后revision取值，并为表达式系统测试明确Unit返回；真实instrumentation同时反射核验JUnit方法void及JNI方法类型，防止JSON表达式改变测试返回类型。

复审重点与结果：

| 链路 | 核验结果 |
| --- | --- |
| AndroidMediaPort / MediaCoordinator / AndroidStreamConfiguration / MediaState | start在首次await之前begin冻结；一次takeRoute；accepted编号先保存；submitted与next隔离；原attempt和sessionSerial隔离旧回调，失败/完整释放沿原key；Unsupported不调用stop |
| CapturePreparation / EncoderSelection / MoonlightCapabilities / MoonlightDecoder | 同一成功codec的H264、Surface、Baseline、对齐、精确尺寸率和码率校验；有限720p候选/连续包络；源刷新率与设备声明单列，未作为吞吐证明；实际decoder二次核对 |
| CaptureStreamConfiguration / HostCaptureBridge / EncoderBridge | 同mode更新码率、清旧AU及新IDR；变mode保持输入释放→同VD detach→join旧drain/释放→新codec→同VD resize/attach→revision与几何发布；onStop立即失效，迟到attach前后核授权，失败统一回收 |
| apps_android / sunshine_core_adapter / video_mediacodec | launch/execute幂等prepare；归一后RTSP在alloc前configure；固定签名`(IIII)Ljava/lang/String;`；native读取同revision；原native session先join再释放桥 |
| readVideo / JNI / ABI loader / keep | 唯一原生视频调用者分配/读取long[3]，Kotlin要求3项并写revision；EncoderBridge内部PTS/IDR生产者使用前两项。既有android_runtime.py→host-abi-smoke只测试未prepare C ABI，不调用readVideo，保持原样；10导出和公开方法keep匹配 |
| DisplayInputGeometry / AccessibilityInputBridge / input_android | video/capture/display尺寸区分，去黑边后映射；API34真实resize且完整默认区域才开放；旧mapping队列丢弃，手势抬起后再开放；native分母消费实际video尺寸 |
| 默认音频/输入/PiP与重连 | 原13轮顺序、参数、音量/PiP汇总代码均保留；新增正式Phone继续复用实际返回像素、点击/文本、面板同Surface和完整UI停止/新批准合同 |

## CI实际入口与精确计数

- `android-client`构建前运行`test_stream_configuration.py`及保存source方法清单，构建后绑定实际APK/JNI摘要；`cloud_instrumentation.sh`真实执行清单并严格验收。目前13类59项，来源清单含每个准确方法和源码SHA256，见scratch `standalone-source.json` / `review-374.json`。
- `android-host-pair`在APK下载后核对同run producer manifest，并保存APK、源码快照、JNI摘要；原13轮完成后调用`stream_suite.py run`，新增以下3场景。新增suite非零会使原host-pair步骤失败。Windows块、scan块、最终windows-media-gate的YAML对象与固定基线逐项相等。

| 场景 | host准确方法（统一前缀io.github.chenming0v0.oreach.android.media.） | client准确方法 | 条件 |
| --- | --- | --- | --- |
| realFormalStreamConfiguration / audio-false | host.StreamConfigurationHostSystemTest#realFormalConfigurationAndRestart | StreamConfigurationClientSystemTest#realFormalConfiguredClient，执行两次 | 正式Phone；8000→完整停止→新批准14000，各30秒，muted |
| realFormalStreamConfiguration / audio-true | 同上 | 同上，执行两次 | 同样双轮，实际系统音频采集及AudioTrack播放均≥48000帧 |
| realStreamConfigurationStop / audio-false | host.StreamConfigurationHostSystemTest#frameworkStopDuringInitialConfiguration | StreamConfigurationClientSystemTest#realConfiguredPeerForRevocation | 720p30/14000，input_paused调用真实MediaProjection.stop并等待框架onStop；0呈现、旧授权/输入/重配失效 |

三场景共8次配置系统方法执行（host3/client5），外加6次`app.MediaClientUserPathTest#identity`。这些与单机59项分别计数，不能用总数替代方法核验。绑定参数为sourceSha/runId/runAttempt/appApkSha256/testApkSha256/streamCase；profile/route/批准仍走原真实Phone或系统故障入口。

实际运行须交叉验证：独立trace中getMediaProjection/createVirtualDisplay调用与返回各1次；相同Projection/VD对象与displayId；bootstrap revision1→current revision2；同mode同encoder实例；两次幂等prepare；RTSP真实归一码率；首IDR与客户端返回像素；实际输入点击/文本；Unsupported保持target/Surface/连续呈现且confirmed为空。系统停止不得出现迟到成功attach/configure。

失败留证沿现有finally/always执行，保留原始instrumentation、JSON/JSONL/XML、logcat、录屏、设备状态；新增producer与APK/JNI/source快照位于host-pair归档`stream-configuration/`。反例测试、源码方法计数和实际设备结果分开保存；缺方法/skip/错来源/缺trace/缺客户端/音频不增长都失败。

## 本机验证与证据

- scratch `review_374.py` / `review-374.json`：113项独立检查通过；27原始路径与后续21修改路径合并39份文件，25份Kotlin/Java/C++语法树，逐文件LF/无BOM、唯一系统调用点、ABI/JNI/keep、释放顺序、精确写集和workflow冻结块检查通过。
- `tests/media/app/android/test_stream_configuration.py`：15项纯文件/内存反例通过，已由CI实际调用。
- `python -B -m unittest discover -s tests/media/app/android -p test_*.py`：61项通过，包含原readiness、正式编排结果、音量、PiP、Onexus文件/内存回归及新增15项。原始输出`scratch/python-regressions.txt`。
- `tests/media/android-host/check_static.py`：70文件、45语法树、10 C ABI导出、固定Sunshine来源/补丁精确应用、14项352静态合同通过，原始输出`scratch/host-static-final.txt`。本轮未把这些静态合同计成Android运行。
- `tests/media/android-client/check_moonlight.py`：8份vendor字节/hash、8私有字段、9生产Annex-B源码夹具及实际factory/setup/stop接线通过，结果`scratch/moonlight-static.json`；本轮没有重新下载上游归档。
- `engine/ci/check_static.py`：406文件UTF-8/LF、TOML、Python AST与绑定配置通过。
- `replay_before.py` / `before-replay.json`与`replay_374.py` / `replay-374.json`：临时Python复现旧OK摘要接收skip/错方法，以及9999kbps满足旧范围断言但不等于mock RTSP目标的情形；实际新门禁均拒绝。所有输入明确为文件/内存mock，未运行Android。
- 首次完整静态回归发现旧readiness测试把前置检查硬编码在try首句；现仍强制它在安装前并拥有异常/最终收集分支。最终61项已通过。

完整scratch绝对路径：`C:/Users/HEI/.fastctx/world/conversations/codex-329935e1/scratch`。输出日志按原始字节保留；提交的源码/文档均为UTF-8/LF。

## 云端与硬件状态

本轮完成独立复审、真实CI入口接线、严格证据门禁和提交；按374约束未推送、dispatch或等待新run。Kotlin/Java/C++类型编译、双ABI/APK/R8、59项实际instrumentation与新增3场景设备结果，须由父集成在整合后的同一候选SHA执行；没有本轮设备通过结论。

非默认mode的detached/before_codec/codec_started/before_attach/attached系统停止，以及120/144持续硬件吞吐，明确记为pending_hardware。普通AVD只运行可达同mode input_paused系统停止及码率正例；mode_evidence按实际设备返回，不改声明、不把skip算通过。S1同批准动态重启与远端实际参数回执仍在本任务以外，当前修改保持Unsupported。

## 后续提交完整写集

以下21路径相对于本报告开头的指定工作树；352原拣选的27路径已在前文完整列出。后续提交SHA见最终交付记录。

- `.github/workflows/media-control2.yml`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidStreamConfigurationTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/StreamConfigurationEvidence.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/ProductionHostDeviceHarness.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/StreamConfigurationHostTest.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/HostCaptureBridge.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/host/ProjectionService.kt`
- `engine/host/android/integration.md`
- `engine/host/android/native/apps_android.cpp`
- `engine/host/android/native/media_android.h`
- `engine/host/android/native/sunshine_core_adapter.cpp`
- `tests/media/android-client/cloud_instrumentation.sh`
- `tests/media/android-client/instrumentation_contract.py`
- `tests/media/android-host/README.md`
- `tests/media/app/android/cloud_pair.py`
- `tests/media/app/android/stream_evidence.py`
- `tests/media/app/android/stream_pair.py`
- `tests/media/app/android/stream_suite.py`
- `tests/media/app/android/test_pip_pair.py`
- `tests/media/app/android/test_readiness_wiring.py`
- `tests/media/app/android/test_stream_configuration.py`


## 最终交付记录

- 352原实现SHA：`2926b3e1d4546b879f30fc557daf2f9df427f0a6`（父S0 `14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4`）。
- 本树352拣选SHA：`842216ecf7f180f248471384624299d21364e8d2`（父固定基线 `b0ebf9d3051b31efcaab4696a283404e31cb0b67`），27文件。
- 本树后续修复SHA：`932cdfbfa6d68ceed346d317b5416472a6033f18`，`test: 接通 Android 流配置云端验收`，上述21文件。
- 整合顺序：父集成需保留352实现，先选本树拣选提交，再选后续提交；若已用原352实现SHA整合，则只选后续修复，避免重复拣选。
- 提交逐路径add并使用commit --only；提交路径集合、父节点、diff --check、全部源码UTF-8/LF已复核。指定工作树与暂存区干净。父仓报告未提交，留父集成收录。
- 工作树`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-374-stream-review`，分支`codex/android-stream-cloud-review`。未派生或联系代理；未推送、dispatch、取消运行或执行本机编译/媒体。
