# 任务142：扫描随源码分发的 tests/media/build SPDX

## 背景与目标

review139发现 `check_spdx_coverage.py` 的 `SKIP_PARTS` 包含通用路径名 `build`，导致其固定 `SOURCE_ROOTS` 中的 `tests/media/build/` 源码目录整体被跳过。该目录当前9份代码文件都已标记正确，但未来此处漏标仍可通过hosted license gate，源码归档会包含这些文件。允许跳过生成输出目录，必须扫描显式分发的源目录。

## 必读与范围

Oreach `dev2`，读review130、136、139报告，`tests/media/build/check_spdx_coverage.py`、`test_spdx_coverage.py`、source archive `package_sources.py` 的实际复制逻辑、`.gitignore` 与目录下文件。仅改上述scanner/tests/task/report142；不改workflow/lock/SPDX源码或其它仓，不提交推送，不联系/派生代理。

## 要求

- 改skip逻辑，使 `tests/media/build/` 的真实代码文件纳入覆盖；仍只跳过实际生成输出、缓存和二进制，不能直接删全部build忽略却扫进真实 `build/`产物。
- 补负例：在临时 `tests/media/build/new_fixture.py` 插入错误或缺失SPDX必须 fail；同目录合法AGPL文件通过；临时生成目录中无SPDX产物文件仍合理跳过；扫描数量报告包含该源目录文件。
- 运行 `python -B tests/media/build/test_spdx_coverage.py --local` 和Python AST/行尾/diff检查。不运行本机CMake/MSYS/Cargo/Gradle/Node/app/media/Sunshine/Moonlight/driver。
- 写报告区分已测现有九文件与未来负例覆盖；新SHA hosted source-license workflow仍待验。

## 执行状态

本地实现与指定回归已完成。扫描器改为按相对于各显式源码根目录的路径排除生成目录，因此 `tests/media/build/` 根目录下的源代码会被扫描，根目录内部名称为 `build/` 的生成输出仍会跳过。

- 当前真实源码树在 `tests/media/build/` 下有9个 Python 源文件；真实仓库扫描通过，报告498个代码文件、4个来源锁集成补丁和3个来源包补丁。
- fixture 覆盖合法 AGPL 文件使扫描计数增加、错误 SPDX 和缺失 SPDX 均失败，以及嵌套生成目录中的无 SPDX 文件被跳过且不增加计数。
- `python -B tests/media/build/test_spdx_coverage.py --local`：14/14 通过；两个 Python 文件 AST、UTF-8/LF 与限定路径 diff 检查通过。
- 新 SHA 的 hosted `source-license` workflow 尚待集成后验收。本任务未提交或推送。
