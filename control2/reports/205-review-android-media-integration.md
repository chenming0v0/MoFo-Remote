# 任务205：Android 双端媒体独立只读复审报告

复审日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓库：`Chenova-Oreach`，分支 `dev2`。

## 结论

没有发现需要在发起新 SHA 的 GitHub-hosted Android 双端验收前先修复的现实集成问题。七个 host 系统场景与 Python 驱动、JUnit 方法及最终 gate 的场景矩阵一致；临时真实 Onexus 服务、同 run APK、证据封存和失败关闭路径在静态复核中相互衔接。

这只是源码与临时文件合同复核。当前工作树的 Android、Onexus helper 和 workflow 改动尚未进入带这些改动的新 SHA hosted 结果，不能据此宣称编译、系统权限、AVD 双端或媒体链路已通过。

## 基线与审查范围

审查时 Oreach `dev2` HEAD 为 `58441e1939e7f8b60dda4ca2244ac47daeeecdef`，GitHub `dev2` ref 返回同一 SHA。Android 媒体、host-pair workflow、Android 测试及 Onexus helper 路径仍有未提交/未跟踪差异；本任务保持这些产品文件不变。只写入本任务和本报告，并在 fastctx 临时 scratch 写入复现脚本。

按 task205 核对了 `PLAN.md`、`CLOUD-ONLY.md`、D011、task/report149、154、162、173、180、182、187，以及当前 Android diff 与原有实现。D011 要求 Android host 使用正式 MediaProjection/MediaCodec/输入桥、控制端沿用 Moonlight 上游链路；本次核对的真实系统测试继续使用 Oreach 正式 app/Engine、真实 Onexus API 和 Android 系统授权，没有以 mock 媒体替代。

## 双端 hosted 链路

|环节|源码与触发|复核结果|
|---|---|---|
|APK 与双 AVD|[media-control2.yml](../../Chenova-Oreach/.github/workflows/media-control2.yml) 的 `android-client` 与 `android-host-pair` job（L653-L723）；host-pair 下载相同 `run_id/run_attempt` 的 app 与 androidTest APK 并记录两个 SHA-256（L751-L800），启动 API34 x86_64 host/client 两台 AVD（L828-L909）。|下载 artifact 名、serial、APK 路径和 SHA 记录一致。最终 gate 明确依赖 `android-host-pair`（L1223-L1242）。|
|场景矩阵|workflow 逐项运行七个 host case（L948-L1007）；`cloud_pair.py` 限定同一组 case 并调用 `HostSystemTests#<case>` 与 `ProductionHostDeviceHarness`（L23-L31、L176-L210、L246-L248）；JUnit 中七个对应测试方法均存在（HostSystemTests.kt L72-L151）。|执行矩阵与汇总预期完全相同，均能解析到真实 JUnit 方法。`realThirtySecondViewOnly` 是驱动可选 case，本 workflow 未运行它，不构成必需矩阵缺项。|
|系统授权与 host 生命周期|UI 明确操作 Android Projection/录音权限（CloudMediaUi.kt L103-L163）；真实拒绝录音时 host 继续静音观看（SessionPermissions.kt L49-L55、AndroidCaptureControls.kt L31-L56、MediaCoordinator.kt L106-L112）。host harness 覆盖启动、30秒 stream、停止、framework stop 和权限等待取消（ProductionHostDeviceHarness.kt L22-L183、L200-L217；HostSystemTests.kt L76-L151）。|录音拒绝和录音获准场景分别检查静音状态、host 音频采集与 client 播放头；停止用例检查旧 capture/input 失效、服务退出和资源释放。|
|输入坐标与 API34+ resize|`HostCaptureBridge` 将 API34+ 初始捕获尺寸置零，等系统 resize 回调后更新尺寸；只有几何与默认显示匹配才启用输入（HostCaptureBridge.kt L41-L68、L81-L113、L204-L250）。输入映射拒绝黑边/不匹配几何（DisplayInputGeometry.kt L11-L40）；旋转测试等待实际几何变化并验证返回像素（ProductionHostDeviceHarness.kt L219-L276）。|API34+ 测试等待正尺寸 resize callback 并断言 capture/display 尺寸一致；无法映射时关闭输入而保留观看语义。拒绝/取消 host 场景会要求 peer 呈现帧数为0（cloud_pair.py L246-L267；MediaPeerFaultPathTest.kt L13-L25）。|
|失败证据和 gate|`cloud_instrumentation.sh` 保留 install/instrumentation 原始码、logcat、pull、collection manifest 与哈希，并以非零退出码阻断成功（L28-L100、L108-L153、L294-L301）。host pair 保存各 case 原始输出、run-status、必需 app evidence 和 SHA256SUMS；缺项或失败返回非零（cloud_pair.py L283-L452；workflow L948-L1049）。|双端屏幕录制、logcat、app evidence tar 与状态由 always-run 清理/审计/封存步骤处理；最终 gate 仅在所有依赖成功时通过（workflow L1051-L1097、L1223-L1242）。|
|临时控制面与 artifact 隔离|workflow 固定 checkout Onexus SHA `97058ed969eab0efbcc10774d03eb8497d57fac6`，使用其锁构建服务（L741-L747、L802-L820）；`onexus-pin-lock.json` 与源码合同核对固定 ref/package/toolchain。helper 以真实 HTTPS health/register、IP SAN、证书 hostname 与 DER pin 验证服务（onexus_ephemeral.py L39-L84、L154-L194、L272-L375）。私钥、SQLite 与服务状态位于 runner 私有目录；清理和证据审计先于条件上传（L454-L502；onexus_artifact_audit.py L203-L224；workflow L1068-L1097）。|固定 SHA 与 pin lock 一致，证书和凭据传递在静态路径中不进入源码/可下载 artifact；TURN 明确关闭，场景范围仅为双 AVD 可达的本地直连控制面和媒体。|

## 复现与静态验证

临时脚本位于 `C:/Users/HEI/.fastctx/world/conversations/codex-aff3435b/scratch/review205_android_media.py`。它不启动服务或设备，读取当前源码合同，并在 `tempfile` 目录生成七种 scenario 的状态与 SHA256SUMS 文件，结果为：

```text
PASS: 18 项静态合同断言
PASS: 7/7 临时 run-status / SHA256SUMS 文件场景
RESULT: 静态和临时文件复核完成；未运行 Android、ADB、AVD、应用、媒体或构建
```

另有四个 Python helper/test 文件通过 `ast.parse`，`cloud_instrumentation.sh` 通过 `bash -n`，限定路径 `git diff --check HEAD` 无错误。22 个审查文件为 UTF-8、无 BOM、LF、末尾换行完整、无 CR 和行尾空白。

Codex 随附 Python runtime 未安装 PyYAML，因此本轮没有声称 YAML 库解析通过；workflow 的 Android job、run-case 矩阵、artifact 身份、step 顺序与 needs 依赖按源文本逐项核对。以上是静态检查，不等于 Kotlin 编译或 Android instrumentation。

## GitHub-hosted 状态

GitHub `dev2` 当前 ref 为 `58441e1939e7f8b60dda4ca2244ac47daeeecdef`；`media-control2.yml` 最近的 Android hosted run 仍是旧 SHA `7e098535ca24a7b35610494f42b936c0c611a193` 的 [run 46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680)。旧 run 的 `android-client` 在 `AndroidMediaSinkTest.realSurfaceOpusRecoveryAndSecondConnection` 的真实首帧门槛失败；它没有运行后来加入的 `android-host-pair` job。当前 diff 尚无包含它的新 SHA hosted 结果。

待这些工作树差异进入新 SHA 后，仍需以同一次 workflow run 核验 Android build/client instrumentation、固定 Onexus 的 locked build/health/register、双 AVD 七场景、失败证据审计与最终 `windows-media-gate`。本报告没有把旧 SHA 或纯 Python fixture 计作媒体通过。
