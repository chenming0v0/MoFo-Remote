# 446：桌面输入 Kotlin 云端编译与十项回归

状态：完成。固定候选的完整实际client目录与真实共享domain依赖已在GitHub-hosted Linux＋Xvfb编译，正式Queue八项、Mapper两项全部执行通过，XML为10 tests／0 failures／0 errors／0 skipped。

## 编辑前方案、owner、基线和范围

- owner：`codex-91e745f0`，独立执行，无代理派生或通信。
- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-446-kotlin-input`；分支：`codex/desktop-input-kotlin-cloud`。
- 完整基线：`ac94767cf3ff850fbe13a6885c845d7493f07a4a`。编辑前工作树与暂存区干净，`git diff --check`通过，相关文件均UTF-8/LF，无BOM/CRLF。
- 已全文读取本任务、CLOUD-ONLY、435/433报告、原构建及生产Queue/Mapper、两份正式测试和原264行HTTP429日志。
- 原逻辑：Queue入队冻结target/token，按token分批，在真实barrier.send内复核；Mapper在token变化时清理按键及鼠标状态。测试直接使用真实CurrentStreamConfigurationController、StreamConfigurationOwner和输入barrier，保留明确传输fixture。
- 方案：继续编译完整client，补真实domain与EnginePort.kt，引用原两测试，在固定工具链的hosted环境运行，严格核对实际源集、Git blob、退出码、日志及十方法XML。
- 实际写集仅下列四路径；settings、生产、正式测试、父workflow及来源锁/catalog与基线一致。

## 自身提交与实际路径

完整提交：`8c2ddd7581918c5674095db1611ed67b4e7c3e12`；标题：`test: 接入桌面输入真实 Kotlin 云端回归`。逐路径add与commit --only，已仅push指定分支；工作树和暂存区最终干净，远端HEAD与本地一致。

| 相对工作树路径 | Git blob | SHA-256 |
|---|---|---|
| `.github/workflows/desktop-input-kotlin-control2.yml` | `db7ce7f4dc27724d5f388da4549fb9cbad12648a` | `f9e62d863cf6970290fe3a8b1e6383485d6286015dac1550a70a0d67b63d8ad8` |
| `tests/media/windows-client/kotlin/build.gradle.kts` | `6d81d87aaaf7140a7869fa8ef7996656a02bbf9a` | `23a52deec4257b07290e537542641d2c92520c5003f68ad3e16116cff7b8f6d6` |
| `tests/media/windows-client/kotlin/cloud_run.py` | `190653579ede2a4b02dd54897c770b5d84c3e8fd` | `d9e5e7936573d5babe422f3e47d86815161b7482df392e4c8a6c69e45b7fde45` |
| `tests/media/windows-client/kotlin/input_evidence.py` | `84a022d47ec17e59f2e2924507d6de447e9f42e4` | `7e5bd367c2b131e8cb1784d74719238c09339a96edff27c5d835659e2a840c75` |

## 真实依赖与构建接线

- main实际49份Kotlin：client完整7份、真实domain全部41份、真实EnginePort.kt 1份（同文件定义SecretStore）。没有复制类或创建替身合同。
- test直接引用正式desktopApp/src/test下DesktopInputQueueTest.kt、DesktopInputMapperTest.kt，源内容与基线逐blob相同；新增kotlin-test-junit及coroutines-test 1.11.0依赖。
- 新专用workflow仅允许dev、main及精确codex/desktop-input-kotlin-cloud；固定Action SHA、contents: read、ubuntu-24.04 hosted、Xvfb，cancel-in-progress=false。
- 实际源清单由Gradle源集写出；云端与下载后均逐项核对49+2源清单、59份production/test/build记录的Git blob及SHA-256。
- 本机仅进行Git、Python AST/文件/hash/归档检查及GitHub编排。25项合成负例仅验证证据拒绝逻辑，不计入Kotlin测试。

## 本次真实云端结果

- Source SHA：`8c2ddd7581918c5674095db1611ed67b4e7c3e12`。
- [run 46780826226 / attempt 1](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46780826226/attempts/1)，job `143118268028`；push自动触发，首轮成功，无重复dispatch或重跑。
- Runner：GitHub Actions 1000024238，ubuntu-24.04，ImageVersion 20261122.23.1，RUNNER_ENVIRONMENT=github-hosted，DISPLAY=:99。
- 工具链：Kotlin JVM/Compose compiler插件2.4.21，Compose 1.12.2，Temurin JDK 21.0.13.1+2，Gradle 9.7.0。Gradle --version中的Kotlin 2.4.0是Gradle脚本内置版本；本模块编译插件固定为2.4.21。
- 实际compileKotlin、compileTestKotlin、test均执行，未从缓存或跳过；Gradle构建1m9s，完整job约1m25s。

实际测试命令（hosted；退出码0）：

```bash
bash ./gradlew --no-daemon --console=plain --stacktrace \
  --no-build-cache --no-configuration-cache --rerun-tasks \
  "-Dorg.gradle.jvmargs=-Xmx3g -Dfile.encoding=UTF-8" \
  -Pkotlin.compiler.execution.strategy=in-process \
  -p tests/media/windows-client/kotlin clean test
```

`java -version`、`bash ./gradlew --no-daemon --console=plain --version`也均退出0；完整argv、cwd、起止时间和退出码见artifact内commands.json。

| 正式测试类 | 实际XML方法 | 结果 |
|---|---|---|
| `DesktopInputMapperTest` | `legacyMapperPreservesUnicodeChunksAndFinalRelease` | passed，0.012s |
| `DesktopInputMapperTest` | `resumedEpochAllowsHeldKeyAndDropsPausedKey` | passed，0.328s |
| `DesktopInputQueueTest` | `drainAndReleaseClosesEnqueueWithoutPriorStopCall` | passed，0.002s |
| `DesktopInputQueueTest` | `failedSendStillReleasesOriginalTargetOnDrain` | passed，0.003s |
| `DesktopInputQueueTest` | `legacyQueueKeepsCoalescingBatchLimitAndFinalRelease` | passed，0.004s |
| `DesktopInputQueueTest` | `pauseWaitsForInFlightBatchAndRejectsAlreadyQueuedInput` | passed，0.007s |
| `DesktopInputQueueTest` | `queuedInputCannotCrossPauseAndResumeAndFreshBatchSurvives` | passed，0.086s |
| `DesktopInputQueueTest` | `queuedReleaseAllCannotCrossEpochButStopStillReleases` | passed，0.005s |
| `DesktopInputQueueTest` | `retiredTargetDropsPendingInputWithoutReportingFailure` | passed，0.002s |
| `DesktopInputQueueTest` | `stopDuringPauseReleasesWithoutReopeningRetiredInput` | passed，0.002s |

两份XML摘要：

| XML类 | tests / failures / errors / skipped | SHA-256 |
|---|---|---|
| `DesktopInputQueueTest` | 8 / 0 / 0 / 0 | `fe58da356a532e1baae59241d31594749fdb8a23206c6713ee82fd5e26cb2d7e` |
| `DesktopInputMapperTest` | 2 / 0 / 0 / 0 | `bc3915b7213177830a4e6b5826e91368aa7c659f267e2620d8c42507aeee9a7c` |

## 原artifact、完整日志及完整性

- [本次原artifact 15556338881](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46780826226/artifacts/15556338881)，API/本地ZIP均 **22434 bytes**；SHA-256 `452a871862150b30d36e713177d78e6ec51f5dd610fa6de38fdb3c18d0f71602`，API digest完全一致，全部ZIP成员CRC通过。
- 本地原ZIP：[artifact.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-91e745f0/scratch/run-46780826226-attempt-1/artifact.zip>)；API、成员CRC、源blob和下载后复核见[verified.json](<C:/Users/HEI/.fastctx/world/conversations/codex-91e745f0/scratch/run-46780826226-attempt-1/verified.json>)。
- artifact保留完整命令日志、实际源清单/源码记录、两份原XML及HTML报告；JSON报告内嵌全部成员CRC、文件SHA-256和实际方法。

| 完整日志 | 字节 | SHA-256 |
|---|---|---|
| [java-version.log](<C:/Users/HEI/.fastctx/world/conversations/codex-91e745f0/scratch/run-46780826226-attempt-1/artifact/java-version.log>) | 205 | `8a710a5f14701a0b8dd97ae64ae9e2e7951078fe036190b0b59d37a51fb9ef7c` |
| [gradle-version.log](<C:/Users/HEI/.fastctx/world/conversations/codex-91e745f0/scratch/run-46780826226-attempt-1/artifact/gradle-version.log>) | 1099 | `dd64b15e9782ca049721bb63e8312e9503d10ea3e89c8828621c661c82d0e1b1` |
| [gradle-test.log](<C:/Users/HEI/.fastctx/world/conversations/codex-91e745f0/scratch/run-46780826226-attempt-1/artifact/gradle-test.log>) | 4857 | `b694f0565baebf9aafd392877f4eb1dcf252999941e0f39ccd28b57aa3550e3e` |
| [job.log](<C:/Users/HEI/.fastctx/world/conversations/codex-91e745f0/scratch/run-46780826226-attempt-1/job.log>) | 31330 | `22c17cfffb341c7aa6fb827792f5f80e45be20b497421e96fcabd1fe17379f81` |
| [previous-kotlin-job.log](<C:/Users/HEI/.fastctx/world/conversations/codex-91e745f0/scratch/previous-kotlin-job.log>) | 21470 | `a147f77bc542ca5c5266c8901f22dee67341cb9e99d66e07d5648246a8c74c2d` |

原历史失败：source `08fc7ffb3643e3ffbc1120e6a273dde0402476d3`，run `46779059867` / attempt `1`，job `143113557147`。原264行日志第197行明确为插件BOM下载HTTP429，尚未进入源编译。该失败保持原样归档。

- [原失败artifact 15555657623](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46779059867/artifacts/15555657623)：API/ZIP 10140 bytes，SHA-256 `d522fcde59570e022dc65f5d2bf168679c27f447929c8ab5c233ad10793d3aa4`，API digest及全部CRC通过。
- 原ZIP：[original-artifact.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-91e745f0/scratch/original-artifact.zip>)；核验记录：[original-artifact-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-91e745f0/scratch/original-artifact-verification.json>)。

## 父集成依赖与接线delta

1. 在具备基线真实生产/正式测试的父候选上仅收自身提交 `8c2ddd7581918c5674095db1611ed67b4e7c3e12`，不需要额外公共依赖提交。
2. 原media-control2的kotlin命令仍可保留compileKotlin，会自动使用本次补齐的真实源集。新增desktop-input-kotlin-control2独立执行test，在dev/main相应路径变化时触发。
3. Windows正式打包流程继续执行原95普通＋1条件测试；本次十项是提前发现输入回归的独立任务，不替代完整名单。
4. 无父媒体workflow、source lock/catalog或共享生产文件delta。父集成产生新SHA后，由新workflow形成该候选自己的source/run/attempt证据。

## 完整源码清单与身份

下表为本次实际编译/测试源；构建文件及所有SHA-256另完整保存在同名JSON和artifact/source-records.json。

| 角色 | 仓库路径 | Git blob |
|---|---|---|
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/EnginePort.kt` | `d3e824756e632228fc40de1cc1fc18beeec48e4b` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountControl.kt` | `3b5385a2752ed302f3be4d01b3192a4c445e49c8` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountState.kt` | `5cab35f51f757a194961f6a34c992bbd09113577` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt` | `f6e2b5efa722627c912605c7bc5446280d55dbb8` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/BackendClient.kt` | `6fe1ed6683192cc75c32cfcb324fbed689b1cf7b` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt` | `d9cc5f3cbb3ebb49dbb5c1254398ca6b37cfe624` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt` | `1a61b2a97c7e368dec792aabf02392bce23e8949` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ControlPlaneClient.kt` | `ec85acd087803059b92392b6fa43bb8c7a335cc1` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ControlPlaneModels.kt` | `0ac5cda8cb4a7e9cc37fac9992cac2aa60a2d94e` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ControlSessionStore.kt` | `e5007b7f0eca9274ec297d69bc41a7b5618196c7` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamConfiguration.kt` | `e57a57562c2d6ca3498dd412a9de19a17a6d25de` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamController.kt` | `a727d072506de415b0070bc536a2053b28eb239a` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamInputBarrier.kt` | `540e30d6aa702ce4d9651b8b973311be7a314c08` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamJson.kt` | `f40cf99469a4c6c73eff2af68cedac25072ff322` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamObservation.kt` | `31d6eec7061c41a49ecfc29bde467ee5c98a19b2` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamOptions.kt` | `2b74a9548e0254eb0089d026b26fd09ef90fa14d` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamState.kt` | `468c4ba9d0056b49895499c64ff19da67092730b` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamStatus.kt` | `c6fa2f66a231af911df7fa22fac4474796ede4f7` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/CurrentStreamStatusJson.kt` | `d87b36c6ba27d48be47fbc25e582d16f9ad30a77` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/DeviceLibrary.kt` | `e1b570509bd1a9a39f4d9542fd75051d6f349c3f` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/Devices.kt` | `83ce9563e10ca7ceb1ab0ecad5d736625147901c` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt` | `8508d018fa594b09fa9742a7409d8b23c925c53c` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/Identities.kt` | `84a46667bc37673bcb039d6222fa1f849cf73ddc` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/Latency.kt` | `15441ff28ee393a79d66e1ba6c3e73d6a53cefe0` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaPlatformPort.kt` | `354ffb8f53cf1c3500360407e415e9225728c607` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaState.kt` | `178b4db3494dbbea571083669883dd8aaf9cf0e5` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt` | `76b6baf51866199b228d0a4f54778995c488a510` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/PasswordDisplayResult.kt` | `4d0dbbde7fbb4dbfe48795bc5ab6ee8a6b282323` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/PeerTrustStore.kt` | `8d193446e5c6b4b0a6c21f185d414c3dbfd5932f` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/Preferences.kt` | `ff002205650ac4942f1cf532e798acac036133ac` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/PresentedFrameRate.kt` | `86f55974ffd80272eeea58b2e9e726fbba76737c` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/RouteDiscovery.kt` | `99c07aba1ade51dd000dd96fe755ec119a5858a7` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/Routes.kt` | `17594fa957dc69eb3bcb438b5f064a30c9faa285` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ServerProfiles.kt` | `9b3ff4bde866b7faee149f52bcbe2b9313b36bf4` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/StreamConfiguration.kt` | `cf60eaff30121e8f8c280657bf92e5552ceece1f` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/StreamConfigurationOwner.kt` | `e938977aa0ae5776aac919e1abdb019a6c4d198c` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/StreamConfigurationPolicy.kt` | `783bbf9a8ef7b5e464b35a420e429691481a14bd` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/StreamConfigurationStore.kt` | `ab3ce1f828e38809a0fcf3ef3c9e80e4f8aefc70` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/TailnetApprovalStore.kt` | `b4ca8ce60cf6a061a3ce3291c817e250a398199a` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/TailnetMediaSession.kt` | `a683abe3e2e126feec9c2ab7fc2488400fba47b7` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/TailscaleState.kt` | `2fec8f098e2c876b5a059b5a267eab6a6e61ad18` |
| main | `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/TailscaleStore.kt` | `9ec3d1a889d7c1a5c858c1fd593947bef4b52254` |
| main | `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopImeRequests.kt` | `ab5249136494dc4d8ae633555918f8bec62d0906` |
| main | `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputMapper.kt` | `d1092e7a20d8af5281bc6bc5463c091e130c11aa` |
| main | `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputQueue.kt` | `ff2777473031b1afc5f521a4c9339e93ca197bf8` |
| main | `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopMediaFullscreen.kt` | `06c96d3c05f24c8c8e609d781cff14bda82cbe16` |
| main | `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopMediaLifecycle.kt` | `a3fb7c24d85c5a19932696a21283c1e3a8c4ae3d` |
| main | `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopMediaRegistry.kt` | `1fa7e9d4b5f10a472d30c902b9c23257bdfeecfc` |
| main | `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopMediaView.kt` | `808ea771a421aaa8631a971aaf2f7b0aabd9f596` |
| test | `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputMapperTest.kt` | `554c56f1e3f0952bef091f109b1db038d364af3b` |
| test | `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/client/DesktopInputQueueTest.kt` | `92c8c8c7a8c76337061dea6dcf836238c89c2837` |

本任务验收范围为真实Kotlin生产源码编译与队列/Mapper十项回归。实际平台media、真实视频、完整95＋1流程另验。父仓只新增本MD＋JSON且不提交；W干净，独立分支保持本次通过的精确候选。
