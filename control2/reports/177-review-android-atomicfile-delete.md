# 任务177：Android AtomicFile 删除失败检测独立复审

复审日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach 工作树：`Chenova-Oreach` 的 `dev2`。

## 结论

**发现 1 项 P2：`File.exists()` 无法区分“文件不存在”和“无法查询文件”，所以删除与查询同时遇到路径权限错误时，残留仍会被当作已删除。** `deleteAtomicFileAndVerify()` 对 base、`.new`、`.bak` 都以 `!File.exists()` 作为清理成功条件。Android libcore 的 `File.exists()` 经 Unix 文件属性查询判断存在位；当祖先目录不可遍历、查询返回 `EACCES` 时会得到“不存在”结果。此时 `AtomicFile.delete()` 的底层删除也可因相同路径权限返回 `false` 而正常返回，三个存在性检查仍通过，`guarded` 不会抛异常，`AccountStore.logout()` 因而没有 `io` Notice，密文仍可能留在磁盘。

建议将后置检查改为能区分 `ENOENT` 与其它路径查询错误的接口，例如对每个目录项使用 Android `Os.lstat()`，只把 `ENOENT` 视为不存在，其余 `ErrnoException` 继续进入现有 `guarded` 和 `io` 清理失败路径。此结论依据 Android API 的错误语义和当前工作树源码；本次未修改实现。

参考源码：[Android 13 AtomicFile.java](https://raw.githubusercontent.com/aosp-mirror/platform_frameworks_base/android-13.0.0_r1/core/java/android/util/AtomicFile.java)、[Android 13 File.java](https://android.googlesource.com/platform/libcore/+/refs/tags/android-13.0.0_r1/ojluni/src/main/java/java/io/File.java)、[UnixFileSystem.java](https://android.googlesource.com/platform/libcore/+/refs/heads/main/ojluni/src/main/java/java/io/UnixFileSystem.java)、[UnixFileSystem_md.c](https://android.googlesource.com/platform/libcore/+/refs/heads/main/ojluni/src/main/native/UnixFileSystem_md.c)。

## 已确认的行为

- `KeystoreSecretStore.delete()` 通过 `guarded { deleteAtomicFileAndVerify(fileFor(key)) }` 执行。helper 先调用 AtomicFile 删除，再逐一检查 base、`.new`、`.bak`；任一可见残留触发 `check` 异常。base 文件与两个后缀路径构造正确。
- base、`.new`、`.bak` 各自可见地残留时都会转成安全存储异常；三者原本全缺失时，即使 `AtomicFile.delete()` 对缺失文件返回正常，也会成功。正常删除后三者全无同样成功。
- `guarded` 捕获 `Exception` 并替换成固定安全消息；helper 的检查消息也不包含存储 key 或文件内容。key 先经 SHA-256 转成文件名，未发现将 key、密文或异常原文写入诊断的路径。
- `AccountStore.logout()` 在 `NonCancellable` 区域逐项调用 `secrets.delete()`；每项异常单独捕获并映射到固定 `Notice.code="io"`，之后仍尝试其它密钥和 pin 清理，最终更新退出身份状态。因而只要 Android SecretStore 抛出异常，task166 要求的 `io` 和继续清理语义成立。
- 删除入口与读写入口均有实例级 `@Synchronized`。`OreachApplication.secrets` 为 lazy 单例，应用内通过该属性共享同一 SecretStore 实例；本次检查未发现并发调用会绕过该锁的应用构造路径。

## instrumentation 用例审查

新增用例位于既有 `androidTest` source set，使用 `AndroidJUnit4`、`InstrumentationRegistry.targetContext.cacheDir`、真实 Android `AtomicFile` 对象以及应用私有缓存目录；目录创建与清理均有断言。模块配置了 `AndroidJUnitRunner`、runner 和 AndroidX JUnit 依赖，静态结构符合 instrumentation 用例的运行方式，不依赖外部存储权限或 Keystore 硬件状态。

测试分别覆盖 base 残留、`.new`/`.bak` 残留和三项原本缺失。残留用例通过注入一个正常返回的空删除动作，模拟 `AtomicFile.delete()` 正常返回但未清掉文件时的可观察结果；它验证的是生产 helper 的后置条件，不会实际令设备文件系统的 `File.delete()` 返回 `false`。全缺失用例则走默认删除动作，调用真实 `AtomicFile.delete()`。这些用例对 helper 的分支有针对性；真实 Android 编译及 instrumentation 尚未运行，仍需在包含该改动的新 Oreach SHA 上 hosted 验收。

## 工作树与验证

- Oreach 当前分支 `dev2`，HEAD=`7e098535ca24a7b35610494f42b936c0c611a193`。
- 目标 `KeystoreSecretStore.kt` 有 unstaged 修改；`AtomicFileDeleteCheckTest.kt` 是未跟踪文件；目标路径没有 staged diff。`AccountStore.kt` 也有 unstaged diff，其中 logout 路径映射 `io` 的逻辑已逐段检查；该文件还包含其它工作树改动，本报告只据 logout 清理分支作判断。
- UTF-8、无 BOM、LF、无裸 CR、末尾换行和无行尾空白检查通过：SecretStore、instrumentation test、AccountStore。对两个 tracked 目标文件执行限定 `git diff --check` 通过；未跟踪 test 的行尾空白由 Python 检查通过。
- 独立 Python 临时目录回放 5/5：base 残留、`.new` 残留、`.bak` 残留均失败；全缺失成功；成功删除后三者缺失成功。另核对生产源码、AccountStore、Android test 与 Gradle runner 的静态锚点。该回放验证文件状态谓词，不是 Kotlin 或 Android 执行结果，也不模拟 Android `File.exists()` 的查询错误。
- 按任务限制，未运行 Gradle、Kotlin、Android、ADB 或 AVD；未修改 Oreach 源码或测试。本次只新增本报告。
