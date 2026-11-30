# 108：MSYS gettext 源码归档来源校验修复

## 交付状态

已修复 Oreach Windows native 与 Sunshine 两条 hosted 依赖链共同遇到的 gettext 源码归档误拒绝。归档中的真实 `gettext-1.0.tar.lz` 现在只有在外层源码包签名已通过、PKGBUILD 与 `.SRCINFO` 的来源和摘要清单一致、包名/版本匹配、HTTPS 源站属于包主页站点，且实体字节 SHA-256 等于配方固定值时，才作为上游源码实体接受。

本轮没有提交 Git、运行 workflow 或联系代理。只运行 Python AST、纯文件 fixture 和固定归档文件/hash 检查；没有运行 MSYS、项目构建、Sunshine/Moonlight、应用、驱动或媒体。工作树内其他并行差异均未触碰。

## 失败证据与真实归档核验

GitHub Actions run [46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680)，Oreach 源码 SHA `7e098535ca24a7b35610494f42b936c0c611a193`：

- `windows-native` 在 `Build fixed native clients and full source bundle` 中，下载并验证 gettext runtime 二进制包和 `mingw-w64-gettext-1.0-1.src.tar.zst` 后，调用 `validate_source_archive` 报“源码包没有上游源码实体或有效 Git 镜像”。
- `sources-and-sunshine / windows-sunshine` 在 `Build, audit, and package Sunshine` 同样通过该源码归档的签名检查，然后在同一验证器、同一归档上报错。
- 固定 Rust/media `third_party/media/upstreams.lock.json` 中没有 MSYS2 包记录；报告83随代码提供的 MSYS 许可审计 fixture 已固定 gettext-runtime 二进制 SHA-256 `ba693dda4ac375af76ce481ff3a6e7481286546cc7dc6d56c7021dae34084157` 和四份许可正文，均与 run46294303680 的观测包及其签名记录一致。失败 run 在签名/实体校验阶段之前没有生成 expanded-lock，因此源码包 SHA 以该 run 的真实签名记录为准，后续锁定重放会由成功的新 hosted run 产出。 `returncode=0`、`trust_returncode=0`、`VALIDSIG` 与 `TRUST_FULLY`。签名者指纹为 MSYS2 官方密钥 `5F944B027F7FE2091985AA2EFA11531AA0AA7F57`。
- 下载官方 MSYS2 源码归档及 `.sig` 后，逐字节 SHA-256 与同 run 云端签名记录完全一致：归档 10,267,655 字节，SHA-256 `cca0d0c8f60353faccc5ad40405240014e4a7ccc8b1c6ca9f4626aef3097d26e`；签名 566 字节，SHA-256 `daaa76ab77b852c1d62de5ab2338b026a5281e6d208a5f83e963f19c504baf95`。本机仅比较文件摘要；官方信任链结果取自上述 hosted 证据。
- 归档中的 `mingw-w64-gettext/PKGBUILD` 为 8,260 字节，SHA-256 `853ef80a50588f29355722a4513f24cf1a5f8de06e0b5ee326580464db539741`；`.SRCINFO` 为 2,530 字节，SHA-256 `98322e06dc8d20c5ca2c433ced0eb0d6e80adc838976f488de1b8878781f3972`。
- PKGBUILD 声明 `source=(https://ftp.gnu.org/pub/gnu/${_realname}/${_realname}-${pkgver}.tar.lz{,.sig} ...)`；由固定 `_realname=gettext`、`pkgver=1.0` 展开后，`.SRCINFO` 对应 `https://ftp.gnu.org/pub/gnu/gettext/gettext-1.0.tar.lz` 与其 `.sig`，并列出六个固定 patch。PKGBUILD 与 `.SRCINFO` 的 source 和 sha256sums 顺序完全相同。
- 归档内真实上游源码成员 `mingw-w64-gettext/gettext-1.0.tar.lz` 为 10,261,665 字节，SHA-256 `d6342cbe1411a2fe7d139bfed80c2d63b1babc92acfedc72501cc105184f61ee`，与 PKGBUILD 及 `.SRCINFO` 固定摘要一致。签名成员 `gettext-1.0.tar.lz.sig` 为 228 字节；上游配方对该签名文件的 checksum 明确标记 `SKIP`，并在同一 PKGBUILD 的 `validpgpkeys` 中声明 GNU gettext 发布者密钥。外层 MSYS2 源码包签名仍由既有官方 keyring 验证逻辑强制执行。

根因是报告83新增的实体类型判断识别 `.tar.gz/.tar.xz/.tar.bz2/.tar.zst/.zip/.tgz` 等扩展名，但遗漏 `.tar.lz`。此前验证器只收到文件路径，无法把这种压缩格式与对应包版本的 PKGBUILD、`.SRCINFO` 和上游实体 hash 关联起来。该归档确有上游源码；是实体后缀判断不完整导致失败。

## 修改与保留的门禁

只改动任务108授权的文件：

- `Chenova-Oreach/scripts/media/windows_dependencies.py`
- `Chenova-Oreach/tests/media/build/test_windows_licenses.py`
- 本报告与 `control2/tasks/108-msys-gettext-source-cloud-repair.md`

`validate_source_archive` 现在从调用方已验签的归档读取该包目录的 PKGBUILD、`.SRCINFO` 和 `.tar.lz` 成员。新增的纯 Python 静态解析器只展开固定包字段 `_realname/pkgver/pkgrel`、gettext 实际使用的 `${var}` 与 `{,.sig}` source 形式；不执行 PKGBUILD，也不调用 shell。它逐项要求：

1. PKGBUILD、`.SRCINFO` 的 pkgbase/pkgver/pkgrel 与已安装且已签名的二进制包一致。
2. PKGBUILD 的 source、sha256sums 与生成的 `.SRCINFO` 列表逐项、按序完全一致，且数量相符。
3. `.tar.lz` 来源是无凭据、无 query/fragment 的 HTTPS URL，主机与包的上游主页处于同站点；来源 URL 必须唯一映射到源码归档中的同名实体。
4. `.tar.lz` 有固定 64 位十六进制 SHA-256，实体实际摘要必须完全匹配；gettext 归档必须且只能包含一个被配方声明的 `.tar.lz`，重复和未声明实体均失败。
5. 声明了 `.tar.lz` 却没有唯一实体、缺少同目录 PKGBUILD/`.SRCINFO`、配方为空、变量未固定、URL 错站、版本不符或来源/摘要漂移时均失败。

已有 MSYS2 官方签名与完整信任验证、`download` 锁定摘要、Git pack/mirror 校验，以及其他归档类型的实体要求保持不变。没有修改 75 包来源规则、许可证采集、workflow、catalog、manifest、上游版本或 SHA，也没有增加来源包白名单或跳过验证的路径。`test_foundation.py` 原本已调用 `check_file_fixtures`，无需改工作流或接线。

新增 8 个 gettext fixture 场景，覆盖真实变量及 brace 展开成功、缺源码实体、空 source、错误上游 URL、PKGBUILD 与 `.SRCINFO` 来源漂移、摘要漂移、缺少 `.SRCINFO`。原有纯文件许可 fixture 全部保留。

## 本地允许范围内的验证

- `tests/media/build/test_windows_licenses.py`：26 项 fixture 全部通过，其中 8 项为本任务的 gettext 来源回归。
- 使用同一个 `validate_source_archive` 直接读取实际官方 gettext `.src.tar.zst`：PKGBUILD/.SRCINFO 版本和清单、GNU HTTPS 源站及上游 `.tar.lz` hash 均通过；归档摘要再次核对为 `cca0d0c8…9d26e`。
- `windows_dependencies.py` 与 `test_windows_licenses.py` Python AST 解析通过。
- 上述 fixture、真实归档和摘要检查只做文件/内存读取、归档解析与 SHA-256；没有运行任何项目构建或 MSYS 命令。

新源码 SHA 的 GitHub hosted 结果仍待集成到 `dev2` 后触发。当前失败 run 46294303680 仅证明旧代码确实拒绝了该官方签名归档；它不包含本修复。

## GitHub hosted 验收命令

在授权改动进入 `dev2` 的同一新提交后运行。第一个 workflow 会在 `windows-native` 验证客户端依赖，并调用可复用的 `media-source-control2.yml` 构建/审核 Sunshine；source workflow 在 Ubuntu hosted job 运行 `test_foundation.py` 和本任务 fixture。第二条命令可单独重跑 source/Sunshine 链：

```bash
gh workflow run media-control2.yml \
  --repo chenming0v0/Chenova-Oreach --ref dev2 \
  -f interactive=false

gh workflow run media-source-control2.yml \
  --repo chenming0v0/Chenova-Oreach --ref dev2 \
  -f windows=true

gh run list --repo chenming0v0/Chenova-Oreach --branch dev2 --limit 10
```

对新 run 核验其 `headSha`、Windows native 与 `windows-sunshine` job，以及两个 job 的 expanded-lock、完整 `license_files`、签名日志和源码 hash artifact：

```bash
gh run view RUN_ID --repo chenming0v0/Chenova-Oreach \
  --json headSha,conclusion,jobs

gh run watch RUN_ID --repo chenming0v0/Chenova-Oreach --exit-status
gh run download RUN_ID --repo chenming0v0/Chenova-Oreach \
  --dir NEW_SHA_EVIDENCE_DIRECTORY
```

验收条件是同一新 SHA 上：纯文件回归通过；官方二进制包与 gettext `.src.tar.zst` 仍通过真实 MSYS2 签名/信任核验；客户端与 Sunshine 的来源验证均接受 gettext 实体；上游实体 SHA 和签名记录正确；完整依赖许可采集、后续 native/Sunshine 构建及来源包打包继续完成。若出现新的首个失败，应依据该 run 的完整原始日志继续修复。
