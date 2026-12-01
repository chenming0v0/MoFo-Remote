# 298：Windows 真实 B 帧身份回归

## 实现前方案与文件归属

基线：Oreach `dev` / `5661d09f21b51676a17235d3dc5e55920a7785ab`，包含 `c9a966a`。执行分支：`codex/oreach-frame-reorder-regression`。工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-298-frame-reorder`。

开始时源仓工作区及暂存区均干净；目标目录已跟踪文件为 UTF-8/LF，`git diff --check` 通过。父仓存在其他任务改动，报告只写本文件。

独占文件：`tests/media/windows-client/reorder/` 新夹具；`tests/media/windows-client/CMakeLists.txt`、`run_cloud.py`、`verify_evidence.py` 中本场景接线。生产 decoder、ABI、vendor、workflow、源码锁和 292 文件保持原文件字节。

实际 workflow 调用链：`.github/workflows/media-control2.yml:432` → `scripts/media/cloud_checks.py:48` → `renderer_smoke.exe`；音频作业在 workflow 第 490 行复用同一入口。打包器只收集既有测试 EXE，因此由 CMake 对旧 `renderer_smoke.cpp` 的入口重命名，再将新的入口与回归源文件编入同一个既有 EXE，先执行原有完整两轮 no-B/音频/读回/resize 回归，再执行新场景。测试目录 `run_cloud.py` 同样使用该入口。

方案：在云端用随包固定 FFmpeg/x264 生成短 H264 B 帧流；由同版本 ffprobe 的 packet `pos/size` 和 frame `pkt_pos/pkt_size/pict_type` 建立解码与呈现顺序表，断言存在真实 B 帧及顺序反转。为 AU 赋予大于 32 位的 index/PTS，经实际 Windows C ABI 验证 decoded/presented 事件与表对应、隐藏窗口释放及 stop 后统计守恒；直接复用当前生产 bridge 源码补充真实 FFmpeg opaque tag 的重复呈现与最后引用释放测试。Python 证据校验从元数据重建表并验证原始事件，不接受手填通过标记。

本机验证限于 Python 文本/JSON/内存夹具、静态解析和 Git 检查；真实 C++ 编译与媒体执行等待主代理统一推送后的 Windows 云端任务。本任务不推送、不 dispatch、不联系或派生其他代理。

## 交付结果

实现已提交到隔离分支，提交 SHA：`b54bbbea9a2124f2e807e1a66060638123b60dd5`，标题：`test: 增加 Windows B 帧身份云端回归`。采用 12 条精确文件路径执行 `git commit --only`。提交后隔离 worktree 干净；未推送、未 dispatch、未派生或联系其他代理。

本次提交 12 个文件，873 行新增、7 行删除。所有源码改动均位于 `tests/media/windows-client/`：

| 文件 | 作用 |
| --- | --- |
| `CMakeLists.txt` | 将原入口重命名，并把新增场景及未修改的生产 bridge 编入既有 renderer_smoke EXE |
| `run_cloud.py` | 暂存配套 ffmpeg/ffprobe，保留既有执行链；原 no-B 参数保持，媒体文件名改用 ASCII 相对参数以兼容中文目录 |
| `verify_evidence.py` | `--smoke` 强制校验 reorder 产物，并提供只读 `--reorder` 入口 |
| `reorder/cloud_main.cpp` | 先执行原两轮，再生成夹具并调用三个新场景；GitHub Windows 限制、工具超时、整体 180 秒截止 |
| `reorder/fixture.h`、`reorder/fixture.cpp` | 固定 48 帧 640×360/12 FPS、`-bf 2`、关闭 B 自适应/pyramid/场景切换；解析实际 ffprobe 来源并生成输入表 |
| `reorder/event_log.h` | 保存真实事件，核对完整 index/PTS、输出顺序、重复计数及解码覆盖 |
| `reorder/sink_regression.cpp` | 生产 DLL C ABI 的真实呈现、空闲重绘、隐藏窗口、stop/cleanup、HWND 与过期句柄测试 |
| `reorder/bridge_regression.cpp` | 真实 FFmpeg send/receive 和 opaque tag 生命周期；重复呈现接点及保留 clone 后最后 unref |
| `reorder/verify.py` | 从原始 ffprobe 元数据重建输入表并校验三组原始事件、摘要与统计守恒 |
| `reorder/test_verify.py` | 13 组 Python 文本/JSON/内存验证，覆盖具体回归反例及既有 smoke 入口的必经校验 |
| `reorder/README.md` | 执行入口、产物与验收机制说明 |

## 真实回归机制与现有入口

已读取固定 FFmpeg revision `946fcce07b6dcd0331c8cc609192aeff5e1924f8` 的 `fftools/ffprobe.c`，确认该版本通过 packet opaque 数据保留并输出 `pkt_pos/pkt_size`。云端使用随包锁定构建的工具；`windows_clients.py:53–61` 原本就收集并要求 ffmpeg.exe/ffprobe.exe。

回归由 ffprobe packet 列表得到 AU 解码顺序，由实际解码 frame 列表得到呈现顺序，再用文件位置与长度一对一关联。48 个 packet 必须完整分割码流，48 个输出必须唯一对应输入，必须包含 B 帧且实际顺序不同。索引为 `2^32 + 100 + decode_order`，PTS 为 `2^33 + presentation_order * 1000000 / 12`，均明确超出 32 位。

`present` 场景通过生产 `oreach_media_windows_sinks_create_v1` 与 video sink setup/start/submit 提交全部 AU，按 ffprobe 的呈现顺序核对 decoded 事件。每个 presented 必须已被 decoded、保留同一 index/PTS、唯一且顺序正确；至少 12 帧实际呈现并出现重排。保留 pacer 的正常丢帧行为，最终统计负责核对去向。空闲窗口重绘不得增加呈现计数。

`hidden` 场景隐藏实际 HWND 后提交 12 个 AU，要求产生解码输出且无 presented；stop/cleanup 后所有 12 帧都必须记入 dropped。两个 sink 场景都检查 cleanup 小于 10 秒、调用方 HWND 保留、destroy 后句柄过期及观察期内无迟到回调。

`bridge` 场景直接编译复用当前生产 bridge 原文件，真实 FFmpeg 产生 tag；对偶数呈现序号的输出各调用两次 `presented` 接点，计数必须只增加一次。奇数输出保留一个 AVFrame clone，在 decoder 销毁之后再释放，dropped 必须仅在最后引用解除时增加一次。该场景用于精准验证去重/引用计数，实际 Windows Present 由 `present` 场景覆盖。

冻结 sink ABI 没有 EOS/drain，三个场景均要求 stop 前确有 1–3 帧重排尾部尚未输出。最后统计必须满足 `received = unique_presented + dropped`，并与逐帧事件一致。实际 cloud 调用链为：

```text
media-control2.yml → scripts/media/cloud_checks.py
  → renderer_smoke.exe
    → 原 renderer_smoke_original_main（完整两轮 no-B / 音频 / readback / resize）
    → make_fixture → run_bridge → run_sink(present) → run_sink(hidden)
  → verify_evidence.py --smoke → verify_reorder
```

新测试与既有打包 EXE 同属一个 target，因此无需修改 workflow、cloud_checks.py 或打包清单；现有音频 cloud_checks 入口同样运行新增测试。任一场景失败都会使 renderer 或 renderer-evidence 步骤失败。产物位于原 renderer evidence 下的 `reorder/`，由既有 artifact hash 清单封存；独立 run_cloud inventory 递归包含新增证据。

## 已完成的本机验证

- `python -B tests/media/windows-client/reorder/test_verify.py -v`：13 组全部通过。包括旧 FIFO 的完整 index/PTS 错配、无 B 帧、无真实重排、packet 来源缺失/重复/错长、64 位截断、重复或未解码 Present、遗漏/重复 dropped、过早最后引用释放、清理超时/迟到回调、IDR/错误/跨生命周期事件。完整证据读取与旧 smoke 入口必经新校验也通过内存夹具验证。
- `python -B tests/media/windows-client/check_static.py`：通过，核对 36 个 vendor 文件、5 个 shader、9 个 pull 接口与冻结 ABI/导出集合；本轮没有重新使用归档校验。
- 6 个新增 C++ 源/头文件通过 tree-sitter C++ 静态语法解析，未调用编译器。
- 12 个交付文件全部为 UTF-8/LF、无 BOM、无行尾空白；`git diff --check`、暂存差异检查均通过。
- 相对基线核对生产 Windows 目录（含 vendor）、冻结 ABI、workflow、全部 scripts/media、源码锁、292 三文件与原 renderer_smoke.cpp：无差异。旧 no-B 测试源码及各项门槛保留。

本机验证日志：

- `C:/Users/HEI/.fastctx/world/conversations/codex-cb6b95a9/scratch/298-memory-tests.txt`
- `C:/Users/HEI/.fastctx/world/conversations/codex-cb6b95a9/scratch/298-check-static.json`
- `C:/Users/HEI/.fastctx/world/conversations/codex-cb6b95a9/scratch/298-static-review.json`

## 云端待验与整合

该 SHA 尚无云端编译或媒体执行结果。依任务要求，当前没有运行本机 cmake/C++、ffmpeg、ffprobe、EXE 或媒体，也没有推送/dispatch。主代理可审阅并整合 `b54bbbea9a2124f2e807e1a66060638123b60dd5`，统一推送后使用现有 Windows cloud 入口验收；无需另增测试启动命令。

云端成功必须同时具有既有两轮 no-B 产物，以及 `reorder/fixture.h264`、`packets.txt`、`frames.txt`、`input.json`、三组 events JSONL 和摘要，并使 `verify_evidence.py --smoke` 完整通过。当前 Python 内存测试与静态解析只证明测试逻辑和接线检查结果，真实 C++ 链接、Windows receive/Present 和释放统计仍以该提交进入云端后的实际产物为准。
