# 任务173：检测并报告 Android AtomicFile 静默删除失败

## 背景

任务166复审161时发现现实缺陷：`androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/security/KeystoreSecretStore.kt` 的 `guarded { fileFor(key).delete() }` 对 `AtomicFile.delete()` 返回Unit的行为误以为成功。Android 13 AOSP实现忽略基础文件、`.new`、`.bak` 的 `File.delete()` 布尔值。如果权限/文件系统状态使删除返回false但不抛异常，commonMain logout无法设置 `Notice(code="io")`，加密凭据可能残留而UI不显示清理错误。完整复现与链接见 `control2/reports/166-review-logout-final-cleanup.md:32-43`。

## 编辑前检查与实施方案

- 工作区确认：仅使用本组 `Chenova-Oreach` 子仓 `dev2`，HEAD=`7e098535ca24a7b35610494f42b936c0c611a193`，与 `origin/dev2` 一致。Android SecretStore 目标文件在 index 与工作树均无既有差异；仓库另有多处其它代理的 staged/unstaged/未跟踪内容，均保持原样。
- 目标 Android 模块已有 `src/androidTest`、没有 `src/test`；使用现有 instrumentation 测试源集。SecretStore、Android 模块 Gradle 文件、本任务和引用报告166原始编码均为 UTF-8 无 BOM，行尾为 LF，无裸 CR，且以 LF 结束；当时 report173 尚不存在。目标平台源码没有既有差异。
- 当前逻辑：`KeystoreSecretStore.delete()` 在 `guarded` 中只调用 `AtomicFile.delete()`；`AccountStore.logout()` 已逐项捕获 SecretStore 异常并固定映射为 `Notice.code=io`、继续后续密钥清理。因此修复只需让 Android 删除后仍残留的 AtomicFile 文件转成安全异常。

### 编辑前锁定的实施方案

1. 在 `KeystoreSecretStore.kt` 把 AtomicFile 删除及删除后置条件集中到一个小型 `internal` 函数；默认执行真实 `AtomicFile.delete()`，然后检查 base、`.new`、`.bak` 均不存在。任一残留以 `check` 失败，使现有 `guarded` 转成脱敏的安全存储异常；三者原本都不存在时仍成功。
2. 新增单个 `androidTest` 文件，使用临时测试目录及可注入的删除动作模拟 AtomicFile 底层删除返回 `false`、但 `AtomicFile.delete()` 正常返回的语义。分别覆盖 base、`.new`、`.bak` 残留和全无文件的成功路径；仅写入无意义单字节，不读取或输出密钥/内容。真实 Android instrumentation 留给 hosted。
3. 不改 commonMain/commonTest、其它平台、workflow/preview/协议/锁或 logout；不触碰其它代理差异。仅对新增/修改的目标文件做 UTF-8/LF、限定 diff、Python 源码/文件状态回放和 `git diff --check`，本机不运行 Gradle/Kotlin/Android/ADB/AVD/Cargo。
4. 写 report173，分开记录本机静态/纯 Python 结果与等待 Oreach 新 SHA hosted instrumentation 的状态；不 staging、提交、推送或派发代理。

## 实施要求

只允许修改 `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/security/KeystoreSecretStore.kt`、一个最小必要Android平台测试文件（先查模块已有 `src/test`/`androidTest`结构后再选），以及本任务、report173。勿改 commonMain/commonTest、其他平台、workflow/preview/协议/锁或logout行为。先检查Oreach `dev2` HEAD及脏diff、两个目标区原始行尾，写明具体实现方案。

将AtomicFile删除后仍存在的base、`.new`或`.bak`文件转换为安全存储IO失败，使现有 `guarded` 映射稳定异常，AccountStore按task161逻辑保留 `io` Notice并继续清理。文件原本不存在时按成功处理；不得误报正常缺失。用最小合适测试或静态fixture覆盖base存在且删除false、备份/临时文件残留、全无文件的正常路径；不泄露key或内容。务实仅处理Android真实API返回false。

本机禁止Gradle/Kotlin/Android应用/ADB/AVD，任何设备/平台测试留Hosted。纯Python源码/结构回放、AST、限定diff-check、行尾检查可以。未提交推送，report准确说明平台测试待Oreach新SHA hosted。

## 执行状态

- 已完成 Android SecretStore 删除后置检查：base、`.new`、`.bak` 残留会进入现有安全异常映射，三个路径均缺失时按成功处理。
- 已新增最小 Android `androidTest` 覆盖 base/new/backup 静默残留与常规缺失；静态源锚点、Python 文件状态回放5/5、限定 diff 与 UTF-8/LF 检查通过。详见 `control2/reports/173-android-atomicfile-delete-check.md`。
- Android instrumentation 留待包含本次改动的新 Oreach SHA 在 hosted 环境运行；当前 HEAD `7e098535ca24a7b35610494f42b936c0c611a193` 不含工作树改动。本机未运行平台构建或测试；未 staging、提交、推送或派发代理。

## 共同约束

所有内容仅属于 `C:/Users/HEI/Desktop/MoFo-Remote(2)` 这组；禁止另一组以及 main/dev/main2 写入。各子仓仅dev2。先读本任务、PLAN、CLOUD-ONLY、STATE/TODO和引用报告；先确认当前staged/unstaged差异与目标文件行尾并留方案，再动独占文件。保留别人未提交改动，不提交/推送/dispatch、不联系或派生其他代理。shell经fastctx run，命令以 `on hei1491` 开始。本机只允许静态检查、纯Python文件fixture和GitHub只读调查；禁止本机Cargo/Gradle/Kotlin/Android、应用、媒体、驱动、Sunshine/Moonlight/ADB/AVD/runner。禁止rm -rf和读取/输出凭据。

验证只针对现实问题，增加临时复现脚本验证数据/状态路径；把静态结果与hosted待验严格区分。最终写完整report及准确文件/验证/待验结论。
