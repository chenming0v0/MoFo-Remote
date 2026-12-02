# 444：真实云端 Windows 模式探测与 native 日志修复

已完成源码修复、原始云端证据回放、定向静态/mock验收及独占提交。提交 `50fcbfd9ecc2cba3dfaf7a78bda2643e69f6475b`，父提交 `00498b39754addb1933ace1de36fd514077295e4`，分支 `codex/windows-native-failures`，工作树干净。真实 Windows 编译、完整 probe 恢复、renderer/stereo 与 Rust restart 执行待父流程同候选 media-control2 验证。

## 修改前记录

owner 为 `codex-c50c565d`，独立执行，未派生或联系代理。W 为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-444-native-failures`；临时证据目录为 `C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch`。父仓仅新增本报告和同名 JSON，未提交父仓。

已全文读取任务444、CLOUD-ONLY及379/387/407/422/424/433/440报告，核对实际mode_probe/session/bridge/Video、capabilities和固定Moonlight decoder/renderer/Pacer生命周期。修改前已在本报告记录方案、精确6文件写集及owner/基线；工作区/暂存区干净，git diff --check通过，目标既有文件index/worktree均LF。最终6文件均UTF-8/LF，无BOM或尾随空白。

原方案为先核原artifact内部诊断和固定SDL失败回滚，再最小修复生产probe清理；独立解析Rust原生日志，保留方法与数量门禁，添加重复失败和runner回归。最终精确执行此6文件写集。

## 原始来源与失败证据

原运行：[run46771411940 / attempt1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46771411940/attempts/1)，完整源SHA `015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5`，windows-native job `143089094214`。

| 原artifact | API字节数 | 实际ZIP SHA256 |
|---|---:|---|
| hosted `15555316661` | 10529523 | `0ca39da18dd8b4ffe6fa76e8ef1ac139983e41f5a593892ad8489e2a31bd0476` |
| stereo-zero `15555845396` | 9979548 | `39a500bc124a3dc84c4cba15f94fa78b9c6d1cd59aa7957e6180feb1ea1d410f` |

ZIP分别为 `C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/hosted-15555316661.zip` 和 `C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/stereo-15555845396.zip`。两份均核对API run/head、attempt名称及内部身份、API大小/digest、ZIP CRC。hosted内部35项、restart内部3项、stereo内部31项校验和通过；两套运行目录各22个文件与mode-probe摘要逐一匹配。两条失败链实际使用相同EXE与DLL：

- mode_probe_validation.exe：`577c1cf8a3d071d915615a83aa98ba2d108a5afcc370ad143862da78c7fab656`。
- oreach_windows_media.dll：`473c50a348e3743a516d3cd4c7b781d87d1009d20ac7e5e0f627f7086287213c`。

完整原始日志：

- [hosted mode-probe.log](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/original-hosted/media-hosted-evidence/mode-probe/mode-probe.log:240>)，SHA256 `498545105489284137fe66b5f65b615877132202753fa31620bdebee110e5cb9`。
- [stereo mode-probe.log](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/original-stereo/renderer/mode-probe/mode-probe.log:240>)，SHA256 `e8beb8ab690504ba64c5899acf81715f448f7fcc7deefefe86cc7b7b8a5db950`。
- [native-windows.log](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/original-hosted/media-hosted-evidence/restart/native-windows.log:23>)，SHA256 `26f1ade7f5194d21b838feb0273ba4385e9ae3eb6c955e087130307b154ca76f`。
- [restart/results.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/original-hosted/media-hosted-evidence/restart/results.json>)记录native-client成功、native-windows原Rust退出码0以及解析失败；12项stream-restart因前项解析失败尚未启动。

两份mode-probe.log均在201行发布五档全部接受，239行发布第二代真实SDL初始化失败，240行报 `Probe leaked SDL subsystems`。前面的DXVA2失败后实际回退SDL，属于AUTO候选选择过程；真实生产DLL的windows-c-abi和decoder-auto-probe均已通过。异常发生在初始化故障注入后的资源清理，不能归因于144FPS配置不支持。两个renderer入口都因该probe非零提前停止。

## 根因与修复

固定SDL来源为 `5d249570393f7a37e037abf22cd6012a4cc56a71`，实际云端CMakeCache记录2.32.10，锁中patch_series为空。已从该固定提交读取[原src/SDL.c](https://github.com/libsdl-org/SDL/blob/5d249570393f7a37e037abf22cd6012a4cc56a71/src/SDL.c)，本地证据为 `C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/SDL-5d249570-SDL.c`。

`SDL_InitSubSystem(VIDEO|EVENTS)`先增加显式EVENTS引用，再为VIDEO增加依赖引用；VIDEO初始化失败时，flags_initialized尚无VIDEO，回滚只减一次EVENTS，留下引用1。AUDIO失败同样可能留下其EVENTS依赖。旧SdlSubsystem的initialized=false，因此析构不处理残留；下一次probe被资源占用闸门挡住。

现有probe本来就要求VIDEO/EVENTS/AUDIO全部空闲；修复在初始化前记录EVENTS状态，失败后只回收本次新增、仍存在的EVENTS引用。成功时原SDL_QuitSubSystem(flags_)路径保留，外部已有EVENTS继续由入口拒绝，未使用进程级SDL_Quit。真实云端负例追加同一非法driver的直接重复probe，要求仍返回初始化失败并完整回收，随后保留原owner驱动的第三代缓存恢复验证。

native-windows.log第23行是 `test msvc_loads_ucrt64_windows_sinks ... INFO: Windowed mode with DWM running`，第209行才是单独 `ok`，第211行汇总1passed、0failed/ignored/filtered。旧正则只识别同一行 `test name ... ok`，因此漏计。新增58行专属解析器按串行libtest的running、方法名、最终状态、每目标summary关联，支持原生输出穿插和多个target块，逐目标及全局精确校验。缺方法、重复、失败、ignored、filtered、错误计数及未结束目标均拒绝。runner保留原3条真实cargo命令、非零退出码拒绝与1+1+12数量，并把新解析器纳入来源摘要。

## 精确写集与Moonlight合同

| 已提交文件 | SHA256 |
|---|---|
| [engine/client/windows/native/mode_probe.cpp](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-444-native-failures/engine/client/windows/native/mode_probe.cpp>) | `9afc13a7d4b90d67da2a8905ba724a228a369fffa490dfd087fd7623d6c2af23` |
| [tests/media/protocol/restart_test_log.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-444-native-failures/tests/media/protocol/restart_test_log.py>) | `1782315afabc948111a3bd716154699e743fb81c8d087849c084c21765c3b11f` |
| [tests/media/protocol/run_restart_cloud.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-444-native-failures/tests/media/protocol/run_restart_cloud.py>) | `e61b366097e11b4235d9f9acf32b9607d874abcc3241799180c2181622cff3d8` |
| [tests/media/protocol/test_restart_cloud.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-444-native-failures/tests/media/protocol/test_restart_cloud.py>) | `3af1451876a996d665d89e248bbab3400f84643240905e56f63f3ec75a82dc78` |
| [tests/media/windows-client/mode_probe/cloud_main.cpp](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-444-native-failures/tests/media/windows-client/mode_probe/cloud_main.cpp>) | `c6b029a6ef0eba914d1b3e4b3d91d9d5eb6efa5db773b3b413e4ce3a307a05d3` |
| [tests/media/windows-client/test_mode_probe.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-444-native-failures/tests/media/windows-client/test_mode_probe.py>) | `b1920c5353528d4573f6f825d41a04a4dcabdd6264826a4321a421bd2ae01dca` |

6文件、208行新增、4行删除。生产mode_probe.cpp除SdlSubsystem类外与基线逐字节一致。原mode_probe_session、capabilities、bridge、Video、observer及407观察JSON/恢复/帧身份未变化；公共transport/cloud_evidence.py、443写集、core/FFI/host/platform/shared、锁/catalog/NOTICE/workflow均无改动。

固定Moonlight `a85f933ed0bcdefd47e70719a3b8d2f98b840897`的正式关系保持：probe与播放均使用FFmpegVideoDecoder(false)，AUTO先试硬件再软件，目标FPS传给Pacer::initialize；仅初始化样本固定720p60。probe的30/60/90/120/144完整tuple、实际pull等待、cleanup与连续前缀要求保留。生产播放仍重新初始化实际decoder/renderer。bridge合法注册、stop→decoder析构wake/join→Pacer释放→resetDecoder→bridge/window/SDL释放顺序保留。活动查询继续只读缓存，独立执行和DLL探测180秒deadline均不变，throughput_measured保持false。

对旧SHA、b6646467d70076b002da774a97a99b7ef2e5a03d、c2e50e49cf09d28cd078c5e4fc4f0b1419422a1b及本基线的92个关键源码逐字节核验，全部相同，故本次两根因在基线中仍然存在。任务说明的Android同名编译故障属于父已修项，本次未重复修改。只读API最后记录两个后续旧run均completed/cancelled，本会话未触发或取消运行。

## 定向验证

| 检查 | 结果 |
|---|---|
| test_mode_probe.py | 17项通过，保留全部32种连续前缀、真实pull/cleanup和来源反例 |
| test_restart_cloud.py | 11项通过，包含20种格式/缺项/重复/失败/skip/计数反例，runner成功1+1+12及失败中止mock |
| mode_probe/test_cloud.py | 12项通过，保留同源DLL与EXE、180秒timeout、旧源拒绝、失败日志与原renderer门禁 |
| 原始日志回放 | 原parser准确复现native-windows拒绝，新parser从原文件读出1项；原native-client结果不变；13种原日志变体全部拒绝 |
| 固定SDL源码模型 | 逐分支源码锚定，执行实际包装析构条件：VIDEO/AUDIO旧源失败后留下EVENTS=1，新源连续失败两次后恢复并归零；既有EVENTS/VIDEO/AUDIO隔离，外部TIMER保留 |
| 语法/文件检查 | 2份C++经tree-sitter语法解析、4份Python AST；6文件UTF-8/LF、无BOM/尾空白 |
| 既有原生/protocol静态 | 原生通过；protocol50文件及冻结11符号通过 |
| 固定Moonlight归档 | 36vendor、5shader、9pull函数及原tar.gz SHA256通过 |
| Git审计 | 精确6文件add/commit --only，提交blob=工作树=审阅SHA256，基线到提交diff --check通过，工作区/暂存区干净 |

本机执行40项Python测试及上述源码/文件/内存回放，没有编译或运行原生二进制、媒体、设备、应用或网络测试。原始失败mode-probe日志仍被完整生命周期验证器拒绝；未改写它或补造成功结果。

可复查脚本为 `C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/replay_444.py`，可通过 `python -B` 重放原日志及固定SDL模型。关键证据与其摘要：

- [original-artifact-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/original-artifact-verification.json>): `50e851ae3dad3d248bd24a6aa855e90085ceb7ddf7b0b4dbf37bcc102c03ef66`
- [stereo-artifact-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/stereo-artifact-verification.json>): `2e81fa046cc8523c0597c47c0d6b037056d9df33930b3c01fa05ea17dc29d650`
- [444-original-runtime-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/444-original-runtime-verification.json>): `09a19658a1cf7a7c7cf432a0b12755a36d4a50fe418466696cc7a688eb18c9d2`
- [444-replay-results.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/444-replay-results.json>): `79e701f05e5605f8551f4e80cfad8b33afb0ea325456239d6a48db0d610ce2e0`
- [source-comparison.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/source-comparison.json>): `fec03756892eb3ac3909a98131a2c4640464bba404bfb435fab9aa9b0834c02d`
- [444-static-review.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/444-static-review.json>): `a5a0d75da280c5e4a4c8157b8a9a6c9484bc526a128f178e549f36c407b0e2db`
- [444-committed.diff](<C:/Users/HEI/.fastctx/world/conversations/codex-c50c565d/scratch/444-committed.diff>): `5c7cb01c2b2013d3f1b3c7520312031a89741d622bbd3149c40f08441dcf387f`

所有原API、原日志、回放脚本、测试日志、文件摘要和绝对路径详列在[同名JSON](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/444-windows-native-failures.json>)。

## 父集成与云端待验

父流程仅需拣选 `50fcbfd9ecc2cba3dfaf7a78bda2643e69f6475b`；现有workflow已调用两个被扩展的Python测试和对应runner。新restart_test_log.py由同目录导入，已加入runner的sources摘要，无额外CMake、workflow、锁或407接口注册delta。

同一完整候选构建后，沿既有windows-native入口执行：

```text
python -B scripts/media/cloud_checks.py --bundle build/media-release-clients --output build/media-hosted-evidence
python -B tests/media/protocol/run_restart_cloud.py --bundle build/media-release-clients --fixtures build/media-clients/native-build/bin --output build/media-hosted-evidence/restart
SDL_AUDIODRIVER=wasapi python -B scripts/media/cloud_checks.py --bundle build/media-release-clients --output build/media-stereo-zero-evidence/renderer --audio
```

第三条沿既有真实WASAPI端点准备成功后执行。须取得同源生产DLL配置门禁、独立probe第1/2/3代与完整lifecycle、重复失败清理、恢复后的全五档实际软件回退；两native_loading及12restart方法均真实通过；恢复运行原两轮renderer、reorder/407观察及stereo-zero实际音频门禁，并按原规则绑定同SHA/run/attempt和运行文件摘要。当前新增C++仅完成语法/源码模型检查，真实类型/链接与SDL线程资源回收需此云端重验。

交付状态为代码修复与本机允许验证完成、云端重验待父流程。持续120/144FPS仍需原完整媒体吞吐证据。
