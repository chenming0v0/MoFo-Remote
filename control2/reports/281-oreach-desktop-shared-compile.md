# 281：修复 Oreach Desktop shared-ui 云端编译阻断

状态：限定路径本地修复已提交；等待主代理推送后由 GitHub-hosted workflow 在新 SHA 上编译和运行测试。未推送、未 dispatch，也未在本机运行 Gradle/Kotlin/Java/应用/媒体。

## 触发 run 与真实诊断

- 原始 run：[46686761106](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46686761106)，head SHA `18f0e1521a2d24c08ad4c5c51170805be4c8ece8`，总体结论 failure。
- 失败 job：[shared-ui / 142782808216](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46686761106/job/142782808216)。`Verify prototype geometry and source assets` 成功；`Compile shared UI and run state tests` 在 `:app:compileKotlinDesktop` 失败。
- 日志的三个源码诊断：
  - `DesktopModel.kt:508`：`when (parent)` 必须穷尽，缺少 sealed `DesktopModal` 其它分支或 `else`。
  - `DesktopPopovers.kt:262`：`TAILSCALE_IDENTITY` 未解析。
  - `DesktopServerDialogs.kt:100`、`:138`：`Alignment` 未解析。

## 实施与行为核对

只修改任务授权的三份文件：

- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModel.kt`：保留官方登录、服务器详情、添加服务器三个父弹窗的用户名回填和密码清理；其他或不存在的父弹窗走 no-op。注册子弹窗仍按原逻辑关闭并提示“账号已创建，请登录”。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopPopovers.kt`：导入 `io.github.chenming0v0.oreach.domain.TAILSCALE_IDENTITY`。
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/business/DesktopServerDialogs.kt`：导入 `androidx.compose.ui.Alignment`。

注册弹窗当前只有三个实际打开点：官方登录弹窗一个，服务器详情与添加服务器两个。完成回调仍先按原父弹窗类型回填，再关闭注册弹窗并显示成功提示；新增 no-op 仅覆盖无父级或未匹配父级，不改变上述三个路径。

## 提交与验证

- Oreach `dev` 提交：`d3fcf573ca8416e44eca09e63795bf5c091f6446`（父提交 `c41a72c58caa03883eae1d3b2c394399f4d0b8c2`）。提交路径审计确认只有以上三个文件；提交后工作树干净，分支相对 `origin/dev` ahead 2。
- 临时源码夹具：`C:/Users/HEI/.fastctx/world/conversations/codex-e4ba1671/scratch/verify_281.py`，通过。它核对三个云端诊断修复、三个注册弹窗入口、原有父弹窗字段行为及完成顺序、no-op 分支和工作树路径边界。
- 三份文件均为 LF，无 CRLF 或 lone-CR；`git diff --check` 和提交后的 `git diff --check HEAD^ HEAD` 通过。提交净改动为三行新增。
- 按 `control2/CLOUD-ONLY.md`，本机未执行任何构建或运行测试。原 run 仍是 SHA `18f0e15` 的失败证据，不能当成修复验证。后续须由主代理推送包含 `d3fcf57` 的新 `dev` SHA，再在真正 GitHub-hosted 环境运行 `:app:compileKotlinDesktop` 与 `:app:desktopTest`，并记录该新 SHA 的结果。
