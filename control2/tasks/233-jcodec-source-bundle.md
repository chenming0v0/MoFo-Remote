# 233：补齐 Android Moonlight JCodec 依赖来源实体

用户已授权全部交接接续、提交推送和并行子代理。先全文读本文件、control2/CLOUD-ONLY.md、reports/225-moonlight-android.md、tasks/231-moonlight-source-validation.md。上下文压缩后重读。不要派生或联系任何代理。

## 任务与独占范围

工作树 C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach，dev。Android 月光已集成 ac5f370，Gradle 使用 org.jcodec:jcodec:0.2.5；现有来源包尚未包括 JCodec 完整源及许可证。独占 third_party/media/upstreams.lock.json、licenses/media/catalog.json、licenses/media/upstream 下新增 jcodec 实体、NOTICE.media.md、必要的新 scripts/media/jcodec_*.py 与 tests/media/build/test_jcodec*.py。不修改 package_sources.py、source_lock.py、fetch_sources.py、provenance.py 或已有 tests（任务231独占相关校验器/打包），不修改 Gradle/平台/CI/UI，不修改其他代理任务。

## 工作要求

1. 先确认当前源码逻辑、来源锁/打包设计、git diff/行尾，再在本任务追加方案，然后实施。
2. 选择固定真实上游 JCodec 0.2.5 源码实体，来源 Maven Central 或官方 GitHub；取实际源码/许可，核验与 0.2.5 一致。优先通过现有 source lock 标准归档/git-files 结构加入，使现有 fetch/package 自然包含完整源码。摘要来自实际下载，revision 使用真实上游 tag 对应 commit，不能编造。保持既有 GPL 补丁/来源锁绑定、来源集合的校验有效。不得输出认证凭据。
3. 同步实际许可文本和 license catalog 元数据。不要改原样月光文件、不引入大体积编译产物；全部源文件应在云端归档，不必将整套 JCodec 源码提交仓库。核验 Apache/BSD 的真实许可，不凭记忆填写。
4. 本机仅 Python 文件/归档/hash/AST/临时夹具、Git 和下载。禁止本机 gradle/cmake/ninja/cargo/javac/java/adb/npm/应用/媒体/任何编译。可运行现有静态来源锁检查；临时验证脚本证明新条目可被现有下载解包/包清单校验消费，并验证与原 Android 依赖坐标一致，不运行 JCodec。
5. 对生成的来源锁 SHA 引用做只读定位，若必须改独占范围外文件，在报告准确列出主代理接线项，不触碰其他活动代理文件。主代理同时在 workflow 工作。
6. 完成只显式暂存本任务独占文件、提交 dev（英文前缀+简短中文标题+详细中文正文），不推送。共享工作树还有43个UI WIP，不能 git clean/reset/全量暂存。报告 control2/reports/233-jcodec-source-bundle.md，附 SHA、全部修改绝对路径、验证结果、待云端验证内容。

务实原则：只修现实交付缺口，保留既有功能和门禁，不做理论防御、不降低校验阈值。所有 shell 必须 fastctx run on hei1491。用户要求先任务落盘再派发，此文件即任务唯一入口。


## 实施方案（233，2026-12-01）

1. 已全文读取本任务、CLOUD-ONLY、225报告和231任务；核对 source_lock/fetch_sources/package_sources/provenance 的实际实现。dev 共享工作树存在 UI 和231改动，本任务原有三个独占文件无 diff，均 UTF-8/LF，git diff --check 通过。
2. 实际核验发现官方 Git tags/API 均无0.2.5 tag，Maven POM 的 scm.tag 为 HEAD。不能满足“0.2.5 tag 对应 commit”的字面前提，改用 Maven 0.2.5 已发布 JAR 内 git.properties 的 05b2e96 定位官方完整 commit 05b2e96dc7970fff12b7226ed057d77c39b6b7ae。Maven sources.jar 全部708份Java与该commit Git blob逐字节一致，源码集合相等。上游pom仅版本号是0.2.4-SNAPSHOT，发布POM改为0.2.5；在来源锁保留这项实际差异和Maven来源摘要，不伪造tag。
3. 使用该commit官方codeload完整tar.gz作为标准归档包加入packages，SHA256 fef83d65f3d236c143d71552b91fa6860d4bf8c81d6df12916d02ea55a00d121；1750文件、65,437,086压缩字节，无jar/class/so/dll/exe/apk。既有fetch/package会下载、解包并纳入全部文件；仓库仅提交元数据和许可实体，不提交完整上游树。
4. 逐字节复制BSD-2-Clause根LICENSE，以及Apache-2.0的Preconditions.java、HexDump.java和保留Apache Commons来源声明的StringUtils.java作为许可实体，包级表达式为BSD-2-Clause AND Apache-2.0。Apache-2.0完整正文复用已锁定、已随所有源码包收录的vulkan-headers-c46850864f/LICENSES/Apache-2.0.txt，用来源锁中的明确引用与摘要及新静态验证绑定，不修改上游源码或捏造上游不存在的LICENSE文件。
5. 同步catalog来源集合/元数据/许可hash和全锁SHA；NOTICE说明Android依赖坐标、构建commit证据及文件级许可。仅新建必要的jcodec验证脚本和test_jcodec测试；以真实归档、Maven源码和Python临时fixture验证现有下载/解包、许可证收集、完整集合/GPL补丁校验、SBOM和文件清单可消费新实体。只运行文件/hash/归档/AST和静态检查。
6. 对原锁SHA做只读全仓定位，记录范围外接线项。完成后只显式暂存独占文件并提交dev，不推送；报告列出commit、全部绝对路径、hash、验证及云端待验。任务文件与报告留主仓，不纳入子仓提交；不调用或联系代理。

## 完成记录（233，2026-12-01）

已提交dev `293a4b5d2aacd1b344ce406af4d0f73a53dcd483`，精确9个独占文件，未推送。真实上游归档及708份Java/2份资源发布比对、7项定向测试和最终现有package装配通过；最终来源ZIP含1750个JCodec文件，2695项文件清单hash通过。无0.2.5 tag的事实和Maven构建commit替代证据已记录。报告为 `control2/reports/233-jcodec-source-bundle.md`，含新锁SHA、全部文件hash、云端接线和三份既有SPDX补丁问题。
