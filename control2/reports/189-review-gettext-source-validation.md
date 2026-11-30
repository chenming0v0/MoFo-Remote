# 任务189：task108 gettext 上游源码校验独立复审

## 结论

复审发现一项可复现的 P2：gettext 源归档缺少配方声明的 `.tar.lz` 时，若归档还含有通用识别的 `.py`、`.c` 或其他源实体，`validate_source_archive` 会绕过 gettext 配方和包版本校验并接受归档。临时复现还证明，在这个缺失实体分支上，错误包版本与缺少 `.SRCINFO` 也会被接受。现有 task108 测试只检查“缺实体且没有其他普通源实体”，没有覆盖该绕过。

task108 对当前真实 gettext 归档的修复有效：官方源码配方及 `.tar.lz` 摘要一致，当前工作树版本接受归档，原始 HEAD 版本复现 run 失败。此次发现不涉及签名绕过；它说明通过既有官方签名门禁的 gettext 归档仍可能凭同包内其他文件跳过目标配方校验。修复该分支并新增负例后，才可认可源码实体验证完整。

## Hosted run 与归档证据

GitHub Actions run [46363099032](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46363099032)，`windows-sunshine` job `141663194516`，真实 `headSha` 为 `58441e1939e7f8b60dda4ca2244ac47daeeecdef`。它与 Oreach 当前 `dev2` HEAD 相同；该 SHA 不含本地 task108 未提交 diff。

完整失败日志中，官方二进制及源码的签名回归步骤成功。gettext runtime 二进制签名记录的 payload SHA-256 为 `ba693dda4ac375af76ce481ff3a6e7481286546cc7dc6d56c7021dae34084157`；源码包签名记录为 `returncode=0`、`trust_returncode=0`，GnuPG 状态含 `VALIDSIG` 与 `TRUST_FULLY`，payload SHA-256 为 `cca0d0c8f60353faccc5ad40405240014e4a7ccc8b1c6ca9f4626aef3097d26e`。签名者指纹为 MSYS2 官方密钥 `5F944B027F7FE2091985AA2EFA11531AA0AA7F57`。

日志 1056–1068 行显示 gettext 源归档签名与完整信任通过；1079–1086 行显示旧调用 `validate_source_archive(src)` 在 `windows_dependencies.py:160` 报“源码包没有上游源码实体或有效 Git 镜像”。失败发生在构建及打包之前。远端源码许可证 job 虽然成功，但它运行在同一旧 SHA，不能证明本地 task108 diff。

本机已有归档 `.local/control2-ci/msys-gettext-source/mingw-w64-gettext-1.0-1.src.tar.zst` 与 hosted payload 摘要完全一致，大小 10,267,655 字节。归档含 10 个普通文件：同目录 `PKGBUILD`、`.SRCINFO`、六个 patch、`gettext-1.0.tar.lz` 和其签名。PKGBUILD SHA-256 为 `853ef80a50588f29355722a4513f24cf1a5f8de06e0b5ee326580464db539741`，`.SRCINFO` 为 `98322e06dc8d20c5ca2c433ced0eb0d6e80adc838976f488de1b8878781f3972`，上游 `.tar.lz` 为 `d6342cbe1411a2fe7d139bfed80c2d63b1babc92acfedc72501cc105184f61ee`。

## 当前 diff 与调用接缝

task108 的实际未提交产品 diff 仅涉及：

- `Chenova-Oreach/scripts/media/windows_dependencies.py`：新增 gettext 配方解析和 `.tar.lz` SHA-256 核验，并在 `prepare_packages` 调用时传入包元数据。
- `Chenova-Oreach/tests/media/build/test_windows_licenses.py`：新增 gettext 纯文件夹具。

没有发现 task108 对 `windows_licenses.py` 的修改。Oreach 工作树含多个并行改动；固定来源锁 `third_party/media/upstreams.lock.json` 的 `packages` 与 `windows` 部分和 HEAD 完全相同。该文件当前 32 行差异只位于 `integration_files`，涉及其他源文件和 patch 的 hash。MSYS2 包不由该锁记录。

唯一生产调用点是 `prepare_packages`。它从 MSYS 安装数据库 `/var/lib/pacman/local/*/desc` 读取 `NAME`、`VERSION`、`BASE`、`LICENSE` 和 `URL`，形成传给验证器的 package 对象。循环中先下载并验二进制签名，再下载并验源码签名，随后调用 `validate_source_archive(src, p)`。本次 hosted artifact 中 gettext 的 package 元数据为 `mingw-w64-ucrt-x86_64-gettext-runtime`、`1.0-1`、base `mingw-w64-gettext`、主页 `https://www.gnu.org/software/gettext/`；同值也存在于该官方签名二进制的 `.PKGINFO`。

二进制 `.PKGINFO` 的 `pkgname/pkgver/pkgbase/license` 一致性由后续 `collect_licenses → read_binary` 检查，发生在 source validator 之后，但在 expanded lock 写出之前；不一致会中止本次流程。源码签名和二进制签名均在 validator 之前通过。本次未发现调用方跳过验签或能凭包身份差异产出 expanded lock 的路径。`read_binary` 当前不比较 `.PKGINFO` 的 `url` 与安装数据库 `URL`；本次观察到两者相同，且没有复现由此造成的实际绕过，因此不列为缺陷。

## 修复正向核验与可复现缺陷

新实现的 `_verify_lzip_recipe` 能读取本次真实归档的配方：固定 `_realname=gettext`、`pkgver=1.0`、`pkgrel=1`；PKGBUILD 展开的八个 source 项与 `.SRCINFO` 顺序完全相同，八个 checksum 项也逐项一致，其中 `.sig` 按上游配方标为 `SKIP`，其余七项的固定 SHA-256 均与对应归档成员一致。GNU HTTPS 来源主机 `ftp.gnu.org` 属于包主页 `gnu.org`。

在流式读取真实 Zstandard 归档后，原始 HEAD 的验证器拒绝归档，task108 工作树版本接受归档；将真实配方、`.SRCINFO` 和所有成员逐字节复制到临时 gzip tar 后，当前版本也接受。官方签名要求仍由调用方既有 `verify_signature` 强制执行。

P2 的触发条件位于 `windows_dependencies.py:321–329`：仅当 `lzip_members` 非空且 package base 是 gettext 时才调用 `_verify_lzip_recipe`。当 `.tar.lz` 缺失时，执行流直接落到通用 `ordinary` 判断；该判断会把同包内 `.py`、`.c`、`.h`、其他归档等视作足够的源实体。临时复现基于真实归档、保留真实 PKGBUILD 与 `.SRCINFO`、删除真实 `.tar.lz` 并加一个 `mingw-w64-gettext/helper.py`，验证器返回成功。进一步变体分别删除 `.SRCINFO`，以及把 package version 改为 `1.0-2`，仍被接受。原有“缺实体”夹具在 `test_windows_licenses.py:183–185` 没有附带任何会触发 `ordinary` 的成员，所以没有发现此分支。

建议对 `base == 'mingw-w64-gettext'` 无条件要求配方文件存在并执行 `_verify_lzip_recipe`，让空的 `lzip_members` 因找不到唯一配方实体而拒绝；通用实体 fallback 只应处理其他包。补测至少覆盖“删除 `.tar.lz` 但保留 `.py`”、“缺 `.SRCINFO` 但保留普通实体”和错误包版本。该修正不需要执行 PKGBUILD，也不改变签名、摘要或其他包的既有规则。

## Python 复现与静态验证

纯 Python 临时脚本位于 `C:/Users/HEI/.fastctx/world/conversations/codex-52e0c198/scratch/audit189.py`，结果在同目录 `audit189-results.json` 与 `audit189.log`。脚本读取真实 hosted 归档和二进制，独立核对 recipe 字段及固定 hash；临时目录构造正负归档，并以审计钩子阻断外部进程和网络调用。40 组场景各重复两次：真实正例、旧版本失败复现、空配方、来源/摘要漂移、错站、HTTP/凭据 URL、包版本、重复或缺少实体及其他包的常见归档实体/Git 镜像。结果稳定复现 3 个同根因缺陷变体；普通其他包实体通过，损坏 Git pack/ref 被拒绝。现有 `check_file_fixtures` 的 26 项也全部通过。

另用 `prepare_seam189.py` 以真实 observed package、真实下载归档和真实 SHA 复现 `prepare_packages` 的文件/控制流，外部 pacman 与验签调用由受控替身代替。8/8 接缝场景通过：正常 bootstrap 与 locked replay 写出结果；二进制或源码验签失败时都未调用 validator；二进制 `.PKGINFO` 身份错配、锁定源码 hash/签名 hash 漂移及 upstream-lock fingerprint 漂移均在 expanded lock 写出前失败。顺序断言确认两种签名调用都先于 source validator。签名真实性依据该 run 的 GitHub 完整信任日志，不由本机重验。

`windows_dependencies.py` 与 `test_windows_licenses.py` 的 AST 解析通过；限定产品 diff 的 `git diff --check` 通过。两个目标文件均为 UTF-8、无 BOM、LF（CRLF 数量为 0）。没有执行 MSYS、Sunshine、构建、应用或媒体测试。产品代码未被本次复审修改。

## 状态与后续验收

任务189的独立复审已完成，结论为“发现一项 P2，task108 的缺实体 fail-closed 条件待修”。run `46363099032` 的 SHA 是旧代码，仍是失败证据；不能作为 task108 修复的验收。修正进入新 SHA 后，需在同一 SHA 上确认 Windows native 与 `windows-sunshine` 的 gettext 来源验证通过，并检查完整来源/许可产物继续生成。
