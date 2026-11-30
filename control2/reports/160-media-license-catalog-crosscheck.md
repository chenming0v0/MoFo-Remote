# 任务160：媒体许可 catalog 与 source lock 精确交叉校验

## 结论

任务159复现的错标可以由现有测试接受：把 `nv-codec-11` 的 catalog license 从 `MIT` 改成 `AGPL-3.0-only`，同时保留 source lock、文件路径和文件字节不变，旧测试仍会通过。新回归现要求 catalog 包 ID 唯一且与 `load_lock()` 包集合完全相同；逐包比较 `license`、`revision`；每包 `files[].path` 无重复且精确等于锁定的 `source_subdir/license_files`；每项 catalog SHA 与对应上游许可文件的实际 SHA 一致，并继续绑定顶层 `lock_sha256`。

当前正例覆盖35个包和74个许可文件，其中四个 `nv-codec-*` 包的20个 NVIDIA 许可头全部进入路径与 SHA 检查。NVIDIA 头文件保留原始字节，没有添加 SPDX 标记。Source lock、正式 catalog、许可头和其他上游材料均未由任务160修改；执行前已有的工作区差异得到保留。

## 归档合同

`package_sources.py` 会将 `licenses/media` 一并复制进源码资产，然后调用 `collect_licenses(lock, ...)` 生成 `licenses/index.json`，再运行 `verify_patch_license_archive`。因此 catalog 是随源码包交付的声明，index 的包许可、revision 和许可文件路径由 source lock 驱动。

标准库临时 fixture 现按 source lock 的 `license_files` 构造输入，调用实际 `collect_licenses`，再逐包核对 index 的 ID、license、revision、文件路径与 catalog hash，并验证归档副本的实际 SHA。既有 GPL patch/archive verifier 正例和缺 lock、patch、GPL 正文的负例继续通过。没有调用完整打包、source fetch 或构建入口。

## 修改文件

- `Chenova-Oreach/tests/media/build/test_integration.py`：新增 catalog/source lock 交叉断言、错标和路径/hash 负例，扩展 lock 驱动的归档许可 index fixture。该文件在任务160开始前已有任务135/152的 unstaged 改动，本次保留了这些内容。
- `control2/tasks/160-media-license-catalog-crosscheck.md`：记录审查方案和验收边界。
- `control2/reports/160-media-license-catalog-crosscheck.md`：本报告。

## 验证

- `GITHUB_ACTIONS=true py -3 -B tests/media/build/test_integration.py IntegrationTests.test_source_catalog_matches_current_lock IntegrationTests.test_source_catalog_fixtures_reject_package_and_file_drift IntegrationTests.test_source_archive_contains_locked_patches_and_gpl_text IntegrationTests.test_source_archive_license_material_validation_rejects_missing_files`：4项通过。fixture 拒绝 license/revision 错配、缺失/额外包、重复包、漏文件、跨包路径、重复路径、错误 catalog hash、错误 lock hash，以及临时文件副本字节漂移。
- `test_integration.py` Python AST 解析通过；source lock 与 catalog JSON 标准库解析通过。
- 三份授权文件为 LF、无 CRLF/孤立 CR 和行尾空白；限定 `git diff --check` 通过。
- 未运行 Cargo、Gradle、应用、媒体、Sunshine、Moonlight或完整归档打包。

本地结果不代表 GitHub-hosted 验收。改动尚未提交或推送；新的 `dev2` SHA 仍需运行 `media-source-control2` 的 `source-license` job。
