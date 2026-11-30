# 任务189：独立复审 task108 gettext 上游源码实体校验修复

根 C:/Users/HEI/Desktop/MoFo-Remote(2)，仓库 Chenova-Oreach dev2。只读复审，不改代码、不提交推送、不派下级代理、不联系其它代理。先读 CLOUD-ONLY、tasks/reports 83/103/108、本次新的 hosted run `46363099032` 的 `windows-sunshine` 失败日志，再审当前 diff：
- `Chenova-Oreach/scripts/media/windows_dependencies.py`
- `Chenova-Oreach/tests/media/build/test_windows_licenses.py`
- 固定 `third_party/media/upstreams.lock.json`、实际 package install metadata 路径与 `prepare_packages` 调用接缝。

当前 run `46363099032` 在 Windows hosted 上真实复现 task108 修复前的旧代码错误：官方 MSYS2 签名和 `TRUST_FULLY` 通过后，gettext `.src.tar.zst` 在 validate_source_archive 因遗漏 `.tar.lz` 实体报错。task108实现了从已验签归档读取PKGBUILD/.SRCINFO/源码实体，并按同目录包版本、声明来源和sha256进行静态核验；源码及fixture尚未进入当前远端SHA。确认修复既能识别真实 gettext配方和压缩实体，又维持其他包验证，不执行PKGBUILD、不放宽摘要或签名门槛；负例覆盖缺实体、空配方、来源漂移/hash篡改、错误站点或包版本。核对所有调用方在validate之前是否已验证签名/包身份，以及错误路径是否可被同包伪造绕过。

必须写纯Python临时复现脚本，用真实 `PKGBUILD`/`.SRCINFO` fixture或临时包目录构造源声明和hash变体，重复正例/负例检查。只允许本机Python文件/归档、hash、静态解析，不运行MSYS、Sunshine、构建、应用或媒体。务实只报真实可触发的缺陷。完成写 `control2/reports/189-review-gettext-source-validation.md` 和任务状态。不得改产品代码。

## 复审状态

独立只读复审已完成，发现一项可复现 P2：gettext `.tar.lz` 缺失时，同包其他普通源码实体可绕过配方、`.SRCINFO` 和版本检查。真实正例及 26 项既有纯文件 fixture 通过；详细证据和临时 Python 复现见 `control2/reports/189-review-gettext-source-validation.md`。task108 修复待补强；run `46363099032` 的 SHA 不含 task108 工作树 diff，新 SHA hosted 验收待执行。
