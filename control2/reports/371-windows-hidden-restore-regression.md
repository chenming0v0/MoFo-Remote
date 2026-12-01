# 371：同一 Windows sink 隐藏恢复回归

当前状态：方案先落盘，指定 temp 工作树的实现、允许范围验证和精确路径提交均已完成。任务依据为 `control2/tasks/371-windows-hidden-restore-regression.md`；本机仅文件、Git、Python 静态与内存验证。新增真实 Windows 场景待父代理云端执行。

## 基线与范围

- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach 来源：`Chenova-Oreach`。
- 指定基线：`b0ebf9d3051b31efcaab4696a283404e31cb0b67`，已用 `git rev-parse b0ebf9d HEAD origin/dev` 确认三者一致。来源工作树干净，`git diff --check` 通过。
- 目标工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-371-hidden-restore`；分支：`codex/windows-hidden-restore-regression`。
- 已完整读取 CLOUD-ONLY、327/330/361 最终报告、当前 reorder、renderer_smoke、既定 Python 验证器及相关生产观察器/生命周期源码。361 的两套原始证据保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-9e98b315/scratch`，本轮只读。
- 精确源码写集为 `tests/media/windows-client/reorder/` 下的 `sink_regression.cpp`、`event_log.h`、`cloud_main.cpp`、`verify.py`、`test_verify.py`、`README.md`，以及新增小型纯 Python 阶段验证模块 `verify_restore.py`。父仓仅更新本报告。
- 六个既有目标文件均无 CR、BOM；保持 UTF-8/LF。生产 native/decoder/vendor、ABI、夹具编码策略、CMake、check_static.py、WindowsStreamCapabilities 及 368/360/365 范围只读。
- 自有临时文件目录：`C:/Users/HEI/.fastctx/world/conversations/codex-037b206d/scratch`。不派生或联系代理，不推送或操作云端运行。

## 已确认的缺口与方案

361 的 fdd 云端 Windows 证据通过原 B bridge、low-delay 可见 48/48/48、隐藏 12/12/0/12 与两轮 smoke。现有 `run_sink(..., true)` 在 SW_HIDE 后直接 stop/cleanup，没有同一个 sink 再显示。resize 的约两秒缺口来自固定注入夹具的 IDR 间隔，不能推算网络恢复时间。

1. 在现有 `sink_regression.cpp` translation unit 增加 `run_restore`，由既有云端入口在原三个场景后调用。只创建一次 HWND 和注册 sink，setup/start 一次，持续使用同一 owner/video userdata/context/generation，末尾统一 stop/cleanup/destroy。
2. 复用既有 48 AU no-B/ref1 夹具：可见时送 12 帧，隐藏时继续送 12 帧并等待全部解码；再次显示后送 24 次新身份/PTS 的输入。恢复先续送原 AU；若实际收到 IDR 请求或 NEED_IDR 返回，复用该夹具内真实 IDR 及后续 AU，保留 bytes/flags，记录原 AU、返回值和请求计数。
3. 同一加锁日志记录实际 ABI 回调、单调时钟阶段边界、窗口与句柄/context 身份、提交开始/结果。恢复首帧必须对应 show 后新提交的 64 位身份与 PTS，并以生产 Present 时间验证；隐藏阶段不许增加 Present。空闲重绘去重、旧句柄拒绝、HWND 保留、十秒清理、destroy 后无回调及最终统计守恒继续验收。
4. `verify.py` 保持旧三场景门槛，强制读取新增恢复摘要/日志；独立 `verify_restore.py` 验证完整阶段、输入来源、恢复首帧和最终资源回收。缺新增证据明确判为该场景尚未运行。
5. 扩展纯 Python 内存反例，覆盖缺阶段、替换 HWND/handle/context、隐藏 Present、旧帧冒充恢复、错误 PTS/时钟、IDR 来源及缺最终回收。保留原 17 项测试（包含 330 增补）和原 16 项必需证据检查。
6. 用 361 两套原始云端产物只读复核旧门槛及其既有反例，验证原始文件 hash 未变。旧产物缺新场景须被新总入口拒绝，不能记作恢复场景实测成功。执行 Python 文件/AST/静态解析、LF、diff 与受保护路径检查，精确路径提交。

## 后续云端入口

由父代理整合后使用既有 `media-control2.yml` → `scripts/media/cloud_checks.py` → `renderer_smoke.exe` → `verify_evidence.py --smoke`；本轮不 dispatch。新增真实 Windows 编译、解码、Present 与隐藏恢复结果待该入口执行。本轮静态/模型结果不计为媒体实测。

## 实际实现与复核

工作树从指定完整 SHA 创建，初始索引与工作区干净。最终写集严格为以下七个测试文件，全部 UTF-8/LF：

| 文件（相对 Oreach 工作树） | 修改内容 |
| --- | --- |
| `tests/media/windows-client/reorder/sink_regression.cpp` | 保留原 run_sink；同 translation unit 新增 run_restore，12/12/24 次提交，隐藏继续解码、恢复新帧、统一回收 |
| `tests/media/windows-client/reorder/event_log.h` | 实际事件补观察时钟、wire context/status；同锁记录阶段/提交及计数快照 |
| `tests/media/windows-client/reorder/cloud_main.cpp` | 原两轮 smoke 和三场景后追加 run_restore，保留 180 秒 watchdog |
| `tests/media/windows-client/reorder/verify.py` | 旧身份/事件门槛不变，总入口强制读取恢复摘要与日志 |
| `tests/media/windows-client/reorder/verify_restore.py` | 新增独立阶段合同、AU/flags 来源、完整生命周期与新帧 Present 验证 |
| `tests/media/windows-client/reorder/test_verify.py` | 原 17 项保留，新增 11 项阶段模型测试，共 28 项通过 |
| `tests/media/windows-client/reorder/README.md` | 记录阶段、文件、请求/IDR、回收合同与原产物缺项状态 |

新合同要求：

- `visible → hide_requested → hidden → hidden_drained → show_requested → restored → idle_begin → idle_end → stop → cleaned → destroyed → quiet` 十二阶段完整有序；同 HWND/owner/video userdata/context 贯穿生命周期。WindowSurface 在生产 Video::run 中创建一次，测试没有重复 setup/start 或 destroy/create。
- 初始可见 12 次输入全部解码并至少一次实际呈现；隐藏再送 12 次输入、累计 24 次全部解码，隐藏边界的 Present 计数不增加。恢复后再送 24 次，每次新 64 位 index/PTS，首帧必须由恢复后的提交关联到生产 Present 单调时间。整个新场景至少 12 次唯一呈现。
- `source_au/offset/size/flags` 与原 no-B/ref1 ffprobe 表绑定。先连续输入；实际 IDR_REQUESTED 或 NEED_IDR 才使用原 AU 0 的有效 IDR 和随后连续 AU，原 bytes/flags 不变；每个请求/失败返回后必须恢复新呈现。无请求时全部 48 次须解码；恢复期间在途输出只有明确请求中断或 NEED_IDR 才允许缺失。
- show_requested 至 restored 的窗口显示调用期间，旧帧可以成为旧帧呈现记录，但不能成为恢复首帧。已以计数自洽的模型验证该区分。
- stop 阶段必须有最终统计，`received=presented+dropped` 结清全部输入；cleaned/join 后无回调，destroy 后安静窗口至少 100 ms；保留 HWND、stale handle 和十秒 cleanup 门槛。

复核修正了本次新增测试的异常清理路径：生产 video userdata 直接指向 Owner 对象，destroy 成功后立即清零 RAII owner，随后仅记录原注册身份，避免后续断言失败时再次 stop/cleanup 已释放对象。该修正仅在新增测试中完成。

## 已完成的本机验证

所有临时脚本和输出均位于 `C:/Users/HEI/.fastctx/world/conversations/codex-037b206d/scratch/`：

| 文件 | 结果 |
| --- | --- |
| `371-baseline-tests.txt` | 修改前原 17 项通过 |
| `371-model-tests.txt` | 最终 28 项通过；连续、请求 IDR、NEED_IDR、在途输出中断四种纯内存正例，以及缺阶段、换身份、隐藏 Present、旧帧冒充、PTS/时钟、AU/flags、未恢复请求、缺回收等反例 |
| `371-evidence-audit.py` / `.json` / `.txt` | 361 两个原 ZIP 大小、SHA256、CRC 通过，两套各 26 个、共 52 个已提取 reorder 文件逐字节对应；每套 42 个事件/合同反例和 16 个原必需文件逐项缺失均拒绝，共 116 次拒绝验证 |
| `371-check-static.json` | 既定 check_static.py 通过；冻结 ABI/导出、36 个 vendor 文件、5 个 shader、9 个 pull 接口保持 |
| `371-static-review.py` / `.json` / `.txt` | 六个 reorder C++/头文件 tree-sitter 语法解析；Python AST、七文件写集、LF/diff、原 run_sink、原 17 项测试保留、单次创建/setup/start、阶段与源码一致和受保护路径检查通过 |

语法解析使用已有 Python parser 库，没有调用编译器。既定检查的全语言可选模式最初因现有缓存缺少 tree_sitter_rust 未完成；随后使用原检查默认模式，并对本轮六个 C++/头文件独立完成 tree-sitter 检查。结果不冒充完整跨语言语法检查或 Windows 编译。

361 原始 ZIP：

- `15538521433.zip`：38528183 字节，SHA256 `ec52a8405f98787f4d63e7d2e18a51180923adc3ffbe5ee5e5970fb20a83d6f8`。
- `15537611797.zip`：38042601 字节，SHA256 `f8ef046271b380bd0230b02fef5c1f62743621de91216ff3d8b759a8a6a81bc4`。

两套均重现原 bridge 48/47/24/24、可见 sink 48/48/48/0、隐藏 sink 12/12/0/12（提交/解码/呈现/dropped）；没有修改 ZIP 或已提取证据。旧验证函数 require/sections/number/identity_table/check_events/read_identity 的 AST 与基线相同，原 16 个测试方法正文不变，另一个原完整读取测试仅扩展新增文件。新总入口明确拒绝旧产物缺失 `low-delay/restore.json`，报“同 sink 隐藏恢复场景尚未运行或证据缺失”。

## 交接与云端验收

整合本提交后，父代理继续使用既有 Windows native/音频云端入口；`renderer_smoke.exe` 自动新增第四场景，`verify_evidence.py --smoke <renderer-output>` 或 `--reorder <renderer-output>/reorder` 强制检查 `reorder/low-delay/restore.json` 与 `restore-events.jsonl`。原 B bridge、两个低延迟场景、两轮音视频/读回/resize 和 180 秒 watchdog 均保持。递归证据封存入口无需新增配置。

云端应确认同 sink 的完整十二阶段、隐藏解码/零新增 Present、恢复新帧及最终回收；如收到 IDR 请求，核对实际请求、AU 0 原 flags/bytes 和随后新呈现。若实际运行暴露生产问题，应保留原始阶段日志与 renderer.log 交父代理；本轮不修改 368 生产能力探测或 decoder。固定夹具恢复耗时不作为网络恢复或 120 FPS 结论。

本轮执行边界：仅编辑/Git/Python 文件、归档、hash、静态与模型验证；没有本机编译或媒体执行，没有派生/联系代理、推送、dispatch、取消或清理其他工作树。

## 最终提交

- 完整 SHA：`15bbf2f4b488a33460cfdd6091f51ca53d3fc762`。
- 父提交：`b0ebf9d3051b31efcaab4696a283404e31cb0b67`。
- 分支：`codex/windows-hidden-restore-regression`。
- 标题：`test: 补齐 Windows 同 sink 隐藏恢复回归`；正文记录实际行为、旧门槛、验证与待云端项。
- 使用 `git commit --only` 精确提交上述七文件，570 行新增、6 行删除。提交后工作树与索引干净；提交 blob 与最后静态检查记录的文件 SHA256 相同，`git diff HEAD^ HEAD --check` 通过。
- 最终机器记录：`C:/Users/HEI/.fastctx/world/conversations/codex-037b206d/scratch/371-final-state.json`。
- 父仓仅保存本报告，不提交其他报告或改动。

本任务源码、验证和提交交付完成；真实新场景尚未运行，由父代理云端验收，不等待后续运行。
