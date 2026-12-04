# 283：当前 Windows Moonlight 解码链审计

审计日期：2026-12-02。执行 worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-283-windows`，分支 `codex/oreach-windows-decoder-audit`，基线 `d3fcf573ca8416e44eca09e63795bf5c091f6446`。

发现并修复了实际会发生的帧统计身份错配，提交为 `feb5e5b00f75bc611cea64c6a67648f06097902f`（`fix: 按解码帧绑定 Windows Moonlight 统计`）。提交仅在隔离 worktree，未推送。

## 源码审计与修复

Moonlight 解码线程会在上一 AU 尚未输出时继续向 FFmpeg 提交后续 AU。旧桥接在 `sent()` 把 frame record 放入 FIFO，再由每次 `avcodec_receive_frame()` 从队首取出。H.264 B-frame 的输入解码顺序和输出呈现顺序不同，FIFO 会把真实输出帧绑定到另一 AU 的 frame index/PTS。当前 `run_cloud.py` 的 renderer smoke 夹具明确使用 `-bf 0`，无法覆盖这个顺序。

修复通过 `AV_CODEC_FLAG_COPY_OPAQUE` 将 AU 的 `FrameTag` 由 `AVPacket.opaque_ref` 传至对应的 FFmpeg 输出 `AVFrame`；decoded/presented 事件直接读取该 tag。presented 标记使用原子交换去重，未呈现帧在 tag 最后释放时计入 dropped。tag 只在 `avcodec_send_packet` 成功后标记为已接受。live 状态在成功提交首个实时 packet 后开启，Moonlight 初始化/窗口重建期间的探测帧不计入正式统计。固定 FFmpeg revision `946fcce07b6dcd0331c8cc609192aeff5e1924f8` 的 `avcodec.h` 与 `decode.c` 已静态核对：该 revision 定义并执行 decoder `COPY_OPAQUE` 的 packet→frame 传递。

停止与恢复顺序仍由现有上游生命周期控制：stop 唤醒 pull 等待；销毁 decoder/pacer 并 join 线程后，`resetDecoder()` 完成尚未消费的 pending frame；AVBuffer tag 随未呈现 AVFrame 释放。窗口输入、SDL/D3D renderer、音频和冻结 sink ABI 未改。

改动文件均在任务允许目录：

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-283-windows/engine/client/windows/native/moonlight_bridge.h`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-283-windows/engine/client/windows/native/moonlight_bridge.cpp`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-283-windows/engine/client/windows/native/upstream_ffmpeg.cpp`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-283-windows/tests/media/windows-client/check_moonlight.py`

## 上游、静态验证与夹具

固定 Moonlight Qt revision `a85f933ed0bcdefd47e70719a3b8d2f98b840897` 的归档 SHA-256 为 `71a912104daf4c9a35ec85dfb40f0af215051d9c229f4cb0d3d45fc35a405cc7`；本机归档 hash、manifest 和提交 vendor 文件逐字节核验通过。36 个 vendor 文件、5 个原始 shader、GPL/LGPL 文本及 9 个 Limelight pull 接口均匹配。Windows CMake 仍使用 Moonlight FFmpeg/pacer/renderer；旧自研 `decoder_ffmpeg`、`video_pipeline`、`renderer_d3d11`、`renderer_sdl`、`h264_probe` 不在构建中。冻结 ABI 与导出集合的静态校验通过，120 FPS 和 4096×2160 的旧上限检查通过。

验证结果：

- `python -B tests/media/windows-client/check_static.py`：通过。
- `python -B tests/media/windows-client/check_moonlight.py --root . --archive <固定归档>`：通过；`archive_verified=true`。
- 临时 Python 内存夹具 [verify_283_frame_identity.py](C:/Users/HEI/.fastctx/world/conversations/codex-c66fb750/scratch/verify_283_frame_identity.py)：通过。输入解码顺序 `[10,13,11,12]`、输出顺序 `[10,11,12,13]` 下，旧 FIFO 错配 3 帧；opaque tag 映射全部正确；stop 将 2 帧各计丢弃一次；初始化探测帧被忽略，实时帧缺失 tag 可检测。
- `git diff --check`：通过；四个文件为 UTF-8/LF、无 BOM。提交后 worktree 干净。

依 CLOUD-ONLY，未在本机编译或运行 EXE、媒体、驱动；本机 Python 静态检查不能替代 MSYS2/C++ 编译器验证。

## 云端 run 与 artifact

GitHub 当前 Oreach `dev` 为 `93d54089ed48891df6c08448c60d780b04923979`。相对审计基线 `d3fcf573ca8416e44eca09e63795bf5c091f6446`，远端只多一个注册草稿 Kotlin 源文件与对应测试提交；Windows 文件没有变化。最新 `Media Native Control2` 仍是 run [46690853822](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46690853822)，event `push`、attempt 1、source SHA `d3fcf573ca8416e44eca09e63795bf5c091f6446`，终态 `failure`。因此它精确绑定审计基线源码，但没有 `93d5408` 或本次本地修复提交的同完整 SHA run。

Windows 云端 job `windows-native`（job `142797980243`）成功。artifact `media-hosted-evidence-46690853822-1`（ID `15514507773`，GitHub digest `sha256:fd8775bb74690bb29e912d9d60bf576880fd71c4bfe353d37547dd3011d3f15e`）中的 BUILD-INFO 绑定 run `46690853822` / attempt `1` / SHA `d3fcf573…`；内部 `SHA256SUMS` 42 项全部通过。Windows hosted viewport 为 1024×768。两轮软件解码 renderer smoke 各呈现 782 帧，首帧分别 9 ms 和 5 ms；日志实际 incoming/decoding/rendering 约 30 FPS，夹具编码为 30 FPS、无 B-frame。它证明固定基线上的真实 Windows 编译、renderer smoke 与帧呈现成功，不能证明 120 FPS 或 D3D11VA/DXVA2 硬件解码选择。

真实交互 artifact `media-interactive-evidence-46690853822-1`（ID `15514839560`，GitHub digest `sha256:8435eea9e6d70fbf5b95bd373513f81c487e94c3038e548e75dcc3b1df5d3065`）同样绑定 run/attempt/SHA。interactive job `142822418713` 失败：Tesseract 对 `live-1.bmp` 的 OCR 进程退出码 1，`live-evidence.json` 为 `status=failed`、`rounds=[]`，没有可用的实时 decoded/presented、FPS、恢复或完整输入反馈结论。独立 `protocol-os` 输入用例观察到 frame 17 的一次 click，host lifecycle 的 8 个用例通过；这些不能替代完整 Moonlight live round。交互 artifact 的内部清单有 248 项，其中 246 项可核对，缺少两个隐藏 tooling 源文件 `tooling/source/.gitignore` 与 `tooling/source/docs/.readthedocs.yaml`。

run 总体失败还包含独立 Android host-pair job 失败；Windows native job 本身成功。旧 run `46660930296` / `71ee673…` 与它的 artifact 仅保留为历史记录，没有当作当前 SHA 通过证据。

## 尚需云端验收

本地修复提交 `feb5e5b00f75bc611cea64c6a67648f06097902f` 未推送，按任务要求没有为它伪造或复用其他 SHA 的云端通过证据。该提交需在允许整合并进入 GitHub-hosted Windows 作业后，验证 C++ 编译、B-frame 解码/Present 的 tag 对应、stop/reset 回收、真实 interactive 输入与恢复；另需真实 120 FPS 与硬件 decoder 选择证据。当前 run 的 Tesseract 失败也需由后续 Windows interactive 作业修复后重跑。

## 主代理复核与整合方案

主代理审阅了 `feb5e5b` 的完整四文件 diff。它把输入 AU 的完整 frame index/PTS/queued 元数据放入 FFmpeg `AVPacket.opaque_ref`，通过 `AV_CODEC_FLAG_COPY_OPAQUE` 关联解码输出帧；呈现事件用原子标记去重，释放未呈现 tag 计入 dropped，decoder reset 不再依赖提交顺序队列。原始 Moonlight vendor 文件、冻结 ABI、上游源hash与锁均未改。B-frame重排夹具报告旧逻辑4帧中3帧错配，新映射正确，stop时两帧各计一次丢弃。

整合前Oreach `dev` HEAD为 `2e47e4f`，与修复共同祖先 `d3fcf57` 之后的 Oreach 提交没有改动上述四条文件。四条文件均为LF，提交静态差异检查通过。计划是将限定提交 `feb5e5b00f75bc611cea64c6a67648f06097902f` 整合进本地 Oreach `dev`，保留云端C++编译、B-frame媒体运行与帧统计关联作为待验，不在本机编译。
