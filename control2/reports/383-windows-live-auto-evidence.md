# 383：Windows 完整原生闭环 AUTO 与实际 decoder 证据

## 修改前记录

- 独占 owner：本会话 `codex-1d25ccf8`。不派生或联系其他代理。
- 父仓 R：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；初读 HEAD `645589887333d341d6d636fb0262011125e2052b`。父仓仅写本报告；已有其他任务改动不纳入。
- 固定实施基线：Oreach `71dbb8f0887b1a86fa5605f520028d7176070e28`。
- 独占工作树 W：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-383-live-auto`；分支 `codex/windows-live-auto-evidence`。
- 原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。临时脚本/结果 T：`C:/Users/HEI/.fastctx/world/conversations/codex-1d25ccf8/scratch`。
- 已全文读取任务383、CLOUD-ONLY、368/361/380报告，以及350第10节；已核 live_sinks/run_live_cloud/cloud_interactive、生产装配/sink、MoonlightBridge/Video/observer、协议 Python ABI 与 cloud_audio 接入。
- Oreach 起始工作区干净，`git diff --check` 通过。四个拟改既有文件 index/worktree 均 LF，`.gitattributes` 要求 LF；新增源码及本报告使用 UTF-8/LF。
- 本机仅源码编辑、Git、Python 文件/hash/归档/静态/mock。真实编译、DLL、窗口、音视频运行交云端；本任务不 push/dispatch/cancel。

## 方案（修改源码前落盘）

1. 保留固定720p30、两轮真实配对及原30秒、60真实呈现、10秒首帧、WASAPI、按钮/随机文本/OCR、Shift断开释放和进程/窗口回收门槛。完整 live 的 options 改为 hardware=1（VDS_AUTO）、native_input=0；按正式装配调用初始音量0，播放验证时显式恢复音量并记录实际 ABI 调用及返回值。
2. 新增独立 `live_auto_evidence.py`，在同一锁下记录原始 decoded/presented/statistics 回调、观察序号与单调时间，保留64位 index/PTS、原始 context、sink/client handle、HWND、PID和每轮身份。回调只复制证据，不重入 native。
3. 在 stop/cleanup 前后及 destroy/窗口线程退出时保存生命周期记录。保留最后原始统计，要求实际帧、最终统计、同轮来源相符；发生真实不一致则保留原始产物并拒绝通过，不改变生产 bridge。
4. 保存每轮 JSONL、调用/终态证据和来源摘要；完整 live 校验核对固定白名单、源文件/锁/二进制摘要、source/run/attempt、两轮身份、重复/错 context、缺统计/缺终态。decoder_name 仅按真实 AVCodecContext 统计解释为本轮选择；硬件名字不作为 GPU adapter 或性能验收。
5. 新增纯 Python `test_live_auto.py`，通过 mock C DLL/窗口实际走 LiveSinks 参数及回调路径；覆盖正常软件回退、实际硬件名称记录、64位帧、重复/跨轮/改名/缺终态/改hash/旧software夹具等反例。将此测试显式接入 `cloud_interactive` 的完整 live 前置检查，不修改 workflow 或 host-exact/protocol OS 段。
6. 更新 README 对应 live 章节；复核精确写集与 LF/diff，执行针对性静态/mock和现有相关文件测试，独立工作树中精确路径 add、`commit --only`，报告交付SHA、文件、前后缺口、验证及云端需核条目。

## 独占写集

相对 W：

- `tests/media/windows-client/live_sinks.py`
- `tests/media/windows-client/run_live_cloud.py`
- `tests/media/windows-client/live_auto_evidence.py`（新增）
- `tests/media/windows-client/test_live_auto.py`（新增）
- `tests/media/windows-client/README.md`（仅完整 live 相关段）
- `scripts/media/cloud_interactive.py`（仅完整 live 前置测试、证据验证/白名单）

379 的 native probe/bridge、374 的 Android、其他正式UI/domain/worker/协议/ABI/vendor及原生 forced-software smoke/reorder保持原合同。

## 源码基线事实

- `engine/ffi/src/assembly/windows.rs:64` 正式装配为 prefer_d3d11va=true、native_input=false、initial_audio_volume=0；Rust sink 在 options 后调用 set_volume。
- `live_sinks.py:108` 原传 hardware=0、native_input=0，未设置初始音量；回调只保留呈现数组及覆盖式最后统计，没有保存 decoded、原始context或生命周期证据。
- `MoonlightBridge::sent` 从成功接受真实包的 AVCodecContext.codec.name/hw_device_ctx 生成 decoder_name；事件8携带真实计数。`Video::run` 在 decoder/pacer join后 resetDecoder/stats，cleanup再join视频线程。该字段不包含adapter身份或硬件性能。
- `cloud_interactive.verify_live_evidence` 原仅核两轮摘要/输入/截图hash，不核实际options、decoder与帧来源及清理后终态。白名单原未包括逐帧/调用证据。

## 执行结果

实现与定向验证已完成，以下均是本机Python静态/文件/mock结果。真实AUTO闭环仍交云端执行。

| 文件（相对W） | 最终变化 |
| --- | --- |
| `tests/media/windows-client/live_sinks.py` | 实际options入参hardware=1/native_input=0，保持stereo；初始set_volume(9,2,0)，首帧后由runner恢复100。构造时保存实际context、HWND、PID、client/sink句柄；回调复制交给独立collector；记录实际调用返回值及start/close/destroy/窗口回收。失败也封存trace；重复close不覆盖原始生命周期。兼容cloud_audio的ObservedSinks子类。 |
| `tests/media/windows-client/live_auto_evidence.py` | 新增独立采集、来源hash和纯文件校验模块。同锁序号/单调观察时间，完整64位frame_index/PTS，原始ABI/context/payload；两轮固定白名单、不同sink/client身份、播放期间decoder统计、close期间最后统计、逐帧计数与回收一致性、窗口及进程终态一起校验。 |
| `tests/media/windows-client/run_live_cloud.py` | 接入每轮绑定、AUTO/静音/恢复音量、真实配置/配对/Shift按住与释放记录；两轮trace和最终摘要在清理后验证。原720p30、30秒/60帧/10秒、WASAPI、按钮/随机文本/OCR和第二次配对保留。 |
| `scripts/media/cloud_interactive.py` | 完整live前显式执行test_live_auto；精确复制7个公开live文件；校验公开副本、实际二进制hash、源码/锁/source/run/attempt、原有画面/音频/输入和新增AUTO原始证据。host-exact/protocol OS循环及cloud guard AST与基线完全一致。 |
| `tests/media/windows-client/test_live_auto.py` | 新增21项纯Python测试。mock DLL/窗口实际走LiveSinks参数、callback、失败回收及公开文件验证器；另有多类subTest反例。只给纯文件验证器传入显式身份对象，不修改真实环境或cloud guard。 |
| `tests/media/windows-client/README.md` | 仅扩展完整live对应段，说明AUTO请求与实际选择、初始0音量、来源/逐帧/终态、白名单及云端验收边界。 |

## 前后实际缺口

- 修改前：完整live强制software，未执行正式初始音量0；没有decoded原始事件，presented只存index/PTS数组，统计覆盖旧值且不验context，未将decoder和关闭终态纳入完整验收。
- 修改后：完整live实际请求AUTO，保存实际options与初始/恢复音量调用。每轮使用原协议context `(media_id=9, wire_media_id=7, generation=2, session_id=protocol-harness)`，通过不同create句柄、轮次binding_id和锁下时间区分；不伪造第二轮generation，也不修改协议helper合同。
- 每条统计保留生产event8原始JSON，decoder_name来自既有成功接包AVCodecContext；回调5/6与context、64位身份及最终计数联合检查。最终要求decoded/presented逐条一致、received≥decoded≥presented、received=presented+dropped。decoded/statistics原生monotonic_us可为0；Python观察时钟独立保存，不用于宣称纯解码耗时。
- 音频的设备消费计数沿既有SDL统计/事件7验证；视频最终stats与音频关闭并发，因此不虚构两者最后通知的精确等值关系。
- source/run/attempt、锁、18个直接相关源码、4个实际运行二进制摘要进入来源对象，每轮trace通过来源对象摘要绑定；既有workflow的同SHA包准备门禁继续负责producer绑定。
- 公开白名单为live-evidence.json、live-auto-1/2.jsonl、live-1/2.bmp、desktop-layout.json、host-observation.json；实际文件摘要与完整名单一起核验。错误回调、缺终态、计数不符或迟到事件均失败并保留原始trace。
- 这次没有新云端实跑结果。software/hardware正例均为明确的Python模型；不能把模型写成AUTO软件回退或GPU硬解实测。实际出现hardware名称仍保留gpu_validation=not-established。

## 验证记录

| 检查 | 结果 |
| --- | --- |
| `python -B tests/media/windows-client/test_live_auto.py` | 21项通过；实际options参数、0→100音量、ctypes回调复制、frame_index超过2^40且PTS超过2^50、锁下并发序号、IDR/error路径、构造失败与音频子类、destroy失败、重复close、迟到事件、原时间/帧数/音频/输入/清理门槛、旧software参数、跨context/轮次、重复帧、伪decoder、缺终态、改hash/源/二进制、私有路径白名单及前置接线。 |
| `python -B tests/media/windows-client/reorder/test_verify.py` | 28项通过，原forced-software/B帧/低延迟/隐藏恢复证据合同保留。 |
| `python -B tests/media/windows-client/test_mode_probe.py` | 9项通过，既有AUTO候选来源合同保留。 |
| `python -B tests/media/windows-host/test_stream_config.py` | 8项通过，正式AUTO/默认配置/音量与输入合同保留。 |
| `python -B tests/media/windows-client/check_static.py` | 通过UTF-8/LF/BOM/尾空白、Python AST、冻结ABI/合同、36个vendor文件、5个shader、9个pull函数和native来源接线。未使用编译器。 |
| `T/383-review.py` | 精确6文件写集、hash/LF/AST通过；114个生产/native/协议/原生测试/workflow文件逐字节匹配固定Git blob；两个cloud guard和host-exact/protocol OS循环AST与基线相同。 |
| `git diff --check` | 通过，无CRLF整文件改写。 |

共66项针对性Python测试通过。日志分别为T下 `383-test-live-auto.log`、`383-test-reorder.log`、`383-test-mode-probe.log`、`383-test-stream-config.log`；静态结果为 `383-static.json`，独立审计为 `383-review.json`（含逐文件及测试日志hash）。新增文件最长约460行，collector/验证从原长文件拆出。

复审中实际修正了collector的kind参数冲突、失败路径重复close污染trace，以及cloud_audio替换LiveSinks类名时构造失败误入未初始化子类close的问题；对应真实Python调用路径已加入回归。没有更改键盘夹具或生产媒体逻辑。

## 云端需核条目

1. 主集成取本提交后沿现有media-control2构建同源Windows客户端和Sunshine包，保留prepare_interactive同SHA/run/attempt及完整hash门禁；本任务不推送、不触发工作流。
2. 真实interactive中 `live-auto-regression.log` 必须显示21项通过，随后完整live两轮各保留原30秒、>=60真实呈现、<=10秒首帧。真实源仍720p30，原native smoke/reorder继续forced-software。
3. 每轮trace的options实际hardware=1/native_input=0、初始音量0且首帧后恢复100；实际WASAPI消费、源音频观察、真实按钮/随机文本/OCR、Shift按住后断开release及第二次配对继续通过。
4. 核验同轮播放期间及关闭最后event8的decoder_name、原始decoded/presented身份、终态计数和drop回收。普通hosted预期软件回退；若真实decoded事件与最终统计不一致，保存完整JSONL、SUMMARY/BUILD-INFO及日志并据实失败，不能调整计数或降低门槛。
5. 最后stats必须在close开始后、client stop/cleanup/destroy返回前，且晚于全部视频回调；sink destroy成功、HWND线程join/窗口消失、100ms无迟到回调，随后Sunshine/输入进程退出。公开白名单及所有hash与source/run/attempt绑定。
6. 实际hardware名称仅说明既有AVCodecContext统计观察；GPU adapter/驱动、真实硬解吞吐及120/144验收仍按350第10节另行取得证据。379后续探测实现不能替代本任务的event8合同。

## 提交

- 完整SHA：`83e360f43cea58ea4e8362a738abaa5764496cce`。
- 父提交：`71dbb8f0887b1a86fa5605f520028d7176070e28`；分支 `codex/windows-live-auto-evidence`。
- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-383-live-auto`。
- 标题：`fix: 为 Windows 完整闭环绑定 AUTO 解码证据`；6文件，932行新增、61行删除。
- 已逐路径add，使用 `git commit --only -F T/383-commit-message.txt -- <6个精确路径>` 提交；正文为专业中文，英文fix前缀。提交后工作区/暂存区干净，提交diff检查通过。
- 提交文件与测试/独立审计记录的SHA256逐项一致；完整提交diff保存于 `T/383-committed.diff`，最终文件/父提交/行尾核对保存于 `T/383-final-state.json`。
- 父仓仅交付本报告，不提交父仓、不整合主工作区、不推送/dispatch/cancel，不派生或联系代理。
