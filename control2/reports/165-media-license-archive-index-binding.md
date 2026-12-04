# 任务165：媒体许可归档 catalog/index 绑定

## 实施与审查方案

1. 保留 `verify_patch_license_archive()` 现有来源锁及 GPL patch 检查，在同一归档校验中读取 `oreach/licenses/media/catalog.json` 和 source-lock 驱动生成的 `licenses/index.json`。
2. 从已加载 source lock 建立唯一 package 集合，精确校验 catalog/index 的 package ID 集合、license、revision、许可相对路径集合与逐文件 SHA-256；按 lock 的 `source_subdir` 与 package ID 映射 catalog 和 index 路径，并核验归档中的对应字节。
3. 扩展 `test_integration.py` 文件 fixture：由未修改的独立 source fixture 生成 index，构造完整归档目录；覆盖正例、元数据/路径错配，以及只改 catalog-side NVIDIA 许可头并同步重算 catalog SHA 的任务163负例。
4. 仅运行指定 Python unittest 与纯 Python 文件/归档/hash fixture，检查 AST、限定路径 `git diff --check` 和行尾；不运行应用构建或媒体程序。

## 修改前状态

- 工作区：`C:/Users/HEI/Desktop/MoFo-Remote(2)`，根仓及 Oreach 均在 `dev2`。
- 修改前目标文件已有未提交改动：`Chenova-Oreach/scripts/media/package_sources.py` 与 `Chenova-Oreach/tests/media/build/test_integration.py` 均为 unstaged；目标路径没有 staged diff。根工作区存在其它任务的差异，本任务会保留。
- 两个目标 Python 文件均为 UTF-8/LF，CRLF 数为 0、孤立 CR 数为 0，且有 final LF。修改前限定路径 `git diff --check` 通过。

## 实现结果

`Chenova-Oreach/scripts/media/package_sources.py::verify_patch_license_archive()` 保留既有来源锁、GPL patch 和正文检查，并为全部 source-lock package 增加归档一致性验证：

- catalog 与 `licenses/index.json` 的 package ID 集合分别精确等于 source lock，拒绝重复或缺失 ID；逐包核对 `license`、`revision`。
- catalog 路径按 `source_subdir/license_file` 比对，index 路径按 `package_id/license_file` 比对；路径集合精确且无重复，只接受规范 POSIX 相对路径。
- 每个 catalog SHA、index SHA、catalog 副本字节和 index 实体字节均锚定到 `verify_tree()` 验证后复制入归档 `upstream/<source_subdir>/<license_file>` 的实际字节。这样 catalog 和 index 副本即使同步改写并互相匹配，也不能为自己背书。
- `package()` 在生成 index 后、继续写入 BUILD-INFO/SBOM 和发布归档前调用上述 verifier。

`Chenova-Oreach/tests/media/build/test_integration.py` 的文件 fixture 从独立 source fixture 构造归档 `upstream/`、catalog、许可副本及由真实 `collect_licenses()` 生成的 index。保留归档正例并覆盖 35 包、74 个许可文件与20个 NVIDIA 许可头；新增 catalog/index ID、license、revision、路径、规范路径及 SHA 错配负例。任务163复现将 NVIDIA catalog-side 文件改字节并重算 catalog SHA 时，index/source 仍不变，verifier 拒绝；另一个负例同步改写 catalog、index 和两份归档许可副本，但 source fixture 原字节不变，verifier 仍拒绝。未修改上游许可头、catalog、source lock、SPDX scanner、workflow 或 app。

## 验证结果

在 Oreach `dev2` 上运行：

```text
GITHUB_ACTIONS=true python -B tests/media/build/test_integration.py \
  IntegrationTests.test_source_archive_contains_locked_patches_and_gpl_text \
  IntegrationTests.test_source_archive_rejects_catalog_index_metadata_and_path_drift \
  IntegrationTests.test_source_archive_rejects_catalog_bytes_drift_with_recomputed_sha \
  IntegrationTests.test_source_archive_rejects_catalog_and_index_drift_from_verified_source \
  IntegrationTests.test_source_archive_license_material_validation_rejects_missing_files \
  IntegrationTests.test_source_catalog_matches_current_lock \
  IntegrationTests.test_source_catalog_fixtures_reject_package_and_file_drift
```

结果：**7/7 通过**。其中 35/74/20 合同正例和任务163的单侧重算 SHA 负例均实际经过归档 verifier；同步改写双方副本的负例也确认以 `upstream/` 原字节为独立锚点。

- `package_sources.py`、`test_integration.py` Python AST 解析通过。
- `upstreams.lock.json` 与 `catalog.json` 标准库 JSON 解析通过。
- 两个目标源码及 task/report165 均为 LF，CRLF=0、孤立 CR=0、无行尾空白、有 final LF。
- Oreach 限定目标的 staged 与 unstaged `git diff --check` 均通过。目标路径只有既存 unstaged 工作加本任务增量，无 staged 修改；其它工作区差异保留。
- 未运行应用构建、Cargo、Gradle、Node、媒体程序、设备或模拟器；未提交、推送或联系代理。

## Hosted 状态

Oreach 当前 HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`，分支 `dev2`。本地实现仍未提交，因此本任务没有对应的新 SHA、GitHub Actions run ID 或 attempt；不以旧 SHA 的 hosted 结果替代。本地报告没有云端证据。待主代理提交后，由主代理对新 SHA 运行并记录 `source-license` 与最终 media gate 的 hosted 结果。
