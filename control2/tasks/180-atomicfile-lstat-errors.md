# 任务180：Android AtomicFile 残留检查区分查询权限错误

## 背景

任务177独立复审task173后置检查发现P2：`deleteAtomicFileAndVerify()` 以 `!File.exists()` 判断 base、`.new`、`.bak` 缺失。Android `File.exists()` 对祖先目录不可遍历等 `EACCES` 查询错误会折叠返回false；若 `AtomicFile.delete()` 同时因同一路径权限而未删文件并正常返回，三次 `exists()` 都可能false，仍错误认定清理成功，AccountStore没有本地 `io` Notice。详细Android API与源码路径见task/report177。

## 独占范围与实施

先读取task173/report173、task177/report177和当前目标实际差异/行尾。仅允许修改：
- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/security/KeystoreSecretStore.kt`
- `Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/security/AtomicFileDeleteCheckTest.kt`
- 本task与 `control2/reports/180-atomicfile-lstat-errors.md`

替换忽略权限错误的File.exists检查为 `android.system.Os.lstat` 或同等可区分 errno 的Android API。每个 base、`.new`、`.bak` 只在 errno=`ENOENT` 时视为不存在；`EACCES`、`EIO`等查询错误继续抛入现有 `guarded`，使 SecretStore 报稳定异常并由task161 AccountStore保留 `io` Notice；任何成功返回 stat 都代表残留，仍拒绝。文件均不存在和正常删除继续成功。不要暴露底层路径、凭据key、密文或底层错误原文。

测试需覆盖 `ENOENT` 正常缺失、base/.new/.bak可见残留、注入EACCES/EIO查询失败时拒绝；尽量增加真实 Android `androidTest` 对不可遍历父目录的受控场景（可安全恢复权限），并说明设备测试留云端。不要把广泛`catch`当缺失，不要只断言源文本包含Os.lstat。先查minSdk和已有测试框架，先记录方案。

仅允许静态Python模型/源码与目标diff/LF检查；本机禁止Gradle、Kotlin、Android、ADB、AVD、应用或媒体运行。不得提交/推送/dispatch，不改commonMain/commonTest、workflow或其它Android代码；保留其他代理差异。报告需解释ENOENT与EACCES路径、case覆盖、hosted待验边界。

## 编辑前状态与方案

- Oreach 子仓分支为 `dev2`，HEAD=`7e098535ca24a7b35610494f42b936c0c611a193`。目标 SecretStore 已包含 task173 的未暂存修改；`AtomicFileDeleteCheckTest.kt` 是未跟踪文件；两个目标均无暂存差异。工作树另有大量其它代理修改及未跟踪文件，本次保留原样。
- SecretStore、Android instrumentation 测试、Android 模块 Gradle 文件、本任务及已读引用文件均为 UTF-8、无 BOM、LF、无裸 CR、以 LF 结尾且无行尾空白。Android 模块 `minSdk=24`，已有 AndroidJUnitRunner 和 AndroidX instrumentation 依赖。
- 当前生产路径由 `delete(key)` 在 `guarded` 中调用 task173 的删除后置检查；`guarded` 将底层 `Exception` 替换为固定安全异常。现有检查对 base、`.new`、`.bak` 使用 `File.exists()`，查询失败可能被误认为不存在。

### 锁定的实施方案

1. 保留 task173 的小型 `internal` helper 和删除注入点；将后置检查改为对 base、`.new`、`.bak` 调用 `android.system.Os.lstat`。仅捕获 `ErrnoException` 且 errno 为 `ENOENT` 时认定该目录项缺失；其它 errno 原样抛给外层 `guarded`，成功返回 stat 则视为残留并拒绝。路径、key、密文和底层错误文本不进入异常消息。
2. 扩展现有 Android instrumentation：真实 `lstat` 覆盖 base、`.new`、`.bak` 可见残留和全缺失；注入 `EACCES`、`EIO` 并分别在三个路径位置验证查询错误不会被吞掉；增加独立缓存目录下不可遍历父目录场景，通过 `Os.chmod` 限权并在 `finally` 恢复，走真实 `KeystoreSecretStore.delete()` 与 `guarded`。
3. 只改 task180 许可的 SecretStore、现有 AtomicFile instrumentation 文件和 task180/report180。用限定 diff、Python 源码/状态回放及 UTF-8/LF 检查验证；不运行本机 Gradle、Kotlin、Android、ADB、AVD、应用或媒体，不触碰其它代理差异，不 staging、提交、推送、派生或询问。
4. report180 分别记录静态/模型验证和仍待包含新 Oreach SHA 的 hosted instrumentation 验收。

## 务实要求

此问题来自task177实际定位的Android File.exists错误语义，并会掩盖SecretStore数据清理失败；只修该检查，不重构凭据存储。
