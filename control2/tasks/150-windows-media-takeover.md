# 任务 150：Windows 正式媒体与虚拟显示接手

## 背景

接手 Windows 任务 92/95/103/111/116：Sunshine host 显示器选择与媒体 owner、Moonlight client 视频/输入、WASAPI stereo 音频回录、受控虚拟副屏安装/使用/拓扑恢复。当前有既有 Windows 实现和 Windows-hosted 音频门禁，但本轮代码未进入新 SHA；必须把真实 host 能力与可观察 hosted 证据分清。

## 路径、独占范围与规则

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，只操作 Chenova-Oreach `dev2`。读取任务/报告 81、92、95、103、111、116、84 的实现与失败 run；检查 `CLOUD-ONLY.md`、desktop/native Windows 源码、虚拟显示桥与测试。允许写 `desktopApp/**`、`engine/client/windows/**`、`engine/host/windows/**`、`engine/ffi/src/assembly/windows.rs`、`engine/ffi/src/virtual_display/**` 与 `tests/media/windows/**`（保留 116 已有 README 合同，不重写）、任务150和报告150。不得改 Android/commonMain/commonTest/共享 FFI/Cargo/Gradle manifest/lock/workflow/媒体来源锁/scripts/media/根云音频脚本/其它仓或代理文件；不提交推送、不派生/联系其他代理。

## 实施前核对

先确认分支、目标路径差异/CRLF，在任务写简要方案。读当前 hosted Windows 失败证据并逐项验证真实接口：用户授权的 Sunshine 捕获显示器、唯一受控 display_id、Sunshine采集源和 Moonlight画面、OS 输入反馈、WASAPI实际采集/播放与 mute/stop/释放、虚拟显示用户明确安装/卸载、需管理员时才显式提权、会话停/崩溃/取消后恢复拓扑。检查 116 的 ignored 440Hz Rust 测试确实已纳入最终 `windows-media-gate`，结果 JSON 与当前 run/SHA 绑定；不改该 workflow。

如实际 Windows hosted 音频没有双声道目标回录证据，状态保持失败/静音，不将设备枚举当通过。虚拟显示驱动在真实签名/设备验证未通过前不得标生产可用。只修现实路径上的根因，并保留现有 Tailnet owner 与撤销语义。

验证限制：静态源码、Python/Bash 纯文件 fixture、JSON/YAML仅只读、行尾/diff 检查；禁止本机 Cargo、Rustfmt、Windows app、WASAPI、Sunshine/Moonlight、驱动、项目测试或系统服务。真实编译、音频与显示器测试只能 GitHub-hosted 云端执行。

## 务实原则

聚焦真实 Windows 用户的捕获、声音、输入和屏幕回收流程；不把签名理论、未支持硬件或与本任务无关的边缘条件列成阻断。

## 最终报告

写 `control2/reports/150-windows-media-takeover.md`，列真实 hosted 根因、精确修改、静态复现/命令与结果、工作流旧 SHA 边界、下一步新 SHA 的云端验收标准。保留并行改动，不提交推送。

## 实施方案（编辑前）

- 仅在 `engine/ffi/src/assembly/windows.rs` 修复取消/释放时虚拟显示 helper lease 的中断时机；已启动或正在启动的媒体保持 helper 管道连接，由既有媒体 stop、worker join、route close 后的 `stop_virtual_display` 恢复拓扑。
- 保持 host/client、WASAPI 440Hz 目标回录门禁和驱动签名策略现有实现；只做静态链路复核。真实 hosted 历史 run 绑定旧 SHA，不能视作本轮验收。
- 编写 `control2/reports/150-windows-media-takeover.md`，记录该根因、范围外 hosted 来源失败、静态验证和新 SHA hosted 验收要求。
