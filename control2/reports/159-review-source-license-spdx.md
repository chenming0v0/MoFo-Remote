# 任务159：媒体源码许可与 SPDX 门禁独立复审

复审日期：2026-11-30。根仓工作区 Oreach 分支为 `dev2`，HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`。source lock、scanner、归档脚本、相关 workflow 和补丁在工作树中存在未提交改动；本报告审查的是这些当前文件。

## 结论

固定的四个 Moonlight/Sunshine GPL 集成补丁现由代码常量约束组件和目标树，scanner 另要求补丁许可为 `GPL-3.0-only`。把固定 Sunshine patch 的 lock 许可、SPDX 头和 SHA 同步改成 `AGPL-3.0-only`，scanner 与 `source_lock.load_lock()` 都拒绝；分开的路径、组件、目标树负例也通过。未发现这四个补丁当前存在的许可错标或 hash 漂移。

发现一项 **P2：媒体许可证 catalog 的包许可/版本字段没有与 source lock 交叉校验**。当前 35 个 catalog 包的 id、license、revision 都与 source lock 一致，所有 catalog 文件 hash 检查通过；但临时把 catalog 中 `nv-codec-11` 的 license 从 MIT 改成 AGPL、保持源锁和文件不变，现有 `test_source_catalog_matches_current_lock` 仍通过。`package_sources.py` 会把整个 `licenses/media` 复制进源码资产，因此这类 catalog 错标会随归档交付，并与按 source lock 生成的 `licenses/index.json` 形成冲突声明。复现证据见 `.local/control2-ci/review159/catalog-label-replay.json`。

## 归档源码路径与 scanner 覆盖

我从 `scripts/media/package_sources.py` 的两个仓库内复制清单及各自 `copytree` 忽略规则独立枚举当前实际文件，再与 scanner 的源码根、固定 Kotlin 文件及受支持扩展名逐路径比对。对仓库内这些复制规则涉及的受支持代码路径，结果为：

- 归档复制集合：**518** 个代码路径。
- scanner 覆盖集合：**498** 个代码路径。
- 两边交集：**498**；仅归档集合：**20**；仅 scanner 集合：**0**。
- `tests/media/build/` 的 9 个 Python 源文件均在交集内；scanner 按源码根内相对路径排除嵌套 `build/`，不会把该源码根自身误排除。

20 个归档独有路径均为 `licenses/media/upstream` 下的 NVIDIA codec 头文件：四个锁定包 `nv-codec-11`、`nv-codec-12`、`nv-codec-13`、`nv-codec-13-1` 各含 `include/ffnvcodec/{dynlink_cuda.h,dynlink_cuviddec.h,dynlink_loader.h,dynlink_nvcuvid.h,nvEncodeAPI.h}`。它们列在相应 source lock 的 `license_files` 中，当前 lock/catalog 均标为 MIT，revision 一致，catalog 文件 hash 与工作树内容一致；原始文件保留上游版权/许可声明，没有 SPDX 行。它们因位于 `licenses/media` 而未进入 scanner 的 498 条源码根路径。路径差集及文件分类记录在 `.local/control2-ci/review159/archive-inventory.json` 和 `.local/control2-ci/review159/catalog-code-audit.json`。

本次 518/498 比较统计的是 `package_sources.py` 从当前 Oreach 工作树复制的受支持语言源码。由 workflow 下载后另行复制的外部 `upstream/`、`prepared/` 源码树使用 source lock 固定包/revision、归档 hash 和 license files；本机没有 `build/media-sources` 输入，因此未展开计数这些外部归档实体。归档生成时会把它们的许可文件另行收集到 `licenses/` 并生成 hash index。

## P2：catalog 的许可与版本字段可脱离 source lock

`tests/media/build/test_integration.py` 的 `test_source_catalog_matches_current_lock` 只比较 catalog 顶层 `lock_sha256`，并核对 catalog 列出的本地文件 hash；它没有比较 catalog 包的 id 集合、`license`、`revision` 和 source lock，也没有验证 catalog 文件列表对应 lock 中的 `license_files`。scanner 的 `SOURCE_ROOTS` 不包含 `licenses/media`，所以这些字段没有另一处 SPDX 角色校验。

临时 fixture 将 `nv-codec-11` 的 catalog license 改为 `AGPL-3.0-only`，source lock 仍为 MIT，现有 catalog 回归实际通过。由于源码归档复制整个 `licenses/media`，这个输入会把错误 catalog 和 source lock 推导的 MIT 许可证实体一起交付。当前 catalog 元数据没有此类错误；发现针对的是 hosted gate 能接受的实际错标路径。

最小修复建议：在 catalog 回归中要求包 id 集合、license、revision 与 source lock 一致，并校验每个 catalog 文件路径对应所属包的 `license_files`；针对复制到 `licenses/media/upstream` 的头文件增加明确的 lock/catalog 角色检查。保留未修改的上游头文件原样，不要求为其补写 SPDX。

## 四个固定 GPL 补丁

`source_lock.py` 的 `GPL_PATCH_BINDINGS` 固定四条补丁路径对应的组件和目标树，并校验补丁许可、来源许可、组件 revision、文件头、`+++ b/` 目标前缀和 SHA。scanner 对这四条路径再次要求固定组件、目标与 `GPL-3.0-only`。当前 lock 中四项 source revision/license 与 package 一致，patch SHA 与文件内容一致：

| 补丁 | 固定组件 / revision | 目标树 | 来源许可 | 补丁许可 | 当前 SHA-256 |
| --- | --- | --- | --- | --- | --- |
| `third_party/media/patches/moonlight/0001-embedded-identity-pinning.patch` | moonlight-embedded / `33142e58ebd576085a076f4ce24881d20b3c4ef5` | `sources/moonlight-embedded` | GPL-3.0-or-later | GPL-3.0-only | `63c74cc20415508d8fb74d70bb1a2b014a4985a22eb52dfc77a17a7f1e85b01f` |
| `third_party/media/patches/moonlight/0002-common-c-lifetime-route.patch` | moonlight-common-c / `b618ef257573b49d779ed8bf47ff1f46deca7154` | `sources/moonlight-common-c` | GPL-3.0-only | GPL-3.0-only | `6b666e10e7bca04220608cd4417ed7a25d7546f19b1ff04829ce9482cb08a1a1` |
| `third_party/media/patches/sunshine-android/0001-android-platform-lifecycle.patch` | sunshine / `738edb646494753fed1a4e4155389ae8e6e11fba` | `prepared/sunshine-android-base` | GPL-3.0-only | GPL-3.0-only | `4ee6b29fe4c7df6b9cd7d976ba04398aff0aad918e08344af865ee2e6f5cbc1c` |
| `third_party/media/patches/sunshine-android/0002-stream-rtsp-dependency.patch` | sunshine / `738edb646494753fed1a4e4155389ae8e6e11fba` | `prepared/sunshine-android-base` | GPL-3.0-only | GPL-3.0-only | `70c0f7e990962192d1d370a697c4e967d0067cae8e9a2b83fcd54050292281cf` |

独立复现将 Sunshine Android `0001` 的 lock patch license、SPDX 头及 SHA 同步改成 AGPL，同时保留固定 GPL 来源组件。scanner 报 `GPL 来源补丁角色与固定绑定不一致`；`source_lock.load_lock()` 报 `补丁许可与固定来源许可不匹配`。重放结果在 `.local/control2-ci/review159/sync-drift-replay.json`。现有 SPDX fixture 还分别拒绝 patch 移路径、锁目标树漂移、C++ GPL 误标 AGPL、AGPL glue 误标 GPL、错误 Go 许可和漏标文件。

`package_sources.py` 会在归档前验证两份 lock 副本摘要、四份 GPL patch 的文件 SHA/SPDX、组件 revision/license、生成的 `licenses/index.json` 及真实 GPLv3 正文；lock、patch 或正文实体缺失的临时归档用例均被拒绝。

## Hosted 接线与 SHA 状态

`.github/workflows/media-source-control2.yml` 的 `source-license` job 实际运行 SPDX fixture，再取固定上游源码、打包完整源码资产并上传 `media-source-license` artifact。scanner 失败会让 step/job 失败，Python 输出和 traceback 保留在 Actions step log；源码 artifact 在打包成功后上传，workflow 没有单独的失败 artifact 步骤。归档 `BUILD-INFO.json` 由 `GITHUB_SHA` 绑定 `source_sha`，同时记录 run id、attempt 和 source lock hash。

`.github/workflows/media-control2.yml` 的 `sources-and-sunshine` 调用该 reusable workflow；`windows-media-gate` 的 `needs` 包含 `sources-and-sunshine`，并在任一依赖结果非 success 时失败。因此 source-license 失败会阻断最终 gate。

本地 HEAD 仍是 `7e098535ca24a7b35610494f42b936c0c611a193`，目标工作树改动未提交。GitHub-hosted `source-license` 和最终 gate 尚待这些改动进入新的 `dev2` SHA 后运行；本报告不把本地 fixture 结果表述为 hosted 通过。

## 验证与边界

- `python -B tests/media/build/test_spdx_coverage.py --local`：**15/15 通过**。
- `GITHUB_ACTIONS=true python -B tests/media/build/test_integration.py` 指定 5 个补丁来源、归档许可实体和 catalog 用例：**5/5 通过**。
- `python -B tests/media/build/check_spdx_coverage.py`：498 个代码文件、4 个来源锁集成补丁、3 个来源包补丁通过。
- 临时同步错标重放：scanner 和 source lock loader 均拒绝；临时 catalog 错标重放：现有 catalog 测试通过，确认上述 P2 门禁缺口。
- 对目标源码、lock、patch、catalog、workflows 的 staged/unstaged `git diff --check` 通过；目标文件无 CRLF 或孤立 CR。
- 未运行构建、应用或媒体程序，未修改源码、patch、workflow、测试、source lock、catalog 或任务文件，未提交/推送，也未派生或联系代理。

临时复审脚本与 JSON 证据位于 `.local/control2-ci/review159/`：`archive_inventory.py`、`archive-inventory.json`、`audit_catalog_code.py`、`catalog-code-audit.json`、`catalog_label_replay.py`、`catalog-label-replay.json`、`replay_sync_drift.py`、`sync-drift-replay.json`。

## 后续修复状态（任务160，2026-11-30）

该P2已在独立任务160中修复catalog回归：现要求35个catalog包ID唯一且与source lock包集合精确相等，逐包license/revision一致，files路径集合精确等于`source_subdir/license_files`，hash逐项匹配锁定许可文件实际字节，并保留顶层lock digest校验。fixture重新覆盖159的错标路径、同步重封lock hash、包/文件漏项与多项、重复项、跨包路径和文件hash错配，并调用真实`collect_licenses(lock, ...)`验证归档 `licenses/index.json` 由source lock驱动。

NVIDIA 20个原始许可头继续保留上游字节，通过精确catalog/lock path和hash校验，不写入新的SPDX标记。任务160定向 unittest 4/4通过；catalog修复本身已交任务163独立复审。GitHub-hosted `source-license` 和最终media gate仍待新SHA运行。
