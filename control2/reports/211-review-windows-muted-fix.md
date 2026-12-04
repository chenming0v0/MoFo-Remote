# 任务211：Windows 静音/无输出设备修复独立复审

日期：2026-11-30。目标仓库：`Chenova-Oreach`。复审分支与提交：`dev2` / `1cbb1e1acf917f9a0896277d843d7349915b8313`。复审只读；未修改产品源码或 workflow，未提交、推送或调用代理。

## 结论

Windows sink 的静态控制流符合 task208 目标：协议 `muted` 在完成格式和状态校验后跳过 Opus、SDL 输出设备和音频工作线程；stereo 模式即使音量初值为零仍会初始化设备和 worker，后续调高音量可以恢复播放。静态源码复审未发现需要修复的 P1/P2 产品逻辑缺陷。

发现一项 **P2 hosted 验收覆盖缺口**：当前 `media-control2.yml` 会以 muted 模式运行两轮 renderer，但没有运行 `renderer_smoke` 的 stereo 初始零音量分支。另一个 WASAPI 音量 smoke 先以 75% 初始化，再在设备启动后切到零并恢复；这不能替代“初始为零、完成 setup/start 后恢复”的场景。因此 task208 的完整 hosted 验收还不能判通过。

## HEAD 与 task208 开始时的 dirty 音量改动

当前 `dev2` HEAD 与远端 `origin/dev2` 相同，均为 `1cbb1e1…`。HEAD 的 `audio_opus.h` 使用普通 `bool muted_`，没有 `volume_`/`Audio::volume`；HEAD 的 `audio_opus.cpp` 已在 `setup()` 和 `start()` 中对 muted 做早退（`git show HEAD:engine/client/windows/native/audio_opus.h:23-25`、`audio_opus.cpp:7-40`）。

task208 记录 task 开始前，工作树已经有未提交的音量功能：百分比音量、增益、归零时清空队列及恢复播放。该变更在 HEAD 之外，因此当前 `git diff HEAD` 同时包含预先存在的音量功能与 task208 改动，不能把整份 diff 都算作 task208 新增。根据 task208/report208 的记录，task208 保留这些音量路径，并恢复了被先前音量接线移除的 muted 早退；当前工作树与该记录相符。复审使用的当前音量状态见 `engine/client/windows/native/audio_opus.h:23-26` 和 `audio_opus.cpp:7-23,57-79,89-105`；task208 对静音分支的补回见 `audio_opus.cpp:25-55`。

## 实现与调用链

- `engine/media-client/src/session.rs:194-201` 对 `AudioMode::Muted` 跳过 playback 能力要求。因此没有播放端点时仍可建立视频会话。
- `engine/client/windows/src/sink.rs:108-128` 把 `AudioMode::Muted` 传入 Windows sink options，并在创建 owner 后设置用户初始音量。
- Moonlight native callback 在 `engine/media-client/native/callbacks.c:24-36` 仍会调用 `audio.setup`、`audio.start`，停止和清理也仍会到达 sink；callback 注册位于 `callbacks.c:103-110`。Windows callback 分派到 `Audio::setup/start/submit/stop/cleanup` 的位置为 `engine/client/windows/native/media_windows.cpp:34-42,58-60`。
- `engine/client/windows/native/audio_opus.cpp:25-46` 先验证 Opus 格式并记录配置，协议 muted 随后返回，早于 decoder 创建、`SDL_InitSubSystem` 和 `SDL_OpenAudioDevice`。`audio_opus.cpp:48-55` 在保持生命周期状态校验后，muted 直接返回，stereo 才要求 device/decoder 并启动 worker。
- `audio_opus.cpp:57-65` 同时过滤协议静音和运行音量零；`audio_opus.cpp:12-23,66-79,89-105` 保留归零清队列、零音量不消费及恢复增益播放路径。清理仍 stop/join worker 并回收 device/decoder/SDL，见 `audio_opus.cpp:118-127`。
- `tests/media/windows-client/renderer_smoke.cpp:71-78` 的 audio 分支先将音量置零，再执行 audio setup/start，之后恢复至 100%；`wmain` 在 muted 模式设置不存在的 `SDL_AUDIODRIVER`，并连续执行两轮，见 `renderer_smoke.cpp:121-128`。`verify_evidence.py:14-32` 校验两轮帧呈现、读回图、清理，并按模式校验静音播放计数或真实音频帧数。

以上静态次序与 task208 的目标吻合；本机没有编译或执行任何 C++、SDL、WASAPI、应用或媒体程序。

## Hosted workflow 覆盖与证据

`media-control2.yml:18-38` 为 `dev2`/`main2` 上的目标文件配置 push 触发。`windows-native` 在一个 hosted job 内 checkout 当前事件 SHA；主检查于 `media-control2.yml:384-386` 调用：

```text
python -B scripts/media/cloud_checks.py --bundle build/media-release-clients --output build/media-hosted-evidence
```

`cloud_checks.py:18-19,39-45` 将 `--audio` 定义为默认关闭的开关，未传入时用 `muted` 参数运行 renderer，并执行 `verify_evidence.py --smoke`。因此现有主 workflow 会对同一个 hosted checkout 执行 muted 两轮视频 smoke，并让两轮 evidence 校验失败直接影响 `windows-native` job。

音频端点准备与独立音量测试位于同一 job 的 `media-control2.yml:418-450`。`run_cloud.py` 构建并运行 `audio_volume_smoke.exe`；`audio_volume_smoke.cpp:125-158` 在 `audio.setup/start` 前先设 75%，随后才在播放期间置零并恢复到 35%。这验证运行中静音/清队列/恢复，不验证 task208 新增的“stereo 初始音量为零仍完成初始化、启动后恢复”分支。该分支虽然存在于 renderer smoke，却没有被 workflow 参数调用。

最终 `media-control2.yml:1223-1242` 的 `windows-media-gate` 依赖 `windows-native` 并要求所有依赖结果为 success；hosted evidence 由 `media-control2.yml:513-535` 在成功或失败时上传。故只要 stereo smoke 被纳入 `windows-native` 且其证据随 job 保留，最终 gate 可覆盖该结果；当前缺少的正是这次执行与证据。

GitHub 查询 `gh run list --commit 1cbb1e1acf917f9a0896277d843d7349915b8313 --workflow media-control2.yml` 返回空列表。task208 的实现目前仍是工作树改动，没有进入任何提交 SHA；目前没有针对它的新 SHA Windows hosted build、muted 两轮 smoke 或 stereo 零音量恢复证据。此前其它 SHA 的 CI 结果不能作为该修复的 hosted 验收。

## P2 最小修复建议

将 task208 的 `cloud_checks.py --audio` 加入现有 `windows-native` hosted job：安排在固定 Windows 音频端点准备成功之后，设置 `SDL_AUDIODRIVER=wasapi`，使用独立 evidence 输出目录执行 `--audio`，并把该目录加入当前 hosted evidence artifact。保留现有默认 muted smoke；让音频端点准备失败或 stereo smoke/evidence 失败继续阻断 `windows-native`，从而由现有 `windows-media-gate` 收敛结果。此次只读复审未修改 workflow，建议由整合方实施后在包含 task208 改动的新 SHA 上运行。

## 复审验证

- 短 Python 静态控制流 fixture：确认 muted setup/start 早退位于 SDL/decoder/device/thread 初始化之前；renderer stereo 分支先零音量、setup/start 后恢复且调用两轮；workflow 缺少 `--audio`；独立 volume smoke 先以 75% 启动；final gate 依赖 `windows-native`。检查通过并确认上述 P2 缺口。临时脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-68322ac1/scratch/task211_review.py`。
- 指定源码和 workflow 的 `git diff --check` 通过；复核文件均为 LF，CRLF 计数为 0。
- 新 SHA 的 Windows hosted 验收尚未执行；本报告不把静态检查表述成 hosted 通过。
