# 任务182：独立复审 task180 的 Android 密钥删除

根 C:/Users/HEI/Desktop/MoFo-Remote(2)，目标 Chenova-Oreach dev2；已有用户明确继续实施/派代理授权，不需要另问“动手”。只读审查，不改生产代码、不提交、不派下级代理，不联系工作代理。

先读 control2/CLOUD-ONLY.md、reports/166-review-logout-final-cleanup.md、173-android-atomicfile-delete-check.md、177-review-android-atomicfile-delete.md、180-atomicfile-lstat-errors.md，以及 tasks/180-atomicfile-lstat-errors.md。源码精确路径：
- Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/security/KeystoreSecretStore.kt
- Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/security/AtomicFileDeleteCheckTest.kt
- Chenova-Oreach/app/src/commonMain/kotlin 中 AccountStore/logout/removeSelected/Notice 实际接缝。

验证 task180 只以 ENOENT 认缺失，EACCES/EIO不被吞、base/.new/.bak残留拒绝、错误不会暴露密钥/路径，旧正常保存/读取/删除与logout立即取消逻辑不被破坏；真实限权父目录测试的 Android UID/目录恢复是否成立。必须编写临时纯 Python 文件状态验证脚本进行可复现复核并给结果，但不能本机运行 Gradle/Kotlin/Android/ADB/AVD/应用/媒体。只报现实中真会碰到且后果实质的问题，理论边角列建议。区分源码静态模型与真正 Android instrumentation；后者留 GitHub-hosted。

可写本任务文件与 control2/reports/182-review-atomicfile-lstat.md，报告含结论、准确路径行号、复现脚本/结果、必要 hosted 待验。保留现有所有差异与CRLF，不要 rm -rf。
