# 任务187：修复 Android AtomicFile 残留测试的删除注入绑定

根 C:/Users/HEI/Desktop/MoFo-Remote(2)，目标 Chenova-Oreach dev2。任务182只读独立复审已完成，报告182已确认 P2 真实测试缺口；现在授权按该结果修复，不需要再询问。

先读 `control2/CLOUD-ONLY.md`、tasks/reports 173、177、180、182、本任务，以及目标源码与当前diff：
- `Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/security/AtomicFileDeleteCheckTest.kt`
- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/security/KeystoreSecretStore.kt`
现有 `deleteAtomicFileAndVerify(file, delete=..., lstat=...)` 参数顺序为 delete 后 lstat。task182复现三个残留case的尾随lambda绑定到了最后一个 lstat 参数，实际 AtomicFile.delete 清除了残留，故当前用例假阳性。要求将每个case改为显式命名参数 `delete = { ... }`，确认 fake delete 不改变文件，再通过真实默认 `Os.lstat` 检出实际残留。保持EACCES/EIO注入和限权目录场景。不要修改 production helper 或其他代理源码。

先读源代码并记录精确实施方案、diff与行尾检查；仅编辑 instrumentation、task187、report187。用纯Python临时状态回放复现旧lambda绑定导致假阳性，并断言新调用显式注入 delete、默认真实 lstat 保留。测试必须明确验证 base、.new、.bak 三种残留在 delete false 时各自导致拒绝；正常全缺失和 task180 的errno路径维持。不可本机运行 Gradle/Kotlin/Android/ADB/AVD/应用/媒体、不得运行本机Sunshine/Moonlight；真实设备结果由 hosted Android instrumentation 提供。

不提交/不推送/不派下级代理、不联系其他代理。报告只讨论实质验证效果，准确区分纯Python复现与Android验证。

## 编辑前核对与实施方案

- 已先完整读取本任务、`control2/CLOUD-ONLY.md`、task/report 173、177、180、182，以及指定的 instrumentation 和 production helper。Oreach 当前为 `dev2`，HEAD 与 `origin/dev2` 均为 `7e098535ca24a7b35610494f42b936c0c611a193`。
- 当前 helper 参数顺序为 `delete`、`lstat`，而测试 `assertDeleteReported()` 使用 `deleteAtomicFileAndVerify(file) { ... }`，尾随 lambda 实际绑定到 `lstat`。base、`.new`、`.bak` 残留用例因此调用真实 AtomicFile 删除后才由假 lstat 拒绝，属于假阳性。
- instrumentation 文件在编辑前是既有未跟踪文件；production helper 有既有未暂存差异，两个目标均无暂存差异。仓库另有大量工作树差异，全部保留。instrumentation、production helper 与本任务均为 UTF-8、无 BOM、LF、无裸 CR，且以换行结束。
- 锁定方案：只改 instrumentation 中的残留断言辅助函数和三处调用。每个场景显式传 `delete = { atomicFile -> ... }`，断言传入同一 AtomicFile 且对应残留仍存在，再调用默认 `Os.lstat`（不传 `lstat`）；由真实默认 lstat 拒绝每一种残留。保留 EACCES/EIO 注入和限权目录测试原样。之后以纯 Python 临时目录模型复现旧参数绑定和新行为，并核对源码锚点与目标文件行尾；不运行 Android/Gradle/Kotlin/媒体。

## 实施结果

- instrumentation 的 base、`.new`、`.bak` 残留场景均由显式 `delete` 注入 no-op；注入动作确认传入同一 `AtomicFile` 且残留仍存在。调用未传 `lstat`，后置检查走生产默认 `Os.lstat`。
- EACCES/EIO 六种 errno 位置组合及真实限权父目录场景保持不变。未修改 production helper 或其它代理差异。
- 纯 Python 临时目录回放复现旧假阳性，并覆盖新三种残留、全缺失、成功删除与六种 errno；结果详见 `control2/reports/187-fix-android-atomicfile-residue-test.md`。Android instrumentation 仍待包含工作树改动的新 Oreach SHA 在 GitHub-hosted 环境验收。
- 未运行本机 Android/Gradle/Kotlin/媒体；未提交、推送、派发或联系代理。
