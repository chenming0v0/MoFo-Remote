**326：Android 客户端成功制品独立核验**

固定来源 `16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e` 的 `android-client` 本轮证据核验通过：8类32项instrumentation均实际开始并成功结束，失败、错误、忽略和假设跳过均为0。两轮生产JNI sink各有146帧解码、146帧呈现和191,040音频播放帧；302音量3类10项全部运行。

来源为 [run46718540953 / attempt1 / job142915521512](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46718540953/job/142915521512)、[artifact15529097228](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46718540953/artifacts/15529097228)。复用既有 [326-android-client-164.zip](<C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/326-android-client-164.zip>)，精确长度66,498,667字节，SHA256 `ad7d3c661995b890fdec9d8ac22ea4262cd03584b91e34d431bea64992caff32`；172个ZIP条目唯一且CRC全部通过。没有重新下载该包。

完整job日志：[326-android-client-164.log](<C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/326-android-client-164.log>)，364,242字节，SHA256 `2c6a161c2252b04fddeb7012ef8d55006051d610c3103a7280bebffc497c4e8d`。日志第103/117行确认checkout来源，第3539–3543行确认ZIP摘要、大小和artifact身份；job数字ID由任务指定，本地日志和BUILD-INFO没有该字段。

开始前完整读取任务326、CLOUD-ONLY与302/301/296报告，并先读取原始BUILD-INFO、收集状态、清单和三份设备JSON。方案是固定来源→核验归档/hash→逐case交叉核对→核对播放/音量/XML/APK→只写本报告与配套JSON。初始Oreach checkout已前进至 `4e87e8d8d58503378e53e4d22c9e65d9f629e328`，所有解释所用源码均经 `git show 16424e0...:<path>` 读取。

归档证据根为 `build/media-evidence/android-client/`，以下设备JSON与instrumentation文件均相对该根。原始 `BUILD-INFO.json` 与 `SUMMARY-BUILD-INFO.json` 逐字节相同，SHA256 `2ef3c0fc2481617766e94bc2af86cf63569b2ac4eaad0bbafed243272bc135ac`，source/run/attempt/repository/stage/status全部匹配；生成时刻为 `2026-12-01T19:23:50Z`。

| 核验对象 | 独立结果 |
|---|---|
| `collection-status.json` | instrumentation started=true/result=passed/adb_exit_code=0；安装与logcat清理均0；采集7个设备文件；gate_failures=[]；final_exit_code=0 |
| `collection-manifest.json` | 21项大小与SHA256全部一致，完整覆盖封存前收集文件 |
| `SHA256SUMS` | 24项全部一致，完整覆盖证据目录除清单自身外的文件 |
| `build/media-app-tunnel/SHA256SUMS` | 97项逐文件摘要全部一致 |
| `third_party/media/upstreams.lock.json` | 固定提交字节的SHA256为 `995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09`，与BUILD-INFO一致 |
| `BUILD-INFO.build_script_hashes` | 54份scripts/media文件逐字节hash匹配，文件集合无缺漏；36个upstream revision与同SHA锁文件一致 |

32项状态包与同SHA [cloud_instrumentation.sh类名单](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/tests/media/android-client/cloud_instrumentation.sh#L57)、8份测试源码的方法集合完全对应。每项都有status 1→0，current从1到32；没有-1/-2错误或失败状态，也没有-3/-4忽略/假设失败状态。runner最终 `INSTRUMENTATION_CODE: -1` 是本次正常结束码，结合 `OK (32 tests)`、ADB退出0和logcat终态判定成功。

`instrumentation.stdout.txt` 的全文与完整job日志去掉时间戳后的对应片段一致；运行耗时42.351秒。设备logcat逐项记录32对started/finished，末行为 `32 tests, 0 failed, 0 ignored`。本包没有JUnit测试结果XML，完整case证据保留在配套JSON的 `instrumentation.cases`，包括原始状态行号、logcat行号、设备时间与固定SHA源码位置。

| 实际类名 | 数量 | 已执行覆盖 |
|---|---:|---|
| [AndroidMediaSinkTest](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaSinkTest.kt) | 2 | 真实Surface、H.264解码/呈现、Opus播放、无效codec后重新打开、IDR恢复、Surface销毁和第二次连接 |
| [ClientInputMapperTest](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/ClientInputMapperTest.kt) | 3 | 捕获鼠标SOURCE_MOUSE_RELATIVE的X/Y、触摸板RELATIVE轴和history、失焦释放、letterbox与IME |
| [AndroidMediaViewPointerCaptureTest](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaViewPointerCaptureTest.kt) | 4 | 真实View/Surface上的捕获回调、拒绝/异常、系统取消、按键释放、捏合平移；CaptureDriver为测试替身 |
| [CloudRegistrationDiagnosticsTest](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudRegistrationDiagnosticsTest.kt) | 1 | 两轮begin编号与registration.json持久化编号一致 |
| [CloudUiSearchTest](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/CloudUiSearchTest.kt) | 12 | 假时钟/布局驱动实际查找循环12项，含单预算、停滞反向、迟到结果拒绝和idle配置恢复 |
| [AudioOutputVolumeTest](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/media/client/AudioOutputVolumeTest.kt) | 4 | 真实AudioTrack边界、同一track/系统音量不变、非法值和平台错误、cleanup断开引用 |
| [ClientPlaybackVolumeTest](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/ClientPlaybackVolumeTest.kt) | 5 | 生产Kotlin owner与真实AudioTrack：启用门槛、观看/控制、授权目标、停止重连和迟到owner；授权判定为夹具 |
| [SessionVolumeNativeSinkTest](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/SessionVolumeNativeSinkTest.kt) | 1 | 生产JNI与AudioTrack，2轮0/37/100播放头增长、默认100、旧owner失效、关闭和错误计数断言 |

以下按真实执行顺序列出32项case，全部终态为成功；完整包名和逐项来源位置见配套JSON。

| # | 类 | 实际方法名 |
|---:|---|---|
| 1 | `AndroidMediaSinkTest` | `unavailableCodecDoesNotHoldSurfaceOrBlockNextConnection` |
| 2 | `AndroidMediaSinkTest` | `realSurfaceOpusRecoveryAndSecondConnection` |
| 3 | `ClientInputMapperTest` | `capturedMouseUsesRelativeAxesAndCaptureLossReleasesHeldKeys` |
| 4 | `ClientInputMapperTest` | `capturedTouchpadUsesRelativeAxesAndPreservesBatchedMotion` |
| 5 | `ClientInputMapperTest` | `letterboxMouseFallbackFocusAndIme` |
| 6 | `AndroidMediaViewPointerCaptureTest` | `captureCallbackFocusLossAndSystemCancelReleasePressedInput` |
| 7 | `AndroidMediaViewPointerCaptureTest` | `deniedAndThrowingCaptureRequestsStayClosedAndReleaseInput` |
| 8 | `AndroidMediaViewPointerCaptureTest` | `pinchPansAndMapsNextClickWithoutReplacingTheMediaSurface` |
| 9 | `AndroidMediaViewPointerCaptureTest` | `capturedPointerCancelExitsCaptureAndReleasesAll` |
| 10 | `CloudRegistrationDiagnosticsTest` | `beginReturnsThePersistedAttemptForEachRound` |
| 11 | `CloudUiSearchTest` | `invalidOrIncompleteContainerCannotProduceGestures` |
| 12 | `CloudUiSearchTest` | `aLateProbeIsRejectedAndNeverStartsAnotherCall` |
| 13 | `CloudUiSearchTest` | `disabledTargetCannotPass` |
| 14 | `CloudUiSearchTest` | `smallRemainingBudgetDoesNotStartAGesture` |
| 15 | `CloudUiSearchTest` | `keepsSearchingForwardPastHalfTheBudgetWhileContentChanges` |
| 16 | `CloudUiSearchTest` | `zeroBudgetAndDialogSearchNeverScroll` |
| 17 | `CloudUiSearchTest` | `idleConfigurationIsRestoredOnSuccessAndFailure` |
| 18 | `CloudUiSearchTest` | `findsATargetAboveTheStartingViewportAfterConfirmingTheEnd` |
| 19 | `CloudUiSearchTest` | `stationaryPageTriesBothLanesThenBothDirectionsAndStops` |
| 20 | `CloudUiSearchTest` | `reacquiresAStaleContainerBeforeContinuing` |
| 21 | `CloudUiSearchTest` | `waitsForEnabledTargetWithoutScrollingItAway` |
| 22 | `CloudUiSearchTest` | `consumesAnInitialHitIncludingTheExactDeadline` |
| 23 | `AudioOutputVolumeTest` | `invalidPercentPreservesSuccessfulVolumeAndDoesNotNotify` |
| 24 | `AudioOutputVolumeTest` | `boundariesApplyToSameTrackAndLeaveSystemVolumeUnchanged` |
| 25 | `AudioOutputVolumeTest` | `frameworkErrorDoesNotCommitRequestedVolume` |
| 26 | `AudioOutputVolumeTest` | `cleanupClearsClaimEvenWithoutAudioSetup` |
| 27 | `ClientPlaybackVolumeTest` | `targetAuthorizationAndRevocationRejectWithoutChangingTrack` |
| 28 | `ClientPlaybackVolumeTest` | `stopReconnectAndLateOldCallbacksCannotChangeNewOwner` |
| 29 | `ClientPlaybackVolumeTest` | `controlAndWatchBothApplyAndReadBackLocalVolume` |
| 30 | `ClientPlaybackVolumeTest` | `stopBeforeNativeCreationDoesNotClaimNextSession` |
| 31 | `ClientPlaybackVolumeTest` | `setupAndStreamingAreBothRequiredAndHostNeverPublishes` |
| 32 | `SessionVolumeNativeSinkTest` | `nativeOwnerVolumeKeepsOpusPlaybackAndResetsAfterReconnect` |

两份sink JSON的原始值如下。实际设备为API34 / x86_64，decoder为 `c2.android.avc.decoder`，音频来源为 `remote_opus`。

| 原始字段 | sink-0.json | sink-1.json |
|---|---:|---:|
| 顶层 decoded / presented | 146 / 146 | 146 / 146 |
| 顶层 audio_played_frames | 191040 | 191040 |
| 顶层 idr_requests / last_pts_us | 1 / 10866658 | 1 / 10866658 |
| statistics frames_received | 138 | 151 |
| statistics frames_decoded / frames_presented | 133 / 133 | 145 / 145 |
| statistics last_presented_pts_us | 10433329 | 10833325 |
| statistics last_presented_monotonic_us | 68193687 | 79689555 |
| statistics audio_packets_received | 199 | 199 |
| statistics audio_frames_decoded / audio_frames_played | 191040 / 191040 | 191040 / 191040 |
| statistics video_packets_dropped | 1 | 1 |
| statistics oversize_datagrams / video_queue_age_us / audio_frames_captured | 0 / 0 / 0 | 0 / 0 / 0 |

顶层计数来自实时FRAME_DECODED/FRAME_PRESENTED/AUDIO_PLAYED事件；嵌套statistics返回最近缓存的STATISTICS事件JSON（[fixture_jni.cpp:31](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/tests/media/android-client/fixture_jni.cpp#L31)、[stats/缓存读取](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/tests/media/android-client/fixture_jni.cpp#L101)）。因此146/146与133/133、145/145属于不同采样口径；报告保留各自原值。视频drop=1伴随测试主动提交无效包并检查IDR恢复的流程，不能把本轮描述成零丢包。

同一成功的 [AndroidMediaSinkTest](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/AndroidMediaSinkTest.kt#L199) 还断言真实PixelCopy前后画面变化、IDR后恢复呈现、sink错误计数0、Activity重建/Surface销毁后停止呈现及close返回0。两轮共4张PNG均纳入清单校验。夹具配置为H.264、1280×720、30fps与Opus 48kHz双声道、每包960采样帧；30fps是输入配置，没有120FPS实测结论。

`device-media-evidence/session-volume.json` 的source为 `production_jni_audio_track`，sdk=34。六条原始采样的confirmed均等于请求百分比，增量由原始播放头相减计算：

| pass | percent / confirmed | played_before | played_after | 增量 |
|---:|---:|---:|---:|---:|
| 0 | 0 / 0 | 0 | 15232 | 15232 |
| 0 | 37 / 37 | 15232 | 34816 | 19584 |
| 0 | 100 / 100 | 34816 | 54400 | 19584 |
| 1 | 0 / 0 | 0 | 15232 | 15232 |
| 1 | 37 / 37 | 15232 | 34816 | 19584 |
| 1 | 100 / 100 | 34816 | 54400 | 19584 |

两轮都从播放头0开始，静音0%、37%、100%期间持续推进至54,400。默认值和释放终态没有单独序列化进该JSON；它们由实际成功的 [SessionVolumeNativeSinkTest:64](https://github.com/chenming0v0/Chenova-Oreach/blob/16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/client/SessionVolumeNativeSinkTest.kt#L64) 确认：每轮open前volume=-1，open后默认100，每档sink errors=0；最后活动值100，close返回0，session.close后volume=-1。第二轮还验证前一owner保持-1且setVolume抛出IllegalStateException。JSON在两轮关闭断言通过后写出。

302的AudioOutputVolumeTest还实际检查0/1/37/99/100边界、同一AudioTrack、系统STREAM_MUSIC音量不变、非法百分比不回填以及真实平台ERROR_INVALID_OPERATION；ClientPlaybackVolumeTest覆盖停止、重连、迟到回调和观看/控制。其授权函数为测试夹具，Rust活授权与AndroidMediaPort完整用户路径仍由双端用例承担。

`build/media-app-logs/AndroidManifest.xml` 已用Python XML解析：包名 `io.github.chenming0v0.oreach.control2.debug`，minSdk=24，targetSdk=37，compileSdk=37，DecoderInitializationProvider存在且exported=false。API24/37是清单中的兼容/构建声明，本轮运行证据只覆盖API34/x86_64。

归档两份APK均按ZIP读取并通过全部内部CRC；app含9个x86_64原生库，test含1个。两份APK的实际摘要如下：

| APK归档路径 | 字节数 | 本次计算SHA256 |
|---|---:|---|
| `androidApp/build/outputs/apk/debug/androidApp-debug.apk` | 73062705 | `949b77572281b9d38ea30bcad4ae4d5d635b3cb87f3e7faa5c264d05d94cd3b1` |
| `androidApp/build/outputs/apk/androidTest/debug/androidApp-debug-androidTest.apk` | 5539670 | `468de423287db61663fe7fd638c413fdc21bf1819a0f360b8ab9423e3c0c6257` |

producer没有单独列出APK或原生库hash的清单；本次计算的hash由已与上传日志一致的外层ZIP摘要绑定。下列10个APK内库与归档 `build/media-app-logs/apk-audit/app/` 或 `tests/` 的对应副本全部hash相同，ELF头均为64位x86_64：

| 库（归属） | 字节数 | APK条目与审计副本共同SHA256 |
|---|---:|---|
| `libandroidx.graphics.path.so`（app） | 10760 | `4e56c996f13670e70082658de7880c4020eabf4f25e43387f88ed78a713fc9f0` |
| `libc++_shared.so`（app） | 1229808 | `2e855857f80819737d25a663109fedf816a5e996a85423166806014a06593256` |
| `libjnidispatch.so`（app） | 116904 | `288eafff19a70e833498201071c3d724f03f32ee8ff64a14fca50b57d975db70` |
| `liboreach_android_host.so`（app） | 8502056 | `9117181bb3b410d0487d00d48dbf3e0cc4540525a8cb68f5cabb5ceda9a765fa` |
| `liboreach_android_media.so`（app） | 290408 | `e798432bc48fd1353b657ac4da28de120f0892cc1706344662fdfa63a37b5bcc` |
| `liboreach_app_registry.so`（app） | 255272 | `7d430374be958309769cd605fea06217427a3917542ed19f53b9fbdd25f8c849` |
| `liboreach_engine.so`（app） | 9053224 | `2763f3fb3af584f9118be8e6317778f544f0ff9b99cfb8565ddd042b4fd10d17` |
| `liboreach_media_client.so`（app） | 7328192 | `a8a824db39c6f0fdac67e4ffcc85830d45f0b8913a977baba65d3480ea2a798e` |
| `liboreach_tsnet.so`（app） | 22884360 | `7d86a44e5edd2522f5062d1685f1385e666212ec65809d3fc20428cdbf021243` |
| `liboreach_android_media_test.so`（tests） | 41168 | `1d9c58833c4f31fbb778f4a7ec4074ec50277a628246011dbd13b60e672b1eef` |

本轮可确认Android客户端独立instrumentation及上述设备播放、音量断言通过。CloudRegistrationDiagnosticsTest确认诊断编号持久化，CloudUiSearchTest确认查找策略；二者没有真实双端注册或host监听按钮定位结论。302的SessionVolumeUserPathTest与312双端场景不在本job类名单内。原始BUILD-INFO仍为 `media_e2e=not-run`、`application_integration=pending`，完整host-pair未由这份制品验收。

临时核验脚本：[verify_326_evidence.py](<C:/Users/HEI/.fastctx/world/conversations/codex-f7fd528e/scratch/verify_326_evidence.py>)；352项文件、hash、状态包、源码方法集合和设备数据检查全部通过。报告生成脚本：[write_326_reports.py](<C:/Users/HEI/.fastctx/world/conversations/codex-f7fd528e/scratch/write_326_reports.py>)。方案与原始结构化校验结果分别保存在 [326-plan.md](<C:/Users/HEI/.fastctx/world/conversations/codex-f7fd528e/scratch/326-plan.md>)、[326-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-f7fd528e/scratch/326-verification.json>)。

仅写父仓 [326-android-client-success.md](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/326-android-client-success.md>) 与 [326-android-client-success.json](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/326-android-client-success.json>)，均为UTF-8/LF；临时脚本及提取文本保存在本会话scratch。本机只进行了静态文件/归档/hash/XML/log解析与只读Git操作，没有执行APK/EXE/Java、编译或媒体，没有派生/联系代理、提交、推送或dispatch，也未开展Windows B帧调查。

父仓和Oreach的Git index字节摘要均与本任务核验前基线一致。
