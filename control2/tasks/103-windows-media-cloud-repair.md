# 任务 103：Windows 音频/副屏/媒体编译接手

## 目标
接手报告 92、95、86，处理 Windows hosted 编译与实际媒体验收的当前失败，验证 WASAPI loopback stereo、默认静音、授权绑定音量、Sunshine 显示器选择、副屏 helper lease、停止恢复拓扑和输入能力报告。

## 工作区
根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓库：`Chenova-Oreach`；分支 `dev2`。先读 `control2/reports/92-windows-audio-display-integration.md`、`95-windows-takeover.md`、`86-platform-tailnet-media.md`，检查当前 Windows/FFI diff 和 hosted run 失败日志。

## 独占写入范围
只允许修改：
- `Chenova-Oreach/desktopApp/**`
- `Chenova-Oreach/engine/client/windows/**`
- `Chenova-Oreach/engine/host/windows/**`
- `Chenova-Oreach/engine/ffi/src/assembly/windows.rs`
- `Chenova-Oreach/engine/ffi/src/virtual_display/**`
- `Chenova-Oreach/tests/media/windows/**`
- 本任务文件和 `control2/reports/103-windows-media-cloud-repair.md`

不得修改 Android、共享 commonMain、core、media-transport、relay、manifest/lock、发布 workflow 或其他代理范围；不要联系或派发代理。

## 验收要求
先按真实编译错误修复类型和接口，再由 hosted Windows 验证；音频没有真实回录/频率幅度证据就保持静音或失败状态，不能把端点枚举当通过。副屏必须有真实 helper 返回 display_id、owner 回收和拓扑恢复，管理员安装/卸载维持显式流程。只做云端编译/测试，不在本机安装、运行 Sunshine/Moonlight、驱动、应用、模拟器或编译项目。完成后写完整报告与云端命令，不提交 Git、不询问用户。
