# 任务208：Windows 静音无输出设备回归修复报告

日期：2026-11-30。目标仓库：`Chenova-Oreach`，分支 `dev2`。

## 结果

已修复 Windows 客户端在协议音频模式为 `muted` 时仍初始化 SDL 音频并要求输出设备的问题。muted sink 现在可完成音频 setup/start，而不创建 Opus decoder、SDL 音频子系统、输出设备或工作线程；视频 sink 保持原有渲染流程。立体声模式与运行音量分离，初始音量为 0 时仍初始化输出设备，之后调高音量可继续播放。

## 调用链与改动

任务204确认的触发链仍成立：`capabilities.cpp` 在没有播放端点时只公布 `muted`；`engine/media-client/src/session.rs` 对 `AudioMode::Muted` 不要求 playback 能力；Moonlight C callback 仍执行 `audio_setup`，而 muted 音频包过滤发生在后续提交处。此前 Windows `Audio::setup/start` 在音量功能并入时丢失了 muted 模式早退，因此 sink 初始化失败会中断原本可用的静音画面会话。

- `engine/client/windows/native/audio_opus.h`：保留原有音量原子状态并加入独立 `muted_` 模式状态。
- `engine/client/windows/native/audio_opus.cpp`：恢复 muted setup/start 早退，但放在格式和生命周期校验之后；stereo setup/start 不查看运行音量，因此 `volume=0` 不会阻止设备初始化或 worker 启动。`submit()` 对协议静音和零音量分别丢弃数据；零音量清队列、恢复增益、generation 路由及设备/decoder/worker 清理保持原有逻辑。
- `tests/media/windows-client/renderer_smoke.cpp`：muted smoke 用 Windows CRT 将该进程的 `SDL_AUDIODRIVER` 指向不存在的驱动，强制覆盖 SDL 无可用音频后端的路径；audio 模式在 setup 前设音量 0，start 后恢复到 100，再经过既有真实播放帧阈值。没有新增 SDL 直链依赖，也没有更改 CMake 或 workflow。

`audio_opus.cpp/.h` 在 task208 开始前已带有未提交的音量功能改动；本次在其上恢复显式静音模式，并保留既有增益、静音清队列和恢复代码。仓库其他并行 dirty 改动没有纳入本任务范围。

## 本地静态与 fixture 证据

临时脚本位于 `C:/Users/HEI/.fastctx/world/conversations/codex-ae6d41d0/scratch/task208_verify.py`，从真实 HEAD 与当前源码提取 setup/start/submit/volume/run 函数体，复现相关控制流：

- HEAD 基线在 muted 下跳过设备初始化；按复审发现移除这两个早退后，模拟不可用 SDL 音频驱动会在 `SDL_InitSubSystem` 失败；修复后的 muted 分支 setup/start 成功绕过 SDL。
- stereo 分支的 setup/start 不读取 `volume_`，所以初始零音量仍进入 decoder/SDL/device 路径；恢复音量后 worker 可继续处理并消费音频。
- renderer smoke 的无输出驱动设置发生在两轮测试之前；音频模式先置零后 setup/start、再恢复音量。既有视频呈现、音频播放、generation 与清理门槛仍在。
- 临时 Python fixture 执行 **26 项断言通过**，fixture 自身 Python AST 解析通过；限定源码 `git diff --check` 通过。
- `audio_opus.cpp`、`audio_opus.h`、`renderer_smoke.cpp` 和 task208 均为 LF，CRLF 计数为 0。

本机只做源码读取、Python fixture 和静态检查，没有编译或运行 C++、SDL、WASAPI、应用、媒体或设备测试。

## 待 GitHub-hosted 验收

新代码尚未进入提交 SHA，当前没有这次修复对应的 hosted run。整合到 `dev2` 后，`media-control2.yml` 必须在 Windows hosted runner 通过原有构建与 `cloud_checks.py`：确认无可用 SDL 音频驱动的 muted renderer smoke 两轮仍能呈现视频并正常清理，且 final media gate 通过。

当前 workflow 默认的 `cloud_checks.py` 调用使用 muted 模式。stereo 初始零音量恢复场景已加入 renderer smoke 的 audio 分支，需在 hosted 音频端点准备后额外执行：

```bash
python -B scripts/media/cloud_checks.py --bundle build/media-release-clients --output build/task208-stereo-zero-evidence --audio
```

确认两轮画面及真实播放证据通过后，才能把 stereo 初始零音量路径标记为 hosted 通过。此轮没有提交、推送或 dispatch；task208 本地实现和静态/fixture 验收已完成，真实 hosted 验收待后续整合 SHA。
