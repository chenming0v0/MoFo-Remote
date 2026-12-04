# 任务208：修复 Windows 静音观看仍要求 SDL 输出设备

日期：2026-11-30。目标仓：`Chenova-Oreach`，分支 `dev2`。用户已授权自主继续。

## 复审发现与证据

任务204只读复审报告 `control2/reports/204-review-windows-media-integration.md` 确认一项真实兼容回归：`engine/client/windows/native/audio_opus.cpp` 当前在 muted 模式仍无条件初始化 SDL 并调用 `SDL_OpenAudioDevice`。`capabilities.cpp` 在端点不可用时只公布 `muted`；`engine/media-client/src/session.rs` 对 `AudioMode::Muted` 跳过 playback 能力要求；上游 callback 即使 options muted 仍会走 stereo config 并触发 `audio_setup`，静音过滤晚于 sink init。Windows hosted `cloud_checks.py` 先跑 muted renderer smoke，之后才准备固定音频端点；无输出设备的正常 Windows 环境会使静音画面连接失败。任务204使用Python纯逻辑复现验证了旧实现跳过设备而当前实现调用SDL设备打开。

## 实施方案

1. 先读 PLAN、CLOUD-ONLY、DECISIONS D011/D018、task/report192、task204/report204、当前 `audio_opus.cpp/.h`、capabilities 与 media-client 调用链、`renderer_smoke.cpp`、volume tests/workflow。确认 dirty diff 和 UTF-8/LF/CRLF；先将精确实现方案补入本task，再动代码。
2. 明确区分“媒体协议/能力模式为静音”和“立体声播放模式下用户音量为0”。静音模式无需初始化/打开SDL设备，但仍成功完成音频回调并安全丢弃输出，从而维持画面链路；立体声即使音量初值0仍应打开真实设备，允许稍后调高并继续消费。
3. 为上述两个分支增加窄范围可执行回归：muted 且不存在输出设备仍能setup/start并维持renderer smoke；stereo volume=0 仍初始化/消费，后续调高能够恢复。保留generation校验、静音队列/旧音频drop与stop/join清理；不要把所有 `volume==0` 都当成不用设备。
4. 创建临时纯Python脚本从真实C++/C调用源码抽取或验证关键条件，复现修复前 muted/no-device 失败路径与修复后通过，并检查 stereo zero-volume 仍打开设备；临时文件放fastctx scratch，不入库。C++/SDL/WASAPI/媒体/应用运行及构建只能GitHub-hosted，本机禁止编译/运行。运行合适Python fixture/AST、diff-check、LF/CRLF检查。
5. 只允许修改 `engine/client/windows/native/audio_opus.cpp`、必要的配套 `.h`、`tests/media/windows-client/renderer_smoke.cpp` 和直接对应的源合同/fixture；若真实需要新增用例，可改 `tests/media/windows-client` 下最小文件。除非已有测试入口确实无法覆盖，不改workflow。保留其他 dirty/staged diff 和 task192代码；不碰task179 pin paths、Android、CF/根仓文件。不得提交、推送、dispatch；用户授权通过后续整合方进行云端验收。
6. task与report写准确修复、触发条件、源码调用链、临时复现、受限文件列表和待hosted矩阵。不要把纯静态或未执行的native测试标成成功，不降音频/交互门槛、不制造理论性防御。

不要派下级代理、不要联系或打扰其他代理、不要向用户提问。

## 动手前精确方案（2026-11-30）

源码和调用链复核完成，dirty diff 与行尾检查完成后，按以下范围实施：

- `engine/client/windows/native/audio_opus.h`：在既有 `volume_` 原子字段旁恢复独立的原子 `muted_` 协议模式状态；保持既有百分比音量字段及接口。
- `engine/client/windows/native/audio_opus.cpp`：`muted(bool)` 分别更新协议静音状态与初始音量；`setup()` 在格式验证、保存配置后，若协议模式为 muted 则直接成功返回，不创建 Opus decoder、不初始化 SDL、不打开输出设备；`start()` 在有效配置且未启动的状态检查后，协议 muted 直接成功返回；stereo 即使 `volume_==0` 仍走 decoder/SDL/device 初始化并启动 worker。`submit()` 同时按协议 muted 与运行音量为零丢弃，不允许静音模式因后续 volume API 调用而排队。保留音量归零清队列、恢复播放、generation 验证和现有清理路径。
- `tests/media/windows-client/renderer_smoke.cpp`：静音 smoke 在首次 sink/SDL 初始化前使用 Windows CRT 设置不可用的 `SDL_AUDIODRIVER` 名称，使旧的无条件 SDL 初始化在没有输出设备时失败，新 muted 分支必须仍完成双轮视频呈现与清理；若音频 smoke 启用，则在 stereo setup 前把初始 volume 设为 0，start 后恢复音量，再由原有真实播放帧门槛验证设备仍已初始化且可恢复。此测试不更改 workflow。
- 临时 Python fixture 放 fastctx scratch：读取真实 HEAD 基线与修改后源码及 smoke，复现 baseline muted/no-device 到 SDL 初始化失败、新实现 muted setup/start 绕过 SDL 且画面 smoke 继续、stereo initial volume 0 仍初始化设备并在恢复后消费；另检查静音状态和音量状态互不混淆及清理分支仍存在。只运行 Python/静态合同、差异与行尾检查。

写入仅限上述两个 audio 源文件、`tests/media/windows-client/renderer_smoke.cpp`、本 task 与对应报告。当前已有 diff 的 volume 计量/清队列/恢复能力将按局部补丁保留。GitHub-hosted 仍待后续集成 SHA 实跑 muted/no-device renderer 和 stereo 音量恢复矩阵；本轮不提交、推送、dispatch，不改 workflow。

## 当前状态（2026-11-30）

本地限定范围实现和临时纯 Python 源码接缝复现已完成。`git diff --check`、Python AST fixture、26 项源合同/分支断言和目标文件 LF 检查通过；本机没有运行或编译 C++、SDL、WASAPI、Cargo、Gradle、应用、媒体或设备。新 SHA 的 Windows hosted 编译与 muted renderer smoke 尚待整合后执行；stereo 初始音量为 0 的 smoke 需在 hosted 音频端点准备后以 `cloud_checks.py --audio` 执行。完整结果见 `control2/reports/208-windows-muted-no-output-device.md`。
