# 任务 152：Moonlight/Sunshine GPL 来源与 SPDX hosted gate 接手复核

## 背景

接手旧任务 130/135/136/142 的许可边界：自有代码使用 AGPL-3.0-only，Moonlight/Sunshine 源码与其修改保留 GPLv3；来源锁绑定固定 revision、补丁及 hash；hosted scanner 要覆盖多语言和真实源码目录。142 已修复 `tests/media/build/` 被误作生成目录跳过的问题，但当前仅有本地 fixture，需独立确认真实仓库覆盖率、打包源码许可合同和 hosted gate 接线，修复会导致漏扫/误放行的问题。

## 工作根及独占范围

只在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach` `dev2` 与根仓任务/报告。先读 `CLOUD-ONLY.md`、任务/报告 130/135/136/139/142、root `control2/UPSTREAM-LICENSES.md`、Oreach `third_party/media/README.md`/`NOTICE.media.md`/`upstreams.lock.json`、patch SPDX 行、`scripts/media/source_lock.py`/SPDX scanner 与 fixture、`.github/workflows/media-source-control2.yml` 对应 job。独占可写：`third_party/media/patches/**` 的 SPDX 头部（确有必要时）、`scripts/media/*license*`/`scripts/media/source_lock.py`、`tests/media/build/*spdx*`、媒体 source workflow 中 SPDX job 片段、任务152与报告152。不得修改 Android/Windows 产品实现、其他 workflow 非许可片段、Cargo/Gradle lock、其他仓/任务报告/代理范围；不提交推送，不派生或联系代理。

## 实施步骤

1. 检查当前分支、精确 diff、行尾；在报告写审查方案。比较源码树与来源锁，而非仅信任之前报告。
2. 确认 4 个 Moonlight/Sunshine 集成 patch 的 SPDX 角色、source lock 中组件/revision/license/hash 与归档 GPLv3 正文一致；AGPL 工程源码没有误把上游来源覆盖。读取结论仅按适用许可解释，不自行发明法律结论。
3. 确认多语言扫描纳入 production、tests、`tests/media/build/` 自有源码和 patch 应用结果；生成目录仅按各根目录内部相对路径准确排除；正/负 fixture 覆盖缺失/错误/不适用头和源码绕过。
4. 确认 hosted `media-source` job 在计划来源上运行扫描、失败上传证据或日志，最终依赖 gate 不允许扫描跳过；源包/媒体交付含 GPLv3 license 正文、patches 与 required notice。
5. 对实际可导致 GPL 文件漏扫、错误 SPDX 被接受或发布源码缺许可证的缺陷，在独占范围内最小修复并增添纯文件回归。运行 Python 标准库 fixture、AST/JSON/YAML、shell 静态检查、行尾/diff；不运行构建、Cargo/Gradle、媒体、应用、Sunshine/Moonlight 或模拟器。

## 务实原则

只处理实际仓库中的许可证字段、扫描覆盖或分发文件缺口；不把法律理论或未使用的上游功能当阻断，也不将扫描通过宣传成完整法律意见。

## 最终交付

写 `control2/reports/152-gpl-license-gate-takeover-review.md`，列出真实源码文件计数和扫描边界、补丁/source lock/许可证正文结论、正负 fixture 命令与结果、精确修复路径、hosted新SHA待验条件。保留现有工作区差异，不提交推送。

## 执行状态

- Oreach `dev2` 当前 HEAD：`7e098535ca24a7b35610494f42b936c0c611a193`。
- 真实归档代码清单与 SPDX 扫描集合均为498个文件；`tests/media/build/` 下9个代码文件计入扫描。
- 复现并修复固定 Sunshine GPL patch 的同步错标误放行；仅改 `tests/media/build/check_spdx_coverage.py` 与对应 fixture。
- SPDX fixture 15/15、GPL source-lock/归档合同 fixture 4/4、source catalog fixture 1/1 通过；AST、JSON、YAML、Bash、行尾与 staged/unstaged diff 静态检查通过。
- 未运行构建、应用或媒体程序；未提交、推送、派生或联系代理。
- GitHub-hosted `source-license` 和最终 gate 待本轮改动进入新的 `dev2` SHA 后验收；当前不宣称 hosted 已通过。
