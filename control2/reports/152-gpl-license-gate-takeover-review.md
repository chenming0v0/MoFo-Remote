# 任务152：GPL 来源与 SPDX hosted gate 接手复核

## 结论

在固定 Sunshine Android GPL patch 的锁字段、SPDX 头与 SHA 同步误改为 AGPL 时，SPDX scanner 原先会单独放行。已在许可扫描器中复用 source lock 的固定 GPL patch 绑定，并增加同场景负例；修复后的 SPDX fixture 15/15 通过。hosted workflow 另有 source-lock 集成回归固定校验这些 patch 的来源角色。

当前源码归档复制清单与 SPDX 扫描集合相符：498 个受支持代码文件全部纳入检查，`tests/media/build/` 的9个真实代码文件计入扫描，未发现当前会随源码包分发却被扫描器跳过的源码。四个 GPL 集成 patch、锁定来源及 GPLv3 正文合同均通过本地标准库 fixture 和静态核验。

## 审查方案

1. 对照任务130/135/136/139/142及对应报告，核对根仓提供的 AGENTS 指令、`control2/CLOUD-ONLY.md`、Oreach `dev2` 当前 SHA、staged/unstaged diff 与行尾。
2. 比较 scanner 的源码根、语言后缀与相对根目录排除规则，并按 `package_sources.py` 的复制清单静态重建当前会进入归档的代码文件集合。
3. 对照四个 Moonlight/Sunshine patch 的组件、revision、目标树、source license、patch license、SHA 和文件头；核对许可证 catalog、正文与源码归档校验逻辑。
4. 复核标准库 fixture、hosted `source-license` 调用、失败日志和最终 `windows-media-gate` 依赖。
5. 只对临时 fixture 证实的 scanner 误放行做最小修复；随后运行限定的 Python fixture、AST/JSON/YAML/Bash 静态检查、行尾与 staged/unstaged diff 检查。

仓库内未发现额外 `AGENTS.md`；本复核遵守对话提供的 AGENTS 指令及 `control2/CLOUD-ONLY.md`。Oreach 分支为 `dev2`，当前 HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`。工作区原有 staged 与 unstaged 修改均保留。

## 扫描覆盖与归档边界

`tests/media/build/check_spdx_coverage.py` 扫描 `engine/`、`scripts/media/`、`tests/media/build/`、各平台源码与测试、`app/src/`、`androidApp/src/`、`desktopApp/src/`、`contracts/`、`gradle/`，并单独扫描五个 Kotlin Gradle 构建脚本。支持 Rust、C/C++、头文件、Java、Kotlin、Go 与 Python。来源角色按 Oreach 自有 AGPL、Windows/Android Moonlight GPL、Sunshine GPL 和锁定第三方许可判断；patch 另按锁绑定检查。

本次按 `package_sources.py` 当前复制目录及忽略规则静态计算归档代码集合，再与扫描器结果逐路径比较：两边均为 **498** 个文件，差集为空。语言后缀计数为 `.rs` 172、`.kt` 155、`.py` 83、`.cpp` 27、`.h` 18、`.c` 12、`.go` 12、`.java` 11、`.kts` 7、`.hpp` 1。`tests/media/build/` 的9个受支持源文件已计数；扫描器跳过项没有与当前归档代码文件重叠，扫描也未发现源码根内需要排除的实际生成代码。

原扫描器按完整仓库相对路径匹配通用 `build`，曾因此漏掉显式源码根 `tests/media/build/`。现有 task142 修复按各源码根内相对路径排除；正例确认根目录源文件计入，负例确认错误/缺失 SPDX 失败且根内生成目录跳过。本轮保留该已有修复，并复算当前完整归档集合。

## 固定 GPL patch 与许可正文

当前来源锁包含35个 package、16条 integration-file 记录，其中四个 GPL patch 均有独立的组件、目标树、revision、source license、patch license 和 SHA-256 绑定。四个补丁头均为 `GPL-3.0-only`，SHA 与工作树内容一致：

| 补丁 | 固定组件与 revision | 目标树 | 上游许可 | 补丁许可 | SHA-256 |
| --- | --- | --- | --- | --- | --- |
| `third_party/media/patches/moonlight/0001-embedded-identity-pinning.patch` | `moonlight-embedded` / `33142e58ebd576085a076f4ce24881d20b3c4ef5` | `sources/moonlight-embedded` | `GPL-3.0-or-later` | `GPL-3.0-only` | `63c74cc20415508d8fb74d70bb1a2b014a4985a22eb52dfc77a17a7f1e85b01f` |
| `third_party/media/patches/moonlight/0002-common-c-lifetime-route.patch` | `moonlight-common-c` / `b618ef257573b49d779ed8bf47ff1f46deca7154` | `sources/moonlight-common-c` | `GPL-3.0-only` | `GPL-3.0-only` | `6b666e10e7bca04220608cd4417ed7a25d7546f19b1ff04829ce9482cb08a1a1` |
| `third_party/media/patches/sunshine-android/0001-android-platform-lifecycle.patch` | `sunshine` / `738edb646494753fed1a4e4155389ae8e6e11fba` | `prepared/sunshine-android-base` | `GPL-3.0-only` | `GPL-3.0-only` | `4ee6b29fe4c7df6b9cd7d976ba04398aff0aad918e08344af865ee2e6f5cbc1c` |
| `third_party/media/patches/sunshine-android/0002-stream-rtsp-dependency.patch` | `sunshine` / `738edb646494753fed1a4e4155389ae8e6e11fba` | `prepared/sunshine-android-base` | `GPL-3.0-only` | `GPL-3.0-only` | `70c0f7e990962192d1d370a697c4e967d0067cae8e9a2b83fcd54050292281cf` |

`licenses/media/catalog.json` 的 lock 摘要与当前 source lock 一致，catalog 中列出的许可文件摘要核对通过。Moonlight Embedded、Moonlight common-c 与 Sunshine 的锁定许可实体分别保留上游许可文件；源码包验证会复制这些实体并检查 SHA 和 GPLv3 正文。`package_sources.py` 将 `NOTICE.media.md`、`third_party/media/README.md`、patch 目录、锁文件和许可目录纳入源码包，并在完成许可实体收集后调用 `verify_patch_license_archive()` 校验 patch、锁和 GPLv3 正文。这里验证的是文件标记、来源锁和交付合同，不构成法律意见。

## 误放行复现与修复

修改前的临时标准库 fixture 将固定 Sunshine Android GPL patch 的锁 `license`、文件 SPDX 头和 SHA 同时改成 `AGPL-3.0-only`。当时 `scan_repository()` 返回通过：28个 fixture 代码文件、2个锁内集成 patch、1个来源包 patch。原因是 scanner 只比较锁字段与头部彼此相同，没有检查固定 GPL patch 路径的预期角色。现有 hosted `test_integration.py` 会通过 `source_lock.load_lock()` 的固定绑定断言拒绝该改动，因此没有证据显示整个 hosted gate 已可被绕过；但 scanner 自身的 SPDX 结论确实不完整。

本轮代码修复仅涉及 `tests/media/build/check_spdx_coverage.py` 与 `tests/media/build/test_spdx_coverage.py`：scanner 复用 `source_lock.GPL_PATCH_BINDINGS` 和 `PATCH_LICENSE`，对已知 GPL patch 固定校验组件、目标树及 `GPL-3.0-only`；fixture 新增锁、头部、SHA 同步改成 AGPL 的负例。本轮没有改 source lock、上游 patch、workflow 或产品源码；这些路径上前序工作树差异均保持原样。

## Hosted gate 与验证

`.github/workflows/media-source-control2.yml` 的 Ubuntu `source-license` job 执行 `python -B tests/media/build/test_spdx_coverage.py`。失败时 unittest 输出和 traceback 保留在 GitHub Actions step log；成功打包后再上传 `media-source-license` 归档。`.github/workflows/media-control2.yml` 的 `sources-and-sunshine` 调用该 reusable workflow，最终 `windows-media-gate.needs` 包含 `sources-and-sunshine`，扫描失败会阻断最终 gate。

验证结果：

- `python -B tests/media/build/test_spdx_coverage.py --local`：15/15 通过，含真实源码树扫描、语言/来源角色正例、缺失及错误头、GPL patch 错标、锁路径/目标漂移、源码目录绕过与最终 gate 接线。
- `GITHUB_ACTIONS=true python -B tests/media/build/test_integration.py IntegrationTests.test_gpl_patch_lock_binds_license_component_revision_and_hash IntegrationTests.test_gpl_patch_lock_fixtures_reject_license_source_and_hash_drift IntegrationTests.test_source_archive_contains_locked_patches_and_gpl_text IntegrationTests.test_source_archive_license_material_validation_rejects_missing_files`：4/4 通过。
- `GITHUB_ACTIONS=true python -B tests/media/build/test_integration.py IntegrationTests.test_source_catalog_matches_current_lock`：1/1 通过。
- `python -B tests/media/build/check_spdx_coverage.py`：扫描通过，498个代码文件、4个锁定集成 patch、3个来源包 patch。
- Python AST：5份脚本通过；JSON：source lock、license catalog、Windows source metadata 3份通过；PyYAML BaseLoader 解析两个 workflow，source job 与最终 gate 依赖断言通过；`bash -n` 对 source job 和最终 gate 的5段脚本通过。
- staged 与 unstaged 限定路径 `git diff --check` 均通过；本轮源码/fixture、任务和报告为 UTF-8/LF，无孤立 CR、行尾空白或缺失 final newline。

本轮未运行构建、Cargo、Gradle、Node、项目应用、媒体程序、Sunshine、Moonlight、设备或模拟器；未提交、推送、派生或联系代理。

## 待 Hosted 验收

当前 Oreach HEAD `7e098535ca24a7b35610494f42b936c0c611a193` 尚不包含本轮未提交改动。GitHub-hosted `source-license` 与最终 gate 必须在这些改动进入新的 `dev2` SHA 后重新运行；旧 SHA 的 Actions 结果不代表本轮验收。本报告不宣称 hosted 已通过。
