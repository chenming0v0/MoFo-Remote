# 任务180：Android AtomicFile 残留检查区分查询权限错误

复核日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓：`Chenova-Oreach` 的 `dev2`。

## 结果

`KeystoreSecretStore.delete()` 仍通过现有 `guarded` 调用 AtomicFile 删除和后置检查。检查现在对 base、`.new`、`.bak` 分别使用 `android.system.Os.lstat`：只有 `ErrnoException.errno == ENOENT` 才算缺失；`EACCES`、`EIO` 和其它查询异常继续抛出，由 `guarded` 转成固定安全异常。任何成功返回 stat 的路径都按残留拒绝。文件全缺失及正常删除后的三项缺失继续成功。安全异常不包含路径、存储 key、密文或底层错误原文；SecretStore 异常沿用 AccountStore 已有的 `Notice.code="io"` 清理失败路径。

修改位置：

- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/security/KeystoreSecretStore.kt`
- `Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/security/AtomicFileDeleteCheckTest.kt`
- `control2/tasks/180-atomicfile-lstat-errors.md`

## instrumentation 覆盖

Android instrumentation 保留 base、`.new`、`.bak` 各自可见残留拒绝及全缺失成功用例。新增注入用例覆盖 `EACCES` 和 `EIO` 在三个路径位置发生的六种组合；先前路径注入 `ENOENT`，以确认目标查询错误不会被当成缺失吞掉。

另新增真实 Android 权限场景：在独立缓存目录下创建 SecretStore 私有目录和单字节测试文件，将父目录权限暂时改为 `000`，调用真实 `KeystoreSecretStore.delete()` 并断言得到脱敏安全异常；`finally` 中恢复为 `0700` 后清理夹具。模块 `minSdk=24`，`android.system.Os` 可用；现有 AndroidJUnitRunner 与 AndroidX instrumentation 依赖已确认。

## 静态验证

```text
PASS: 生产 helper 使用 Os.lstat，删除后检查不再调用 File.exists
PASS: ENOENT 分支接受缺失；其它 ErrnoException 继续抛出；成功 stat 拒绝残留
PASS: 生产 delete 仍由 guarded 包裹
PASS: Python 路径状态回放 11/11（全缺失、三种可见残留、正常删除后缺失、EACCES/EIO 各自位于三个路径）
PASS: instrumentation 源码锚点覆盖三项残留、缺失、两种 errno 和真实父目录权限场景
PASS: SecretStore、instrumentation、task180 为 UTF-8/LF、无 BOM、无裸 CR、末尾换行且无行尾空白
PASS: 限定 SecretStore `git diff --check`
```

Python 回放是生产判定逻辑的临时文件状态模型，不是 Kotlin 编译或 Android 执行结果。按任务限制，本机未运行 Gradle、Kotlin、Android、ADB、AVD、应用或媒体。

## 工作树与 hosted 待验

编辑前 Oreach 分支为 `dev2`，HEAD=`7e098535ca24a7b35610494f42b936c0c611a193`，与 task173 记录一致。SecretStore 在编辑前已有 task173 的未暂存改动，instrumentation 文件是 task173 的未跟踪文件；本次在这些目标上续改。工作树另有大量其它代理的 staged、unstaged 和未跟踪内容，本次未触碰。

新的 `AtomicFileDeleteCheckTest` 尚未在 Android 设备或 hosted runner 运行。待这些工作树修改进入新的 Oreach SHA 后，需在 hosted 环境执行该 instrumentation 并核对真实权限场景结果；当前 HEAD 仍为上述旧 SHA，不包含工作树修改。本次未 staging、提交、推送、派生或联系代理。
