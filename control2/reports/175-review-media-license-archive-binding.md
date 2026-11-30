# 任务175：媒体许可归档 catalog/index 字节绑定独立复审

复审日期：2026-11-30。工作根为 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，根仓与 Oreach 子仓均在 `dev2`。根仓 HEAD 为 `533298ced50a94267721b7778c356dddde1c0189`；Oreach HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`。

## 结论

对当前 Oreach 工作树中的 `scripts/media/package_sources.py` 和 `tests/media/build/test_integration.py` 独立复审后，未发现 catalog、`licenses/index.json` 与来源字节之间可现实利用的漂移绕过。归档 verifier 将两份元数据的 package 集合、许可、revision、许可路径和摘要约束到当前 source lock，并逐项比较 catalog 副本、index 副本与归档 `upstream/` 来源副本的实际 SHA-256。task163 的单侧重算 SHA 负例和同步改写 catalog/index 及两份归档许可副本的负例均由实际 verifier 拒绝。

## 数据流与调用顺序

- `scripts/media/fetch_sources.py::verify_tree()`（16–23）核验来源账本的 lock SHA，并验证来源树文件清单。`package()`（`scripts/media/package_sources.py` 142–199）先加载锁、fetch/verify 来源树，再将 `sources/sources` 复制为归档 `upstream/`；随后 `collect_licenses()` 从该来源树生成 `licenses/index.json`（`scripts/media/provenance.py` 43–56），然后调用 `verify_patch_license_archive()`。只有校验通过才继续写 BUILD-INFO、SBOM、manifest 并制作 zip/tar 包。
- `verify_patch_license_archive()`（`package_sources.py` 46–109）先核对归档中的两份 lock 字节与加载锁摘要，并检查 catalog 顶层 lock SHA。catalog 与 index 的 package ID 集合都必须与 lock 精确相同且无重复；每包 license/revision 必须匹配。catalog 路径按 `source_subdir/license_files` 精确比较，index 路径按 `package_id/license_files` 精确比较，重复或非规范路径会拒绝。
- 每项许可的 catalog SHA 和 index SHA 必须相同，并都等于 `bundle/upstream/<source_subdir>/<license_file>` 的实际摘要；catalog 与 index 各自的实体文件也必须存在且字节摘要匹配该来源副本。因而 catalog 与 index 同步改写也无法替未变的来源副本背书。
- `.github/workflows/media-source-control2.yml`（80–96）先运行静态归档回归，再 fetch 固定来源树，再执行 `package_sources.py`，最后才调用 `upload-artifact`。校验失败会使 package 步骤失败，上传步骤不会执行。

## 独立验证

按 task165 指定命令独立运行 7 项纯 Python unittest，7/7 通过：

1. `test_source_archive_contains_locked_patches_and_gpl_text`
2. `test_source_archive_rejects_catalog_index_metadata_and_path_drift`
3. `test_source_archive_rejects_catalog_bytes_drift_with_recomputed_sha`
4. `test_source_archive_rejects_catalog_and_index_drift_from_verified_source`
5. `test_source_archive_license_material_validation_rejects_missing_files`
6. `test_source_catalog_matches_current_lock`
7. `test_source_catalog_fixtures_reject_package_and_file_drift`

正例实际核对 35 个 package、74 个许可文件和 20 个 NVIDIA 原始许可头，且未误拒绝。第 3 项只改 catalog-side NVIDIA 文件字节并重算 catalog SHA，index 与来源副本保持原样，verifier 因 SHA 不一致拒绝。第 4 项同步改写 catalog、index 元数据和对应两份归档许可副本，`bundle/upstream/` 来源副本保持原样，verifier 因 index 摘要与已验证来源不一致拒绝。

另以临时归档调用同一个 `verify_patch_license_archive()` 复现 8 个边界：catalog/index 重复文件路径、catalog/index `../escape/LICENSE` 路径穿越、catalog/index 许可实体缺失、catalog package license 错配、重复 package ID。8 项全部拒绝；临时目录已由 Python fixture 自动清理。它们是本轮临时复现，不计作 production unittest。

目标 Python 文件 AST 解析、source lock/catalog JSON 解析和 74 个 catalog 文件的实际 SHA 核对通过。35/74/20 计数与 lock、catalog 当前内容相符；catalog 的 `lock_sha256` 等于当前 source lock 文件 SHA。目标文件为 UTF-8/LF、无 CRLF 或孤立 CR、均有 final LF 且无行尾空白；目标 staged/unstaged `git diff --check` 均通过。未运行 Cargo、Gradle、Node 构建、应用或媒体程序。

## 基线、文件摘要与 hosted 状态

复审开始时 Oreach 的实现、测试、catalog 和 source lock 均已有未提交工作区差异；目标路径无 staged diff。本次未改动实现、测试、catalog、lock、workflow 或原始 NVIDIA 许可头，只新增本报告。目标文件当前 SHA-256：

- `scripts/media/package_sources.py`：`1d8423120b7d8b2446795cb0eb375a236bc94e0e0c6f1d80a9ba751301d28bdb`
- `tests/media/build/test_integration.py`：`a8d6ac20a2d446c0b95acf91d62187db7d75463a486223e1cf835ab43ea9f67b`
- `third_party/media/upstreams.lock.json`：`c352f31ab68f39c89cef9eeab5c35aa44267cd50a05a1cb2d1809984ccfefaf2`
- `licenses/media/catalog.json`：`ce9fd5d8fb9a52f29f1d7963e7225494ff41622c2b1e6db16f9748589df2573d`

当前实现仍是相对 Oreach HEAD 的未提交差异，没有对应的新 commit SHA、GitHub Actions run ID 或 attempt。report163 记录的旧 SHA `7e098535ca24a7b35610494f42b936c0c611a193` hosted run `46294309333` 不是这份工作树代码的验收证据；其中 source-license 成功、windows-sunshine 失败。当前 7 项回归和补充 fixture 仅为本机纯 Python 证据，新的 `source-license` 与最终 media gate 仍须在主代理提交后的新 SHA 上运行。
