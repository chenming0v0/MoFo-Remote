# 351：Windows 真实启动流配置、自动解码与高帧率能力边界

状态：供父集成审核后派发。依赖350报告的S0共享合同先合入；S1/S2未落地时只执行本任务第一阶段，不宣称同批准动态切换或Windows120FPS已完成。

## 背景与目标

用户要求Moonlight/Sunshine链路最终能跑120FPS，画质/FPS/码率控件具有真实效果。350已在只读工作树核实Oreach `71a4df200c0598da40a419c9f1cc0418111d10b6`：Windows正式`clientOptions`固定720p30/8000；host offer固定720p30；338已由Sunshine最终chosen_encoder回填编码器与hardware，但没有抬协商能力。正式Windows客户端仍在 `engine/ffi/src/assembly/windows.rs:64` 指定`prefer_d3d11va=false`，与338服务端编码器选择是两条链。

本任务第一阶段交付：S0的下次连接配置进入真实ClientStart，严格匹配可信host offer与本机decoder；正式Windows sink用现有AUTO路径尝试硬解、保留上游软件回退；准确保留请求/提交/确认/实测区别；默认720p30继续可用。当前会话修改在S1前返回Unsupported且不破坏正在播放的流。

## 必读与绝对路径

- 父仓 `R = C:/Users/HEI/Desktop/MoFo-Remote(2)`。
- 生产源码参考 `R/Chenova-Oreach`；分析参考 `R/.temp/agent-worktrees/oreach-350-hfr-plan`，固定71a4df2，只读。
- 原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。
- 阅读 `R/control2/CLOUD-ONLY.md`、`R/control2/HANDOFF-20261201.md` 冻结段、`R/control2/STATE.md` 最新段、`R/control2/reports/350-high-frame-rate-implementation-boundary.md`全文。
- 配套报告精确路径：`R/control2/reports/338-windows-sunshine-encoder-selection.md`、`R/control2/reports/327-windows-upstream-stream-contract.md`、`R/control2/reports/330-windows-regression-review.md`、`R/control2/reports/294-120fps-hardware-runner-feasibility.md`。
- Sunshine参考 `C:/Users/HEI/.fastctx/world/conversations/codex-6b158180/scratch/sunshine`；350证据 `C:/Users/HEI/.fastctx/world/conversations/codex-cd209d3b/scratch/350-source-evidence.json` 与 `350-static-contract-results.json`。归档为 `R/.temp/media-plan36/Sunshine-738edb646494753fed1a4e4155389ae8e6e11fba.tar.gz`，优先复用，不重复下载或运行。
- 指定实施工作树 `W = C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-351-windows-stream-config`；分支 `codex/windows-stream-config`。父集成须提供含S0的共同dev提交 `S0_SHA`，从它创建/复用干净工作树并记录完整SHA。不得在主Oreach或350分析工作树改源码；若同名目录已存在，先读Git状态，不覆盖他人改动。
- 父仓报告唯一写入 `R/control2/reports/351-windows-stream-config.md`。先写基线、方案、owner、CRLF检查和精确拟改列表，再改W内源码。

## 前置共享合同：只消费，不代写

S0由父集成独占 `app/src/commonMain/**`、`app/src/commonTest/**`，提供 `StreamPreference/StreamMode/StreamModeEvidence/StreamAttemptKey/StreamConfigurationState/ConfirmedStream/StreamChangeResult` 及可选 `MediaPlatformPort.streamConfigurationPort`，接口：

```kotlin
interface StreamConfigurationPort {
    val streamConfiguration: StateFlow<StreamConfigurationState>
    suspend fun saveNextStart(value: StreamPreference): StreamChangeResult
    suspend fun changeCurrent(target: MediaTarget, value: StreamPreference): StreamChangeResult
}
```

从350第7节核对精确语义及父集成提交。若派发时S0缺失，可继续读取现有Windows链和整理方案，依赖它的源码修改暂停并报告具体缺失；不得创建第二份模型、假默认接口或修改公共文件。S0共享视觉/控件须等344交还后由父集成整合。

共享默认：1280×720@30、8000kbps、H264/8-bit/SDR/1024；audio来自真实能力。初期网络预算策略2000–20000kbps，平台可缩小；高清8000、超清14000、原画30000超范围不可用，自动是默认策略。模式目录以整体tuple校验；120/144是候选，不是无条件可用按钮。

## 第一阶段独占写集

以下均相对绝对W；只修改实际需要的文件，新文件必须属于本清单：

1. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaBackend.kt`
2. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPort.kt`
3. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfiguration.kt`（新增）
4. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamCapabilities.kt`（新增）
5. `engine/ffi/src/assembly/windows.rs`（仅WindowsSinkOptions装配及直接必要接线）
6. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsStreamConfigurationTest.kt`（新增）
7. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPortTest.kt`
8. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaMappingTest.kt`
9. `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaFixture.kt`（必要fake接口适配）
10. `tests/media/windows-host/test_stream_config.py`（新增静态/来源合同检查）
11. `tests/media/windows-host/README.md`
12. `engine/host/windows/README.md`（修正旧强制软件文案并说明当前模式边界）

第一阶段不需要修改host的max_fps、PrivateConfig或native sink实现；它们已有目标传递与AUTO分支。若发现必须修改范围外的真实问题，先给父集成具体路径/原因，不能越界修。所有新增实现拆成小模块，不把配置状态继续堆进已很长的platform owner。

## 精确实现步骤

1. **确认当前链及行尾。** 先读 `SharedMediaBackend.clientOptions`、`WindowsMediaPlatformPort.start/startOwned/present/release`、`engine/media-api/src/checks.rs::ClientStartRequest.validate_for`、`engine/core/src/media_manager/requests.rs`、`engine/media-client/src/session.rs::run/cleanup`。核查base diff、`git diff --check`、`git ls-files --eol`；不要因换行重写全文件。
2. **启动快照。** Windows owner在start入口、第一次异步等待之前捕获S0 `nextPreference` 的不可变副本和revision。之后取到可信offer/本机caps才校验；外部再次save只改下一次，不改变本次payload。仍只领取一次真实route、使用同Surface注册和当前authorization。
3. **生成真实options。** `clientOptions`接收已验证preference和audio，使用JSON构造器或受类型约束序列化，不能插值任意字符串。填width/height/fps/bitrate_kbps，保持codec/bit_depth/hdr/packet_size和现有audio策略。`backend.start`调用仍走当前授权入口。
4. **能力交集。** `WindowsStreamCapabilities`从本次可信offer和本机能力取交集，逐条匹配同一个codec record。当前host只允许720p30，120/144返回有原因的Unsupported；不能覆写offer或将INT_MAX解释为硬解性能。没有S2时Windows host发布仍为1280×720/30，帧率高档保持不可用。其他经审核host提供的高模式仍须明确当前decoder是否有配置能力证据；未知时不凭INT_MAX启用。
5. **码率语义。** 保存的kbps是客户端网络预算；Sunshine会按FEC、音频、开销算编码目标。平台不回填同值作为encoderTargetBitrate；缺host确认则null。过限明确拒绝，不能隐藏clamp。选择超清应实际提交14000，不只改UI标签；当前流保持原配置，结果明确SavedForNextStart。
6. **自动解码。** 正式 `WindowsSinkOptions.prefer_d3d11va` 进入true，仍保留native_input=false和initial_audio_volume=0。通过已有`WindowsSinks`options和`Video::run`进入`VDS_AUTO`，不重写Moonlight选择、pacer、renderer或B帧身份逻辑。硬件选择失败可按上游回退软件；GPU名称、AUTO请求、能力hardware字段都不能当实际硬解成功。
7. **状态与错误。** OperationAccepted只产生Submitted，首帧只说明该attempt开始呈现。S0 ConfirmedStream的实际尺寸/编码目标字段没有观察入口则保持空；setup用的是请求参数，不能算host回执。错误结果保留请求值、阶段/原因；旧authorization/target/revision不回填，停止最终清除当次状态。预期Unsupported不得触发MediaStore通用异常→stop。
8. **当前会话请求。** `changeCurrent`检查目标后返回Unsupported，并说明需要重新连接/新批准或等待S1；不调用media.stop后自动start，不重复takeover，不换Surface，不把已撤销lease复活。允许用户显式保存下次偏好，UI由父集成S0实现范围标识。
9. **文档。** 写清可配置启动、默认30、AUTO与实际backend的区别、Windows120探测缺口、S1/S2依赖。原型的120候选和质量映射由S0统一，不在Windows私造另一套UI。

## 高帧率与动态修改的后续开关

以下不属于首阶段授权写集，必须由父集成提供对应已审阅提交/范围后再执行：

- **S2精确mode probe**：固定Sunshine `video.cpp::validate_encoder`只测1080p60；serverinfo没有模式表，launch/resume再probe也不变。父集成需先提供复用`validate_config`的受控tuple probe和实际session配置确认，更新integration/hash/来源门禁。届时Windows内部实现主要位于 `engine/host/windows/src/{encoder,observation,process,worker,lib,config}.rs`，可新增`stream_modes.rs`；每条能力绑定实际进程、adapter/output/backend及tuple，过期失效。不能只改lib.codec.max_fps或移除max_stream_resolution。
- **S1同批准重启**：父集成先落地manager、认证控制交易及回执。届时host的 `Worker::maintenance`（`engine/host/windows/src/worker.rs:736`）中CLIENT DISCONNECTED分支须仅对匹配requestId和streamRevision的有界交易延迟终止；真正断线和授权失效仍stop。`Worker::restart`现为配对取消恢复，不能拿来当画质切换。
- **运行失败的软件兜底**：338只证明probe阶段fallback。高模式实际encoder session失败不能假定会自动换software；必须有S1交易和新能力/新配置回执，才可有界重试。首阶段直接返回实错并保留原清理合同。

如S1/S2缺失，交付中逐项列为具体阻断，完成首阶段可完成部分，不把任务描述改成“120已完成”。

## 必要验证（CLOUD-ONLY）

本机只做源码/JSON/Python静态、文件/归档/hash与Git检查，不运行编译器、Gradle、Rust/Cargo/rustfmt、Java、Node、Sunshine、Moonlight、媒体或Windows应用。新增Kotlin/Rust/原生测试只写源码，交父集成云端执行。

云端验收必须覆盖真实本次改动：

- 默认preference生成与旧720p30/8000payload一致；8000→14000确实改变下一次ClientStart；单位14Mbps→14000kbps，audio/muted不回归。
- 当前host30上限拒绝60/90/120/144；720p120与1080p60不能合成1080p120；未知INT_MAX不能转化为HFR保证；错误不会发起新native start。
- 启动等待期间保存新revision，本轮仍使用旧submitted；新批准下一轮采用新值；过期target、停止中迟到结果不回填。
- 活动changeCurrent返回Unsupported，当前target、授权、Surface和呈现继续；不会触发disconnect/release。
- 真正hosted Windows编译与`:desktopApp:test`，父集成将WindowsStreamConfigurationTest加入必需名单，核验测试实际执行而非skip。
- 同候选正式默认720p30两轮：真实配对、AUTO实际fallback到software、帧解码/呈现、音频默认静音与音量、观看/控制输入、失焦ReleaseAll、stop/join后新批准重连。保留原renderer与B-frame reorder用例、host run_lifecycle端口/PID/取消/子进程/证书回归。
- 带实际GPU的云端才验硬件选择；记录实际AVHWDeviceContext类型/adapter和同session帧，不以`prefer_d3d11va=true`作通过证据。
- 120/144必须遵守350第10节的GPU/活动显示/源新帧/编码/网络/解码/呈现合同；普通hosted功能绿色不计性能完成。

父集成独占workflow、公共脚本、Shared UI合同、跨平台性能采集接线；本任务报告给出新测试类、现有入口和需要的参数，不自行改workflow或触发云端。

## 交付与限定提交

1. 先临时Python脚本静态复核参数/调用链/状态边界，放本任务scratch；人工复核修改对原默认、授权、audio、输入、Surface和清理的影响。只报现实会触发且有后果的问题，不追理论边角，不派生其他代理。
2. 最终报告列父集成S0_SHA、自己的基线、精确路径/函数、diff、静态结果、云端待验、S1/S2阻断以及默认/HFR真实状态。
3. 仅在指定W内提交本任务路径。用 `git diff --name-only` 核对与上列写集一致，逐路径stage新文件，`git commit --only -- <明确列出的实际路径>`；禁止git add -A和提交无关改动。标题英文前缀+简洁中文，例如`feat: 接通 Windows 启动流配置与自动解码`，正文详细写行为、测试及尚待云端的项目；注释简体中文且专业。
4. 返回完整commit SHA、干净/残留状态和父仓报告路径；父仓报告由父集成收录。不得提交350工作树、主源码或父仓其他改动；不推送、dispatch、合并或发布。
5. 禁止派生或联系代理，禁止clean/reset --hard/rm -rf，禁止改344视觉、348扫码范围。未获单独授权不能扩大上述冻结写集。


## 主代理派发补充：已固定的S0源码与共同基线

S0_SHA = `14ef45d243fbdf4d917b4fb3f9054be7ebc6e9f4`，已合入Oreach本地dev。请以此提交建立指定独立工作树。公共应用合同已实现，不再等待350或344；主代理在不重叠的ui/session、ui/integration继续控件接线。344仅独占phone/desktop/theme与preview，不能改你的平台媒体；357独占scan/MainActivity扫码接线，352不要修改MainActivity。

必须先读此SHA的domain/StreamConfiguration.kt、StreamConfigurationPolicy.kt、StreamConfigurationOwner.kt、StreamConfigurationStore.kt和MediaPlatformPort/MediaState/MediaStore；这些具体定义优先于350中的建议名称/字段。公共接口getter为MediaPlatformPort.streamConfigurationPort，默认null。推荐平台持有StreamConfigurationOwner并将其作为该getter，所有配置状态使用同一owner，不复制公共状态机。

- `begin(authorization): StreamStartAttempt`必须在start入口第一次await之前执行，仅client角色调用。返回不可变key/preference；平台自己的锁/失败清理仍保持。实际start失败必须failed(key,reason)，平台完全释放后closed(key)，否则下一次begin会准确拒绝未回收旧流。
- 拿到可信offer与本机精确能力后构造`StreamConfigurationCapability`，每个候选提供Host与Client两角色的`StreamModeEvidence`，字段level/owner/observedAtMillis/unsupportedReason按实际证据填写。使用`capabilities(key,value)`与`StreamConfigurationPolicy.validateForStart(frozenPreference,capability)`；禁止靠默认next或独立max组合启用高档。无精确高模式证据保持拒绝。
- `StreamConfigurationPolicy.options(preference,audioEnabled)`生成原v1完整JSON。偏好qualityPreset须和预算一致；custom用null，自动标签统一“自动”。next revision由owner原子递增，save时旧revision拒绝覆盖新选择。
- `submitted(key,MediaTarget)`在真实OperationAccepted后，`streaming(key,target)`在实际首帧/呈现后；两者不生成ConfirmedStream。`failed/closed`及迟到回调使用原key，不能用最新state.attempt冒认旧回调。
- `StreamConfigurationStore`由MediaStore持有并收集到MediaUiState.streamConfiguration。`changeCurrent`在当前阶段返回Unsupported，不调用原停止路径。ConfirmedStream各字段为带来源的ObservedStreamValue，当前缺远端回执时保持null。
- 新公共StreamConfigurationTest共12项源码已提交，类型编译/运行等待云端；本机8文件Kotlin静态语法解析、原v1字段和LF检查通过。若云端发现公共合同编译/语义缺陷，报告确切点，不能越界改公共源。

任务完成按原限定路径提交和交最终报告，父代理复审整合后统一云端运行。S1/S2后续仍单独实施；本轮启动配置、真实能力和错误路径要做完。
