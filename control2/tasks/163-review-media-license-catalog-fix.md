# 任务163：媒体许可 catalog/source lock 修复独立复审

## 背景

任务159复现了 `nv-codec-11` catalog `license=MIT→AGPL` 时现有测试仍通过的P2；任务160已在 `tests/media/build/test_integration.py` 补 package id集合/license/revision和 files path/hash与source lock `license_files`的交叉检查，并添加错标/漏项/重复/跨包/hash负例及lock驱动license index归档fixture。现在只读独立确认这些新增断言确实能捕获159的真实复现、覆盖其它34包和20个NVIDIA头、不会通过某种同步/catalog lock hash重建的方式再次被绕过。

## 工作根和独占写入

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；只读Oreach `Chenova-Oreach/dev2`，source code路径 `Chenova-Oreach/tests/media/build/test_integration.py`。读取任务/report 152/159/160、`source_lock.py`、catalog和lock、`package_sources.py::collect_licenses`。只写根仓 task163、report163 与 `.local/control2-ci/review163/**`。不得改Oreach源码/测试/catalog/lock/workflow或其他文件；不提交推送，不派生或联系代理。

## 审查方法

1. 记录目标文件既存staged/unstaged状态；检查任务160新增测试在既存改动基础上的精确diff，不重写它。
2. 用临时副本真实调用catalog test逻辑/可提取的校验helper做负例：仅改license、同时重封catalog `lock_sha256`、改revision、增加/删除package、伪造catalog路径、将文件换到另一个包、重复路径、改哈希并替换实际副本字节、打破lock顶层SHA。原始正式catalog/lock/文件保持只读。
3. 确认35 package与每包`license_files`路径完整闭合，74个文件hash逐项核实，20个NVIDIA原始头文件确由lock/catalog校验而非要求加SPDX；归档index仍source lock authoritative，不会信catalog license字段。
4. 运行受限Python unittest、Python AST/JSON、`git diff --check`和行尾检查。不得运行Cargo/Gradle/完整package、fetch、media、Sunshine/Moonlight、应用。
5. 只读报告现实可绕过路径；若发现P1/P2缺口，不改代码，把精准修改建议记录为P2新任务交主集成方后再派修复。

## 务实原则

验证本次真实错误合同，不制造与35个源包无关的极端schema；如果测试正例需要`GITHUB_ACTIONS=true`，使用任务160指定的fixture入口，不运行hosted-only服务或完整发行包构建。

## 最终报告

记录真实/临时复现结果、35/74/20角色覆盖、测试数量、潜在正反路径和 hosted新SHA待验边界；只读不改实现。
