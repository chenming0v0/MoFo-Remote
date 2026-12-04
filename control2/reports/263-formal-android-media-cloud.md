# 263：正式 PhoneApp 远控根云端验收入口交付

已完成正式入口、独立双轮双端场景、runner第八轮、严格证据校验及运行说明，本地提交 `021fbf289b8d8b4f6c9a8aa0663c3f27aea1241e`（`dev`，任务基线 `f3c2d59`，实际父提交 `fedc01b42c632ada5e00cebeab4749a6af0860c9`）。提交13个独占文件；提交后工作树干净。未推送或触发CI，未运行本机编译、应用、媒体、adb或模拟器，未调用其他代理。

本轮完成的是云端验收代码交付。71项 Python 静态/文件/归档夹具检查通过；正式 Android 编译及八轮实际运行等待主代理统一云端执行，没有新增真实 CI run 或媒体通过结论。

背景与实际接线

原 `CloudMediaRouteActivity` 默认挂 `OreachApp`，旧七轮不能验证252正式根的生命周期。新 debug extra `uiRoot=PhoneApp` 挂真实 `PhoneApp`，沿默认 `UiMounts → UiPhoneRemoteMount → PhoneRemoteScreen → AndroidMediaContent`，生产 `rememberAndroidRemotePlatform` 提供平台实现；没有覆盖 UiMounts、构造 UiSnapshot 或直接 dispatch 业务动作。组合观测由实际 SideEffect 和实际内容槽调用产生，根名称同时由 UI 路径、Surface 选项及媒体现场校验支撑。

双方复用真实 HTTPS prepareProfile 登录及应用注册。客户端点击协助、填写设备ID、开始远控、来源、查询线路、实际可用候选和连接；host点击监听、查看协助请求、核对并批准、确认批准，随后走真实系统录屏授权。保留253的 InputMethodManager 收键盘方法与原30秒注册超时、失败诊断。UI辅助支持行文本合并语义及现有滚动查找。

每轮要求真实首帧、≥30秒 PixelCopy nonce 递增帧、≥3份样本、≥60实际呈现帧、host按钮与文字返回像素。文本通过正式“键盘→输入法→发送”；触摸通过实际 AndroidMediaView。打开操作面板时先确认 host 真实 pressed=true，再确认 pressed=false/active=true；mapper held/connected 清零、相同View和Surface、registry及授权仍在，面板禁输入后呈现计数继续增加。停止由客户端正式“操作→退出远控”触发，先核验 client owner/Surface/根退出，再由host检查旧capture拒绝、旧generation输入拒绝、TCP/UDP端口释放和ProjectionService退出，然后完整执行第二轮。

修改路径与准确行号

| 文件 | 交付内容 |
|---|---|
| [CloudMediaRouteActivity.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/debug/kotlin/io/github/chenming0v0/oreach/android/media/CloudMediaRouteActivity.kt:50>) | 明确 uiRoot=PhoneApp 选择；生产平台 CompositionLocal、capture controls 和返回处理；默认保留 OreachApp。 |
| [CloudFormalObservation.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/debug/kotlin/io/github/chenming0v0/oreach/android/media/CloudFormalObservation.kt:15>) | 只读记录实际组合、传入生产内容槽的 Surface 选项，以及 routes/connect/accept 返回后的公开标识。 |
| [CloudMediaUi.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt:29>) | 复用真实登录/注册、30秒注册超时和253诊断；正式路径分支；批准后校验 peer/profile/role/session/generation。 |
| [FormalPhoneUi.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/FormalPhoneUi.kt:47>) | 公开 UI 文案/可访问节点操作；协助、监听、来源、选线、连接、二次批准；真实引导按钮；正式 IME 发送文字。 |
| [FormalMediaHostTest.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/FormalMediaHostTest.kt:8>) | 两轮完整 consent→31秒请求采样→停止；每轮要求≥30秒递增像素、按钮文字回环；两次 CaptureId 不同。 |
| [FormalMediaClientTest.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/FormalMediaClientTest.kt:14>) | 实际首帧、PixelCopy、≥60呈现帧、nonce和文字哈希；正式退出后 Surface/授权回收与根退出；按 attempt 保存现场。 |
| [FormalSurfaceProbe.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/FormalSurfaceProbe.kt:10>) | 保持按下后点操作；核验 mapper 释放、远端抬起、相同 View/Surface/registry/授权、面板打开后继续呈现及输入恢复。 |
| [FormalMediaEvidence.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/FormalMediaEvidence.kt:13>) | 只读现场上下文/私有字段；跨设备探针带 attempt/id，host 实读 AccessibilityInputBridge.pressed/active。 |
| [ProductionHostDeviceHarness.kt](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/ProductionHostDeviceHarness.kt:134>) | 正式分支等待 client 点击退出，随后复用旧授权/registry/代次/端口/服务回收检查；按轮保存真实记录和两轮 manifest。 |
| [cloud_pair.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/android/cloud_pair.py:255>) | 正式 host/client 类选择、精确两次 client、探针转移、来源记录、离线严格校验及失败封存。 |
| [formal_evidence.py](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/android/formal_evidence.py:101>) | 直接读取 tar；逐轮校验真实 UI 步骤、route/peer/profile/代次、媒体回环、Surface/输入释放与停止。 |
| [media-control2.yml](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/media-control2.yml:1166>) | 追加第八轮；原七轮不变；expected 与 TSV 行数/集合精确一致。 |
| [README.md](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/android/README.md:131>) | 正式场景合同、产物、后续 hosted 命令与验收要求。 |

证据与失败判定

- workflow精确保留旧七轮：30秒输入静音、30秒输入音频、旋转、framework stop、拒绝授权、取消授权等待、API34令牌重复消费；追加静音正式根场景并启用host无障碍。旧 HostSystemTests、MediaClientUserPathTest、MediaPeerFaultPathTest、CloudKeyboard、注册初始化和诊断文件哈希均与任务基线相同。
- 正式场景必须有两次实际 client instrumentation，均 `OK (1 test)`；host同样一项通过。两轮 attempt/session/capture/nonce 各自独立，runner以实际启动的attempt列表约束host manifest，不能拿旧文件补一轮。
- `formal-client-<attempt>.json`、`formal-host-<attempt>.json`、`formal-host-rounds.json`、两端probe、逐帧PNG和面板PNG存入应用归档。client逐轮保存XML/截图；失败会保留已完成步骤、状态、instrumentation、录像与logcat。
- `formal-source.json`记录 GitHub SHA、两个实际APK和正式链路/测试源码SHA256。`formal-validation.json`直接读取tar校验，失败加入collection_errors，最终run-status失败；沿原脱敏扫描和SHA256封存流程。
- workflow修改仅限host-pair场景清单/expected及精确数量检查。生产MainActivity、platform、commonMain、domain、native、ABI、其他jobs和历史UI工作树均未修改。

本机验证

命令：`python -B C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/formal-263/verify_263.py`。结果为71项通过，`compiled=false`、`device_run=false`；另通过 `git diff --check`。验证脚本 [verify_263.py](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/formal-263/verify_263.py>)，详细结果及13文件哈希 [validation.json](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/formal-263/validation.json>)。

检查包含9个改动Kotlin文件的tree-sitter语法树、2个Python文件AST、13文件LF/末尾空白、实际入口/UI门槛/双轮runner接线、旧回归文件hash、旧七轮清单和其他workflow字节不变。归档夹具1组完整样本通过、23组负例拒绝：少/多客户端、缺轮次、仅根标签、错误根、缺批准/选线、错线路/对端、短视频/停帧/缺PNG/错误文字、无按下/未释放、换Surface/停呈现/错probe代次、停止不全/采集泄漏/复用capture或session/Surface授权代次错误。另执行真实suite清单检查片段，缺失、重复或额外场景均失败。

夹具中的归档仅用于离线validator检查，保存在scratch并明确标为静态夹具，不作为云端媒体证据。

后续真实云端命令与待验

主代理审阅并统一推送后，在 `.github/workflows/media-control2.yml` 的真实 GitHub-hosted `android-host-pair` job 中复用同次 Android APK、已创建的HTTPS Onexus、临时凭证和两台API34/x86_64 AVD。workflow已自动包含第八轮；单独定位此轮时使用：

```bash
python3 -B tests/media/app/android/cloud_pair.py \
  --host "$ANDROID_HOST_SERIAL" --client "$ANDROID_CLIENT_SERIAL" \
  --app-apk "$app_apk" --test-apk "$test_apk" \
  --case formalPhoneAppCaptureInputAndRestart --enable-host-accessibility \
  --output "$root/formalPhoneAppCaptureInputAndRestart/audio-false"
```

需要同次云端确认 Android Kotlin编译、正式页面的可访问语义/滚动/引导定位、两端首帧及两轮30秒回环、面板释放与持续呈现、UI停止与第二次重连。正式case要求 `formal-validation.status=passed`、精确两份client通过、完整来源和逐轮归档；suite必须八轮全部通过。若失败，使用逐轮JSON/XML/PNG及原始instrumentation定位，不降低旧阈值或用静态结果替代。
