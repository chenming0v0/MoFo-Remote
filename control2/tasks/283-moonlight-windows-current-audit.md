# 283：当前 Oreach Windows Moonlight 解码链审查与云端取证

## 当前执行授权

辰林在当前对话明确要求继续推进全部交接工作，并允许创建 `.temp` worktree、派子代理；已授权本任务按下文立即审计及进行有证据支持的限定修复，不需要再等待“动手”口令。先读此任务后执行。

## 背景和目标

上一轮 Windows Moonlight 实现代理已交付提交 `a2830f076903829a4c088d3a2107ab72c850e1b7`，但该提交基于旧 `419a941`，当前 `dev` 已通过另一条整合历史前进到 `d3fcf573ca8416e44eca09e63795bf5c091f6446`。当前 dev 已有 Moonlight FFmpeg decoder/pacer/D3D11VA/DXVA2/SDL renderer、桥接和统计，不要把旧分支大规模差异直接 cherry-pick。

## 工作区

主代理已把既有 `.local/wt/win` 快进到最新 `dev`。审查/必要修复在独立 worktree：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-283-windows`，分支 `codex/oreach-windows-decoder-audit`，基于任务开始时主仓 dev。只写 `engine/client/windows/**` 与 `tests/media/windows-client/**` 中本任务实际需要的少数路径；不得动工作流、主 UI、正式 Windows 平台测试目录、依赖锁、ABI、media-client 或 `.local/wt/win`。

## 必读材料与审查步骤

先完整读取本任务、CLOUD-ONLY、STATE最新记录、D025、旧任务226与报告226、报告271、报告273，以及 `third_party/media/upstreams.lock.json`、Windows vendor manifest、源集/版本门禁。

1. 复核固定 Moonlight Qt 上游 revision `a85f933ed0bcdefd47e70719a3b8d2f98b840897` 与归档 SHA256 `71a912104daf4c9a35ec85dfb40f0af215051d9c229f4cb0d3d45fc35a405cc7`：对照 `.temp/media-plan36` 的 lock/archive（若仍在）、提交中的上游源码哈希和GPL许可；仅静态字节核验。
2. 沿冻结 sink ABI → `MoonlightBridge` → 原始 Moonlight FFmpeg decoder/pacer/renderer 核真实提交/解码/Present路径；确认 `decoder_ffmpeg/video_pipeline/renderer_d3d11/renderer_sdl/h264_probe` 自研链不在当前构建，旧fps≤120和4096×2160硬上限已移除，帧号/PTS对应真实解码和实际Present，IDR/窗口重置/停止时上游线程及未消费帧按序释放。
3. 用报告271、273及当前 Oreach 最新 `media-control2` run 核对 event/attempt/source SHA、job、artifact绑定；检查Windows实际decoded/presented、帧率、恢复、输入反馈与真实云端设备证据。旧71ee673或另一SHA数据不得作为当前SHA通过证据。可下载云端artifact并做静态哈希/JSON/日志核验，不在本机运行EXE/媒体。
4. 对真实源码风险写临时Python源码/内存夹具，复现帧所有权/完成/stop顺序和统计关联，检查既有渲染/窗口输入功能未被破坏。只修由证据支持且会实际发生的问题。
5. 若源码合同已满足而缺少设备证据，则不做空改动；明确指出必须由GitHub-hosted Windows交互作业补证。发现问题时先写方案、文件所有权、LF/diff再修，精确路径提交在隔离分支。

## 执行边界

所有MSVC/CMake/FFmpeg/应用/驱动/媒体执行只允许真实GitHub-hosted；本机禁止编译或运行。不能降低120 FPS目标或验收阈值。不得 `git clean/reset --hard`、删文件或覆盖其他工作。不得联系或派生子代理。报告写主仓 `control2/reports/283-moonlight-windows-current-audit.md`。报告给出精确SHA、run/artifact、真实帧率/呈现/设备证据边界、修改和提交SHA或零改动、静态验证及下一云端动作。
