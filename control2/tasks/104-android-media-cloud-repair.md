# 任务 104：Android 投屏/输入/音频云端接手

## 目标
接手报告 94、86、85，处理 Android hosted 编译和真实设备验收，完成 API34+ 默认完整画面尺寸/旋转坐标映射、MediaProjection 系统停止回收、录音权限拒绝静音观看、Tailnet owner 取消回收和真实输入能力报告。

## 工作区
根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓库：`Chenova-Oreach`；分支 `dev2`。读取 `control2/reports/94-android-takeover.md`、`86-platform-tailnet-media.md`、`85-shared-tailnet-media-ui.md`，审查 `androidApp` 当前差异、测试 harness、workflow 失败日志和 Android host native 依赖说明。

## 独占写入范围
只允许修改：
- `Chenova-Oreach/androidApp/**`
- 与 Android media/input/projection 直接相关的 `Chenova-Oreach/tests/media/android/**`（若目录存在）
- 本任务文件和 `control2/reports/104-android-media-cloud-repair.md`

不得修改 Windows、desktopApp、共享 commonMain、FFI assembly、core、relay、manifest/lock、发布 workflow 或其他代理范围；不要联系或派发代理。

## 验收要求
保留 API24/33/34+ 分层行为和系统权限语义；不得把录音拒绝伪装成音频通过，不得把静态 harness 当真实设备结果。检查 host native library 的云端装配前置，真实 Projection stop、旋转点击像素反馈、owner busy/取消/回收、首帧与输入证据。只在 GitHub hosted Android/设备 runner 编译运行；本机禁止 Gradle、模拟器、应用、驱动、媒体。完成后报告精确失败、修复、静态证据和 hosted 命令，不提交 Git、不询问用户。
