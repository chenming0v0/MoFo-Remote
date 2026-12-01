# 284：统一注册草稿用户名规范化

## 结果

Oreach 基线 `d3fcf573ca8416e44eca09e63795bf5c091f6446` 上，提交 `0d2f85ffad0f2ab0b55c0a5025ac9beff30789c3`（`fix: 规范化注册草稿用户名`）。提交位于隔离工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-284-registration-normalization` 的分支 `codex/oreach-registration-draft-normalization`，未推送。

## 实施方案

在 `RegistrationDraft.takeAction` 中只计算一次 `username.trim()`，先回写草稿，再用该值创建 `RegisterAccount` action；保留密码和邀请码进入 action 后立即清理的现有顺序。定向测试覆盖提交后草稿用户名、密钥清理，以及失败后重新输入密钥并再次提交。

## 源码核对

提交前确认基线工作树干净，源文件和测试文件均为 LF（无 CRLF/lone-CR），初始 diff 为空。手机 `PhoneUiState.submit` 与桌面 `DesktopModel.submit` 均拦截并发提交，并在 `UiResult.Unavailable` 时保留弹窗、展示可重试错误；成功回填分别读取注册 draft 的用户名。此次只调整草稿中的用户名规范化状态，不改提交门控、错误处理、注册 action 字段或密码/邀请码清理。两端成功回填原有 `trim()` 保持不变。

## 提交路径

- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/RegistrationDraft.kt`
- `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/RegistrationDraftTest.kt`
- 本父仓报告：`control2/reports/284-registration-draft-normalization.md`

Oreach 提交审计确认只包含前两条源码/测试路径。父仓报告留在父仓工作区，由主代理后续纳入父仓提交。

## 验证与云端待验

- `git diff --check`（提交前）与 `git show --check HEAD`（提交后）通过；两项改动文件保持 LF。
- 临时 Python 源码夹具 `C:/Users/HEI/.fastctx/world/conversations/codex-196fc39f/scratch/verify_284_registration_draft.py` 通过：检查规范化回写/action 使用/密钥清理的源码顺序、提交后 draft 状态、失败后重试行为，并核对手机/桌面并发门控与错误处理仍在；变更路径仅为任务书允许的两个文件。夹具按源码合同模拟 Kotlin 状态转换，不代替 Kotlin 测试执行。
- 按 `CLOUD-ONLY.md` 未在本机运行 Gradle、Kotlin、Java、Android 或应用测试。任务书记录的失败 run `46690868431` 基于基线 SHA，240 项中 `RegistrationDraftTest.submittingRegistrationClearsSecretsAndKeepsUsernameForLogin` 失败；本次 `RegistrationDraftTest` 变更尚待主代理推送提交后，在 GitHub-hosted 环境运行 commonTest/Shared UI 工作流，并确认新 SHA 终态。
- 未推送、未触发 workflow。隔离工作树提交后干净。
