# 任务182：task180 Android AtomicFile lstat 独立复审

复审日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓库：`Chenova-Oreach` 的 `dev2`。

## 结论

生产实现对 `ENOENT` 与其它 errno 的区分正确；SecretStore 错误消息脱敏，`AccountStore.logout()` 将删除异常记录为 `io`、继续清理其余凭据，并使内存身份与密码显示状态失效。未发现生产代码缺陷。

发现 **1 项 P2 测试验证缺口**：三个可见残留用例的尾随 lambda 绑定到了 `lstat` 参数，而非 `delete` 参数。用例因此先执行默认的真实 `AtomicFile.delete()` 并清除文件，再由假 `lstat` 返回成功，仍触发残留断言并通过。它没有复现测试注释所称的“删除静默失败且文件仍残留”，会让回归测试对这个关键情景产生假阳性。建议将调用改为显式命名参数 `delete = { ... }`，并让后置检查使用真实 `Os.lstat`；本次按只读任务要求未修改源码。

Android 限权父目录测试的源码流程合理：把应用私有测试目录权限设为 `000`，调用真实 `KeystoreSecretStore.delete()`，在 `finally` 恢复为 `0700` 并清理。它覆盖真实 app UID 下的查询失败与 `guarded` 脱敏映射；实际 Android errno、instrumentation 编译与运行仍须由后续 GitHub-hosted Android job 验收。

## 生产逻辑核查

- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/security/KeystoreSecretStore.kt:68-69,78-83,88-107`：同步 `delete()` 在 `guarded` 内调用删除与后置检查。base、`.new`、`.bak` 每项只在 `ErrnoException.errno == ENOENT` 时认定缺失；成功 `lstat` 会拒绝残留，`EACCES`、`EIO` 等错误继续抛给 `guarded`。外部只得到固定安全消息，不含路径、key、密文或底层异常原文。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:238-306`：logout 的 finally 在 `NonCancellable` 中继续撤销和本地清理。每个 SecretStore 删除独立捕获异常并映射到 `noticeForCode("io")`，不会短路后续 key 和 pin 清理；最终将身份标为 `SignedOut`、移除内存控制/服务器状态并递增 `passwordDisplayRevision`。取消仍由外层操作传播，`act()` 的 finally 复位 `busy`。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt:25-35,38-71`：通用异常映射仅抽取白名单诊断码，`io` 的界面说明为固定文本；未发现把 SecretStore 的路径或底层错误带入 Notice 的路径。
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountLogoutTest.kt:51-116,118-181`：既有 commonTest 覆盖 password key 删除失败后继续清理、保留 `io` 与远端码、失效密码展示，以及注销期间取消后完成本地清理。此处只审查源码与测试，不运行 Kotlin。

## Android instrumentation 测试缺口

`androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/security/AtomicFileDeleteCheckTest.kt:23-35,102-113` 的可见残留用例调用 `deleteAtomicFileAndVerify(file) { ... }`。生产 helper 的参数顺序在 SecretStore 文件第88-94行是 `delete`、`lstat`；Kotlin 尾随 lambda 绑定最后一个函数参数，所以此处 lambda 实际是 `lstat`。默认 `delete` 因而执行真正的 `AtomicFile.delete()`。测试设置的 `deleteReturned` 标记其实由假 `lstat` 写入。Python 回放确认：文件先被清除，假 `lstat` 再无视路径返回成功，helper 仍抛残留异常，测试照样通过。因此这些用例没有验证真实 `lstat` 观察到 base、`.new`、`.bak` 残留的行为。

真实权限用例位于同测试文件 `:66-99`：创建与目标 UID 同属应用的临时目录、将 `secrets-v1` 改为 `000`、通过真实 SecretStore 触发查询、断言固定安全错误，并在 `finally` 恢复 `0700`。静态上 UID 与目录权限路径成立；Python 主机模型不能替代 Android app UID/SELinux 的实际 errno。模块 `minSdk=24`，`android.system.Os.lstat` 可用。

## Python 临时复现与验证

临时脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-b0f5eaa1/scratch/review182_atomicfile.py`。

使用 Python 内置 `tempfile`、`os.lstat` 和 errno 注入，运行结果：

```text
PASS: Python temporary-file state/errno replay 16 checks
PASS: ENOENT accepted; real lstat residue and delete-complete states modeled
PASS: injected EACCES/EIO propagate at base, .new and .bak (6 cases)
REPRODUCED: current Android residue fixture's trailing lambda binds lstat, not delete
REPRODUCED: current fixture's default delete removes residue before mocked lstat reports success
PASS: logout io mapping, NonCancellable cleanup, state invalidation and redacted diagnostics source contracts
LIMIT: host Python models filesystem states; Android UID/SELinux errno still requires hosted instrumentation
```

该模型验证文件状态谓词、六种 errno 位置组合、logout 代码接缝与静态脱敏锚点，不是 Kotlin、Android 或设备运行结果。限定文件 UTF-8/LF 与行尾空白检查通过；本次未运行 Gradle、Kotlin、Android、ADB、AVD、应用或媒体。

## 工作树与 hosted 状态

复审时 Oreach `dev2` HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`；task180 的 SecretStore 改动仍未提交，Android instrumentation 文件仍为未跟踪文件，且工作树有其它代理差异。本次只新增本报告，没有修改源码、提交、推送或派生代理。待包含这些更改的新 SHA 生成后，应在 GitHub-hosted 环境运行 Android instrumentation；同时修正残留用例参数绑定，再确认三项残留均由真实 `lstat` 发现。
