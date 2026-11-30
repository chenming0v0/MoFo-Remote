# 任务211：独立复审 Windows 静音无输出设备修复

日期：2026-11-30。目标仓库：`Chenova-Oreach`，分支：`dev2`。主记录位于根仓 `control2`。

## 任务范围

只读复审 task208/report208 的 Windows 静音与零音量恢复改动。检查 `audio_opus.h/.cpp`、`renderer_smoke.cpp`，对照 `session.rs`、Windows sink 与 Moonlight 音频 callback 生命周期，并核对 `media-control2.yml`、`cloud_checks.py` 和 evidence gate。

不修改产品源码或 workflow，不提交、不推送、不派代理；不在本机编译或运行 C++、SDL、WASAPI、Windows app、Sunshine/Moonlight 或媒体。允许的本机验证仅为短 Python 静态/控制流 fixture、Git diff 与行尾检查。

## 复审问题

1. 明确 task208 开始前已有的未提交音量改动与 committed HEAD 的差异，判断 task208 是否保留既有音量能力。
2. 验证 muted 时 `audio_setup/start` 不依赖 SDL 输出设备，stereo 初始音量为零仍能初始化并在恢复后播放。
3. 验证 hosted workflow 对同一 SHA 执行 muted 两轮 renderer、stereo 初始零音量恢复，并将证据纳入最终 gate。
4. 只报告现实可触发且影响显著的问题；如发现 P1/P2，提出最小修复建议，不自行修改。

## 完成状态

静态代码路径复审及 Python fixture 已完成。产品逻辑未发现需修复的 P1/P2；发现一项 P2 hosted 覆盖缺口：现有 workflow 未调用 `cloud_checks.py --audio`，单独的音量 smoke 从 75% 音量开始，未覆盖 renderer 的 stereo 初始零音量分支。详细证据和建议见 `control2/reports/211-review-windows-muted-fix.md`。

新 SHA 的 Windows hosted build、两轮 muted 无输出设备 renderer、stereo 初始零音量恢复及对应 evidence gate 尚未执行。
