# 233：JCodec 0.2.5 完整来源与许可交付

## 交付状态

- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`，分支 `dev`。
- 提交：`293a4b5d2aacd1b344ce406af4d0f73a53dcd483`，`fix: 补齐 JCodec 固定来源与许可`；已提交，未推送。
- 仅提交下表9个独占文件。原有UI工作保留；任务231于本次工作期间独立提交 `554f0cb8920987c4fa7cadc9cb305fe06825e2e3`，本任务未修改其文件。
- 已全文读取任务233、CLOUD-ONLY、225报告和231任务；确认逻辑/diff/行尾后先在任务233追加方案，再实施。
- 全部shell经fastctx `on hei1491`。只进行Python文件/归档/hash/AST/临时夹具、下载和Git；没有编译、运行应用、运行媒体、启动本机runner、调用或联系代理。

## 上游版本与真实来源

官方 [Git tags](https://api.github.com/repos/jcodec/jcodec/tags?per_page=100) 与 `git ls-remote --tags https://github.com/jcodec/jcodec.git` 均无0.2.5 tag，发布POM的scm.tag也是HEAD，因此没有可据实填写的“0.2.5 tag对应commit”。本次使用以下实际证据固定来源，不将现有v0.2.3误记为0.2.5：

1. Maven Central [`org.jcodec:jcodec:0.2.5`](https://repo.maven.apache.org/maven2/org/jcodec/jcodec/0.2.5/) 的二进制JAR内 `git.properties` 记录 `git.commit.id.abbrev=05b2e96`。该JAR只由Python读取ZIP元数据，未运行、未提交。
2. [官方commit API](https://api.github.com/repos/jcodec/jcodec/commits/05b2e96) 解析为 `05b2e96dc7970fff12b7226ed057d77c39b6b7ae`，Git tree为 `df60d6b03088ccbb67821cb630ea87afb0aad12e`；树无gitlinks、API结果未截断。
3. Maven sources.jar 的全部708份Java与该Git tree的blob SHA-1及官方tar逐字节一致，两边Java集合完全相等；2份附带源码资源也逐字节一致。
4. 官方commit原始POM是 `0.2.4-SNAPSHOT`；Maven发布POM是 `0.2.5`。仅替换此版本号后，POM全部字节与发布POM及sources.jar中的POM完全相同。这是上游发布版本号差异，源码原件保持不变。
5. 原Android `androidApp/build.gradle.kts` 的坐标仍为 `org.jcodec:jcodec:0.2.5`。新检查器逐项绑定坐标、版本和上述来源证据。

| 实体 | SHA-256 | 字节 |
|---|---|---:|
| 官方commit完整tar.gz | `fef83d65f3d236c143d71552b91fa6860d4bf8c81d6df12916d02ea55a00d121` | 65437086 |
| Maven 0.2.5 sources.jar | `9945efa92e16b3fbe8eb8bf37f00be53fa0adb52d09ac978a0744ca2ef3697db` | 1246282 |
| Maven 0.2.5 POM | `30f132c786d253a720acbc773fa800a4dfb23c8eb9bf7690bbbcc6aa33d4ee8a` | 4797 |
| Maven 0.2.5 JAR（仅核验构建记录） | `890329dad124e8b739c1d6602a59a53c8a474daddff265c2561e21c498496c81` | 2068570 |

固定归档URL：[JCodec完整来源](https://codeload.github.com/jcodec/jcodec/tar.gz/05b2e96dc7970fff12b7226ed057d77c39b6b7ae)。1750个普通文件，保留构建POM、主源码、测试、资源、隐藏文件和许可；未发现jar/class/so/dll/exe/apk。仓库只新增元数据、许可实体和检查器，完整上游树由现有fetch/package在云端下载并放入 `upstream/jcodec/`。

## 许可实体与装配

- 逐字节保留实际BSD-2-Clause根 `LICENSE`，其中署名为JCodecProject。
- `Preconditions.java` 保留Guava Authors的Apache-2.0声明；测试源码 `HexDump.java` 保留ASF Apache-2.0声明；`StringUtils.java` 保留Apache Commons来源说明。三份原始文件作为许可实体保留，符合现有catalog直接登记上游源码声明的设计。
- JAAD原始文件保留其Public Domain及JCodec修改部分FreeBSD声明；不改写上游头部。
- 包级许可为 `BSD-2-Clause AND Apache-2.0`。Apache完整正文复用已锁定并随源码包交付的 `vulkan-headers-c46850864f/LICENSES/Apache-2.0.txt`，SHA-256 `cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30`。
- 来源锁 `license_text_refs` 明确记录Apache正文组件/路径/hash；新检查器验证引用仍属于现有组件的license_files，真实装配验证确认最终ZIP含完整正文及全部原始声明。
- 来源锁新增标准归档package `jcodec`，总数35→36；catalog新增同一实体并绑定新锁hash。原35包、gitlinks、distribution_excludes、integration_files和GPL补丁绑定逐项与修改前相等。
- 现有fetch/package自动下载解包、复制完整来源、收集license/index和生成SBOM。本任务未改source_lock.py/fetch_sources.py/package_sources.py/provenance.py，也未改Gradle、平台、CI、UI或现有测试。

## 最终验证

| 验证 | 结果 |
|---|---|
| 完整load_lock及既有GPL补丁/hash/来源绑定 | 通过，36个包 |
| 发布JAR构建commit、708份Java、2份资源、POM版本差异与Android坐标 | 通过 |
| 归档中4份许可实体与仓库/暂存区/提交字节一致 | 通过 |
| `tests/media/build/test_jcodec_sources.py` | 7项通过 |
| 标准fetch真实下载缓存/hash/解包及source-ledger核验 | JCodec全部1750文件与原tar逐文件hash一致 |
| 最终package装配与verify_patch_license_archive | 通过；现有完整包集合/许可路径/原文/GPL补丁门禁保持有效 |
| 最终ZIP文件清单 | 2695项内容/大小/SHA-256全部一致，JCodec仍为1750项 |
| SBOM与Apache完整正文 | JCodec实体/版本commit/混合许可/归档hash与正文hash通过 |
| 修改真实H264Utils.java后校验 | 现有verify_tree拒绝；原文件已恢复 |
| 缺许可、缺catalog包、重算Apache声明hash | 定向fixture均拒绝 |
| `check_spdx_coverage.py` | 通过：567份代码、4个集成补丁、3个来源包补丁 |
| `check_source_spdx.py` | 三份既有补丁缺规范SPDX头，见下方接线项；非本次新增问题 |
| 自有新Python AST、UTF-8/LF、git diff --check | 通过 |
| 显式暂存、commit路径集合与逐文件SHA-256 | 通过，精确9个路径 |

真实装配夹具使用完整JCodec源码，其他35包仅放入已有许可实体，执行现有package函数及完整许可/GPL门禁。它证明新实体可被现有链路消费；36包的全部真实来源云端归档仍须主代理执行。

首次装配在共享工作树中得到2701项清单；任务231完成后package_sources.py变更，已对最终文件重新装配，以上结果采用最终2695项清单。最终消费脚本SHA-256：package_sources.py `65b09279d79d94d6dd00b35a65c78cd61bcded844a9bf52117cb45e5e489b820`；fetch_sources.py `e3fa92f934a0ae630f3e9d6f3fbde6cb6e9c42a262f62a8413d49a47401c0554`。最终临时归档SHA-256 `bec92ab016ce136b409e8b4c619d7d1bb5c832cf6c0f4f8ce9851d0fef2c660c`。

## 来源锁SHA引用和主代理接线项

旧锁SHA-256：`c352f31ab68f39c89cef9eeab5c35aa44267cd50a05a1cb2d1809984ccfefaf2`。

新锁SHA-256：`995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09`。

1. 已同步唯一活跃硬编码引用 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/licenses/media/catalog.json:2`。对仓库（含隐藏文件）和control2做只读定位：仓库无遗留旧SHA；control2仅135/175历史报告保存旧快照，无需改写历史。
2. 新云端构建需重新生成 `source-ledger.json`、`BUILD-INFO.json`、源码包与Windows依赖expanded-lock。`fetch_sources.verify_tree`、`provenance.build_info`、`windows_dependencies.py`、`prepare_interactive.py`、`seal_artifact.py` 动态消费锁SHA；旧来源目录/依赖缓存会被严格拒绝，主代理使用新锁对应输出目录。无需修改这些共享文件。
3. `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/media-source-control2.yml:80` 的静态步骤当前显式列举测试，尚未包含本任务新测试。主代理在该步骤追加：

```bash
python -B tests/media/build/test_jcodec_sources.py
python -B scripts/media/jcodec_sources.py
```

4. 可在云端来源归档下载完后下载锁中maven的POM/sources/JAR至证据缓存，执行完整比对（JAR仅当ZIP读，不启动Java）：

```bash
python -B scripts/media/jcodec_sources.py --archive <cache>/jcodec.tar.gz --maven-dir <maven-cache> --output <evidence>/233-jcodec-release.json
```

随后按现有workflow执行fetch_sources与package_sources；验收最终来源产物 `upstream/jcodec/` 全1750文件、`licenses/jcodec/` 4个原文、Apache完整正文、SBOM JCodec条目与新锁SHA绑定。新脚本通过 `scripts/media` 既有复制规则进入来源包。

5. 以下三份补丁经字节对比确认与本任务前HEAD一致，已有check_source_spdx报告其前8行无规范SPDX。主代理如修复，需同步对应来源锁/补丁摘要和catalog锁SHA；本任务未越界改动：
   - `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/host/windows/upstream/0001-oreach-controlled-host.patch`
   - `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/patches/libvirtualhid-mit-input.patch`
   - `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/patches/sunshine-internal-portable.patch`

6. 文档来源包计数旧值可由主代理顺手同步：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/README.md:26`（35）、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/third_party/media/README.md:5`（33），当前实际36；不影响构建。
7. 主代理统一推送dev，执行完整36包的云端来源归档。Android编译/R8、依赖实际解析与设备MediaCodec运行沿任务225云端计划验收。本任务没有云端构建、媒体运行或完整36包实际来源的归档结果。

## 提交所有修改绝对路径

| 状态 | 绝对路径 | SHA-256 | 字节 |
|---|---|---|---:|
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/NOTICE.media.md` | `f355fd6b2b9c6bbb71f28e08e72ffc6fdab8cd4eb7c0a726b3988cc5cde46146` | 3833 |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/licenses/media/catalog.json` | `565376f7922b3b692efa15ea8347d7c0575857692e6555278e16d2739c8de89e` | 18510 |
| M | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/third_party/media/upstreams.lock.json` | `995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09` | 109573 |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/media/jcodec_sources.py` | `779e248c896294a7d3b6812557b97cf0346612d8327c215210fd2bb9dec120b9` | 7459 |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/build/test_jcodec_sources.py` | `fac82637145e1d2308f8ec93489033aaf7cda96c5a69bb2f2e86807675964f9e` | 5560 |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/licenses/media/upstream/jcodec/LICENSE` | `6efafe168148923d10c15f222c737e4b64afede7414dd2372b48471fb1f37274` | 1318 |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/licenses/media/upstream/jcodec/src/main/java/org/jcodec/common/Preconditions.java` | `687b078f0f8a8cc01101ead64f21b2649941d679a77841f1dd8925855017e61d` | 46754 |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/licenses/media/upstream/jcodec/src/main/java/org/jcodec/common/StringUtils.java` | `2d179cc84a499f59b8afc4713d3d043647abc99fa7a725c3660fdbb7ef73f243` | 9044 |
| A | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/licenses/media/upstream/jcodec/src/test/java/org/jcodec/HexDump.java` | `a92e25eea482d99981944b28a369dea1d3c700897fc3f284364604bdb784c5a1` | 7361 |

上游原文保留其原始空白和行尾，受现有 `.gitattributes` 的 `licenses/media/upstream/** -text` 保护；自有文件均UTF-8/LF。

## 额外交付与证据

- 本报告：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/233-jcodec-source-bundle.md`。
- 已追加方案与完成记录：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/233-jcodec-source-bundle.md`。
- 临时完整复核脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-2b8bc400/scratch/233-review.py`。
- 最终复核JSON：`C:/Users/HEI/.fastctx/world/conversations/codex-2b8bc400/scratch/233-review.json`。
- 发布比对JSON：`C:/Users/HEI/.fastctx/world/conversations/codex-2b8bc400/scratch/233-release-validation.json`。
- 上游Git tree/commit证据：`C:/Users/HEI/.fastctx/world/conversations/codex-2b8bc400/scratch/jcodec-release-tree.json`、`C:/Users/HEI/.fastctx/world/conversations/codex-2b8bc400/scratch/jcodec-release-commit.json`。
- 提交9文件hash：`C:/Users/HEI/.fastctx/world/conversations/codex-2b8bc400/scratch/233-files.json`；提交正文：`C:/Users/HEI/.fastctx/world/conversations/codex-2b8bc400/scratch/233-commit.txt`。
- 最终临时来源ZIP：`C:/Users/HEI/.fastctx/world/conversations/codex-2b8bc400/scratch/jcodec-package-final-fixture/media-sources.zip`。这是验证夹具，不作发布资产。

主仓任务与报告未纳入子仓提交；完整上游源码、下载物和临时夹具均留scratch。
