# 237：双端设备注册超时诊断交付

已补齐注册阶段、脱敏状态和错误码诊断，提交本地 Oreach `dev`：`aed830874d30d92005c84b1d8137b8814898b35d`（`fix: 保留双端注册失败的脱敏诊断`），未推送。41 项文件/解析/静态检查通过。旧两轮超时的底层原因仍缺少响应证据；本次没有发现可证实的测试初始化配置错误，也不据此认定生产注册有 bug。

## 旧证据与实际调用链

旧 run `46625200749` 的两轮真实画面测试均在进入 Activity 后等待注册超时：[累计 host-logcat.txt:54814](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/artifact/consumedApi34ConsentCannotCreateAnotherDisplay/host-logcat.txt:54814>) 为静音轮 PID5029；[同一日志:75610](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/artifact/consumedApi34ConsentCannotCreateAnotherDisplay/host-logcat.txt:75610>) 为音频轮 PID6539。日志中的两个 Activity 均到达 RESUMED，随后抛出 `等待 真实注册 超时`。音频轮归档中的 `state.json` 只有 `phase=idle`、空 snapshot、`capture_id=0`；最后页面是“我的设备”，没有注册状态或错误码。原始证据及其他场景分析见 [234报告](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/234-android-host-cloud-failures.md>)。

已经完整追踪的链路：

1. [CloudControlProfile.kt:9](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudControlProfile.kt:9>) 通过真实 HTTPS `/v0/auth/login` 获取响应，检查 Bearer 并写共享 SecretStore。`server-profiles`、`selected-profile`、`profile-media75`、`expiry-media75`、`login-time-media75` 和暂停注册键与 [ServerProfiles.kt:40](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ServerProfiles.kt:40>) 的读取一致；登录时间为毫秒、expiry 为秒，与生产使用一致。
2. [CloudMediaUi.kt:28](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt:28>) 先准备 profile，再启动真实 [CloudMediaRouteActivity.kt:43](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/debug/kotlin/io/github/chenming0v0/oreach/android/media/CloudMediaRouteActivity.kt:43>)，该入口装配 `OreachApp` 和 Android 本机配置。测试轮询真实 `control_plane/status` 最长 30 秒，注册成功后才导航到远程协助。
3. [App.kt:122](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt:122>) 调用账号 load，待 loaded 且 `backend_api=true` 后刷新账号；后续账号刷新间隔 60 秒。4 秒一次的 `refreshControls` 只更新已有 controls，不负责第一次注册。
4. [AccountStore.kt:41](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:41>) 读取配置、令牌存在性和暂停状态；[第213行](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:213>) 调用 verify 和 refreshServer；[第339行](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:339>) 检查 expiry、调用 `/v0/account` 并接纳身份；[第354行](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:354>) 调用 ensure 并更新 controls。失败会进入共享状态中的 notice，旧测试未采集这些 notice。
5. [AccountControl.kt:12](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountControl.kt:12>) 首先读 status；只有尚无 previous 且错误码为 unauthorized 时调用 [ControlPlaneClient.kt:22](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ControlPlaneClient.kt:22>) 的真实 register。原生 [control_plane/mod.rs:73](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/mod.rs:73>) 对未登记 profile 返回 unauthorized，注册完成后的公开状态来自 [profile.rs:218](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/profile.rs:218>)。
6. [ProductionHostDeviceHarness.kt:22](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/ProductionHostDeviceHarness.kt:22>) 在 `ui.open()` 完成后才调用 [CloudMediaUi.connect:82](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt:82>)，后续才有监听按钮、request-ready、伙伴请求和批准。两轮超时没有到达该路径。

旧轮询的 `runCatching { ... }.getOrDefault(false)` 会丢掉请求异常和 JSON 错误。因此旧证据无法判断是未完成注册、注册调用失败，还是 status 请求/解析异常；也没有证据证明 AccountStore 首次刷新是否实际执行。生产初始化和 backend 本次保持只读。

## 四个改动文件

| 文件 | 实际变化 |
|---|---|
| [CloudControlProfile.kt:16](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudControlProfile.kt:16>) | 记录登录请求、响应字段校验、store 写入阶段；读回仅保存匹配布尔值，诊断读取失败单独记录固定错误类别。 |
| [CloudMediaUi.kt:27](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt:27>) | 每次 open 建立独立 attempt，记录 Activity/注册等待阶段、最后响应或错误；成功、超时、异常分别结束诊断，原异常继续抛出。保留真实 status 接口和 30 秒门槛。 |
| [CloudRegistrationDiagnostics.kt:15](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudRegistrationDiagnostics.kt:15>) | 新增白名单诊断文件 `files/media-evidence/app/registration.json`；同一 instrumentation 内多次 open 的记录保留在 attempts 数组，阶段/结束立即落盘，轮询最多每秒更新一次。 |
| [registration_diagnostics.py:44](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/android/registration_diagnostics.py:44>) | 新增只读 tar 解析器，筛选固定字段、类型和错误码；缺文件、坏 JSON、坏归档和不符 schema 分别返回读取状态，不改系统用例结论。 |

诊断不写 access token、密码、PIN、URL、完整账号、原始 status/login JSON、异常 message/detail。原生错误使用已有类型 `EngineException.Failure.code` 并再次过固定白名单，未知值记为 unknown。状态只投影布尔值、时间数值和已知错误码。

[CloudRegistrationDiagnostics.kt:96](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudRegistrationDiagnostics.kt:96>) 捕获诊断写入失败，只记录固定告警 `registration_diagnostics_write_failed`。[CloudMediaUi.kt:188](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt:188>) 在超时截图/状态保存失败时保留原超时异常，只附加固定描述，不让诊断异常替换它。

失败归档复用 [cloud_pair.py:286](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/android/cloud_pair.py:286>) 的 finally；[第349行](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/android/cloud_pair.py:349>) 将 `files/media-evidence` 一并收进 host/client-files.tar。无需修改 workflow 或 runner；诊断只作为定位证据，不作为系统测试 passed 条件。

## 验证

方案已在改码前追加到 [任务237](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/237-host-registration-diagnostics.md>)。独占文件修改前没有其他 diff，行尾为 LF。

临时脚本：[verify_237.py](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/registration-237/verify_237.py>)；完整结果：[verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/registration-237/verification.json>)。

41 项检查通过，其中包含：

- 执行真实 Python 解析器读取文件夹具：正常注册、false 状态、30 秒超时同时保留最后 unauthorized、JSON 错误、登录失败、多次尝试、缺文件/缺成员、截断 JSON、错误 schema、无效 tar。
- 在各层加入假 token/password/PIN/account/message，验证所有假凭据被剔除；未知错误码映射 unknown，布尔/数值字段不接受夹带字符串。
- 用真实旧 logcat 复现两轮注册超时，用真实旧 tar 确认旧 state 缺少注册原因、读取器明确返回 missing。
- 静态核对阶段顺序、30 秒门槛、真实接口、异常重抛、诊断写入异常处理和既有 finally 归档路径；写入端/读取端错误码及阶段白名单一致。
- 三个 Kotlin 文件通过 tree-sitter 语法检查；Python AST、UTF-8/LF、工作区及暂存区 `git diff --check` 通过。
- ProductionHostDeviceHarness、HostSystemTests、生产 App/AccountStore/AccountControl/ServerProfiles/ControlPlaneClient、debug Activity 和 cloud_pair.py 与改前基线逐字节一致，原审批、权限、30 秒画面及媒体断言保持不变。

Kotlin 验证是静态检查；Android 中的实际写入、编译与完整双端运行留待云端。全部 shell 经 fastctx on hei1491，没有执行本机编译、应用、媒体、模拟器、adb，没有调用代理。提交只包含上述四个拥有文件，UI WIP 保留；workflow/pin 等并行修改由主代理自己的提交处理。

## 下一轮云端观察字段

主代理审阅并集成本提交后，从每轮独立产物的 host/client-files.tar 读取 `files/media-evidence/app/registration.json`。可用 [只读解析器入口](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/android/registration_diagnostics.py:102>)，参数为下载的 tar 路径。

| 字段 | 判断用途 |
|---|---|
| attempt、started_at_epoch_ms、stages[].elapsed_ms | 区分同一测试内的首次启动与重启，按时间对齐 instrumentation/logcat。 |
| last_stage、stages | 最后完成的测试阶段；login_validated 表示登录响应字段通过检查，store_written 表示写入调用完成，activity_resumed 表示 launch 返回。它们不替代 AccountStore 已消费配置或 ensure 已运行的证据。 |
| storage.*_matches、login_time_present、registration_paused | 判断写入后的读回是否一致，以及测试确已清除暂停注册状态；storage_error 表示诊断读回本身失败。 |
| outcome、failure | pending 表示尚未记录结束，registered 表示观察到注册成功，timeout 保留原 30 秒等待失败，error 表示其他失败。 |
| poll_count、poll_error_count、last_poll.result | 区分持续返回未注册状态与持续请求/解析错误。 |
| last_status.registered/profile_matches/lease_present/status_error_code | 最近一次合法 status 投影；若此后请求失败，结合 last_poll 判断其时间，不把旧成功状态当最新结果。 |
| last_error.kind/code/elapsed_ms | 最近一次原生、JSON、I/O或其他错误。正常初始化中的短暂 unauthorized 可能随后成功，需结合最终 outcome 与 last_poll。 |

若连续 unauthorized，原生语义只是当前查询不到有效 profile；不能直接认定 HTTPS 登录失败。此时按阶段和 storage 结果继续检查上述 App.kt 首次刷新、AccountStore.verify/refreshServer 与 AccountControl.ensure，保留它们实际返回的脱敏错误后再修生产实现。若出现 JSON/invalid_response，则优先核对 status 响应契约。

查阅新 run `46634068043` 时其 head 为 `6a9db6da5e24bb4b289f57901190b2ba160a7726`，Android 依赖仍在构建，未包含本提交。当前没有本提交的真实云端通过结果。本任务交付诊断后结束，待主代理审阅集成。
