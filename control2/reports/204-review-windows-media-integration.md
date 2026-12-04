# 任务204：Windows 媒体整合独立复审

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓库 `Chenova-Oreach`，分支 `dev2`。

## 判定

当前 Windows 媒体改动**不能标记为可通过完整 hosted 媒体验收**。发现一项必须修复的真实回归：本地音频模式为 `muted` 时，sink 仍强制打开 SDL 播放设备；当 Windows 没有可用播放端点时，原本应保持可用的静音画面连接会在音频初始化处失败。现有 `windows-native` renderer 检查在安装云端 VB-CABLE 端点前就以 `muted` 模式运行，因此也会触发这条失败路径。

该路径在“无播放端点”条件下由源码控制流确定；本次新 SHA 的 GitHub runner 尚无真实设备状态证据，所以不能断言这次 hosted run 必然在该处失败。产品语义已明确支持没有播放能力时选择静音，故该条件属于实际用户环境，需修复后再把整合标记为 ready。当前工作树未提交，task192 报告中的历史 run 不包含本次差异。

## 必须修复的问题

`engine/client/windows/native/audio_opus.cpp` 的当前 `Audio::setup` 无条件创建 Opus decoder、初始化 SDL 音频子系统并调用 `SDL_OpenAudioDevice`；`Audio::start` 也无条件要求设备存在。相同文件的 HEAD 基线在 `muted_` 时从 `setup` 和 `start` 提前返回，本次增加本地百分比音量后移除了这两处保护。当前 `Audio::muted` 只把音量写为 0，不能表达“协议音频模式为 muted、无需输出设备”。

复现调用链如下：

1. `engine/client/windows/native/capabilities.cpp` 会把无法打开 SDL 设备的端点报告为 `playback=false`，只公布 `muted` 模式；`engine/media-client/src/session.rs` 对 `AudioMode::Muted` 明确跳过播放能力要求。
2. `engine/media-client/native/portability.c` 即使 options 为 `muted`，仍把上游 stream 的 audio configuration 设为 stereo；`engine/media-client/native/callbacks.c` 注册并执行 `audio_setup`。静音包过滤发生在后续 `audio_submit`，不绕过 sink 初始化。
3. 现有 `tests/media/windows-client/renderer_smoke.cpp` 在静音用例仍调用 `sound.setup` 和 `sound.start`；`scripts/media/cloud_checks.py` 默认不传 `--audio`，因此显式选择 `muted`。
4. 当前 `.github/workflows/media-control2.yml` 先执行 `cloud_checks.py`，之后才运行 `Prepare the fixed signed Windows render endpoint`。若标准 runner 尚无默认 SDL 设备，静音 smoke 会在准备端点之前失败；同一代码也会影响没有扬声器、端点停用或音频服务不可用的实际用户。

修复方向是把“媒体音频模式为 muted”和“立体声模式下用户音量为 0”分开处理：静音模式无需创建 SDL 输出设备并应继续消费视频；立体声模式可以在初始音量为 0 时打开设备，以保留用户之后调高音量的能力。本次是只读复审，没有编辑产品代码。

## 其余链路复审

- hosted 桌面准备检查 GitHub-hosted Windows x64、交互桌面、工作区尺寸和真实桌面像素；布局函数把 host 与 renderer 上下排列。真实窗口后续还检查 `WindowFromPoint`、像素读回和截图 OCR。
- 同 run 的 client、Sunshine 和 host harness artifact 在交互 job 中按 `BUILD-INFO.json`、来源 SHA、run/attempt、锁摘要和文件 `SHA256SUMS` 复核。双轮 live evidence 要求每轮至少30秒、60帧、首帧时限、实际音频消费、OCR nonce/输入文本及键鼠释放；清理异常会使 evidence 失败。
- SDL 音量用例验证真实 WASAPI driver、初始消费、静音期间计数不增长、恢复消费、过期 generation 拒绝和 stop/join。其 workflow validator 对 run 身份与 artifact hash 进行复核。
- `engine/host/windows/src/audio.rs` 的独立 WASAPI 探针使用默认 Render endpoint 的 loopback capture，测试编码 440Hz coded tone；符合 D018 的产品采集 API 验收方向。
- `task194` 当前 gettext 修复仍通过其 29 项纯 Python 许可/来源夹具；该修复可继续进入后续同 SHA Windows hosted job。task195 任务文件已读；仓库中当前没有对应的独立复审报告。
- `upstreams.lock.json` 与 Windows `SOURCES.md`/`sources.json` 指向固定的 Sunshine、Moonlight common-c 与 Moonlight Qt 参考版本，并标明音频实现参考 `sdlaud.cpp`。本工作树没有本地已下载的上游源码缓存；复审未扫描另一工作组，也未运行上游程序。

除上述静音设备初始化回归外，未发现会在现实 Windows 运行中阻止本次整合的其它源码或证据门禁问题。

## 验证

临时验证脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-70c856ba/scratch/task204_verify.py`。它只解析源码并从文件 AST 中提取实际 Python 函数执行纯数据夹具，没有导入或启动媒体模块。

- 8 个相关 Python 源文件 AST 解析通过。
- 对照 `git show HEAD:engine/client/windows/native/audio_opus.cpp` 与当前文件，纯 Python 复现 muted/no-endpoint：旧实现成功跳过设备初始化；新实现到达 `SDL_OpenAudioDevice` 并失败。复现输入同时取自当前 `renderer_smoke.cpp` 和 workflow 顺序。
- 从 `desktop.py` 提取并运行真实 `window_layout`：1024×728 工作区接受，940×675 拒绝。
- 从 `cloud_interactive.py` 提取并运行真实 `verify_live_evidence`：完整双轮正例通过，清理失败反例拒绝。
- 从 workflow 提取并运行实际 SDL inline validator：完整证据正例通过，stale generation 反例拒绝。
- `tests/media/build/test_windows_licenses.py --work <scratch>` 的29项纯文件夹具全部通过；workflow YAML 解析通过；相关 diff `git diff --check` 通过；33个复审文件无 CRLF。
- 没有在本机运行或编译 PowerShell、C#、C++、Rust、Gradle、应用、Sunshine、Moonlight、SDL、WASAPI、驱动或媒体。

## 状态与后续门槛

当前结论是**有一个修复阻断，完整 hosted gate 尚未就绪**。修复进入 `dev2` 新 SHA 后，按 task192 的流程运行 `media-control2.yml`；必须确认静音 renderer smoke 能在无音频端点时继续、音频端点准备和 SDL volume job 通过，并检查交互 job 的真实安装、双轮配对、WASAPI、画面、OS 输入释放以及与该 SHA/run/attempt 绑定的完整 artifact。当前没有针对这批 dirty 实现的新 SHA hosted run；旧 SHA 结果不作为本次验收证据。
