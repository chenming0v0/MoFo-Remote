# 419：共享 UI 当前流合同的精确云端成功取证

状态：独立核验通过。固定候选的指定 PR 运行真实执行 **50 类、334 个 Kotlin 桌面测试方法**，failure/error/skipped 均为 0，类和方法重复均为 0；源码与 JUnit 全量双向一致。

## 取证方案、执行范围与方法

已完整读取任务419与CLOUD-ONLY，阅读385报告并完整解析其JSON，阅读402、406、409报告。先在本报告写入方案，再执行来源、归档、源码、方法与日志核验；初始方案保存在 [initial-report-plan.md](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/initial-report-plan.md>)。

1. 固定候选、run/attempt/job/artifact，保存只读 GitHub API、精确 attempt 日志和 job 日志，独立下载 artifact，并核对父任务原 ZIP。
2. 依据当次 checkout 完整 merge SHA 核对不可变父提交和 tree；逐 blob 保存 commonMain/commonTest、Gradle、workflow 与素材校验脚本。
3. 从全部实际测试源集独立发现 `@Test`，遮蔽注释和字符串并定位所属类；逐 XML 核对方法、统计、重复、failure/error/skip、来源文件和时间。
4. 以历史固定源码重新枚举385的294项，对比402七项增量及406原32项与集成增量；从真实日志确认 Kotlin 编译和 desktopTest 执行。
5. 运行 Python 文件/hash/ZIP/内存反例，完成精确清单、摘要、边界及报告。

写集仅本报告、同名JSON及本任务scratch。两仓初始 `git diff --check` 通过、`core.autocrlf=false`；指定报告初始不存在。报告使用UTF-8/LF。本机仅执行只读Git/GitHub和Python文件/静态/内存校验；没有修改源码、提交、push/dispatch/cancel、派生或联系代理。

## 精确运行与历史来源

| 项目 | 固定证据 |
|---|---|
| 仓库 | `chenming0v0/Chenova-Oreach` |
| 候选 | `dc900a0e5c7e79733f580f946cfe52a2ec3be6d4` |
| Run / attempt | [46763385782](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46763385782) / `1`；`pull_request`；run number `279` |
| Workflow | `Shared UI control2`；ID `434344121`；`.github/workflows/shared-ui-control2.yml` |
| shared-ui job | [143057632817](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46763385782/job/143057632817) |
| branch-policy job | `143057574220` |
| 当次 checkout | `87a0c759ea90377c30f2e931114c88acd6fe93c0`；`refs/pull/8/merge` |
| merge 第一父提交 | `79cebcf1763058a877c4a862f7e2fc867ead072e` |
| merge 第二父提交 | `dc900a0e5c7e79733f580f946cfe52a2ec3be6d4`，精确等于候选 |
| 候选 / merge tree | `dc9532730aae5725efd3d6b02076732ac1a3eb2a`，整棵仓库相同 |
| artifact | `15546304485`；`shared-ui-test-results`；`133602` bytes |
| artifact ZIP SHA256 | `87703aa12a248592e4300021a80b73087fe699cc658aefa462a529ec401e459c` |

run、attempt、两个job和已报告步骤均为 `completed/success`。执行环境为 GitHub hosted Ubuntu 24.04.5 / Azure westcentralus，镜像 `20261122.23.1`。原始API及下载端点、时间、长度与摘要见 [acquisition-receipts.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/acquisition-receipts.json>)。

读取时API内嵌 `pull_requests[0].head.sha` 已是 `3fe448a0ac2fbef4ee32a7c67818c4ab6b8cf0a7`。本结论使用run的固定head、历史checkout、merge父提交与tree；该可变字段不参与来源绑定。3fe448a的PR/Maven429与push运行属于另外来源。

本机只读 `git ls-tree` 的1290个非目录项与GitHub递归tree API逐路径、模式、类型和SHA完全一致；API未截断。每个保存的blob都由原始字节重算Git blob SHA1，再核对固定tree。

## 原始归档与来源证据

独立下载的ZIP与父任务原ZIP逐字节相同，API大小/digest、实际ZIP及当次上传日志一致。

| 文件 | bytes | SHA256 |
|---|---:|---|
| [artifact.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact.zip>) | 133602 | `87703aa12a248592e4300021a80b73087fe699cc658aefa462a529ec401e459c` |
| [logs.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/logs.zip>) | 83028 | `3320090fcfdfd96aa14774f1ad75916a22b55931b25ab46b2f2b3ad3235e750f` |
| [job-143057632817.log](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/job-143057632817.log>) | 209463 | `4f0fd9f8bef4c9140966f683846d332203b245c198903f352084336c32abd66b` |

产物共107个成员：50 XML、51 HTML、2 CSS、1 JS、3 BIN。attempt日志ZIP共22个成员。全部成员CRC通过，无重复路径；逐成员长度、CRC32、SHA256见 [archive-manifests.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/archive-manifests.json>)。

**产物没有BUILD-INFO、event payload或runner构建前后源码快照。** 下述快照来自不可变Git blob，按当次checkout、父关系和tree绑定；它不是runner输出的构建前后快照。

## 构建源集与不可变源码

共保存249份精确blob：commonMain 172份（168 Kotlin、4 PNG）、commonTest 58份（50测试类、8辅助文件）、workflow/Gradle/wrapper 12份、素材脚本及来源7份。`app/src/desktopMain`、`app/src/desktopTest`在本提交均无文件。

`app/build.gradle.kts`固定 `jvm("desktop")`、commonTest的 `kotlin("test")` 和协程测试依赖，没有额外测试目录重映射或用例过滤。workflow实际命令为 `bash ./gradlew --no-daemon --stacktrace :app:desktopTest`。根settings包含的androidApp/desktopApp配置也已保存，两个平台应用的测试不计入本次app桌面测试。素材生成器本次不带 `--write`，执行的是字节一致性检查。

| 清单 | 文件数 | 聚合SHA256 |
|---|---:|---|
| 全部快照 | 249 | `444510e07eb3bb20949ed52fc2a04905d2a5ea347594bcfc09c72f373d327c2f` |
| commonMain | 172 | `287557e75d7949180852763309ba7404ad85317e742c75ae18515388bdf9fa32` |
| commonTest | 58 | `3872b643607877884057753522d5cd378c1a3acd75335a17351ed39a067d48f8` |
| workflow/Gradle/wrapper | 12 | `c3947fc14a852a242e2f3492d3a4cd5a6435a74d578040b7a21e89e360325e54` |
| 素材脚本/来源 | 7 | `94ec17a979e44e1fc59441274968e537abe9e6f93b424f6327bde9d3003644e1` |

聚合算法：将全仓相对路径到文件SHA256的映射按键排序，输出紧凑JSON，再取SHA256。逐文件blob SHA1、SHA256、大小、分组与来源见 [source-manifest.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source-manifest.json>)。

| 关键构建/来源文件 | blob SHA1 | SHA256 |
|---|---|---|
| [.github/workflows/shared-ui-control2.yml](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/.github/workflows/shared-ui-control2.yml>) | `d0c24536e3d8dbe1c249e7f489451b9ee6544020` | `3a1ba439c9c5190985a8d7849cb4e8a6963f2a0837a177402b49c612919fa3e0` |
| [app/build.gradle.kts](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/build.gradle.kts>) | `0f6e6c05e1e6eb8ccb9d0c166317521fef9a51f0` | `28201d1766762590c2772a7d0260e8ddbbc6b8088a7ab7642ebaf174216caf38` |
| [build.gradle.kts](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/build.gradle.kts>) | `024ddf7ed57f37915b0f0700323638fc601cefb7` | `9501021c9b96bf484b31bd746dbde9580c11556907ac8d82b0cd12f8b64b8880` |
| [settings.gradle.kts](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/settings.gradle.kts>) | `8f621a840894486727953914283c8ed69bc1fbbd` | `6f133da015e3c2fd69b805c45e9e6c768ef5f401fe346375c3056f28fd1015ed` |
| [gradle/libs.versions.toml](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/gradle/libs.versions.toml>) | `d28bf6a5bbff44b57effa34a665a4df8a3a0d69e` | `4d4aad166c8a99f0aa01a42e89ad08c670e5ae5b4688e30545d610b671f51f6b` |
| [scripts/ui/prototype_glyphs.py](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/scripts/ui/prototype_glyphs.py>) | `67a1e8f648e83ef2e00e2ac8553bff161132e522` | `13d2e6c5adb4faaf7cc31ab06d726e52f34e4a698cc9366658e0cfbaf665f9f0` |
| [scripts/ui/test_prototype_assets.py](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/scripts/ui/test_prototype_assets.py>) | `eddeb31fcf3ae305ed0579664088fec0976940bb` | `4dfc3c9d1b48ba587b6595d946f20a2619cd70a58be9098cb325de9f2c089de6` |

## 实际计数与历史回归保留

由源码先独立发现50类334个方法，再与50份JUnit XML逐项对照；统计的是实际testcase，不把测试内部循环或断言数量算作方法。每个方法恰好出现一次，所有套件计数与实际节点一致，failure/error/skipped计数和节点均为零。

完整方法集合摘要：`a7edd7efe01c6b43536a560fcea78737c6d9e05c04a8f5286d1640eea823384e`。源码发现清单见 [source-test-inventory.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source-test-inventory.json>)；全部classname、方法、源码行号、JUnit原名/行号、时间、结果、XML和源码摘要见 [junit-inventory.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/junit-inventory.json>)及同名交付JSON。

实际增量为 **294 + 7 + 33 = 334**：

- 385固定来源 `71dbb8f0887b1a86fa5605f520028d7176070e28` 的48类294项从历史blob重新发现，与385 JSON一致，全部保留。原54份commonTest文件中52份字节不变；另外两份只在既有测试类增补402覆盖及相关导入/注解。
- 402固定提交 `4ef173ab08d561992d20cf196a2f5732188ec937` 的MediaLifecycleTest、PreconnectStreamRuntimeTest和PreconnectRetryFixture与本候选逐字节相同，新增2+5项。
- 406原交付 `c44ead6f02eb826741e05858ae0ecbef4580374e` 是14+18=32项；集成提交 `bae60721813f7bfa2d88e51149389eb3bc4dcccc` 在ContractTest新增 `unsignedPtsAndZeroFrameIndexMatchTheRustAndNativeContract`，本次实际15+18=33项。原32项全部保留，OwnerTest和JSON夹具逐字节相同。

历史源码/清单、差异与对比见 [source-crosscheck.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source-crosscheck.json>)、[baseline-test-delta.diff](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/baseline-test-delta.diff>)、[406-integration-delta.diff](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/406-integration-delta.diff>)、[integration-test-history.txt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/integration-test-history.txt>)。

原业务回归（PhoneBusinessContractTest、DesktopBusinessTest各12项）、输入（UiInputSenderTest 6项、RemoteInputContractTest 6项、RemoteMountInputTest 7项）、配对/批准（PeerTrustTest 7项、PeerTrustFailureTest 10项、ControlApprovalTest 6项、TailnetApprovalTest 8项）全部保留并执行。StreamConfigurationTest 12项、RemoteStreamConfigurationTest 7项、PreconnectStreamConfigurationTest 7项、PreconnectStreamCapabilityTest 5项及其他原类也完整存在。

## 当前流合同33项与402新增七项

以下每个方法均实际执行一次且通过；源码链接绑定本候选blob快照，XML链接指向原归档解压内容。

**CurrentStreamConfigurationContractTest：15项**；blob `9a33d94332ab8fbbd9e9107e01f4d943b06854bb`。

- [completeDesignExamplesKeepPendingAppliedAndBusinessFailuresDistinct](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:8>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:9>)
- [everyRequiredFieldAndNullableFieldMustBePresentAtEveryObjectDepth](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:30>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:4>)
- [unknownFieldsAreRejectedAtEveryObjectDepth](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:44>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:5>)
- [wireTypesCannotCoerceStringsBooleansFractionsOrWrongVersions](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:54>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:10>)
- [changeAndQuerySerializationMatchTheCompleteDesignAndExplicitNull](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:71>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:11>)
- [sessionIdentifiersRemainOpaqueWhileRequestIdsAreLowercaseHex](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:83>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:14>)
- [responseMustMatchFullFrozenSubmissionIdentityAndOptions](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:98>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:18>)
- [strictAppliedRejectsEveryMissingReceiptAndEveryMissingActualParameter](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:117>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:8>)
- [acceptedCannotFillAbsentActualAndAndroidCanReportExplicitNulls](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:129>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:13>)
- [strictAppliedRequiresExactRationalTargetsAndMatchingPresentedFrame](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:144>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:12>)
- [measuredThroughputIsSeparateAndMustBelongToCurrentRevision](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:169>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:15>)
- [inconsistentOutcomeRevisionAndStoppingFlagsCannotBecomeSuccess](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:182>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:6>)
- [idleStoppedAndUnknownBusinessErrorsKeepTheirExplicitOutcome](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:195>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:17>)
- [unsignedIdentifiersRoundTripBeyondSignedLongWithoutPrecisionLoss](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:209>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:16>)
- [unsignedPtsAndZeroFrameIndexMatchTheRustAndNativeContract](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt:219>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.xml:7>)

**CurrentStreamConfigurationOwnerTest：18项**；blob `c99fe40109e351d359b9e54ed4b44d29bd3056ab`。

- [attachmentRequiresStreamingAndExactAttemptTargetGeneration](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:8>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:7>)
- [changeRequiresRealBoundOptionsAndRetainsMutedAudioAndPacketSize](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:24>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:12>)
- [savingNextKeepsInitialFrozenPreferenceAndCurrentSubmission](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:39>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:4>)
- [repeatedRequestReusesOriginalSubmissionAndRejectsConflictingOrBusyChanges](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:53>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:14>)
- [invalidSelectionOrUnsupportedInitialCodecCannotCreateATransaction](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:65>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:5>)
- [pendingDoesNotAdvanceCurrentRevisionOrConfirmInitialAttempt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:76>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:6>)
- [oldInitialStreamingCallbacksCannotOverwriteCurrentChangeOrConfirmed](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:87>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:15>)
- [oldRevisionForeignSessionTargetRequestAttemptAndChangedOptionsAreRejected](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:103>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:21>)
- [latchedRevisionAndPhaseCannotRegressAndDuplicateStatusIsIdempotent](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:119>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:18>)
- [twoChangesUseIndependentRevisionsAndOldRepliesCannotTouchNewTransaction](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:135>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:9>)
- [previousHostSessionOrSinkCannotBeRelabeledAsANewAppliedStream](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:154>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:16>)
- [allocatedButRejectedRevisionsCannotBeReused](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:168>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:19>)
- [strictAppliedMissingEvidenceCannotMutateOwner](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:180>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:13>)
- [retireBeforeAttachmentOrAfterPendingPreventsReattachmentAndLateApplied](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:190>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:8>)
- [failureAndClosedRetireButAReleasedNewAttemptGetsFreshState](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:207>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:10>)
- [stoppingFailureLocksOutLateSuccessAndKeepsDiagnostics](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:223>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:17>)
- [defaultControllerSharesOwnerAndUnsupportedHasZeroTransportOrStateEffects](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:234>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:20>)
- [requestHistoryHasAnExplicitLimitAndKeepsOldIdsIdempotent](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt:258>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest.xml:11>)

**402新增七项**：旧notice清理、双端第二次批准、无效连接、取消与迟到回调隔离。

- `MediaLifecycleTest` / [retiredSnapshotAndEventRepliesCannotFailOrPresentTheNextAuthorization](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MediaLifecycleTest.kt:114>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.MediaLifecycleTest.xml:12>)
- `MediaLifecycleTest` / [currentPollFailureStillStopsAndCancellationStillPropagates](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MediaLifecycleTest.kt:148>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.domain.MediaLifecycleTest.xml:6>)
- `PreconnectStreamRuntimeTest` / [bothModelsRequireSecondApprovalAfterCapabilityRejectionAndDefaultRestore](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt:66>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.ui.session.PreconnectStreamRuntimeTest.xml:6>)
- `PreconnectStreamRuntimeTest` / [secondAttemptStartFailureAndOrdinaryConnectionFailureRemainVisible](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt:120>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.ui.session.PreconnectStreamRuntimeTest.xml:8>)
- `PreconnectStreamRuntimeTest` / [invalidExplicitConnectAndBusyReleaseKeepPreviousFailureAndFrozenAttempt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt:149>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.ui.session.PreconnectStreamRuntimeTest.xml:5>)
- `PreconnectStreamRuntimeTest` / [diagnosticAndDirectRoutesCannotClearReleasedMediaFailure](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt:185>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.ui.session.PreconnectStreamRuntimeTest.xml:4>)
- `PreconnectStreamRuntimeTest` / [cancellingSecondPendingRequestCannotBeginOrAcceptLateApproval](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt:206>)；[JUnit](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/artifact/test-results/desktopTest/TEST-io.github.chenming0v0.oreach.ui.session.PreconnectStreamRuntimeTest.xml:9>)

## 全部50类清单

完整命名空间及334个方法已保存到JSON；此表列出全部类与精确来源文件。

| 类 | 方法数 | 源码 |
|---|---:|---|
| `io.github.chenming0v0.oreach.domain.AccountDeviceLibraryTest` | 4 | [AccountDeviceLibraryTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountDeviceLibraryTest.kt>) |
| `io.github.chenming0v0.oreach.domain.AccountLogoutTest` | 4 | [AccountLogoutTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountLogoutTest.kt>) |
| `io.github.chenming0v0.oreach.domain.AccountPasswordTest` | 9 | [AccountPasswordTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountPasswordTest.kt>) |
| `io.github.chenming0v0.oreach.domain.AccountRemovalNoticeTest` | 3 | [AccountRemovalNoticeTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountRemovalNoticeTest.kt>) |
| `io.github.chenming0v0.oreach.domain.AccountStoreTest` | 6 | [AccountStoreTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountStoreTest.kt>) |
| `io.github.chenming0v0.oreach.domain.ConnectionStoreTest` | 5 | [ConnectionStoreTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ConnectionStoreTest.kt>) |
| `io.github.chenming0v0.oreach.domain.ControlAccountTest` | 6 | [ControlAccountTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ControlAccountTest.kt>) |
| `io.github.chenming0v0.oreach.domain.ControlApprovalTest` | 6 | [ControlApprovalTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ControlApprovalTest.kt>) |
| `io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest` | 15 | [CurrentStreamConfigurationContractTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationContractTest.kt>) |
| `io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest` | 18 | [CurrentStreamConfigurationOwnerTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfigurationOwnerTest.kt>) |
| `io.github.chenming0v0.oreach.domain.IdentitySelectionTest` | 5 | [IdentitySelectionTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/IdentitySelectionTest.kt>) |
| `io.github.chenming0v0.oreach.domain.LatencyTest` | 3 | [LatencyTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/LatencyTest.kt>) |
| `io.github.chenming0v0.oreach.domain.MediaAuthorizationTest` | 8 | [MediaAuthorizationTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MediaAuthorizationTest.kt>) |
| `io.github.chenming0v0.oreach.domain.MediaLifecycleTest` | 12 | [MediaLifecycleTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MediaLifecycleTest.kt>) |
| `io.github.chenming0v0.oreach.domain.MultiAccountTest` | 4 | [MultiAccountTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/MultiAccountTest.kt>) |
| `io.github.chenming0v0.oreach.domain.PeerTrustFailureTest` | 10 | [PeerTrustFailureTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/PeerTrustFailureTest.kt>) |
| `io.github.chenming0v0.oreach.domain.PeerTrustTest` | 7 | [PeerTrustTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/PeerTrustTest.kt>) |
| `io.github.chenming0v0.oreach.domain.PreferencesAndLibraryTest` | 3 | [PreferencesAndLibraryTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/PreferencesAndLibraryTest.kt>) |
| `io.github.chenming0v0.oreach.domain.RealRoutesTest` | 6 | [RealRoutesTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/RealRoutesTest.kt>) |
| `io.github.chenming0v0.oreach.domain.RouteSelectionTest` | 7 | [RouteSelectionTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/RouteSelectionTest.kt>) |
| `io.github.chenming0v0.oreach.domain.StreamConfigurationTest` | 12 | [StreamConfigurationTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/StreamConfigurationTest.kt>) |
| `io.github.chenming0v0.oreach.domain.TailnetApprovalTest` | 8 | [TailnetApprovalTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetApprovalTest.kt>) |
| `io.github.chenming0v0.oreach.domain.TailnetMediaConnectionTest` | 14 | [TailnetMediaConnectionTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaConnectionTest.kt>) |
| `io.github.chenming0v0.oreach.domain.TailnetMediaDtoTest` | 7 | [TailnetMediaDtoTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaDtoTest.kt>) |
| `io.github.chenming0v0.oreach.domain.TailscaleControlTest` | 7 | [TailscaleControlTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/TailscaleControlTest.kt>) |
| `io.github.chenming0v0.oreach.ui.PasswordVisibilityStateTest` | 2 | [PasswordVisibilityStateTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/PasswordVisibilityStateTest.kt>) |
| `io.github.chenming0v0.oreach.ui.assets.PrototypeAssetsTest` | 6 | [PrototypeAssetsTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/assets/PrototypeAssetsTest.kt>) |
| `io.github.chenming0v0.oreach.ui.desktop.DesktopSystemSettingsTest` | 7 | [DesktopSystemSettingsTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSystemSettingsTest.kt>) |
| `io.github.chenming0v0.oreach.ui.desktopbusiness.DesktopBusinessTest` | 12 | [DesktopBusinessTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/desktopbusiness/DesktopBusinessTest.kt>) |
| `io.github.chenming0v0.oreach.ui.guide.GuideLifecycleTest` | 5 | [GuideLifecycleTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/guide/GuideLifecycleTest.kt>) |
| `io.github.chenming0v0.oreach.ui.inputbinding.UiInputSenderTest` | 6 | [UiInputSenderTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/inputbinding/UiInputSenderTest.kt>) |
| `io.github.chenming0v0.oreach.ui.integration.RegistrationDraftTest` | 2 | [RegistrationDraftTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/RegistrationDraftTest.kt>) |
| `io.github.chenming0v0.oreach.ui.integration.UiContractTest` | 7 | [UiContractTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/integration/UiContractTest.kt>) |
| `io.github.chenming0v0.oreach.ui.phonebusiness.PhoneBusinessContractTest` | 12 | [PhoneBusinessContractTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/phonebusiness/PhoneBusinessContractTest.kt>) |
| `io.github.chenming0v0.oreach.ui.remotemount.RemoteKeymapStorageTest` | 4 | [RemoteKeymapStorageTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemoteKeymapStorageTest.kt>) |
| `io.github.chenming0v0.oreach.ui.remotemount.RemoteMountInputTest` | 7 | [RemoteMountInputTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemoteMountInputTest.kt>) |
| `io.github.chenming0v0.oreach.ui.remotemount.RemoteMountProjectionTest` | 5 | [RemoteMountProjectionTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemoteMountProjectionTest.kt>) |
| `io.github.chenming0v0.oreach.ui.remotemount.RemotePipPresentationTest` | 2 | [RemotePipPresentationTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemotePipPresentationTest.kt>) |
| `io.github.chenming0v0.oreach.ui.remotemount.RemotePresentedFrameRateTest` | 11 | [RemotePresentedFrameRateTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemotePresentedFrameRateTest.kt>) |
| `io.github.chenming0v0.oreach.ui.revocation.DeviceRevocationModelsTest` | 6 | [DeviceRevocationModelsTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/revocation/DeviceRevocationModelsTest.kt>) |
| `io.github.chenming0v0.oreach.ui.revocation.DeviceRevocationTest` | 3 | [DeviceRevocationTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/revocation/DeviceRevocationTest.kt>) |
| `io.github.chenming0v0.oreach.ui.scan.ScanPayloadTest` | 4 | [ScanPayloadTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/scan/ScanPayloadTest.kt>) |
| `io.github.chenming0v0.oreach.ui.session.KeymapPersistenceTest` | 4 | [KeymapPersistenceTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/KeymapPersistenceTest.kt>) |
| `io.github.chenming0v0.oreach.ui.session.PreconnectStreamCapabilityTest` | 5 | [PreconnectStreamCapabilityTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamCapabilityTest.kt>) |
| `io.github.chenming0v0.oreach.ui.session.PreconnectStreamConfigurationTest` | 7 | [PreconnectStreamConfigurationTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamConfigurationTest.kt>) |
| `io.github.chenming0v0.oreach.ui.session.PreconnectStreamRuntimeTest` | 7 | [PreconnectStreamRuntimeTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/PreconnectStreamRuntimeTest.kt>) |
| `io.github.chenming0v0.oreach.ui.session.RemoteInputContractTest` | 6 | [RemoteInputContractTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteInputContractTest.kt>) |
| `io.github.chenming0v0.oreach.ui.session.RemoteMediaSlotTest` | 1 | [RemoteMediaSlotTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteMediaSlotTest.kt>) |
| `io.github.chenming0v0.oreach.ui.session.RemoteSessionStateTest` | 7 | [RemoteSessionStateTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionStateTest.kt>) |
| `io.github.chenming0v0.oreach.ui.session.RemoteStreamConfigurationTest` | 7 | [RemoteStreamConfigurationTest.kt](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/source/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteStreamConfigurationTest.kt>) |

## 云端实际编译与执行时间

所有时间均为UTC，来自精确attempt日志。主源码编译、测试编译和desktopTest三个任务均有实际执行记录，没有UP-TO-DATE/FROM-CACHE/SKIPPED后缀；构建报告17个actionable tasks全部执行。

| 阶段 | UTC | 日志 |
|---|---|---|
| Gradle命令开始 | `2026-12-01T22:47:58.8710904Z` | [命令](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/logs/shared-ui/9_Compile shared UI and run state tests.txt:1>) |
| `:app:compileKotlinDesktop` | `2026-12-01T22:49:43.9293588Z` | [日志](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/logs/shared-ui/9_Compile shared UI and run state tests.txt:104>) |
| `:app:compileTestKotlinDesktop` | `2026-12-01T22:50:07.0275162Z` | [日志](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/logs/shared-ui/9_Compile shared UI and run state tests.txt:126>) |
| `:app:desktopTest` | `2026-12-01T22:50:09.6303572Z` | [日志](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/logs/shared-ui/9_Compile shared UI and run state tests.txt:129>) |
| `BUILD SUCCESSFUL in 2m 10s` | `2026-12-01T22:50:09.6369594Z` | [日志](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/logs/shared-ui/9_Compile shared UI and run state tests.txt:140>) |
| `17 actionable tasks: 17 executed` | `2026-12-01T22:50:09.6370124Z` | [日志](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/logs/shared-ui/9_Compile shared UI and run state tests.txt:141>) |

50份JUnit套件timestamp在 `2026-12-01T22:50:08.081Z` 至 `2026-12-01T22:50:09.345Z`，均位于当次Gradle命令开始与BUILD SUCCESSFUL之间。API job区间为 `2026-12-01T22:47:31Z` 至 `2026-12-01T22:50:14Z`；完整步骤与时间见 [verification-result.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/verification-result.json>)。

云端另外通过73 icons / 134 paths及14项Python素材静态检查，这14项不计入334项Kotlin测试。Gradle资源任务的NO-SOURCE及配置检查SKIPPED也不计作JUnit跳过。

## 验证器反例与复验

实际运行13个反例，全部拒绝，错误接受0；完整真实证据正例与源码发现器的注释/字符串排除正例均通过。反例前后458份原始证据、来源文件和清单摘要一致。

| 反例 | 结果 |
|---|---|
| 缺少当前流合同两类 | 正确拒绝：JUnit类缺项: io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest, io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationOwnerTest |
| 删除402重试方法并同步调低套件计数 | 正确拒绝：JUnit缺少方法: io.github.chenming0v0.oreach.ui.session.PreconnectStreamRuntimeTest: ['bothModelsRequireSecondApprovalAfterCapabilityRejectionAndDefaultRestore'] |
| 替换为未知方法但保留总数 | 正确拒绝：JUnit未知方法: io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.wrongMethod |
| 同计数重复方法覆盖另一方法 | 正确拒绝：JUnit重复方法: io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest.everyRequiredFieldAndNullableFieldMustBePresentAtEveryObjectDepth |
| 跳过方法及套件skipped非零 | 正确拒绝：JUnit非零失败/错误/跳过: io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest |
| failure节点但套件自报零失败 | 正确拒绝：JUnit失败/错误/跳过节点: io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest |
| error节点但套件自报零错误 | 正确拒绝：JUnit失败/错误/跳过节点: io.github.chenming0v0.oreach.domain.CurrentStreamConfigurationContractTest |
| 用可变PR当前head冒认本次来源 | 正确拒绝：run head SHA错误 |
| 历史merge第二父提交换为旧候选 | 正确拒绝：merge父提交错误 |
| 源码内容篡改后不匹配固定Git blob | 正确拒绝：不可变Git blob不匹配: app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamObservation.kt |
| ZIP字节篡改但长度不变 | 正确拒绝：归档SHA256不符 |
| 中央目录CRC损坏且绕过SHA256预检 | 正确拒绝：归档CRC错误 |
| 将测试编译替换为FROM-CACHE不能充当实际编译 | 正确拒绝：缺少实际执行阶段: compileTestKotlinDesktop |

脚本：[evidence_core.py](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/evidence_core.py>)、[inventory.py](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/inventory.py>)、[verify_evidence.py](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/verify_evidence.py>)、[test_evidence.py](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/test_evidence.py>)。结果：[negative-validation.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/negative-validation.json>)、[negative-validation.log](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/negative-validation.log>)。

离线复验只执行Python文件/归档/hash检查：

```text
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/verify_evidence.py"
python -B "C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/test_evidence.py"
```

## 结论、证据位置与待验范围

固定候选dc900a0e的共享UI Kotlin桌面编译及50类334项回归取证通过。当前流C0合同33项、402重试/迟到回调七项及原294项均有本次真实执行证据。默认controller的Unsupported和零transport副作用也在实际测试清单中；这次结果确认对应合同和状态逻辑。

待验范围为Wasm执行、原型视觉与交互、Windows/Android平台应用及输入闸门集成、实际流切换媒体链路和120FPS硬件吞吐；这些需要对应云端运行材料。

原始API、artifact/日志ZIP、全部解压成员、精确Git blob快照、334方法清单、历史增量、验证脚本和反例结果均在 [本任务scratch](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419>)。完整证据文件摘要见 [evidence-file-hashes.json](<C:/Users/HEI/.fastctx/world/conversations/codex-c9965e58/scratch/419/evidence-file-hashes.json>)（493份；清单自身与交付收据排除，以避免自引用）。

交付JSON：[419-shared-current-contract-evidence.json](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/419-shared-current-contract-evidence.json>)。所有结论仅绑定本报告指定run/attempt/job/artifact及不可变候选。
