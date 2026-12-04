# 任务142：修复 SPDX 对源码 `tests/media/build/` 的漏扫

## 结果

扫描器现在相对于每个源码根目录判断生成物与缓存路径。`tests/media/build/` 本身作为 `SOURCE_ROOTS` 中的源码目录时不会因目录名包含 `build` 而整体跳过；它下面名为 `build`、`target`、`__pycache__` 等的生成输出和缓存仍被排除。扫描仍仅处理受支持的源码扩展名，并继续跳过符号链接。

fixture 增加四项针对该路径的回归：该目录内合法 `AGPL-3.0-only` 文件被计入扫描数；错误 GPL 标记和缺失 SPDX 会失败；嵌套生成目录中的无 SPDX `.py` 文件不会进入代码文件数。

## 验证

- `python -B tests/media/build/test_spdx_coverage.py --local`：14 项通过。
- 真实 Oreach 工作树扫描：498 个代码文件、4 个锁定集成补丁和 3 个来源包补丁通过。当前 `tests/media/build/` 有 9 个受支持源码文件；同一扫描临时排除该源码根后得到 489 个文件，因此该目录实际贡献的 9 个文件均计入扫描。完整扫描也验证了现存文件的许可标记。
- Python AST、UTF-8、LF、行尾空白检查及目标 Python 文件的 staged/unstaged `git diff --check` 通过。
- 未运行 CMake、MSYS2、Cargo、Gradle/Kotlin、Node、应用、媒体、Sunshine、Moonlight、驱动或设备测试。

## 待验收

当前改动尚未进入新 SHA，GitHub-hosted `source-license` workflow 尚未验证本次实现。未提交或推送；未修改 SPDX 源码、source lock、workflow 或其他仓库。
