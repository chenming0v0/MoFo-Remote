# 432：当前固定 SHA 的真实云端 UI 构建与验收

状态：固定候选真实云端取证完成，根仓两文件修复已提交；当前 UI 云端验收仍失败，新补丁待父集成后以新固定 SHA 复验。Oreach session 同名冲突已提供未应用的最小 delta。

## 实施前方案

1. 全文读取任务、CLOUD-ONLY、423/425/426 报告、420/428 公共类型变化及当前根构建、正式入口、验收脚本。
2. 只读获取两个固定 SHA 自动触发的指定 workflow；锁定 run/head/attempt，保存原始 API、完整日志和归档。排队时做独立源审查，不重复 dispatch。
3. 对实际云端失败先定位完整日志/XML/源码，为每个现实问题写 scratch 复现脚本；仅在任务允许的写集修复，不调整原阈值、定位器及断言，不跳过测试，不伪造 disabled DOM。
4. 成功时核 API size/digest/ZIP CRC、checkout/gitlink/build-info/源码摘要、全部 XML、Playwright 及逐张原始 PNG。失败时明确实际执行边界；外部下载故障保存 HTTP/依赖证据，不降版本。
5. 精确 git add/commit --only，英文前缀与专业中文正文；父仓仅保存本报告及 JSON，不提交。新补丁由父统一推送，必须另取同一新集成 SHA 云端证据。

## 固定基线与写集

- WR：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/root-432-ui-cloud`；分支 `codex/ui-current-cloud`；HEAD `2706b056aea4b4ba037626bf45482db5fb75c2c7`。
- WO：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-432-ui-cloud`；分支 `codex/ui-current-compile`；HEAD `015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5`。
- 两树初始 index/worktree 干净，git diff --check 与暂存检查通过；根 gitlink 精确为 WO 固定 SHA，WR 子模块保持未初始化。
- 构建与现有 Wasm 测试为 UTF-8/LF，无 CRLF 差异；修改后复核逐文件字节及 Git blob。
- WR 仅构建/Web 来源验证接线、accessibility 专用测试/fixture、Demo 批准相关夹具与回归。WO 仅本候选实际编译/布局涉及的共享 phone/desktop/theme 及对应测试。
- domain、UiInputSender、UiRemoteInputBridge、平台/native/engine、来源锁归其他 owner；实际命中问题给最小 delta，不越界修改。
- 保留 168 项交互、157 张业务图、64 组三联、全部原像素阈值及断言。61 可发现类、约 390 方法为源码预估，实际执行计数须读取本候选 XML。
- 本机只执行 Git/GitHub 只读、Python 源码/归档/hash/静态模型及已有云端 PNG 查看；不执行编译、浏览器、应用、媒体，不派生/联系代理，不 push/dispatch/rerun/cancel。

基线完整收据：`C:/Users/HEI/.fastctx/world/conversations/codex-66e53e06/scratch/432-baseline.json`。压缩后全文重读任务文件。

## 实际失败与实施方案收敛

- 根 push run 46771721890 / attempt 1，精确 checkout 2706b056aea4b4ba037626bf45482db5fb75c2c7。compose-web-verification.gradle.kts 第 7 行无法解析 Kotlin 插件类型，导致 16 条连锁脚本编译错误；尚未执行编译任务。
- 修复限定两个文件：主 build.gradle.kts 在插件已加载的作用域读取 wasmJs main/test 的真实 compileDependencyConfigurationName，通过 Gradle extra 传递 List<String>；独立校验脚本仅消费该列表与 Gradle API。保留原 UI artifact 过滤、全部来源/制品 hash 断言和两个编译任务依赖。
- 临时源码边界检查已对旧基线执行，两项定向检查均按预期失败，收据位于 scratch/432-repair-before.log。该复现为源绑定检查，不是 Kotlin 编译。
- Oreach push run 46771411883 / attempt 1 在配置 :androidApp 时 NDK 28.2.13676358 安装报 Archive is not a ZIP archive。公开固定 NDK 的本次 HTTP 范围请求返回 206、64 字节 ZIP 头和总长 722261334；云端日志没有保存当时 HTTP 响应体/状态，不能将当前探测替代历史下载事实。平台/workflow 不在本任务写集，保持原版本并交父处理。

## 固定运行与实际执行边界

以下均为自动触发的 attempt 1，状态 completed/failure；本轮没有触发或重跑任何 workflow。

| 仓库/事件 | run | API head | 实际 checkout | 真实结果 |
|---|---|---|---|---|
| 根 push（主证据） | [46771721890](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46771721890/attempts/1) | 2706b056aea4b4ba037626bf45482db5fb75c2c7 | 2706b056aea4b4ba037626bf45482db5fb75c2c7 | 独立来源校验脚本编译失败，16 条连锁错误 |
| 根 PR（合并树补充证据） | [46771729009](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46771729009/attempts/1) | 2706b056aea4b4ba037626bf45482db5fb75c2c7 | 4159202a3b9e7816393c2c42fdbd8412cc1ee457 | 相同脚本编译错误 |
| Oreach push（主证据） | [46771411883](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46771411883/attempts/1) | 015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5 | 015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5 | 配置 :androidApp 时 NDK 下载包无法作为 ZIP 解包，未进共享源码编译 |
| Oreach PR（合并树补充证据） | [46771419460](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46771419460/attempts/1) | 015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5 | de028a2a7fb683b8ba7530583cd76e1bba1ab1f7 | NDK 安装成功；:app:compileKotlinDesktop 因 CurrentStreamControls 冲突失败 |

两个 PR 的 commit API tree 与对应固定候选的本地 Git tree 完全一致：根 `3cc1deefdb0d9d139ea863b51bbde3aec87771e4`，Oreach `558c5d94cdf08c591abb0c7fff44a6cc6876c1a0`。PR checkout 仍按合并提交记录；Oreach 编译冲突可由相同 tree 绑定到固定候选。收据：scratch/432-pr-tree-binding.json。

实际云端已通过：

- 根 push：31 项几何/语义夹具回归（零失败、零跳过）、65 项 Python 门禁；Wrapper、36 份参考快照、178 份共享文件、14 处入口合同通过。
- Oreach push：73 图标/134 路径校验及 14 项素材回归通过。
- 源码发现 61 个测试类、363 个共享 @Test + 27 个预览 @Test = 390 个方法；当前没有实际 Kotlin XML，不能把该源码计数记为执行通过。
- 根 Wasm/共享测试、Playwright 168 项交互、157 张业务图、64 组三联均未执行到。当前候选产出 PNG 0 张、XML 0 份、Playwright results 0 份、BUILD-INFO 0 份；视觉/像素验收待验。

## 原始归档与来源校验

四个 run 的 attempt 元数据、jobs/steps、artifacts API 和完整日志 ZIP 已保存到自己的 scratch；相关根构建日志 461 行、Oreach push 构建日志 524 行、Oreach PR 构建日志 333 行已读取。精确目录以 `432-{root|oreach}-{push|pr}-{run}-attempt-1` 命名。

| 原始 artifact | run | API/实际大小 | API/实际 SHA-256 | CRC |
|---|---|---:|---|---|
| 15552502326 | 46771721890 | 15087 bytes | 0df5bd0cec68dc13d6036dbab7ab244bd44cda33ac9f4022deea121631e6cb36 | 通过 |
| 15553080713 | 46771729009 | 15087 bytes | 3ddba4bcc97e0f6a7253bfe6ed10dcbe838fcc732b504fcfb6052eef2c76cfc8 | 通过 |

两份归档各只有 `build/diagnostics/failure.json`、`gradle.log`、`shared-source-before.json`。failure 的 run/attempt/实际 checkout 均一致；178 个 commonMain 文件摘要逐个匹配 WO 固定源，聚合摘要为 `e29588d63224c0446a9b5447175da35cbb28ab4fb35ffb5a826840940279d6e7`。根日志的 gitlink checkout 同为 `015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5`。Oreach 两 run 的 artifact API 均为空，上传日志明确提示无测试结果文件。

主根原始归档：`C:/Users/HEI/.fastctx/world/conversations/codex-66e53e06/scratch/432-root-push-46771721890-attempt-1/artifact-15552502326.zip`。
主根失败行：同目录解包后的 `build/diagnostics/gradle.log:23` 和 `:46`。
Oreach 主证据：`C:/Users/HEI/.fastctx/world/conversations/codex-66e53e06/scratch/432-oreach-push-46771411883-attempt-1/logs/shared-ui/9_Compile shared UI and run state tests.txt:51`、`:272`。
Oreach 编译证据：`C:/Users/HEI/.fastctx/world/conversations/codex-66e53e06/scratch/432-oreach-pr-46771419460-attempt-1/logs/shared-ui/9_Compile shared UI and run state tests.txt:105`、`:108`、`:322`。

## 本任务已提交的修复

完整提交：`7c96c0f7f1ec887a529249cb49e5314aca207cbe`。
标题：`fix: 修复云端预览来源校验的插件作用域`。
父提交：`2706b056aea4b4ba037626bf45482db5fb75c2c7`；分支 `codex/ui-current-cloud`。

1. `design-preview/build.gradle.kts:76`：主构建读取 wasmJs main/test 编译对象的实际配置名，经 Gradle extra 传递字符串列表。
2. `design-preview/compose-web-verification.gradle.kts:22`：移除独立脚本对 Kotlin 插件类型的依赖，继续从实际配置构造外部 UI artifact view。

保留原 UI 组件过滤、版本相等检查、sources JAR/listener/main/test KLIB 的所有摘要断言、校验任务 inputs 及两个编译任务的依赖。其余跟踪文件字节与基线一致；gitlink 未变，WO 干净且无本轮新提交。required_test_classes 增量为 `[]`。

| 文件 | 行数 | SHA-256 |
|---|---:|---|
| design-preview/build.gradle.kts | 91 | 8ba05da461b9e8650d193a810071c82a6039948b250cfc4206e78d1d73f1d334 |
| design-preview/compose-web-verification.gradle.kts | 70 | a1628a526f4db6eaafd526ff388ac03f7548a1061f414750589c8a6f2cfc9bcc |

精确 git add 与 commit --only；提交后工作树/index 干净，UTF-8/LF、Git blob 与工作区字节、基线到 HEAD 的 diff --check 均通过。mbox 补丁在独立临时 index 从基线实际应用，所得 tree `7e23ecbabe836ab95999cd43faa434287ab412d9` 与提交 tree 一致。

补丁：`C:/Users/HEI/.fastctx/world/conversations/codex-66e53e06/scratch/432-root-ui-cloud.patch`，4343 bytes，SHA-256 `c8de4629f672b6759865df5e01e9add3520aaea6da1b931711a2c460ed3451d3`。

## 范围外的真实阻塞与最小 delta

Oreach session 同名冲突：

- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteOperationPanel.kt:398` 的旧私有 `CurrentStreamControls(RemoteSessionState)`，与 `RemoteCurrentStreamControls.kt:16` 的新 internal 同签名函数冲突；面板 `:362` 的调用产生歧义。
- 按任务限定写集，此处 `ui/session` 不属于 WO 可写的 phone/desktop/theme。正式文件保持原样，不联系或派生其他代理。
- 最小 delta 仅在 RemoteOperationPanel.kt 改两处符号：`:362` 的旧配置 fallback 调用及 `:398` 的私有函数名改为 `LegacyStreamControls`。旧函数体、帧率/画质/码率回调、能力门控全部保持；RemoteNextStreamControls 与 RemoteControlCenter 继续调用新的 CurrentStreamControls。不能删除旧函数或把 fallback 接到新函数，否则会改变旧功能。
- 已在内存中核对旧/新函数、调用与原功能，并对建议补丁执行 git apply --check。该建议未应用、未提交，实际 Kotlin 编译待父/对应 owner 完成修复后云验。

建议补丁：`C:/Users/HEI/.fastctx/world/conversations/codex-66e53e06/scratch/432-owner-session-minimal.patch`；SHA-256 `e950022d02c38baededa9f7c7a4b0a787dd13e6cd6467bf0ecc329b437adefae`。完整源码绑定收据：scratch/432-owner-session-delta.json。

NDK 下载失败：固定版本为 `28.2.13676358`，官方 metadata 指向 `https://dl.google.com/android/repository/android-ndk-r28c-linux.zip`，长度 722261334 bytes，checksum `a7b54a5de87fecd125a17d54f73c446199e72a64`。本次 64 字节范围请求返回 HTTP 206、Content-Range `bytes 0-63/722261334`、Content-Type application/zip、ZIP 头 `504b0304`；完整响应头与 metadata 摘要在 scratch/432-ndk-http.json。相同版本在 PR run 成功安装，因此没有降版本依据；主 push 的损坏响应未归档，实际环境恢复须在云端取证。共享 UI 工作流保持原样。

## 已完成的本机验证

- `validate_432_repair.py`：修复前两项源边界检查均失败，修复后 7 项通过；覆盖真实日志对应源行、主/独立脚本 API 边界、实际配置映射、原校验体逐字保持、排除主编译输出的依赖模型、全跟踪文件保护及 LF。
- `replay_432_cloud.py`：46 项固定 run/head/attempt/checkout/归档/源码/错误链/阈值检查通过；分别识别 Oreach push 的下载故障和 PR 的真实编译错误。
- `replay_432_symbol_collision.py`：重放两处同签名定义及实际编译诊断，验证只改两个名字的建议 delta、原功能保持、git apply --check；WO 正式字节不变。
- 既有 `preflight.py --source-root WO` 与 `static_qa.py --source-root WO` 通过：36 参考文件、178 共享文件、174 共享 Kotlin 源文件、14 入口、61 可发现类、168 项计划。共享 Kotlin 摘要 `bf0d33397f153cd2e949d824c5870b55a2feea6a44e8fd4ce01480d1952089d9`。
- 只读核对 Gradle 9.7.0 extra API 和 Kotlin 2.4.21 KotlinCompilation API 源码。API sources JAR SHA-256 `6747c93c7a3a0d01bab040221f0b6228e5a04edcd7c71e9024117c153f67d898`，ZIP CRC 通过；没有执行 JAR。

上述本机检查均为 Python 源码/归档/静态模型与 Git 检查。新提交未执行真实 Gradle/Kotlin 类型编译和浏览器验收。

## 父集成后的明确待验

1. 拣选根提交 `7c96c0f7f1ec887a529249cb49e5314aca207cbe`，由 session owner/父处理上述两处同名符号；父统一更新 gitlink、推送新固定 root/Oreach SHA，并记录新的精确 run/head/attempt。
2. 新候选执行正式来源门禁与 `wasmJsBrowserDistribution wasmJsBrowserTest collectPreviewDependencies`，确认 Compose Web 1.13.0 的主/测试 KLIB、sources 和 listener 摘要全部通过；Oreach `:app:desktopTest` 真实编译与测试通过。
3. 读取全部实际 XML，逐类核对 required 测试、零失败/错误/跳过，包含两类 6 项 accessibility 回归、420 当前流测试、D019 密码隔离和 D025 双次显式批准。源码预估 390 方法不得替代实际 XML 数量；direct_udp=false/tailscale=true 保持。
4. 原入口执行完整 168 项交互、157 张业务图、64 组三联，保留全部阈值、定位器和断言；核原始归档 API size/digest/CRC、checkout/gitlink/BUILD-INFO/源码 hash，并逐张查看真实 PNG。
5. 按 425 原要求核 phone/landscape 深浅主题空态玻璃的真实滚动可达性、离线缩略图底色、desktop/compact 服务器列表与添加行；像素结论必须来自新候选的真实图像。

父仓仅保存本报告及对应 JSON，不提交；未 push、dispatch、rerun、cancel，未派生或联系代理，未本机编译/浏览器/应用/媒体/OCR。最终状态为根修复可集成，范围外最小 delta 已备齐，完整云端 UI 验收待新固定候选执行。
