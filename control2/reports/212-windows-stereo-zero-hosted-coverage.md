# 任务212报告：Windows stereo 初始零音量 hosted 覆盖

日期：2026-11-30。目标仓库：`Chenova-Oreach`，分支：`dev2`。目标基线 SHA：`1cbb1e1acf917f9a0896277d843d7349915b8313`。

## 结果

在 Oreach `.github/workflows/media-control2.yml` 的 `windows-native` job 补齐 stereo 初始零音量 renderer hosted 覆盖。真实 WASAPI 端点准备成功后，workflow 单独设置 `SDL_AUDIODRIVER=wasapi` 并运行：

```bash
python -B scripts/media/cloud_checks.py --bundle build/media-release-clients --output build/media-stereo-zero-evidence/renderer --audio
```

该入口调用现有 `renderer_smoke` audio 分支两轮；每轮都在音频 setup/start 前将音量设为 0，随后恢复到 100%，并以真实播放帧数验证恢复。现有默认 muted 两轮 smoke 仍在端点准备前运行，命令与环境未改动。`wasapi-tone` 独立 job 不承担该设备准备，因为它位于另一 runner。

新增证据校验在 `if: always()` 下检查 endpoint 与 renderer 步骤结果、`BUILD-INFO` 状态和 SHA/run/attempt、WASAPI 环境记录、两个 smoke round 的 `muted=false` 与至少 48,000 个播放帧，以及 renderer evidence verifier 结果与 SHA256SUMS。结果写回 `collection-state.json` 和 `validation.json`。独立 artifact 使用 `if: always()` 上传完整 stereo 证据目录；端点未准备、测试跳过、证据不足或验证失败都会使校验步骤失败，并通过既有 `windows-native → windows-media-gate` 依赖阻断最终 gate。

## 修改范围

本任务只增加了 workflow 中四个步骤：

- 在 `windows-native` 开头创建 `build/media-stereo-zero-evidence/collection-state.json`；
- 在现有 `sdl-audio-setup` 成功后运行 stereo renderer，独立记录 WASAPI driver；
- 校验完整证据并让失败阻断 `windows-native`；
- 在任何结果下上传 `media-stereo-zero-evidence-<run_id>-<attempt>` artifact。

工作树的 workflow 原本已有其他未提交差异（包括独立 WASAPI tone job、Windows 交互验收默认值及 gate 调整）。这些内容保持原样；本次编辑没有触及 task209 的 engine workflow / relay 测试范围，也未修改产品 C++、测试源码、其它 workflow、根仓状态文件、Onexus 或 Ornova。

## 验证

本机 Python 标准库 fixture 静态检查并通过：

- 原 muted smoke 在 endpoint setup 前，新增 stereo smoke 在 endpoint 成功后；`SDL_AUDIODRIVER=wasapi` 只设在新增步骤。
- `--audio` 使用专属且此前不存在的 renderer 输出目录；artifact 始终上传且覆盖完整证据目录；最终 gate 仍依赖 `windows-native`。
- 将内嵌证据校验脚本放入临时 fixture 执行：完整成功证据通过；播放帧不足、endpoint setup 失败和 renderer 失败三种情形均非零退出。
- `.github/workflows/media-control2.yml` 的 `git diff --check` 通过；修改前文件为 LF（1242 LF、0 CRLF），修改后仍为 LF（1354 LF、0 CRLF）。

没有在本机运行 C++、SDL、WASAPI、Windows app、Sunshine/Moonlight、项目测试、Cargo、Gradle 或 Node。

## Hosted 验收状态

本任务遵照范围要求未提交、未推送、未 dispatch。当前工作树改动尚无新 SHA 的 GitHub Actions 证据；基线 SHA `1cbb1e1…` 不包含这些未提交 workflow 步骤。因此 stereo renderer 与最终 gate **尚未 hosted 验收**。

整合到 `dev2` 并推送后，应在同一提交 SHA 的 `media-control2.yml` run 中查看 `windows-native`、artifact `media-stereo-zero-evidence-<run_id>-<attempt>` 和 `windows-media-gate`。只有两个 stereo round 实际通过、证据 artifact 完整且最终 gate 成功，才能关闭此项验收。
