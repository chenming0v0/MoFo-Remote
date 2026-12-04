# 任务173：检测并报告 Android AtomicFile 静默删除失败

复核日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓：`Chenova-Oreach` 的 `dev2`。

## 结果

Android `KeystoreSecretStore.delete()` 现在在 `AtomicFile.delete()` 后检查 base、`.new` 和 `.bak` 均已不存在。若任何文件仍残留，检查会失败并进入既有 `guarded` 安全异常映射；`AccountStore.logout()` 随后按 task161 逻辑记录 `Notice.code=io` 并继续其它本地清理。三个文件原本都不存在时，删除仍按成功处理。

修改位置：

- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/security/KeystoreSecretStore.kt:66,85-96`
- 新增 `Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/security/AtomicFileDeleteCheckTest.kt`

测试通过一个小型 `internal` 删除与后置检查函数复用生产逻辑。注入的空操作模拟 Android `AtomicFile.delete()` 在底层 `File.delete()` 返回 `false` 后仍正常返回；测试为 base、`.new`、`.bak` 分别留置单字节文件，并验证残留会变成 `IllegalStateException`。文件全无路径调用真实 `AtomicFile.delete()` 并成功。夹具不读取或输出密钥及文件内容。

## 编辑前状态与范围

- Oreach 分支 `dev2`，HEAD=`7e098535ca24a7b35610494f42b936c0c611a193`，与 `origin/dev2` 一致。
- 修改前 SecretStore 目标文件没有 staged 或 unstaged 差异。仓库存在大量其它代理的 staged、unstaged 和未跟踪差异；本任务没有改写这些内容。
- Android 模块已有 `src/androidTest` 且没有 `src/test`，新增测试放入现有 instrumentation 源集。
- 仅本报告、本任务173、SecretStore 源码和新增平台测试属于本任务修改范围。未修改 commonMain/commonTest、workflow、preview、其他平台或 logout。

## 静态验证

```text
PASS: production source flow and Android fixture anchors matched
PASS: Python file-state replay 5/5 (base false, .new false, .bak false, all absent, successful delete)
PASS: UTF-8/LF/no BOM/no CR/no trailing whitespace: KeystoreSecretStore.kt
PASS: UTF-8/LF/no BOM/no CR/no trailing whitespace: AtomicFileDeleteCheckTest.kt
PASS: UTF-8/LF/no BOM/no CR/no trailing whitespace: task173
```

限定 `git diff --check -- androidApp/src/main/.../KeystoreSecretStore.kt` 返回 0；新增未跟踪测试与文档通过同一轮 Python 尾随空白、编码和行尾检查。Python 回放使用临时目录和单字节文件复现框架忽略 `File.delete()` 布尔值时的文件状态，并核对生产源码的调用顺序、三种路径名、`guarded` 异常映射锚点及 Android 测试用例锚点；这是源码/状态模型验证，不是 Kotlin 测试执行结果。

## Hosted 待验收

`AtomicFileDeleteCheckTest` 尚未在 Android 设备或 hosted runner 运行。Oreach 当前 HEAD 仍是旧 SHA `7e098535ca24a7b35610494f42b936c0c611a193`，不含本次工作树改动；待后续形成包含本次文件的新 SHA 后，在 hosted 环境运行该平台 instrumentation 测试并核对结果。本机未运行 Gradle、Kotlin、Android、ADB、AVD、媒体或 Cargo。

本次未 staging、提交、推送或派发代理；未联系他人。
