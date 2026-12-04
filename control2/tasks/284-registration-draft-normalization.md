# 284：统一注册草稿用户名规范化

## 云端失败证据

Oreach GitHub-hosted Shared UI run `46690868431`，source SHA `d3fcf573ca8416e44eca09e63795bf5c091f6446`，DesktopTest 240项中239通过，1项失败：`RegistrationDraftTest.submittingRegistrationClearsSecretsAndKeepsUsernameForLogin`，`RegistrationDraftTest.kt:21`。断言要求注册提交后draft保留规范化用户名`alice`，当前`RegistrationDraft.takeAction`仅对action参数调用`username.trim()`，但draft仍为`" alice "`。

## 任务

先读取本任务、`CLOUD-ONLY.md`、当前STATE、D025、276报告以及`RegistrationDraft.kt`、`RegistrationDraftTest.kt`和手机/桌面注册成功回填路径。确认用户名规范化是现行API/login表单合同，提交前/后错误重试、密码邀请码清理与原有表单行为的影响。

## 独占工作树与范围

唯一代码工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-284-registration-normalization`，基于Oreach dev `d3fcf573ca8416e44eca09e63795bf5c091f6446`，分支`codex/oreach-registration-draft-normalization`。主Oreach checkout、277/278/279、Android decoder worktree、正式UI其它文件均不得编辑。

允许改动仅为：
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/RegistrationDraft.kt`
- 必要时仅对应`app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/RegistrationDraftTest.kt`
- 父仓新增报告`control2/reports/284-registration-draft-normalization.md`

先写明最小方案，核查源码与LF/diff；实施后用临时Python源码夹具验证action username与draft username都规范化、密码/邀请码立刻清空、重复提交/失败重试的现有行为未改变。禁止本机Gradle/Kotlin/Java/Android运行；云端测试由主代理推送后执行。务实只解决当前真实出现的失败，不改测试门槛。

精确路径commit到隔离分支，不推送、不触发workflow、不嵌套代理、不联系其他代理。报告写精确基线/提交SHA、改动路径、静态/Python验证与后续cloud-only待验项。
