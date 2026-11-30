# 任务194：修复 gettext 缺少 .tar.lz 时落回通用实体的 P2

根仅 C:/Users/HEI/Desktop/MoFo-Remote(2)，目标 Chenova-Oreach dev2。辰林已明确授权持续修复CI问题，不需再问口令。

先读取 `control2/CLOUD-ONLY.md`、task108/report108、task189/report189、本次 hosted run 46363099032 与目标文件当前diff：
- `Chenova-Oreach/scripts/media/windows_dependencies.py`
- `Chenova-Oreach/tests/media/build/test_windows_licenses.py`
task189 独立复审确认真实可复现P2：gettext `base == mingw-w64-gettext` 的 signed source archive 若删除配方指定 `gettext-1.0.tar.lz`，但保留普通实体 `helper.py`，`validate_source_archive()` 因 `lzip_members` 为空没有进入 `_verify_lzip_recipe()`，随后普通实体回退判断接受归档；丢 `.SRCINFO` 或包版本错也仍接受。这可能让对应包version/source摘要不被核验。真实存在 `.tar.lz` 的task108正向修复和SHA校验工作正常。

## 实施方案（先核对后编辑）
- `base == 'mingw-w64-gettext'` 必须无条件执行专用 gettext 配方校验；没有唯一`.tar.lz`实体、没有PKGBUILD/.SRCINFO、无源或版本漂移均拒绝。通用ordinary实体fallback仅作用其他非-gettext包。
- 保留GNU源URL/sha256/PKGBUILD与.SRCINFO顺序完整核验、外层MSYS2签名信任、非gettext包archive规则；不执行recipe、不加白名单、不放宽任何hash/签名。
- 在 `test_windows_licenses.py` 增补至少3个task189最小重现：删除`.tar.lz`保留helper.py、删`.SRCINFO`留helper.py、包version错且缺`.tar.lz`。这些负例应该由gettext专用规则拒绝。真实正向fixture和其它包普通实体/Git镜像都保持。
- 查看Oreach目标文件目前原有task108未提交diff与CRLF，方案/写入范围记录在本任务后再只改两目标文件及本任务/报告；其它Oreach大量并行差异保持不动。task192的scripts/media/hosted_desktop/新workflow差异不得触碰。
- 只跑Python AST、纯内存/临时文件fixture、hash和限定git diff检查；不运行MSYS、Sunshine/Moonlight、Cargo、Gradle、Native构建、应用或媒体。
- 不提交/推送、不派下级代理、不联系其他代理。报告 `control2/reports/194-fix-gettext-empty-recipe-fallback.md` 写明原正向校验保留、修复根因、正反复现结果及hosted待验。只修此可复现问题。

## 编辑前核对与执行方案

- 写入范围固定为 `Chenova-Oreach/scripts/media/windows_dependencies.py`、`Chenova-Oreach/tests/media/build/test_windows_licenses.py`、本任务和对应报告；Oreach 中其他并行差异不动。
- 根因为 `validate_source_archive` 仅在 `lzip_members` 非空时进入 gettext recipe 校验。改为只要 package base 是 `mingw-w64-gettext` 就要求同目录 PKGBUILD 与 `.SRCINFO`，并无条件执行 `_verify_lzip_recipe`；缺少唯一配方 `.tar.lz` 时由专用检查拒绝，普通实体 fallback 只在该检查之后运行。
- Python fixture 增加 helper.py，并覆盖缺 `.tar.lz`、缺 `.SRCINFO`、版本不符三个均保留 helper.py 的 task189 变体；保留真实 `.tar.lz` 正例、其他包普通实体与 Git 镜像行为及全部来源摘要/签名约束。
- 编辑前两个目标文件均为 UTF-8 LF，CRLF 数量为 0。基线 26 个 fixture 通过；临时纯 Python 复现确认三个 task189 变体当前均被错误接受。task189 hosted run `46363099032` 的 `windows-sunshine` 在官方签名 `VALIDSIG`、`TRUST_FULLY` 后运行旧 SHA `58441e1939e7f8b60dda4ca2244ac47daeeecdef`，于旧 `validate_source_archive(src)` 因缺源码实体失败。
- 编辑后运行完整 Python fixture、三个反例的拒绝断言、AST、纯文件/hash 及限定 diff/行尾检查；不运行 MSYS、Cargo、构建、应用或媒体，不提交、不推送。

## 修复状态（2026-11-30）

本地修复和验收完成，29 项 Python fixture、真实 task108 gettext 归档正例、AST、限定 diff 与 LF 检查均通过。三个 task189 绕过变体现均拒绝。task189 hosted run `46363099032` 的 `headSha` 为旧代码 `58441e1939e7f8b60dda4ca2244ac47daeeecdef`；新 SHA 的 Windows native 与 `windows-sunshine` hosted 验收待该工作树改动进入 `dev2` 后执行。完整结果见 `control2/reports/194-fix-gettext-empty-recipe-fallback.md`。
