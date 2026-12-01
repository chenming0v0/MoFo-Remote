# 330：327 Windows 回归复审

## 修改前记录

- 执行者及独占 owner：本任务会话 `codex-facfb3ce`；不派生、不联系其他代理。
- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。
- 来源分支：`codex/windows-upstream-stream-contract`，基线 HEAD：`59fec221554e09e01fc7ee6c9b28ab97b3b30a85`。
- 独立工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-330-windows-review`；分支：`codex/windows-regression-review`。来源分支不作修改。
- 创建后工作树与暂存区干净，`git diff --check` 通过；独占目标文件均为 LF，无 CRLF、裸 CR 或 UTF-8 BOM。
- 源码独占写集：`tests/media/windows-client/reorder/` 现有文件，以及必要的 `tests/media/windows-client/verify_evidence.py`。父仓只写本报告；临时脚本和检查结果写当前会话 scratch。
- 生产 decoder、vendor、冻结 ABI、workflow、打包脚本及其他文件只读；原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 只读。

## 复审方案

1. 完整读取 327/298 任务与报告、生产 bridge/video/upstream_ffmpeg/observer、固定 Moonlight SPS fixup 和 x264 set.c，判断真实 B 帧 bridge 与独立 no-B/ref1 完整 DLL 场景是否覆盖实际产品风险。
2. 对照 CMake、云端调用、打包与证据校验链，复核 C++ 语义、ffprobe 字段来源、无 B 尾帧、隐藏窗口、超时、生命周期，以及既有音视频和 resize 门槛。
3. 校验已有精确 ZIP 的大小、SHA256、CRC；用临时 Python 脚本直接复核原始 bridge 数据，并验证错误合同、假 B、FIFO、身份截断、释放错误和缺失证据的拒绝。
4. 仅修复现实可触发且影响本次改动的问题，在源码编辑前记录发现与依据；无可修问题则交付详细证据。
5. 运行必要的 Python 内存回归和静态检查，核对独占写集与受保护源码，精确路径 `git commit --only`，记录提交与待云端项。

## 执行边界与状态

遵守 `control2/CLOUD-ONLY.md`：本机只做源码、Git、Python 静态/内存/文件/归档检查；不执行 C++ 编译、FFmpeg、播放器、Node、Gradle、Cargo、ADB 或平台程序。不推送或 dispatch。真实 Windows 构建、解码、Present 与隐藏回收由主代理安排云端验收。

## 编辑前确认的实际问题

`reorder/fixture.cpp:58–67` 对低延迟夹具调用 `ffprobe -show_streams ... refs ...`，随后强制读取 `refs=1`。固定 FFmpeg `946fcce07b6dcd0331c8cc609192aeff5e1924f8` 的 `fftools/ffprobe.c:1989–1990` 只在 `dec_ctx && do_read_frames` 时输出 `refs`；2697–2699 行仅由 show/count/analyze frames 开启读取。327 命令没有任何开启项，因此 `stream.txt` 缺少 `refs`，C++ 的 `fields.at("refs")` 会使完整 low-delay 场景在提交帧之前失败。`-show_entries` 只选择输出字段，不开启解码读取。

这已由临时脚本 `330-probe-contract.py` 对固定上游源码与实际 C++ 参数独立复现。现有 16 项内存测试全部通过，说明原内存夹具总是预填 `refs`，未覆盖实际命令的上游输出条件。固定来源文件已与锁中 commit URL 的只读原文逐字节比对。

计划精确修改：为 stream 探测增加 `-count_frames`，保持 `refs=1`、真实 B 帧、64 位身份、生命周期及原 smoke 门槛；现有 `test_verify.py` 增加探测参数合同回归，并扩充缺字段/缺证据/错误合同的拒绝；README 说明 refs 来自真实解码后的 SPS 参考帧数。只修改这三个既有文件。

现有 ZIP 已校验大小 38200543、SHA256 `80514ca538bb069e7a47bfe91e5c313968e2bd4a0eda8c5b4df9d99d5de2d621`、CRC 及 52 项内部 SHA256。原始 bridge 通过当前门槛：48 提交、47 解码、24 呈现接点、48 次调用、31 个 B 帧、最后引用 dropped 23→24。失败 sink 的原始日志确认 SPS fixup 后 frame104 参考帧错误。该旧 ZIP 缺少 327 的独立低延迟证据，不能记作新完整回归成功。

## 复审结论与产品合同

327 的双场景划分符合当前固定上游与真实产品协商链；发现并修复一个会阻断 low-delay 回归的 P1 问题，即上述 ffprobe `refs` 采集未开启帧读取。没有发现需要修改生产 decoder 或第二个需要修复的实际问题。

已独立核对的产品证据：

- `engine/client/windows/native/common.h:13` 初始化清零的 sink 表；`media_windows.cpp:57–62` 没有设置视频引用失效能力。`engine/media-client/native/callbacks.c:108` 将这些能力映射给 common-c。
- 固定 common-c `b618ef257573b49d779ed8bf47ff1f46deca7154` 的 `src/SdpGenerator.c:476–487` 在无 reference invalidation 能力时请求 `maxNumReferenceFrames=1`。
- 固定 Sunshine `738edb646494753fed1a4e4155389ae8e6e11fba` 的 `src/video.cpp:2335–2336` 设置 `max_b_frames=0`，2354–2357 行应用客户端请求的参考帧上限。完整 DLL 的 no-B/ref1 场景覆盖该产品合同。
- 固定 Moonlight `a85f933ed0bcdefd47e70719a3b8d2f98b840897` 的 `ffmpeg.cpp:710–719` 启用 SPS fixup，1784–1804 行限制参考数与 DPB 为 1。固定 x264 `b35605ace3ddf7c1a5d67a2eb553f034aef41d55` 的 `encoder/set.c:147–153` 明确要求有 B 时至少两个 DPB 槽。旧 B 夹具含 31 个 B 帧，超出完整 DLL 的这个合同。
- `moonlight_bridge.cpp:94–171` 用 COPY_OPAQUE 的实际 packet/frame 引用传递 64 位身份，解码与呈现事件读取 FrameTag；原始真实 B 证据覆盖这个生产实现。完整 DLL 的呈现事件仍来自 `moonlight_observer.cpp:28–47/102–107` 的 Windows 呈现接点与可见性检查。
- 上游 `ffmpeg.cpp:2042–2058` 仍用 FIFO 队列为 AVFrame 写入上游 PTS，冻结 ABI 事件的 PTS 来自独立 opaque tag；`pacer.cpp` 的调度按解码输出队列和 Vsync 处理，不按该 PTS 排序。当前产品输入无 B 帧，未找到因 327 划分而遗漏的现实重排产品路径。bridge 证据不被当作完整 DLL 支持 B 帧的证明。

## ffprobe 来源、尾帧与生命周期复核

- 固定 `fftools/ffprobe.c:1779–1792` 将真实 packet 的 pos/size 写入 opaque_ref，2655 行启用 copy_opaque，1512/1534–1537 行从解码输出引用中读取 pkt_pos/pkt_size。AU 身份表没有依赖容器中不存在的时间戳。
- `has_b_frames` 来源是 `codecpar.video_delay`（1954 行），并非 B 帧计数。C++ 与 Python 同时验证逐帧 `pict_type` 和真实顺序，因而没有以该字段替代 B 帧/重排证据。
- `refs` 来源是 `dec_ctx->refs`（1989–1990 行）；H264 解码器 `h264_slice.c:1097–1100` 将实际 SPS 的 `ref_frame_count` 写入该字段。修复加上 `-count_frames` 后，ffprobe 在输出 stream 前读取并解码文件，仍要求 low-delay 的 `refs=1`。
- x264 无 B/ref1 的 VUI reorder 数为 0、DPB 为 1。固定 H264 `h264_slice.c:1295–1366` 在没有重排时立即选择输出；生产 Moonlight 使用 LOW_DELAY 和 slice threading（`ffmpeg.cpp:508–531`），没有 frame threading 延迟。`decoderThreadProc:1867–1903` 持续 receive 到帧数追平，因此 no-B 场景要求 48/48 与 hidden 12/12 解码有源码依据。
- pacer 可能丢弃呈现帧，并保留一个延迟释放的 AVFrame；析构会释放 rendering/pacing 两队列和该引用（`pacer.cpp:48–90/376–395`）。生产 Video 先 stop/join decoder 与 pacer，再 reset bridge 和输出最终统计（`moonlight_video.cpp:71–85`），所以 hidden 在 cleanup 后所有 12 帧计 dropped 的门槛合理。
- sink 测试设置真实 HWND 可见/隐藏状态，验证 >=12 实际呈现、隐藏零呈现、空闲重绘去重、cleanup <10 秒、HWND 保留、stale handle、destroy 后无回调及 received=presented+dropped。单进程工具 60 秒超时与整个旧烟测加新场景 180 秒 watchdog 继续保留。
- C++ 静态复核包括 bool 参数声明/定义及默认值、条件运算符优先级、宽字符参数到 `vector<wstring>` 的构造、计数原子读取、对象/线程退出顺序，以及 std::map 缺键异常向现有失败入口传播。六个 C++ 源/头文件通过 tree-sitter；真正编译和链接仍待云端。

## 调用链、证据目录与旧门槛

实际入口保持：`media-control2.yml:432/490` → `scripts/media/cloud_checks.py:48–49` → 已打包 `renderer_smoke.exe` → 原两轮 `renderer_smoke_original_main` → B bridge → low-delay present/hidden → `verify_evidence.py --smoke`。

- `tests/media/windows-client/CMakeLists.txt:11–18/30` 把四个场景源文件与未修改的生产 bridge 编入既有 EXE；固定 FFmpeg 动态库和原 DLL 继续链接。
- `scripts/media/windows_clients.py:48–61` 打包同一个 EXE 和固定 ffmpeg/ffprobe；`package_sources.py:167–174` 收集整个 windows-client 目录，无需新增打包项或许可角色。
- `cloud_main.cpp:78–87` 分别写 `reorder/` 和 `reorder/low-delay/`；`verify.py:159–166` 从相同目录强制读取两套来源以及 bridge/present/hidden 三组摘要与原始事件。
- `cloud_checks.py:54–56` 的 finally 封存调用 `provenance.py:79–81`，递归收集全部文件；workflow 在 always 路径发布整个 evidence 目录。独立 `run_cloud.py:77–78` 也递归收集新目录。
- 原 `renderer_smoke.cpp` 的每轮 900 帧/30 秒、三次读回、300/600 帧 resize、首帧 <=10 秒、>=60 唯一呈现、音频设备 >=48000 帧或静音零播放及回收门槛保留，既有允许 `OREACH_MEDIA_NEED_IDR` 的返回处理也保留。原精确 ZIP 两轮各呈现 782 帧，首帧 15/5ms，属于静音证据；音频云端路径仍须独立验收。
- 相对 327 基线及其父提交 `4e87e8d8d58503378e53e4d22c9e65d9f629e328`，生产 Windows/vendor、公共头、协议回调、ABI 合同、workflow、scripts/media、锁、许可、旧 smoke/CMake/run_cloud 与 292 文件均无差异。

## 实际修改

1. `tests/media/windows-client/reorder/fixture.cpp:58–61`：stream 探测增加 `-count_frames`，保留全部合同门槛。
2. `tests/media/windows-client/reorder/test_verify.py:167`：新增第三方字段输出条件回归；已有完整读取测试扩展为两套目录全部 16 项必需文件逐项缺失、refs 缺失/错误、has_b_frames 错误及 input 合同错配的拒绝。
3. `tests/media/windows-client/reorder/README.md:14`：写明 refs/has_b_frames 的固定上游来源与测试方式。

共三个既有文件，40 行新增、11 行删除；UTF-8/LF、无 BOM、无行尾空白。`verify_evidence.py` 本轮无需修改。没有新增源码文件或许可角色。

## 已完成的本机验证与可复核证据

临时脚本与输出均在 `C:/Users/HEI/.fastctx/world/conversations/codex-facfb3ce/scratch/`：

| 证据 | 结果 |
| --- | --- |
| `330-source-audit.py` / `330-source-audit.json` | 固定 ffprobe、h264dec、h264_slice、x264 set.c、Sunshine video 源码版本/哈希核验；四份已有缓存与固定 commit 原文相同 |
| `330-probe-contract.py` / `330-probe-contract-before.json` | 从真实 C++ 参数与固定 ffprobe 条件复现 do_read_frames=false、refs 不输出 |
| `330-baseline-memory-tests.txt` | 修改前既有 16 项通过，确认原覆盖缺口 |
| `330-regression-before.txt` | 新增字段来源回归在修复前明确失败 |
| `330-probe-contract-after.json` | 修复后参数开启真实帧读取，符合 refs 输出条件；属于源码条件复核 |
| `330-memory-tests.txt` | 17 项全部通过，包括 16 项必需证据逐项缺失和合同反例 |
| `330-evidence-audit.py` / `330-evidence-audit.json` | 精确真实 ZIP 校验及桥接 48/47/24、31 个 B、23→24；11 类真实数据变体/缺失项均拒绝 |
| `330-check-static.json` | `check_static.py` 通过：36 个 vendor 文件、5 个 shader、9 个 pull 接口、冻结 ABI 与导出集合 |
| `330-static-review.py` / `330-static-review.json` | 六个 C++ 文件静态解析、Python AST、独占写集、受保护路径、327 来源分支及 LF/diff 检查通过 |
| `330-final-state.json` | 精确提交三文件，工作树干净；真实 ZIP 来源 `16424e0` 与交付 HEAD 的 bridge/video/upstream_ffmpeg/observer 七个生产文件无差异 |

`330-evidence-audit.py` 直接读取已有 ZIP，未重新下载。拒绝反例包括 FIFO、B 流充作完整 low-delay、假 B、无重排、index/PTS 截断、少计/多计 dropped、过早最后 unref、缺最终统计及把旧 ZIP 当完整 327 成功。未伪造真实运行结果。

## 提交与待云端验收

已完成提交：`d5cd5a73f8c22c6caa63f52c24bf2c62e04902ba`，标题 `test: 修复 Windows 回归参考帧元数据采集`。

分支 `codex/windows-regression-review`，父提交 `59fec221554e09e01fc7ee6c9b28ab97b3b30a85`；以 `git commit --only` 精确提交上述三个文件，提交后工作树与暂存区干净。327 来源分支仍为原 HEAD。完整 commit 正文记录根因、修改和验证。当前状态：本任务复审、修复、本机允许范围验证与交付报告完成，等待主代理整合后的真实云端执行。

主代理整合后使用现有云端入口编译/运行，必须看到 `reorder/stream.txt` 与 `reorder/low-delay/stream.txt` 正常输出，low-delay refs=1/has_b_frames=0，B bridge 保留实际重排与最后引用门槛，完整 DLL present 48/48 解码且 >=12 实际呈现，hidden 12/12 解码、0 呈现、12 dropped，并通过 `verify_evidence.py --smoke` 和既有音频/resize 证据。180 秒总截止与各子进程超时也以云端耗时验收。

本轮没有执行本机 C++ 编译、FFmpeg/ffprobe、播放器、Node、Gradle/Cargo/ADB 或任何项目平台程序；没有派生/联系其他代理、推送、dispatch、清理/重置其他工作树。本机静态/Python 成功不记作 Windows 构建或媒体运行成功。
