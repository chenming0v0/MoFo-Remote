# 382：修正后端 pin 后 Android 双端与 ABI 精确云端证据

执行 owner：codex-b727c1bc。任务为只读取证，父仓写集仅本报告及同名 JSON；临时脚本、原始下载、日志和固定源码快照放在 `C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382`。本报告先记录方案再进行证据复验，文件使用 UTF-8/LF，限定报告路径的初始 diff 检查通过。

固定来源为 `chenming0v0/Chenova-Oreach@71a4df200c0598da40a419c9f1cc0418111d10b6`、media run `46735646567`、attempt `1`。源码已通过本地 Git 对象 `git archive` 导出到独立 scratch/source，后续依据该快照，不能用当前 dev 替换。只读原型为 `C:/Users/HEI/Desktop/MoFo-Remote(3)`。

已读取任务 382、CLOUD-ONLY、335/358 报告、354/321/328 任务及 321/328 报告。父仓没有 354 独立报告，354 原始状态及定向重跑限制记录在 `control2/tasks/354-android-abi-emulator-retry.md`，据此保留旧 fdd 的模拟器 ZIP 环境失败，不把本轮实际成功混写成旧轮通过。

固定源码当前逻辑已确认：workflow 的 ABI job 下载同 run/attempt 的 x86_64 NDK 包，验证来源后在 API34 AVD 推送并执行 host-abi-smoke 与 protocol-abi；host 未准备句柄 ABI 不等于 MediaProjection 媒体链。双端 job 先验证同批 APK 与固定 Onexus `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe`，顺序冷启动并经过设备就绪门禁，再执行 8 轮原场景、3 轮音量与 2 轮系统 PiP，共 13 轮；suite 必须精确名单、零退出码、原始 instrumentation、来源/归档/媒体证据一致。PiP owner 的 13 项和单端 46 项不能替代这些系统轮次。

实施方案：

1. 保存 GitHub API 的 run/head/attempt、job 步骤与 artifact 元数据。只按已核定的 artifact ID 下载，核对 API digest、字节数、ZIP CRC、SHA256SUMS、source/run/attempt、构建脚本与源锁。
2. 独立核验 ABI 的实际 AVD 属性、push 及执行日志、host/protocol 可执行文件和 DSO 来源；核对 NDK 完整包、两 APK 及原生库的 hash/ELF/副本一致性。
3. 核对本轮单端原始 instrumentation 的精确用例、0skip、解码/呈现/音频/音量实际计数，单独标明覆盖范围。
4. 对双端保存首个失败、已完成阶段、原始诊断及可见截图；以固定源码复现拒绝门槛，逐项报告 13 轮与批准、consent/VD、播放/输入/后台/返回/取消/stop/对端拒绝/退出清理状态。
5. 编写临时 Python 文件/hash/归档与内存反例脚本，保持原证据不变；只报告实际可触发且影响本次结果的问题。给主代理最小修复建议，不改 374 的文件。
6. 输出同名 JSON 和完整报告，列 run/job/artifact/ZIP digest/来源、计数、脚本路径、根因和仍待新 SHA 执行项。父仓不提交，不派生或联系代理，不 push/dispatch/cancel。

2026-12-01T21:31:18Z 首次 API 核验：run 已 completed/failure；ABI job `142997360385` success；client job `142997359764` success；host-pair job `143004862900` failure，失败步骤为 15「Run real Android host and client system tests on two AVDs」。Onexus pin 校验、构建和临时服务注册步骤均 success。终态已返回，无需轮询；若出现仍运行状态，查询间隔至少三分钟。

所有本机操作限定 Git/文件/静态解析/Python 文件归档 hash 和远端证据下载，遵守 CLOUD-ONLY。以下为完整实证结果。

<!-- FINAL-382 -->

本轮结论：**ABI 真实 AVD 执行通过；单端 10 类 46 项通过且 0 skip；双端在 host 冷启动就绪采样失败，13 轮均未开始，完整 Android gate 未通过。** 双端产物另有一份退出日志在封存后追加导致内部摘要失配，已保留原件并复现。任务取证交付完成，不等待下一 SHA。

运行来源：[media run 46735646567](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567)，attempt 1，`71a4df200c0598da40a419c9f1cc0418111d10b6`，push 触发；UTC 2026-12-01T20:15:31Z 创建、2026-12-01T21:30:01Z 终态 failure。API 原件、完整 job 步骤与摘要见同名 JSON。首次查询已终态，本任务没有轮询。

| Job | UTC 开始 → 完成 | 结果 |
|---|---|---|
| [android-dependencies (x86_64) / 142981817326](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/job/142981817326) | 2026-12-01T20:50:20Z → 2026-12-01T21:13:22Z | success |
| [android-dependencies (arm64-v8a) / 142981817348](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/job/142981817348) | 2026-12-01T20:50:06Z → 2026-12-01T20:58:02Z | success |
| [android-abi / 142997360385](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/job/142997360385) | 2026-12-01T21:13:51Z → 2026-12-01T21:16:04Z | success |
| [android-client / 142997359764](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/job/142997359764) | 2026-12-01T21:13:49Z → 2026-12-01T21:24:38Z | success |
| [android-host-pair / 143004862900](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/job/143004862900) | 2026-12-01T21:24:41Z → 2026-12-01T21:29:26Z | failure |
| [windows-native / 142981587608](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/job/142981587608) | 2026-12-01T20:49:45Z → 2026-12-01T21:26:10Z | success |
| [sources-and-sunshine / windows-sunshine / 142983335085](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/job/142983335085) | 2026-12-01T20:52:22Z → 2026-12-01T21:16:55Z | success |
| [interactive / 143005871336](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/job/143005871336) | 2026-12-01T21:26:12Z → 2026-12-01T21:29:51Z | failure |
| [windows-media-gate / 143008316610](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/job/143008316610) | 2026-12-01T21:29:54Z → 2026-12-01T21:30:00Z | failure |

Windows 两个构建任务成功属于 API 状态背景；interactive 与 windows-media-gate 为 failure，本报告没有对其媒体产物另作验收。

本次下载均使用已核定的精确 artifact ID。以下四个外层 ZIP 的 API digest、大小与全部 CRC 均一致：

| Artifact | Job | 字节数 / ZIP 条目 | SHA-256 |
|---|---|---|---|
| [media-android-abi-46735646567-1 / 15540781198](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/artifacts/15540781198) | 142997360385 | 17085 / 14 | `acfb80544085abcc4a94b041c7cd9076fbf5e2518107c331f9809c7cd792294d` |
| [media-android-client-46735646567-1 / 15541152273](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/artifacts/15541152273) | 142997359764 | 66673745 / 172 | `3b30e050dcf08f34d9514d02df5bcca360635e207fd5bc8aa0607f273abe3186` |
| [media-android-host-pair-46735646567-1 / 15542551010](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/artifacts/15542551010) | 143004862900 | 149061 / 163 | `888bc5e960ffac71961cc1131a78fe8f37193039f5281467efbd41678ccc218c` |
| [media-ndk-x86_64-46735646567-1 / 15541900050](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46735646567/artifacts/15541900050) | 142981817326 | 550636195 / 1 | `e3ea14e77578df8c78dc908cad8af8c0519ddad98d30a26d16bbc1426b57195b` |

原始 ZIP 位于 [scratch/382/archives](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/archives>)；本轮原始日志位于 [scratch/382/logs](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/logs>)。所有文件路径和完整摘要在 JSON 中逐一保存。

对应来源核验已闭合：

- 固定 Git 对象导出的源码快照：`source-71a4df2.tar`，SHA-256 `badb01ab8a1847d7714dab2ed2fed048a4ca53cb5efe2a59ce555625426e0d7a`。
- NDK 内层 `media-release-x86_64-complete.zip`：550636015 字节，SHA-256 `50f2e08553e5f708e6f8a42972f67e4f2d797501784df3863128c684e0945f4b`；11338 条目 CRC 全通过，根清单 11335 项、prefix 清单 9111 项、corresponding-source 清单 3 项摘要均通过。
- 对应源码 `corresponding-source/media-sources.zip`：496932731 字节，SHA-256 `976f573a8ba8e2571bb74cc034b6240c16dddb6eaabe0b538eeb3f36fa3834d1`；124946 条目 CRC 全通过，124945 项文件清单、122146 项 upstream ledger、1715 项 prepared ledger 全部核验，1000 个归档 Oreach 文件与固定 Git 快照逐字节摘要相同。
- 来源锁 `third_party/media/upstreams.lock.json`：`995beb85718def57e00c4470661a41dce79e596988580513337387caf18e0f09`，36 个 upstream revision、57 个构建脚本摘要与固定提交一致。NDK、ABI、client、pair 的 BUILD-INFO 绑定同一 source/run/attempt。
- ABI/client 原始下载日志均明确选择 NDK artifact `15541900050`，且下载 digest 与本次取得的 ZIP 完全相同；NDK 原始上传日志也匹配该 ID 和 digest。独立 source-license artifact 仅保留 API 元数据，本次实际核验的是 NDK 内嵌的对应源码归档。

| 二进制 / 包 | 字节数 | SHA-256 |
|---|---|---|
| app APK | 73095545 | `313ccaf0e6c76290155af1e56cb043b25e53f8265857c521869d129dee948e0f` |
| tests APK | 5588822 | `083212e493d037a6d3a1e1026f79ffe092e4366b3deb7e4b4ba43c9d7b87fb71` |
| NDK `host-abi-smoke` | 9592 | `81cba7836b2e2903bba96cf48b08cb52b1403c93c17aa42b15d1cf54918fda81` |
| NDK `protocol-abi` | 15208 | `42113d67fa87c385de8615167e12d3875a5bbc369262fe034d25462ee0b99a8a` |
| NDK `liboreach_android_host.so` | 55514064 | `8fa8237f27fa1a3a77f40020437278b0b5833c17031376747cb8fc0b933127aa` |
| NDK `liboreach_media_client.so` | 19114024 | `16d0a26b792d9312a10a853d76a4101c1fd9aefc1ee7fd15580e73b11beb05ee` |
| NDK `libc++_shared.so` | 8808664 | `e4cd73c8a3607269f3be58d15c21f78bff112e27f9398d6261e5f965668f8746` |
| NDK `liboreach_android_media.so` | 1514952 | `b449dca352764439e6dca0e87ade0b809159c1f3202d9fed47a01110148fa2ad` |
| NDK `test-jni/liboreach_android_media_test.so` | 352584 | `2224d50a9452c42ec98a424c1cc0172a6bba3c9499bec794259ff8350ad8689b` |

两 APK 内 CRC、10 个原生库的 ELF64/x86_64 头及 apk-audit 副本 hash 全部通过。APK 中五个 NDK 库经过去除调试信息后全文件摘要不同；逐节解析确认它们所有 SHF_ALLOC section 的名称、类型、flags、地址、大小、内容摘要与 GNU build ID 均一致。四个应用媒体库及一个测试 JNI 库的双份完整 hash 已写入 JSON。测试 APK 的媒体夹具字节也与该 NDK 包一致。双端 `apk-SHA256SUMS` 和 build-info 记录的两 APK hash 与本次实物完全相同。

ABI 实际阶段和边界：API34 / x86_64 / Google APIs AVD，fingerprint `google/sdk_gphone64_x86_64/emu64xa:14/UE1A.230829.050/12077443:userdebug/dev-keys`。原始日志与归档确认五个文件推送成功且字节数匹配 NDK；随后真实执行 `host-abi-smoke liboreach_android_host.so` 与 `protocol-abi --abi`，job 步骤 7/8 均 success。

- Host 真实 DSO 完成 symbol 加载、未准备能力查询、非法参数拒绝、3 轮 create/snapshot/interrupt/stop/destroy 与 stale handle 检查。
- Protocol 真实 ABI create/start 状态拒绝/stop/destroy/stale destroy 通过；布局值 bytes=24、error=56、video_frame=104、audio_packet=80、event=104、frame_bytes_offset=40，`abi_calls=true`。
- `abi-result.json` 明确 `host_unprepared_abi=true`、`protocol_abi=true`、`media_projection=not-run`、`media_e2e=not-run`。这是本轮实际 x86_64 ABI 成功，替代 354 的旧 fdd ZIP 安装失败作为新候选证据；arm64-v8a 仅有本轮构建 success 的 API 记录，本轮没有 arm64 AVD ABI 运行。
- ABI artifact 的 13 项 SHA256SUMS 全匹配；设备端没有另存二进制 digest，来源链依据同批 NDK 下载摘要、stage 校验、精确 push 文件/长度和实际执行日志。

本轮客户端 instrumentation 共 50.424 秒。原始状态码恰好 46 个开始（1）与 46 个通过（0），最终 `OK (46 tests)` / `INSTRUMENTATION_CODE: -1`；logcat 92 条逐项开始/结束与固定源码方法集合一致，失败、错误、忽略、assumption skip 均为 0。10 类名单如下；46 个完整方法名及源码/日志行号保存在 JSON 的 `android_client.instrumentation.cases`。

| 测试类 | 实际通过数 |
|---|---|
| `AndroidMediaSinkTest` | 2 |
| `ClientInputMapperTest` | 3 |
| `AndroidMediaViewPointerCaptureTest` | 4 |
| `CloudRegistrationDiagnosticsTest` | 1 |
| `CloudUiSearchTest` | 12 |
| `AudioOutputVolumeTest` | 4 |
| `ClientPlaybackVolumeTest` | 5 |
| `SessionVolumeNativeSinkTest` | 1 |
| `AndroidPipOwnerTest` | 13 |
| `AndroidPipAvailabilityTest` | 1 |

两个实际 sink 轮次均使用生产 JNI、MediaCodec `c2.android.avc.decoder`、Surface 呈现与 Opus/AudioTrack。以下保留两类采样口径原值：

| 轮次 | fixture 解码 / 呈现 | native statistics 解码 / 呈现 | 音频解码 / 实际播放帧 | 接收视频帧 / 音频包 | IDR 请求 |
|---|---|---|---|---|---|
| 0 | 146 / 146 | 144 / 144 | 191040 / 189120 | 150 / 199 | 1 |
| 1 | 146 / 146 | 144 / 144 | 191040 / 189120 | 150 / 199 | 1 |

每轮 `audio_frames_captured=0`、`encoder_name=null`，没有双端编码计数。测试提交 H.264 夹具并实际检查 PixelCopy 画面变化、损坏帧后的 IDR 恢复、Surface 销毁后停止呈现与下一轮重连；这些是单端 sink 功能证据。

| 音量轮次 | 请求 / 回填 | 播放头前 → 后 |
|---|---|---|
| 0 | 0 / 0 | 0 → 16320 |
| 0 | 37 / 37 | 16320 → 35904 |
| 0 | 100 / 100 | 35904 → 55488 |
| 1 | 0 / 0 | 0 → 15232 |
| 1 | 37 / 37 | 15232 → 34816 |
| 1 | 100 / 100 | 34816 → 54400 |

两轮 0/37/100 均回填且播放头增长；同源码实际通过的方法还断言打开默认 100、关闭后 -1、旧 owner 拒绝和 close=0。客户端归档 24 项证据摘要、21 项 collection manifest、97 项 tunnel 摘要全部通过。单端 owner 13 项不作为系统 PiP 进入/恢复/关闭证据。

双端已完成的阶段：同批 APK 检查 → Onexus pin `012538b12decc6b16ce09b2f1e9fbf7b61c7edfe` 检查 → committed lock 构建 → 临时 HTTPS 健康与注册 → SDK/API34 image/KVM → 创建两台 AVD 定义 → 启动 host PID 7617 → host boot preflight。Onexus `source_contract/pin_lock_verified/checkout_verified/health_check/account_registration` 均通过。

最早实际失败在 host 的第 69 条命令：`uiautomator dump --compressed` 返回码 0，但 stderr 为 `ERROR: null root node returned by UiTestAutomationBridge.`。第 70 条 `adb exec-out cat` 也返回 0，stdout 是 104 字节 `cat: ... No such file or directory`。固定 helper 直接将其送进 `ET.fromstring`，得到 `ParseError: syntax error: line 1, column 0`。结果在 360 秒总预算内仅经过 44.425 秒便以 `invalid_diagnostic:ParseError` 退出。

定位：[scripts/media/android_device_readiness.py:72](https://github.com/chenming0v0/Chenova-Oreach/blob/71a4df200c0598da40a419c9f1cc0418111d10b6/scripts/media/android_device_readiness.py#L72) 的 snapshot；[scripts/media/android_device_readiness.py:86](https://github.com/chenming0v0/Chenova-Oreach/blob/71a4df200c0598da40a419c9f1cc0418111d10b6/scripts/media/android_device_readiness.py#L86) 的 dump/read；[scripts/media/android_device_readiness.py:91](https://github.com/chenming0v0/Chenova-Oreach/blob/71a4df200c0598da40a419c9f1cc0418111d10b6/scripts/media/android_device_readiness.py#L91) 的 diagnose；[scripts/media/android_device_readiness_diagnostics.py:75](https://github.com/chenming0v0/Chenova-Oreach/blob/71a4df200c0598da40a419c9f1cc0418111d10b6/scripts/media/android_device_readiness_diagnostics.py#L75) 的 XML 解析；[scripts/media/android_device_readiness.py:194](https://github.com/chenming0v0/Chenova-Oreach/blob/71a4df200c0598da40a419c9f1cc0418111d10b6/scripts/media/android_device_readiness.py#L194) 的立即失败返回。workflow [.github/workflows/media-control2.yml:1072](https://github.com/chenming0v0/Chenova-Oreach/blob/71a4df200c0598da40a419c9f1cc0418111d10b6/.github/workflows/media-control2.yml#L1072) 在 host readiness 成功后才启动 client。

证据表明这次处于初次开机界面过渡：`sys.boot_completed=1`，前置 window 是 `mCurrentFocus=null`、focused app 为 Google SDK setup，采集后已是 NexusLauncherActivity；两份过滤 logcat 均为空，未记录 ANR/崩溃；截图为 1080×1920 黑屏。不能据此断言稍等一定会 ready，也没有依据沿用 335 的 Launcher/GMS ANR 根因。

原始截图：[0068-screenshot.stdout.png](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/evidence/15542551010/readiness/boot-host/0068-screenshot.stdout.png>)，SHA-256 `4afb293f262964138b1d2e2a08733ad4d4216150e508b9f62e4610e47e0cb930`。原始 [dump stderr](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/evidence/15542551010/readiness/boot-host/0069-ui-dump.stderr.txt>)、[被误当作 XML 的输出](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/evidence/15542551010/readiness/boot-host/0070-ui.stdout.xml>)、[73 条原始命令记录](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/evidence/15542551010/readiness/boot-host/commands.json>)、[readiness 终态](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/evidence/15542551010/readiness/boot-host/result.json>) 均保留。

客户端 AVD 尚未启动；双端 APK 安装、身份 instrumentation、批准、MediaProjection/VirtualDisplay、音频/视频/输入和 PiP 均未进入。没有 scenario-exit-codes.tsv、suite-status.json、任何配对 instrumentation 或 host/client-files.tar。13 轮精确名单与本轮状态如下：

| # | 既定用例 | audio | 本轮状态 |
|---|---|---|---|
| 1 | `realThirtySecondCaptureAndInputThenRestart` | false | 未开始 |
| 2 | `realThirtySecondCaptureAndInputThenRestart` | true | 未开始 |
| 3 | `consentStopAndRotation` | false | 未开始 |
| 4 | `frameworkProjectionStopRevokesAndReleasesOwner` | false | 未开始 |
| 5 | `deniedConsentNeverBecomesReady` | false | 未开始 |
| 6 | `cancelPermissionWaitRejectsOldSession` | false | 未开始 |
| 7 | `consumedApi34ConsentCannotCreateAnotherDisplay` | false | 未开始 |
| 8 | `formalPhoneAppCaptureInputAndRestart` | false | 未开始 |
| 9 | `realSessionVolumeControl` | true | 未开始 |
| 10 | `realSessionVolumeViewOnly` | true | 未开始 |
| 11 | `realSessionVolumeNoAudio` | false | 未开始 |
| 12 | `realSystemPipControl` | true | 未开始 |
| 13 | `realSystemPipWatch` | true | 未开始 |

实际启动/完成/通过均为 0/13。双端 JUnit skip 数没有产生，不能表述为“13 轮 0skip 通过”；双端 consent/VD 唯一性、真实编码/呈现/音频、播放/音量/输入、后台/返回/取消/stop/对端拒绝、系统 PiP 同 Surface 及关闭回收均待验。缺失的媒体计数在 JSON 记为 null，避免把未运行写成测得的零。

退出清理也按实际证据区分：Onexus 的 `cleanup_status=passed`、`service_process_stopped=true`、`private_temp_removed=true`，secret audit 为 passed、残留秘密与禁止私有文件均为 0。业务媒体 48751/48752 转发与 PiP DNAT 未配置。host emulator trap 已发停止信号，归档包含退出尾部；workflow 没有等待 PID 退出、保存退出码或最终端口/进程快照，因此模拟器完整退出和产品会话清理不能算已验收。

第二个实证问题：双端根 SHA256SUMS 160/161 匹配，唯一失配是 `emulator-host.log`。记录摘要为 `5f6d35ebaf2d6616d313dc234b0b9eada7d98ca30adeca4c12f247feee8b3c89`，归档完整 14419 字节实际为 `3d81290cf4e3dde9b607af00453f2b5a7e01cbc17652a702120193a1ef16ca31`；记录摘要精确等于前 14173 字节摘要，追加的 246 字节为 emulator/pulseaudio/netsim 退出日志。[.github/workflows/media-control2.yml:1036](https://github.com/chenming0v0/Chenova-Oreach/blob/71a4df200c0598da40a419c9f1cc0418111d10b6/.github/workflows/media-control2.yml#L1036) 的 cleanup 发 kill 后没有 wait，后续 [.github/workflows/media-control2.yml:1306](https://github.com/chenming0v0/Chenova-Oreach/blob/71a4df200c0598da40a419c9f1cc0418111d10b6/.github/workflows/media-control2.yml#L1306) 直接 seal，构成实际封存竞态。readiness 内部 149/149 摘要及 result.files 全匹配，首个失败诊断不受此追加影响。原始 SHA256SUMS 没有重写。

给主代理的最小修复建议：

1. 在 `android_device_readiness.py` 的原总截止时间内，将冷启动精确 null-root/本次 XML 未生成作为有界重采样状态；每次仍保存原始 window/process/logcat/PNG，先拒绝产品/系统 ANR、崩溃和未知授权窗口，再重采样。没有有效 hierarchy 不得 ready，不能简单吞掉所有 ParseError 或绕过 HOME→Settings→HOME 稳定性门禁。增加本次 rc=0/null-root/文件缺失响应与“最终预算耗尽仍阻断”的纯内存回归。
2. 在 workflow 的已有 cleanup 中，对已启动的 emulator PID 有界等待并保存退出/端口检查结果；必要时定向升级终止，保留原业务 rc。模拟器停止写日志之后再做 audit/seal/upload。新 SHA 云端复验两个问题；本任务没有改 helper、workflow 或 374 写集。

临时验证和复现交付：

- [verify_client_382.py](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/verify_client_382.py>)：456 项文件/来源/原始 46 用例/计数/两 APK 与 10 库核验通过；结果 [client-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/client-verification.json>)。改编自已读取的 358 脚本，全部输入已改成本轮精确 ID/SHA，未复用旧成功数据。
- [verify_archives_382.py](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/verify_archives_382.py>)：1128 项核验断言完成，结果为 `completed_with_findings`，明确保留双端一个摘要失败；覆盖 NDK/对应源码全部实体与实际 ABI 来源。结果 [archive-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/archive-verification.json>)，全量逐文件 hash 清单另存 scratch。
- [replay_readiness_382.py](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/replay_readiness_382.py>)：按原顺序重放 73 条原始响应到固定源码，完整复现同样 blocked/ParseError；额外产品 ANR 与系统 ANR 两个内存反例均被拒绝，真实 subprocess 调用数 0。结果 [readiness-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/readiness-verification.json>)。
- [verify_gates_382.py](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/verify_gates_382.py>)：固定 PiP/volume 文件验证器 14 项通过、0 skip，另用 workflow 原 AST 的精确名单及状态谓词拒绝缺轮次、重复轮次、owner13 冒充、非零退出、skipped 状态、错误 audio、实际零轮次共 7 个反例。结果 [gate-verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-b727c1bc/scratch/382/gate-verification.json>)。这些合成样本只验证拒绝逻辑。

仍待新 SHA 执行：就绪采样及退出封存修复后，同 SHA/run/attempt 重新完成双端既定 13 轮，取得真实批准、唯一 consent/VD、完整播放/输入/音量/PiP/清理证据及 0skip。352/374 的新流配置协商、同 VD 和新增编排，以及扫码新增 23 项都不在本次固定基线的通过范围，必须以包含实现的新 SHA 单独取证。

交付写集仅本 Markdown 与同名 JSON；源码、原型和其他代理文件未写，未提交父仓，未派生或联系代理，未 push/dispatch/cancel。本机只执行 Git/静态文件/Python hash、归档、ELF 解析与注入响应复现，未执行应用构建、ADB、模拟器或媒体。主代理可全文复审后收录。
