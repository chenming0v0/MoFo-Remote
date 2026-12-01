# 281：修复 Oreach Desktop shared-ui 云端编译阻断

本任务对应 Oreach `dev` SHA `18f0e1521a2d24c08ad4c5c51170805be4c8ece8` 的 GitHub-hosted Shared UI run `46686761106`。其 `:app:compileKotlinDesktop` 在三个真实源码点失败：

1. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModel.kt` 的 `completeRegistration` 对 sealed `DesktopModal` 的 `when(parent)` 未穷尽；注册弹窗可能位于其它父弹窗下，需保留安全的无操作分支。
2. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopPopovers.kt` 使用 `TAILSCALE_IDENTITY` 但缺少 domain 导入。
3. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopServerDialogs.kt` 使用 `Alignment.Center` 但缺少 Compose Alignment 导入。

先读本任务、`control2/CLOUD-ONLY.md`、`control2/STATE.md` 当前段、D025、276报告及目标源码；只读原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)` 仅供核对现有 UI，不扩展本任务视觉范围。按真实调用行为确认 `completeRegistration` 的父弹窗可缺失/不匹配时应为 no-op，并检查已存在的注册成功路径、表单清理和弹窗关闭逻辑不受影响。

## 实施方案与唯一写入范围

允许修改且只允许修改以下三条路径：

- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModel.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopPopovers.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopServerDialogs.kt`

修改前记录当前 `git status`、目标路径 diff、源码原有 LF/CRLF 情况。仅补穷尽分支和准确 imports；不重排或改写其它功能，不降低测试门槛。写临时 Python 源码夹具，核对三个编译诊断对应的修复、所有 `DesktopModal` 分支安全性和目标文件变更边界；真实 Kotlin/Compose 编译与 `:app:desktopTest` 仅 GitHub-hosted 云端执行。本机禁止 Gradle、Kotlin、Java、应用或媒体运行。

核完整 diff、LF、`git diff --check`、临时 Python 夹具后，以显式三路径 `git commit --only` 提交到 Oreach `dev`，不推送、不 dispatch、不创建其它代理。共享 index 可能由主代理/其它代理使用，提交前核对提交实际路径。完成后在父仓写 `control2/reports/281-oreach-desktop-shared-compile.md`，记下云端 run 链接/确切诊断、文件与提交 SHA、静态检查以及下一次必须在新 SHA 云端确认的事项。

遵循务实原则：只处理这次云端真实发生且阻断编译的问题；不得用 `else -> Unit` 隐藏本应处理的业务分支，先核父弹窗生命周期。不得触碰 Android 输入/呈现代理路径、原型资产、gitlink、解码器、冻结 ABI 或依赖锁。不得再创建子代理或向运行中代理发消息。上下文压缩后先重读本任务。
