# 任务187：修复 Android AtomicFile 残留测试的删除注入绑定

完成日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓库：`Chenova-Oreach` 的 `dev2`。

## 结果

修正 task182 确认的 instrumentation 假阳性。base、`.new`、`.bak` 三种残留用例现在显式使用命名参数 `delete = { ... }` 注入 no-op 删除，并在注入动作中确认传入的是同一 `AtomicFile`、目标残留仍存在。调用没有传 `lstat`，因此生产 helper 的默认 `Os.lstat` 会实际观察到各自的残留并触发拒绝断言；断言结束后再次确认文件仍存在。

修改文件：

- `Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/security/AtomicFileDeleteCheckTest.kt`
- `control2/tasks/187-fix-android-atomicfile-residue-test.md`
- `control2/reports/187-fix-android-atomicfile-residue-test.md`

未修改 `KeystoreSecretStore.kt` 中的 production helper。EACCES/EIO 在 base、`.new`、`.bak` 的六个注入组合、三项原本缺失的成功场景，以及真实限权父目录 instrumentation 均保留原样。

## 验证

通过临时目录执行纯 Python 状态回放，并核对 instrumentation 与 production helper 的源码锚点：

```text
PASS: instrumentation 显式注入 delete，保留默认 Os.lstat
PASS: 复现旧尾随 lambda 假阳性，base/.new/.bak 共 3/3
PASS: 显式 no-op delete 后真实 os.lstat 拒绝三种残留，共 3/3
PASS: 全缺失与正常删除后三项缺失均成功，共 2/2
PASS: EACCES/EIO 在 base、.new、.bak 均继续传播，共 6/6
```

Python 模型使用系统 `os.lstat` 检查临时文件，展示了旧绑定先删除残留、再由假 lstat 触发断言的过程，也验证了修正后的残留仍可被真实文件查询发现。源码锚点检查确认测试调用显式注入 `delete`、未替换 `lstat`，production 默认值仍为 `Os.lstat(path)`。这些结果是 Python 文件状态与源码结构验证，不是 Kotlin 或 Android 执行结果。

修改后的 instrumentation、task187 和本报告均为 UTF-8、无 BOM、LF、无裸 CR、以 LF 结束；行尾空白检查通过。任务限定的 whitespace 检查通过。Oreach 当前 HEAD 和 `origin/dev2` 均为 `7e098535ca24a7b35610494f42b936c0c611a193`；该 SHA 不含当前工作树改动。

## Hosted 验收

Android instrumentation 尚未运行。待这些工作树修改进入新的 Oreach SHA 后，由 GitHub-hosted Android workflow 编译并执行 `AtomicFileDeleteCheckTest`，再核对真实设备结果。本机未运行 Gradle、Kotlin、Android、ADB、AVD、应用或媒体，也未安装或启动 Sunshine/Moonlight。未提交、推送、派发或联系代理。
