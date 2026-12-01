# 234：Android 双端云端失败修复与交接

已修复五个场景共同触发的测试滚动查找提前终止，提交到 Oreach 本地 `dev`：`51b980659ad0924869c41c6b5ed6232b84e39251`（`fix: 修复双端云端测试的滚动查找提前终止`），未推送。文件与静态验证通过；新代码的 Android 构建和实际滚动效果待云端复验。另有两轮注册超时及 workflow 覆盖证据问题，仍需主代理处理。

## 真实云端证据

- [GitHub job 142576022221](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46625200749/job/142576022221)，run `46625200749`，attempt `1`，源码 `39978b0c1b71a7d5cbccec55640bd20ebd939b9c`；该 SHA 早于 Moonlight 集成。
- 精确下载 artifact `media-android-host-pair-46625200749-1`，ID `15479661694`。保存于 [artifact](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/artifact>)，未下载大型构建包。
- 全文核对 suite/run/collection JSON、六份保留下来的 host instrumentation 和对应状态；累计 logcat 补回被覆盖的首轮静音失败。验证六个场景目录中 `SHA256SUMS` 所列 146 项文件均匹配。
- [suite-status.json:10](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/artifact/suite-status.json:10>) 记录七轮全部失败。所有保留场景的客户端媒体 instrumentation 列表均为空；host 还没有发出 `request-ready.json`，因此失败没有到达解码阶段。双端身份读取通过，不能将身份测试通过计作媒体场景通过。
- [onexus-bootstrap-status.json:16](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/artifact/onexus-bootstrap-status.json:16>) 记录服务、TLS、health 和账号建立成功；这不足以解释 Android 内部的设备注册超时。

七轮的实际失败如下。下列 logcat 行号均指 [累计 host-logcat.txt](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/artifact/consumedApi34ConsentCannotCreateAnotherDisplay/host-logcat.txt>)。

| 场景 | 实际错误 | PID / logcat 行 |
|---|---|---|
| realThirtySecondCaptureAndInputThenRestart，audio=false | 等待真实注册超时 | 5029 / 54814 |
| realThirtySecondCaptureAndInputThenRestart，audio=true | 等待真实注册超时 | 6539 / 75610 |
| consentStopAndRotation | 找不到共享 UI“开启两分钟协助窗口” | 7877 / 77736 |
| frameworkProjectionStopRevokesAndReleasesOwner | 同上 | 8670 / 79804 |
| deniedConsentNeverBecomesReady | 同上 | 9464 / 81934 |
| cancelPermissionWaitRejectsOldSession | 同上 | 10271 / 85159 |
| consumedApi34ConsentCannotCreateAnotherDisplay | 同上 | 11052 / 87216 |

## 已修复：滚动事件缺失使测试提前结束搜索

旧 `CloudMediaUi.kt` 第 41–45 行只调用一次 `UiScrollable.scrollTextIntoView()`，之后在当前视口等待目标。五个场景都只完成一次向前滚动，随后记录 `Timed out waiting 1000ms for command and events.`，搜索就结束了。对应“向前滚动 / 事件超时”行号依次是 `77376/77383`、`79434/79444`、`81569/81578`、`84793/84828`、`86870/86879`。

以拒绝授权场景为例，[host-instrumentation.txt:16](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/artifact/deniedConsentNeverBecomesReady/host-instrumentation.txt:16>) 明确从 `CloudMediaUi.tapText → connect → approvedPermissionWait → consent` 失败。归档内 `files/media-evidence/app/last-window.xml` 和截图显示页面停在“查询 / 刷新远控线路”、TS 端口和连接状态区域，滚动容器 bounds 是 `[0,394][1080,1687]`。生产页面确实将审批区放在后面：[App.kt:213](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt:213>)；按钮由 [ControlSessionsPanel.kt:30](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/ControlSessionsPanel.kt:30>) 提供。

本次修复两处测试文件：

1. [CloudUiScroll.kt:15](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/CloudUiScroll.kt:15>)：新增测试专用查找器。沿当前应用滚动区域的内侧边缘真实滑动，每次重新查找；先向下再向上，各最多 30 次。是否继续搜索不依赖滚动事件到达。滑动注入失败仍报错，目标不存在最终返回空。
2. [CloudMediaUi.kt:39](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt:39>)、[描述定位入口:55](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt:55>)：文本、content-description 共用新查找器，保留原最终 10 秒/5 秒等待，找不到时保存层级和截图。该文件是 HostSystemTests 的 androidTest 装配链路，未修改生产 UI。

真实点击、审批、录屏权限、双端身份校验及全部系统断言保留。新查找器能否在真实 AVD 上继续滚至审批区，仍需新构建运行确认。

## 交主代理：两轮真实注册超时

静音与音频首轮均在 [CloudMediaUi.kt:33](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudMediaUi.kt:33>) 的 30 秒注册等待中失败。现有逻辑将 `control_plane/status` 请求或 JSON 读取异常统一转为 `false`，产物只保存媒体状态 `idle`、空 snapshot、`capture_id=0`，未保留导致注册失败的状态或错误码。现有证据无法区分设备注册未完成、请求异常或共享账号状态初始化问题。

主代理下一轮需保留脱敏后的注册状态与错误码，并核对以下实际链路：

- [CloudControlProfile.kt:16](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/CloudControlProfile.kt:16>)：登录响应写入共享账号存储。
- [App.kt:122](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt:122>)：账号加载与首次刷新。
- [AccountStore.kt:354](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:354>)：`control.ensure` 与共享 controls 状态更新。

这些位置是诊断入口，尚不能据此认定某个生产实现有错。本次保留 30 秒门槛，不修改注册、backend 或 decoder。

## 交主代理：静音与音频轮次覆盖同一证据目录

这是已经发生的 workflow 问题，会丢失首轮交付证据：

- [media-control2.yml:1129](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/media-control2.yml:1129>) 的 `case_root="$root/$case_name"` 不包含 audio。
- [media-control2.yml:1157](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/media-control2.yml:1157>) 连续以相同 case 跑 false、true；第二轮覆盖 runner log、instrumentation、录像、tar 和 run-status。
- [media-control2.yml:1186](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/media-control2.yml:1186>) 汇总两轮时仍读取同一个状态文件；第 1195 行只核验 `status`，未核验 `case/audio_requested` 与本轮对应。

实际 artifact 有七个 suite 条目、六个场景目录；[保留下来的 run-status.json:5](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/artifact/realThirtySecondCaptureAndInputThenRestart/run-status.json:5>) 只剩 `audio_requested=true`。首轮错误只能从累计 logcat 找回，其独立录像和应用 tar 已无法恢复。

建议主代理将目录改为包含 case 与 audio 的唯一标识，同步修改汇总与 SHA 路径，并核验状态文件的 case/audio。此问题与 renderer smoke 目录修复无关。本任务遵守 workflow 独占限制，仅交接证据及建议。

## 验证与交付

修改前实施计划已追加到 [任务234:22](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/234-android-host-cloud-failures.md:22>)。临时夹具：[verify_234.py](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/verify_234.py>)；结果：[verification.json](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/verification.json>)。

运行命令：

```text
python -B C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/android-host-234/verify_234.py
```

结果：

- 146 项云端产物哈希一致；五轮“单次向前滚动后事件超时”及两轮注册超时均由原始日志归类。
- 6 种 Python 查找控制流夹具通过：多页目标、已在视口内、向上返回、目标不存在、无滚动容器、滑动注入失败。按实际 XML bounds 计算滑动坐标为 `[54,1429] → [54,652]`，落在容器内部。此项验证控制流模型，不是 Kotlin/Android 运行结果。
- 从实际 `cloud_pair.py` 抽取 `test()`、`passed()`，以仅记录参数的 Popen 替身验证 instrumentation 参数与 shell 转义；六份失败日志全部仍判失败，5 种成功/失败文本夹具通过。未调用 adb。
- 文件夹具复现 workflow 两次写同一路径覆盖首轮状态。
- 两份 Kotlin 的 tree-sitter 语法、UTF-8/LF 检查通过；`git diff --check` 与暂存区检查通过。
- `HostSystemTests.kt`、`ProductionHostDeviceHarness.kt`、`verify_evidence.py`、`cloud_pair.py` 与修改前提交基线逐字节一致；30 秒画面、至少三递增帧、nonce、GameStream 输入、权限及停止回收断言均未更改。

提交仅包含上述两个 androidTest 文件。共享 UI WIP 保留。全部 shell 经 fastctx on hei1491；没有执行本机编译、应用/媒体/模拟器、推送或代理调用。

主代理的新云端验收顺序：先修正 workflow 证据目录，使用包含本提交和当前 Moonlight 集成的 APK 重跑七轮；确认五轮能进入真实审批及系统授权流程；确认两轮设备注册成功或取得明确脱敏失败原因；随后按原门槛检查呈现、输入、音频、旋转、停止、拒绝/取消和重复 token。当前真实 CI 结论仍是旧 run 七轮失败，不能把本次静态验证计作新云端通过。
