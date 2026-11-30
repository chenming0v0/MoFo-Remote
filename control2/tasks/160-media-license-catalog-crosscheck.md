# 任务160：媒体许可 catalog 与 source lock 精确交叉校验

## 背景

独立复审任务159确认四个固定 GPL patch 角色错标已被 source lock/scanner 拒绝；同时发现一个真实 P2：当前 `tests/media/build/test_integration.py::test_source_catalog_matches_current_lock` 只比较 catalog 顶层 lock hash 和catalog列出的文件实际hash，未比对包的 `license` / `revision` / `id` 或文件列表与source lock `license_files`。临时将 `nv-codec-11` catalog license 从 MIT 改为 AGPL，现有测试仍通过；`package_sources.py` 会随源码包复制整个 catalog，错误元数据会与基于source lock生成的 `licenses/index.json`冲突。

任务159还静态核对出源码归档复制集合518个受支持代码路径、scanner源码根覆盖498个，差集20个均为 `licenses/media/upstream/nv-codec-*` 的上游许可头文件。这些是未修改的原始许可材料，不应强加SPDX行；需通过catalog/source lock关联和逐文件hash覆盖。

## 工作根与独占写入

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，仅Chenova-Oreach `dev2`。读取task/report135/136/139/142/152/159，`tests/media/build/test_integration.py`、`scripts/media/source_lock.py`、`third_party/media/upstreams.lock.json`、`licenses/media/catalog.json`、`scripts/media/package_sources.py` 和 `media-source-control2.yml` source-license job。

独占只允许修改：
- `Chenova-Oreach/tests/media/build/test_integration.py`
- `control2/tasks/160-media-license-catalog-crosscheck.md`
- `control2/reports/160-media-license-catalog-crosscheck.md`

不得改 `source_lock.py`、source lock、catalog数据、NVIDIA上游头文件/SPDX、patch/workflow/产品源码、其他仓或其他代理路径；不提交推送、不派生或联系代理。

## 实施方案

1. 确认当前Oreach分支、现有staged/unstaged差异与行尾；在本任务文件追加实际审查方案后再改测试。
2. 在现有 `test_source_catalog_matches_current_lock` 或相邻 fixture 中解析 `load_lock()` 与catalog，要求：
   - 包ID集合精确相同、无重复；每包`license`、`revision`与source lock一致；
   - catalog每条`files`路径集合精确等于该package的`source_subdir + license_files`，无重复/越权路径；
   - 每个文件SHA等于catalog记录、且文件实际SHA与锁定预期一致；
   - 顶层 `lock_sha256`继续精确绑定加载的 source lock。
3. 增加至少五个负例：catalog许可错标、revision错配、漏文件、额外/他包路径或重复条目、文件hash错误；安全正例覆盖全部35包和20个NVIDIA许可头。使用临时文件副本/构造catalog，不能改正式catalog或上游原文件。
4. 验证 `package_sources.py` 生成index仍以source lock许可为权威，并把合法catalog / license files复制结果保持一致；必要时用现有标准库归档 fixture复现，不触发打包、构建或下载。
5. 运行 `GITHUB_ACTIONS=true python -B tests/media/build/test_integration.py` 指定catalog合同测试（无需全部套件）、Python AST、JSON/YAML只读检查、限定git diff check与目标行尾检查。禁止 Cargo、Gradle、编译/应用/媒体/Sunshine/Moonlight运行。保留既有staged与unstaged差异。

## 务实原则

修复真实会造成交付license catalog与source lock/index冲突的路径；原始NVIDIA头文件保留原样，不加SPDX；不扩展scanner语言规则来制造无意义差异，不改变source lock对上游的许可声明。

## 本次执行方案（2026-11-30）

1. 基线：根仓和 Oreach 子仓均在 `dev2`。目标测试文件只有既存 unstaged 改动（176 行新增、1 行删除），没有 staged 差异；保留其任务135/152内容。当前 task160 是未跟踪文件，report160 尚不存在。测试文件与 task160 均为 LF、无 CRLF/孤立 CR；source lock、catalog、SPDX/NVIDIA 头文件及其他上游资料按本任务保持只读。
2. 测试合同：增强 catalog 合同校验，要求 catalog 包 ID 无重复且集合等于 `load_lock()` 的35个包；逐包比较 `license`、`revision`；每包 catalog `files[].path` 无重复且精确等于 `source_subdir/license_files`；逐条比较 catalog SHA 与对应上游许可文件实际 SHA，并继续验证顶层 `lock_sha256`。安全正例覆盖35包、74个许可文件，其中20个 NVIDIA 头文件。
3. 负例：基于内存 catalog 副本分别篡改许可、revision、包漏项/额外/重复、漏文件、加入其他包路径、重复路径、改 catalog SHA；另在临时文件副本中改字节验证实际文件 SHA 拒绝。不得写正式 catalog 或上游文件。
4. 归档合同：通过标准库临时 source fixture 调用现有 `collect_licenses(lock, ...)`，核对生成的 index 以 source lock 的包集合、许可、revision、`license_files` 为准，并逐项与 catalog 路径和 hash 对齐；保留现有 GPL patch archive fixture，避免调用 `package_sources.py` 的 fetch/完整打包入口。
5. 验收：只运行 catalog 与 source archive 合同相关的指定 unittest、目标 Python 文件 AST、source lock/catalog JSON 只读解析、三份授权文件的 LF/CRLF/diff 检查；不运行 Cargo、Gradle、应用、媒体、Sunshine、Moonlight或构建，不提交推送、不派生或联系代理。

## 执行结果（2026-11-30）

已完成，报告见 `control2/reports/160-media-license-catalog-crosscheck.md`。4项定向 unittest、Python AST、source lock/catalog JSON、限定行尾与 diff 检查通过。回归覆盖35个包、74个许可文件和20个 NVIDIA 许可头，并验证 catalog/source lock 错配及 lock 驱动的归档 index。未修改 source lock、catalog或上游材料；未运行构建、应用或媒体程序，未提交或推送。GitHub-hosted `source-license` 仍待新 SHA 验收。
