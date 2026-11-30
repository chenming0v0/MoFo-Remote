# 任务163：媒体许可 catalog/source lock 修复独立复审

复审日期：2026-11-30。Oreach 子仓分支为 `dev2`，本地 HEAD 与远端 `dev2` 均为 `7e098535ca24a7b35610494f42b936c0c611a193`。`tests/media/build/test_integration.py` 的任务160改动位于既有 unstaged diff 中，没有 staged 差异；复审期间未改 Oreach 实现、测试、catalog、source lock 或 workflow。

## 结论

任务160新增的交叉检查能拒绝任务159的原始错标：将 `nv-codec-11` 的 catalog `license` 改成 `AGPL-3.0-only`，把 `catalog.lock_sha256` 同步设为当前真实 source lock SHA，新的 `_assert_catalog_matches_lock` 仍因 license 与 source lock 不同而拒绝。旧断言仅检查 lock SHA 和 catalog 所列文件的实际 SHA，同一错标副本仍通过旧断言。revision、包集合、路径归属、重复项、文件 hash 单独错配及 lock SHA 错配的复现也都被新 helper 拒绝。

**发现一项 P2：catalog 文件字节和 SHA 同步修改时，任务160的校验仍会接受。** Source lock 的 `license_files` 仅列相对路径，没有为这74个实体分别锁定 SHA；helper 将 catalog SHA 与当前 `licenses/media/upstream` 字节相互比对。临时改动 `nv-codec-11/include/ffnvcodec/dynlink_cuda.h` 副本，再把 catalog 对应 SHA 重算为新字节的 SHA，helper 返回通过。

这个缺口可延伸到归档验证：临时归档从未改动的 source fixture 生成 `licenses/index.json`，随后把改过的 header 副本和匹配的新 SHA catalog 放入源码归档。实际 `verify_patch_license_archive` 接受该归档，但 catalog 文件 SHA 与 source lock 生成的 index SHA 不同。归档构造只调用现有 `_write_archive_fixture`、`collect_licenses` 和 `verify_patch_license_archive`，没有运行 `package()` 或 source fetch。源码包流程会复制整个 `licenses/media`，随后从验证过的 `sources/sources` 生成 index；当前 verifier 对 catalog/index 的全包一致性没有对应检查。

## 覆盖和 source lock 权威性

当前 lock 与 catalog 有35个包、74个许可文件；其中 `nv-codec-11`、`nv-codec-12`、`nv-codec-13`、`nv-codec-13-1` 各有5个头文件，共20个 NVIDIA 原始许可头。20条路径均属于 `include/ffnvcodec/`，都存在、catalog SHA 与当前字节一致；这些文件相对 Oreach HEAD 未改动，未发现新增 SPDX 标记。逐条路径、SHA、大小和 SPDX 检查结果见 `.local/control2-ci/review163/catalog-review.json` 与 `baseline.json`。

`collect_licenses(lock, sources, output)` 从 source lock 的 packages 读取 `id`、`license`、`revision` 和 `license_files`，复制对应源文件并计算输出 SHA；归档正例确认35个实体和74条路径都与 source lock 对齐。将临时 catalog 中 `nv-codec-11` 改为 AGPL，不改变 collector 生成的 index 许可，生成值仍为 source lock 中的 MIT。此结果属于静态 fixture；fixture 输入来自当前 checkout 的许可材料，不是新的 hosted source fetch。

建议后续建立 P2 修复任务：让归档校验逐包比较 catalog 与由已验证 source tree 生成的 `licenses/index.json`，包括 license、revision、精确路径集和文件 SHA；增加“临时改变 catalog-side 文件副本并同步更新 catalog SHA，但 index 仍来自独立、source-lock 驱动的 source fixture”的负例，并要求归档校验拒绝。也可在 source lock 中增加逐许可文件摘要作为独立锚点。这样可阻止 catalog 与其复制材料共同漂移后仍通过门禁。

## 验证与 hosted 状态

定向运行 task160 指定的4项 unittest，4/4 通过：catalog 正例、package/file 负例、source archive 正例、archive material 缺失负例。独立复现另确认旧断言放过任务159错标、新 helper 拒绝错标并同步正确 lock SHA、常规元数据负例均被拒绝，以及上述文件字节+catalog SHA 配对仍被接受。目标 Python AST、source lock/catalog/index JSON 解析、限定 `git diff --check` 均通过；目标文件为 LF，没有 CRLF 或孤立 CR。

静态 fixture 与 hosted 结果分开记录：远端 `dev2` 目前仍指向 `7e098535ca24a7b35610494f42b936c0c611a193`。该 SHA 最近一次 `Media Source Control2` run 为 2026-11-29 18:16:44Z，`source-license` 成功、`windows-sunshine` 失败、`protocol-mtu` 成功：[GitHub Actions run](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309333)。任务160工作树改动尚无新 commit SHA，因此没有针对这些改动的新 SHA hosted 结果；本地4项 fixture 通过不能替代该 hosted 验收。

临时复现代码和机器可读证据位于 `.local/control2-ci/review163/`：`catalog_replay.py`、`catalog-review.json`、`archive_catalog_drift.py`、`archive-divergence.json`、`baseline.json`、`remote-dev2-sha.txt`、`hosted-run.json`。本次未运行完整打包、媒体程序、Cargo 或 Gradle；未提交、推送、派生或联系代理。
