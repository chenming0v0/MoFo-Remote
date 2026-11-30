# 83：Windows 真实依赖许可证采集修复

## 交付状态

已修复真实 Windows 来源许可证采集，覆盖 run 46265518812 的全部 75 个不同依赖。客户端原始 63 包得到 119 条记录，Sunshine 原始 65 包得到 118 条记录；并集 75 包共 133 条非空许可/声明记录。18 项纯 Python 文件 fixture 通过，同一实体集合的 expanded lock 精确重放通过。

**本轮没有编译；新代码的 Windows 验签、客户端/Sunshine 构建和最终打包等待包含本轮修改的新 SHA 在 GitHub 云端运行。** 原 run 的 Windows 三项真实签名正反回归已经通过，本轮保留其验签实现和门禁。

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根 `Chenova-Oreach`，分支 `dev2`。本轮没有 Git 暂存/提交/推送、workflow dispatch、代理联系、本机应用/媒体/驱动运行或测试 runner；本机验证仅使用 Python 文件/归档/hash 处理。

## 方案与起始核查

先完整阅读任务83、CLOUD-ONLY、report78、scripts/media/README，再检查实际源码、真实失败日志和 observed-packages。独占范围起始 tracked diff 为空，`git diff --check` 通过；原有相关 Python/README 为 UTF-8、LF、无 BOM，无 CRLF 修复需求。

1. 按真实包精确版本核对二进制文件清单、原始源码与 PKGBUILD。
2. 将许可实体选择拆到 windows_licenses.py，保留真实验签、完整源码和 hash 门禁。
3. 对全部观测依赖做实际归档自查，补纯文件正反 fixture，并接入现有云端回归入口。
4. 留存逐包来源和许可 hash，报告新 SHA 云端重跑步骤。

## 真实失败与定位

原 run：[46265518812](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46265518812)，源码 `83124a9921f5cab5da78a1f59754558f40afc1f7`。

原始日志 `.local/control2-ci/media-46265518812.log:187` 为客户端 ca-certificates 失败，`:1063` 为 Sunshine cmake 失败。两者均发生在包与源码验签成功后。原始失败产物位于 `.local/control2-ci/media-detail-46265518812/`。

- CMake 4.5.1-1 的三份实际许可为 `ucrt64/share/doc/cmake/LICENSE.rst`、`ucrt64/share/doc/cmake/cmrapidhash/LICENSE`、`ucrt64/share/doc/cmake/cmsys/Copyright.txt`。旧逻辑仅搜索 share/licenses，遗漏全部三份。
- ca-certificates 20261123-1 的 PKGBUILD 没有安装许可文件。对应源码中的 `ca-certificates/debian/copyright` 包含版权声明、MPL-2.0 正文和 GPL-2+ 声明，并引用 `/usr/share/common-licenses/GPL-2`。采集该原始文件，并从本次实际 binutils 包补齐其 GPL-2 正文。
- 旧逻辑使用 `common.glob(declared + '*/*')`，将 `spdx:` 表达式当目录名；本轮读取的官方 MSYS 索引也没有这个假定的公共许可目录。
- [MSYS2 官方许可元数据说明](https://www.msys2.org/dev/package-licensing/)规定 `spdx:` 值是表达式，且许可文件可能位于其他位置。本实现保留声明原文，实体选择依据归档真实成员。

两份原始源码归档 SHA256 与原 run 的签名日志 `payload_sha256` 一致：

| 归档 | 字节 | SHA256 |
| --- | ---: | --- |
| mingw-w64-ca-certificates-20261123-1.src.tar.zst | 281126 | f05f6e61d31c82b11ae549e9ef7507946412501e565e2a2ae509366fc62f0917 |
| mingw-w64-cmake-4.5.1-1.src.tar.zst | 13857934 | db227ade70d4ba5fcf14db7353f64001c4fe30fb58a73f9427b025a8ee7b64ed |

CMake 内含 `cmake-4.5.1.tar.gz` 的 SHA256 为 `a79bf33cbe05686fdf79c2bbbcfe5e8e62ad16d3d540fa737cbedfeed41fb69e`，与 PKGBUILD 一致。三份许可与同版本源码成员逐字节相同：

| 许可 | SHA256 |
| --- | --- |
| LICENSE.rst | 4382e7c1879ac90e3f101a395d23846fa4dbcaa1eed7265b43681e348754825d |
| cmrapidhash/LICENSE | 66bd64605a9dd4830c15ecdbef51ad0af49e467958e543fcd712c330646e7bfd |
| cmsys/Copyright.txt | 7aa92ae0b86f73f81947d177639556fe7f8ea42a74762ecdf563e3daf7106a40 |
| ca-certificates/debian/copyright | 1ae033c4679e4440848d2fcf6bc8e57d4da2644662775f401e2fede57862674c |
| binutils/COPYING（GPL-2） | 231f7edcc7352d7734a96eef0b8030f77982678c516876fcb81e25b32d68564c |

## 精确修改

以下六份路径相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，另新增本报告。

| 文件 | 修改 |
| --- | --- |
| scripts/media/windows_dependencies.py | 保留逐个 binary/source 下载、验签及完整来源检查；全部完成后统一采集许可；源码实体检查增加真实 Python 源文件 |
| scripts/media/windows_licenses.py | 新增归档读取、真实包元数据核对、有限许可选择、split package 复用、GPL 引用补齐、来源/hash 记录及重放比较 |
| tests/media/build/test_windows_licenses.py | 新增独立纯文件 fixture，18 项正反检查，无外部命令执行 |
| tests/media/build/test_foundation.py | 导入并调用上述 fixture，让现有 source-license 云端入口自动执行 |
| tests/media/build/fixtures/msys-licenses-46265518812.json | 留存 75 包精确版本/声明/二进制 URL/hash，以及 133 条实际许可来源与正文 hash；明确为下载归档文件审计 |
| scripts/media/README.md | 说明实际实体采集、来源记录、审核/重放要求及文件回归入口 |

实际验签仍使用原有 msys_tools.py 的官方 pacman-key 与 GnuPG 双重检查，所有源码包继续验签及完整来源检查后才进入许可采集。采集时再次核对所读取归档的 SHA256，二进制 `.PKGINFO` 必须与观测/锁中的包名、版本、pkgbase 和完整许可声明一致。

选择规则：包内 share/licenses 中维护者指定的许可内容；share/doc、share/icu 等 share 目录里名称明确的许可文件；缺失时取同 pkgbase、版本、许可声明的 split package；否则取对应源码的顶层许可、Debian copyright 及经实际配方核对的构建组件。Tcl 扩展按二进制中实际存在的 lib 目录选择，排除未安装的 SQLite/TDBC SQLite 扩展及 tests/examples。GDB 包含自身 gdb/COPYING，lz4 包含 lib/LICENSE、programs/COPYING；不递归复制整个 vendor 树。

`license_files` 每条记录保存 `path`、`sha256`、`role`，及 `origin.kind/filename/sha256/members`。短输出路径使用稳定序号，完整原始路径留在 origin。空/缺失许可、缺失被引用的 GPL 正文、归档 hash/元数据变化或重放差异均失败；expanded-lock 只在所有步骤通过后写出。

## 全部依赖的同类问题自查

两份 observed-packages 分别 63/65 包，合计 75 个不同包。下载 [MSYS2 UCRT64 官方文件索引](https://mirror.msys2.org/mingw/ucrt64/ucrt64.files)，全部匹配到相同版本；下载 75 份真实二进制包并逐个核对索引 SHA256，读取实际 `.PKGINFO` 和许可成员；另读取 14 份需要补取许可的精确版本源码包，以及任务提供的 CMake 源码包。

| 类别 | 结果 |
| --- | --- |
| 普通 share/licenses 及同包附加许可 | 直接从对应二进制归档采集；libuv 的 LICENSE-extra 等独立正文保留 |
| 非标准安装位置 | CMake 三份、ICU share/icu、pkgconf share/doc、mpfr share/doc、mpdecimal、libssh2、zlib、xz 等均覆盖 |
| 同版本拆分包 | cc-libs 使用 gcc 的 COPYING3、COPYING.RUNTIME；记录真实 donor 归档 |
| 对应源码补取 | ca-certificates、gdb、gmp、gnutls、isl、libidn2、lz4、mpc、nettle、p11-kit、tcl、tk、MinHook |
| 原始公有领域声明 | windows-default-manifest 20260815-1，详见下段 |
| GNU 正文引用 | ca-certificates 补 GPL-2，mpc/nettle 的 LGPLv3 补 GPL-3，全部来自本次真实包 |

windows-default-manifest 20260815-1 的原始源码只有 `.SRCINFO`、PKGBUILD、`genrc.py`，无独立许可正文；PKGBUILD 的声明为 `custom:Public Domain`。保存原配方并明确标记 `role=public-domain-declaration`，不制造许可模板。此处理严格限定该版本，要求 PKGBUILD SHA256=`c01b38f7f32970b42d2c9ab834d35eb69fb71a0f3de30a0340ce30e40cd203e8`、实际 genrc.py SHA256=`f2bfbcd92ab28d8671dda5a1485aae150ce5d5faf4395a6a4462cacd2a6fb60a`；任一变化或缺失都失败。其源码包 SHA256=`bed6d206e13c6ef0149f59fb7ed0a20c8665b8f39297247aded467860830f954`。

75 包逐项版本、归档 hash、133 条正文 hash/原始成员在随代码交付的 JSON 中，未将本地文件审计记为新一轮密码学验签结果。ca-certificates/CMake 对应原 run 已有成功验签记录，其余新下载源码的本轮签名复核留给云端。

## 实际验证

- 75 包并集采集通过，133 条非空记录；逐个落盘正文 SHA256 与记录一致。
- 按客户端原始集合单独采集：63 包、119 条；按 Sunshine 原始集合单独采集：65 包、118 条。
- 同一集合及记录的 expanded lock 精确重放通过。
- 14 份补取源码归档通过现有完整来源检查；windows-default-manifest 实际配方及 genrc.py 双 hash 核对通过。
- 18 项纯文件 fixture：文档/数据目录、多组件许可、精确重放、正文与归档 hash 漂移拒绝、Debian copyright/GPL 引用、缺引用正文拒绝、SPDX 原文与 split 包、实际版本与跨版本拒绝、空/缺失许可拒绝、Tcl 安装组件选择、GDB 主组件及同名源码排除、纯配方拒绝/Python 源码接受、公有领域配方变化拒绝、嵌套 ZIP、路径越界拒绝。
- 四份改动 Python 文件 AST 解析通过；相关改动 UTF-8/LF/无 BOM，限定范围 `git diff --check` 通过。

本机纯文件入口：

```bash
python -B tests/media/build/test_windows_licenses.py --work NEW_SCRATCH_DIRECTORY
```

本轮临时下载与详细审计保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-06bccc5c/scratch/`：`archives/`、`audit83.py`、`audit83.json`、`audit83-final/`、`fixtures83-final/`。长期证据为仓库内 JSON 和本报告，不依赖临时目录保留。

## 集成与云端重跑

1. 将上述六份 Oreach 文件纳入统一 dev2 提交，并纳入本报告。**新增 test_windows_licenses.py 与 fixtures/msys-licenses-46265518812.json 被 `.gitignore:6` 的 `build/` 规则忽略，集成时必须显式纳入。** 本轮不修改 Git 索引。
2. 确认远端新 SHA 实际包含 windows_licenses.py 和新增 fixture，再 dispatch；对旧 83124a9 重跑不会测试此修复。

```bash
gh workflow run media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f interactive=false
# 如需仅重跑 Sunshine 来源链：
gh workflow run media-source-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f windows=true
gh run list --repo chenming0v0/Chenova-Oreach --branch dev2 --limit 10
gh run view RUN_ID --repo chenming0v0/Chenova-Oreach --json headSha,conclusion,jobs
gh run watch RUN_ID --repo chenming0v0/Chenova-Oreach --exit-status
gh run download RUN_ID --repo chenming0v0/Chenova-Oreach --dir NEW_SHA_EVIDENCE_DIRECTORY
```

3. source-license 的现有 test_foundation.py 自动包含本轮文件 fixture；两套 Windows job 继续执行真实三项签名回归和全部 binary/source 包验签。
4. 验收两套新产物中的 expanded-lock、全部 license_files 正文及 origin 对应归档/hash；确认原 ca-certificates/CMake 失败点已通过，再检查后续构建/打包结果。审核新 expanded lock 后才使用 clients_expanded_lock/sunshine_expanded_lock 重放；旧格式许可路径记录会明确报差异，不静默放宽。
5. interactive=false 时完整交互总门禁仍依原规则判定，分别查看 Windows 构建与来源 job 的实际结果。本轮未更改共享来源锁/catalog、workflow、app/FFI/core、virtual-display、android_app.sh 或任务82发行打包范围。
