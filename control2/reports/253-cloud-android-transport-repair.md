# 253：最新 Android 双端与 Tailnet 云端失败取证及修复

已提交 Oreach 本地 `dev`：`3bfc0e78ac73acedcb2ef96718402d1def7f6ff4`（`fix: 避免云端客户端返回键退出并补齐失败证据`）。修复五轮客户端填字后返回键关闭 Activity 的已确证原因，并补齐两轮注册超时及 Tailnet UDP 失败的下一轮诊断。162 项 Python 文件/归档/hash/AST/语法与内存夹具通过。

**本任务尚未完成全部根因修复和云端验收。** 两轮客户端注册始终 unauthorized、已批准 Tailnet 六通道 UDP 接收超时，其底层原因在指定新产物中缺少必要观测。当前代码保留这些失败，新增证据供下一云端定位；未将生产注册或传输实现按推测修改。用户限定本任务不能推送或调度 CI，因此下一步由主代理集成并运行云端。

## 来源、身份与完整性

本轮只使用任务指定的新 run，源码基线均为 `60e95cc6286e7d4632a4c2c1906e9f4b00fb4b51`、attempt 1。前序234/236/237/239/244报告与 CLOUD-ONLY 已完整读取。

| 来源 | 精确产物 | 大小及核验 |
|---|---|---|
| [media run46641935931 / job142634756022](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46641935931/job/142634756022) | `media-android-host-pair-46641935931-1`，artifact `15488950801` | 67,854,884 bytes；ZIP SHA256 `ebebbff74fd17a1a885da1aebd3db92c39d078d4401c57f6ca46f961358a3265` |
| [PR transport run46641943245 / transport(tailnet) job142623139831](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46641943245/job/142623139831) | `media-transport-tailnet-60e95cc6286e7d4632a4c2c1906e9f4b00fb4b51-1`，artifact `15487235318` | 17,132,181 bytes；ZIP SHA256 `38d49c45ec5d89dd63abbeceb313c0a97729e695083c3e55d4dcd4912b0fa27c` |
| [同PR独立 tailnet-consent job142623139744](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46641943245/job/142623139744) | `tailnet-media-consent-60e95cc6286e7d4632a4c2c1906e9f4b00fb4b51-1`，artifact `15487090238` | 12,710 bytes；ZIP SHA256 `d44ebed3762bd804cea79228ba76847d1f0cc75589ee6e58b7b2a9b351d3a7a7` |

下载与审计文件位于 [253 scratch](<C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/253>)。未下载 native-client、NDK 或 Sunshine 大包。

- Android 两份 BUILD-INFO、host-pair-build-info、android-host-pair-run、suite-status 的源码、run、attempt、真实 hosted 身份一致；API34、x86_64、双端 serial 与 case/audio 子目录一致。
- BUILD-INFO 中53项构建脚本哈希与该 SHA 的 Git blob 匹配；两份 manifest 内容一致。app/test APK 摘要在两份运行/构建记录间一致；本轮未另下 APK，未把元数据交叉核对计作 APK 二进制独立核验。
- Android `SHA256SUMS` 顶层与子目录合计371项、transport 37项全部匹配。顶层及场景清单有重复条目，371不是独立文件数。
- transport 来源归档139项、失败内嵌 consent 清单11项、独立成功 consent 清单12项全部匹配；相关生产源码、support 和测试源码与失败 SHA 的 Git blob 一致。
- 14份 host/client identity instrumentation 均为 `OK (1 test)`；身份成功与媒体场景失败分别记录。
- API确认 [push run46641935701](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46641935701) 同 SHA、attempt1 成功；PR的失败证据仍独立处理。

## Android 七轮的新失败

[完整 suite-status](<C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/253/android/suite-status.json>)仍为七轮失败。七轮 host 都在约5.95–7.72秒内注册成功，能够找到并点击“开启两分钟协助窗口”；随后均在 `CloudMediaUi.connect` 等待真实待批准请求超时。所有客户端都未进入媒体解码/呈现。236的 case/audio 分目录已生效，首轮证据没有被有声轮覆盖。

| 场景 | audio | client 新结果 | 注册诊断 |
|---|---|---|---|
| realThirtySecondCaptureAndInputThenRestart | false | 等待真实注册超时 | 287次轮询全为 unauthorized；没有合法 status |
| realThirtySecondCaptureAndInputThenRestart | true | 找不到“查询 / 刷新远控线路” | 注册成功，elapsed 7569ms；随后返回键关闭 Activity |
| consentStopAndRotation | false | 同上 | 注册成功，6033ms；随后返回键关闭 Activity |
| frameworkProjectionStopRevokesAndReleasesOwner | false | 同上 | 注册成功，5365ms；随后返回键关闭 Activity |
| deniedConsentNeverBecomesReady | false | 同上 | 注册成功，7185ms；随后返回键关闭 Activity |
| cancelPermissionWaitRejectsOldSession | false | 同上 | 注册成功，7443ms；随后返回键关闭 Activity |
| consumedApi34ConsentCannotCreateAnotherDisplay | false | 等待真实注册超时 | 291次轮询全为 unauthorized；没有合法 status |

每轮完整 run-status、host/client instrumentation、registration、窗口 XML 都已逐一读取并由 [verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/253/verification.json>)记录归类。

### 已确证并修复：无条件返回键结束 Activity

旧 [CloudMediaUi.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt:101>)在 `UiObject2.text` 填入设备 ID 后直接 `device.pressBack()`。无障碍填字并不保证键盘已显示，该返回事件在实际云端关闭了 Activity。

五份 client-logcat 的关键行号如下，均为各自 `<case>/audio-*/client-logcat.txt`：

| 场景 | Pressing back button | CLOSE / CloudMediaRouteActivity |
|---|---:|---:|
| 30秒有声 | 78329 | 78334 |
| consentStopAndRotation | 80833 | 80836 |
| frameworkProjectionStopRevokesAndReleasesOwner | 87452 | 87457 |
| deniedConsentNeverBecomesReady | 89925 | 89930 |
| cancelPermissionWaitRejectsOldSession | 92232 | 92237 |

例如[有声轮日志78328行](<C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/253/android/realThirtySecondCaptureAndInputThenRestart/audio-true/client-logcat.txt:78328>)依次是填字、返回、CLOSE、PAUSED。五份最终窗口均为 `com.google.android.apps.nexuslauncher`。随后 UI 查找失败是 Activity 已退出的结果，不能继续归为234的滚动问题。

新增 [CloudKeyboard.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudKeyboard.kt>)，通过 `ActivityScenario.onActivity` 在主线程调用 `InputMethodManager.hideSoftInputFromWindow` 并清除焦点；随后检查当前包仍是测试应用。连接继续使用原真实 UI 查询、请求与审批。

### 两轮注册超时：已排除存储错配，生产根因待新证据

静音首轮和 consumedApi34 的 client 都完成真实 HTTPS 登录、store 写入、Activity resumed。profile、selected、token、expiry 读回全部匹配，login_time 存在，registration_paused=false。整个30秒等待中没有一次合法 status 响应，最后原生错误为 unauthorized。

[静音轮 registration](<C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/253/android/realThirtySecondCaptureAndInputThenRestart/audio-false/client-files-registration.json>)与[consumed轮 registration](<C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/253/android/consumedApi34ConsentCannotCreateAnotherDisplay/audio-false/client-files-registration.json>)只证明查询不到有效注册，未记录 `AccountStore.verify/refreshServer` 的执行或错误。超时页面为“我的设备”，没有服务器错误卡；artifact没有后端每次注册请求的访问日志。

已复核 `App.kt` 的 backend_api/loaded 首次刷新、AccountStore 的 busy 丢弃策略、AccountControl.ensure 和 core 注册路径。busy丢弃是待排查的调用时序，现有日志不能证明两次失败经过了该分支；也不能直接把 unauthorized 等同于登录失败。此次未修改生产注册源码。

新增 [CloudRegistrationAccountUi.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudRegistrationAccountUi.kt>)：原30秒等待失败后，保留 `registration-timeout-last-screen.png` 与 `registration-timeout-last-window.xml`，切到服务器页，最多读取8次后续视口。只记录固定状态标签是否观察到、白名单 notice code，不点击验证/重新注册，也不延长原等待或改写超时结论。异常以固定错误类别记入 account_ui_error，原异常继续抛出。

[诊断写入器](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudRegistrationDiagnostics.kt:94>)及[只读解析器](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/android/registration_diagnostics.py:78>)新增兼容字段 `account_ui`、`account_ui_error`。JSON只含布尔值、时间和过滤后的错误码；未知 code 转 unknown。旧归档输出保持一致。visible字段表示在所遍历视口中见到过标签，false不能单独证明某项内部操作未发生。

## Tailnet：内嵌六通道 UDP 失败，239回归通过

必须区分同一PR run内的两条执行路径：独立 `tailnet-consent` job成功；`transport (tailnet)` job的 `tailnet-media-consent` 子进程失败。后者实际内层错误是 `tailnet_media_transport`，不能拿独立成功artifact替代失败证据。

失败包中的 [result.json](<C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/253/transport/tailnet-media-consent/result.json:141>)：

- terminal 定向回归6项通过。
- consent 4项、control 1项、faults 5项通过。
- Pending到期证据双端均为 `expired/authorization_expired/revision=2`，elapsed59984ms；新 Pending/Accepted EOF回归通过。
- `tailnet_media_transport` 1通过、1失败；失败名为 `tailnet_approved_lease_six_channels_fin_and_revocation`。

[原始失败日志34行](<C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/253/transport/tailnet-media-consent/tailnet_media_transport.log:34>)显示两个client UDP `support.rs:423`、一个echo UDP `support.rs:368` 的 `recv_from` 返回 `WouldBlock/OS 11`，最后主测试在 join 处失败。Linux设置接收超时后会以该错误返回；这条证据是UDP接收未完成，不能按错误英文直接归为内存/外部资源不足。编译、原生构建和testcontrol启动均成功，非下载失败。

旧 support 的每个UDP载荷只发一次，然后等待回声；超时10秒。生产队列本来就保留video/audio50ms、control100ms的过期淘汰，另有路径丢包/发送超时等可能位置。失败包没有通道、当前长度、路由错误或丢包计数，无法据现有证据判定具体丢包来源。本次保持这些门槛及一次发送语义。

新增 [approved_transport_evidence.rs](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/approved_transport_evidence.rs>)，收齐所有client/server线程结果，输出 `tailnet_approved_transport_evidence`，包含六通道各自结果、两端 route valid、错误码及 forwarded/dropped/expired/oversize/max_queue_age_us。随后仍要求12个线程全部通过；原FIN、载荷 `[0,1,512,1024,1320,1400]`、取消后租约失效、端口释放断言均保留。共享support及其他路线未改。

[云端入口](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/tailnet_media_cloud.py:120>)增加5项相关源码摘要。4个集成目标、6项terminal名单和测试数量校验没有变化。

## 文件边界与静态验证

实际 Tailnet 生产源码为 `Chenova-Oreach/engine/core/src/tailnet_media/`；任务中 `engine/crates/oreach-core/src/media/transport/tailnet/` 不存在。此次该目录及生产注册、平台media、UI、MainActivity都未修改。主代理已在工作期间提交 OCR `6569c34`，本任务提交在其后，仅含以下8个文件：

1. Android测试 `CloudMediaUi.kt`：调用键盘修复，超时后触发诊断。
2. Android测试 `CloudKeyboard.kt`：输入法收起及前台检查。
3. Android测试 `CloudRegistrationAccountUi.kt`：失败后读取账号页脱敏状态。
4. Android测试 `CloudRegistrationDiagnostics.kt`：新诊断字段。
5. `tests/media/app/android/registration_diagnostics.py`：兼容读取新字段。
6. `tests/media/transport/approved_transport_evidence.rs`：六通道结果/计数收集。
7. `tests/media/transport/tailnet_media_consent.rs`：失败前输出证据，保留门禁。
8. `tests/media/transport/tailnet_media_cloud.py`：新增来源哈希。

源码修改前相关目录无既有diff，LF确认通过。工作区及暂存区 `git diff --check` 通过；暂存8个文件哈希与验证结果逐项一致。

验证命令：

```text
python -B C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/253/verify_253.py
python -B tests/media/transport/static_check.py
```

[临时验证脚本](<C:/Users/HEI/.fastctx/world/conversations/codex-eea99052/scratch/253/verify_253.py>)的162项检查包括：精确产物/来源哈希；七轮case/audio身份；14份identity成功；14份registration与旧解析器结果一致；五轮BACK→CLOSE→launcher证据；两轮全unauthorized；新字段注入假密码/URL/token后过滤；keyboard显隐内存状态重放；六通道全部join后严格判定；原失败日志仍被云端校验拒绝；成功日志被接受；Kotlin/Rust tree-sitter语法与Python AST；相关生产/门槛文件与基线逐字节一致。

tree-sitter使用已有Python依赖目录，没有安装编译工具。本机没有执行Rust/Kotlin、cargo/gradle/java/adb、应用、媒体或模拟器。静态结果不能替代本提交的真实Android和tsnet运行。

## 下一轮云端检查

1. 主代理审阅并推送包含 `3bfc0e7` 的整合提交；无需workflow改动。本任务没有推送、调度CI、调用/联系代理、clean/reset或触碰 `.local/wt/ui`。
2. Android重新跑原七轮。五轮应在填字后保持 `CloudMediaRouteActivity` 前台，出现查询/请求/批准，而非再次退出launcher。继续要求全部原媒体、权限、输入、旋转、取消和重复token断言。
3. 两轮注册若仍失败，读取对应 `host/client-files.tar` 内 registration.json 的 account_ui 和 account_ui_error，结合原阶段/最后native错误定位AccountStore首次刷新或其真实错误；保持30秒门槛。不要用手动注册让该轮变成成功。
4. Tailnet同时核对独立job与transport矩阵内嵌目录。读取六通道 JSON，按通道结果、expired/dropped/oversize和route错误定位丢包。队列expiry发生与否由计数实证；没有计数证据前不放宽时间或重发规则。
5. 必须继续通过6项terminal及4+1+5+2项集成测试；精确核验本轮源码SHA、5项新增摘要和artifact层级。只有新运行全部通过才能结束整体修复验收。
