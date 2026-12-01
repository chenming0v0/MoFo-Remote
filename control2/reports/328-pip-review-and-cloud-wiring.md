# 328：系统 PiP 复审与真实云端接线

## 修改前基线、方案与所有者

- 已完整读取 328 任务、CLOUD-ONLY、321 任务与 321 报告。按任务授权实施；不派生或联系其他代理。
- owner：本会话 codex-91462209。父仓仅写本报告；源码仅在指定隔离工作树操作。
- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-328-pip-review`；分支：`codex/oreach-pip-review`。
- 创建时 dev 基线：`4e87e8d8d58503378e53e4d22c9e65d9f629e328`。
- 321 原提交：`97bed0b7a7b7d25d0bd274d71492167559d8d85e`；本树拣选：`0b1d429e2661af9d82bb23ffaf8015f9f917f4ed`，无冲突。
- 修改前 `git status --short`、`git diff --check` 无输出；目标文件 index/worktree 为 LF，属性 `text=auto eol=lf`，core.autocrlf=false，没有 CRLF 污染。

### 已确认的当前逻辑

1. MainActivity 用独立 AndroidPipWindow 将 resume/pause/focus/mode/stop/destroy 转发给 AndroidPipOwner；active 由真实系统回调更新。PiP 正常 pause 不 detachWindow。
2. AndroidMediaContent 在授权 key 下保持 AndroidMediaView；ClientSurfaceLifecycle.destroyed 会同步 detach native Surface、interruptForSurfaceLoss、注销 registry，再异步 stop/join。任何布局路径导致 Surface 重建都会停流，需要保持媒体调用点身份。
3. AndroidMediaPort 通过 Rust 活授权验证发布 PiP owner；输入用户选择与 PiP 闸门分开，经 releaseGate 调用 coordinator.enableInput。关闭任务在锁内核对 owner，先 disconnect 再 release。继续复审拒绝/恢复/替换/销毁与异步排队的真实时序。
4. 正式 MainActivity 不读取测试 Activity 的 bind/advertise extras。共享请求使用 `0.0.0.0:0`；engine/core/src/control_plane/material.rs:203 的 socket 通过连接 `192.0.2.1:9` 的 UDP probe 选择真实本地 IP，并通告实际 ephemeral port。双 AVD 默认 NAT 子网互相隔离，因此仅给旧固定端口增加 redir 不够。
5. 现有 cloud_pair.py 已保留八轮基础配对与三轮音量专用验收、进程退出/原始 JUnit/证据归档/哈希/密钥脱敏门禁。独立 instrumentation 使用明确类名单；现有 PiP 类尚未接入。

### 实施方案（源码修改前记录）

1. 完整审阅 321 的 18 个文件以及 Surface、输入、音量调用链，只修实际可触发且影响本次 PiP 的问题，补相应 Kotlin 回归。
2. 编写临时 Python 状态时序复现和源码静态解析；本机只执行 Python 文件/内存/mock 检查，Android 实际效果待同 SHA 云端验收。
3. 将 AndroidPipOwnerTest、AndroidPipAvailabilityTest 接入现有独立名单；新增模块化 PiP 双端编排、证据验证及 Python 回归，执行 control/watch 两轮，保留现有全部轮次与门禁。
4. 根据正式 socket 自动选择逻辑，为现有云端 AVD 配置可达路线并保存真实网络诊断；若 runner 缺少所需能力则失败并留具体证据，不把配对用例标通过。
5. 只改任务授权写集，媒体 concurrency 保留 cancel-in-progress:false；根 shared-ui-contract.json 仅交付新增类名，由主代理修改。按精确路径 commit --only，交付 SHA、路径、脚本结果和待云端项。

## 实施结果

源码修复、CI 接线与本机允许的静态/内存验证完成。真实 Android 编译、系统 PiP 与双端网络运行仍由主代理在同 SHA 云端执行。

### 复审发现与修复

- 321 的 `AndroidPipOwner.refresh` 在发现新目标时丢弃旧 lease；随后旧窗口的 `stopped/destroyed` 可走到 `current()?.let(closeSession)`，把已接管的新会话当作销毁目标。`stopped` 先清空 lease 后再销毁也存在相同目标漂移。修复在窗口真正恢复前保留原 lease，标记 retired/closed，使 stop/destroy 始终绑定原授权与 mediaId/generation；重复回调不重复提交 closeSession。
- 扩展原有“替换后迟到退出”回归到 destroyed，新增 stop 与 destroy 之间替换、替换后只有窗口恢复才重新开放输入两项 Android 回归。AndroidPipOwnerTest 现为 13 项，AndroidPipAvailabilityTest 为 1 项；本机没有执行这些 Kotlin/Android 测试。
- 已逐一审阅 321 的 18 文件。MainActivity 的普通 PiP pause 保留窗口；Manifest 配置处理和 Compose 媒体调用点保持原样。AndroidMediaView / ClientSurfaceLifecycle / ClientSurfaceOwner / MediaCoordinator 不变，PiP 不新建 Surface、registry 或 native owner；同 Surface 与旋转保持通过真实双端测试验收。
- 输入仍由 AndroidMediaPort 保存用户原选择并在 releaseGate 内同步至 coordinator.enableInput；观看不会被 PiP 恢复强行改为控制。音量仍使用原 SessionAudioOutput / ClientPlaybackVolume 与真实 Rust 活授权，未改 Java/JNI 或音量链。

### 独立与双端 CI 接线

- `tests/media/android-client/cloud_instrumentation.sh` 原明确名单末尾加入 `io.github.chenming0v0.oreach.android.media.AndroidPipOwnerTest`、`io.github.chenming0v0.oreach.android.media.AndroidPipAvailabilityTest`；现有八个类及原成功/证据门槛保留。
- 现有 `android-host-pair` API34 Google APIs x86_64 双 AVD 追加 `realSystemPipControl`、`realSystemPipWatch`。完整执行清单为 **8 轮原场景 + 3 轮音量 + 2 轮 PiP = 13 轮**，suite 按精确清单和返回码核验。
- 每轮 host 执行 `io.github.chenming0v0.oreach.android.media.app.SystemPipHostTest#realHostForSystemPip`，client 执行 `io.github.chenming0v0.oreach.android.media.app.SystemPipUserPathTest#realMainActivityPipRestoreAndDismiss`。
- host 使用原正式批准与系统 MediaProjection 夹具链，client 实际启动生产 MainActivity，经 PhoneApp 操作“小窗模式”，通过 SystemUI 恢复和关闭。未手调系统回调、未注入批准；正式客户端不使用 CloudMediaRouteActivity 的 bind/advertise extras。
- watch 是用户通过正式“仅观看”按钮关闭本地控制偏好；host 仍开放真实输入，便于验收恢复是否错误开启控制。两轮都保留真实音频与音量 43。
- 客户端在 before / pip / restored / rotated / fullscreen-pip 五阶段采样真实 PixelCopy 像素 nonce 和递增 frame，同时断言 Activity、AndroidMediaView、SurfaceView、Surface、registry ID、native owner、sessionSerial 和完整媒体上下文不变。保存每阶段 PNG。
- 控制轮两次实际按下远端输入并读取 host AccessibilityInputBridge 证据；第二次从全屏直接调用已保存的真实能力闭包进入系统 PiP，用于单独验收平台释放。恢复需同时恢复 port 和 mapper 的原输入选择；关闭需实际撤权、注销 Surface、回收 host capture，旧闭包不能再入 PiP。
- 两端 JUnit 必须正常退出且精确报告一个成功测试；skip/assumption/崩溃/非零退出/缺项均失败。客户端退出成功后才转交 release 文档，随后 host 才可完成。归档与 suite 两次核验提交 SHA、run/attempt、APK hash、双方真实身份、会话、输入探针原件、所有帧与关闭证据。
- 新增 pip_pair.py / pip_network.py / pip_evidence.py 和各自 Python 回归。工作流的源码检查 job 执行 PiP/音量 Python 回归；media concurrency 原 `cancel-in-progress:false` 保留。

### 正式网络地址与云端可达路线

源码证据：共享 `domain/Routes.kt` 的连接 payload 使用 `0.0.0.0:0`；`engine/core/src/control_plane/material.rs:203` 绑定实际 socket，并以连接 `192.0.2.1:9` 的探测 socket 选择本地 IP，通告实际 ephemeral port。MainActivity 没有测试 Activity 的固定地址覆盖。现有双 AVD 各自的 10.0.2.0/24 NAT 无法把另一设备通告的本地地址直接解释为对端，因此新增接线保留正式候选，配置测试网络本身：

1. 在真正 GitHub hosted 环境内确认两台 AVD 支持 adb root，记录实际 UID、接口、所有路由和 host NAT 原状；本机没有执行这些命令。
2. 客户端 instrumentation 在真实 MainActivity 注册后，以同一应用 UID 和同一 IPv4 UDP 探测目标记录实际 bind_ip；与当前 attempt/source/APK 绑定。编排确认该观测后才放行正式连接 UI。
3. 持续读取 client `/proc/net/udp`，仅选该应用 UID 的 IPv4 wildcard socket，排除回环媒体代理。为实际随机端口配置 emulator UDP redir；在 host 仅针对本应用 UID、通告 IP 和对应 UDP 端口配置 OUTPUT DNAT 到 runner 网关的映射端口。保留原 host 48751 转发，客户端不再假设固定 48752 为应用端口。
4. 双端仍执行原身份批准、TLS/QUIC 与媒体授权检查，转发不改应用候选或媒体内容。清理只删除本轮规则/映射，并恢复原 adbd 权限状态。
5. 云端产物包含 `pip-network.json`、`pip-network-commands.txt`、`pip-client-udp.txt`、每个被映射端口的原始 `pip-client-udp-<port>.txt`、`pip-host-nat-counters.txt`，以及两端设备信息、原始 JUnit、logcat、录屏、归档和 SHA256SUMS。

当前证据是源码路径与 Python mock/文件解析；尚无此实现的云端可达性结果。最小待验条件是现有 API34 Google APIs AVD 的 root、/proc/net/udp 和 iptables OUTPUT DNAT 可用，并成功返回真实媒体帧。能力缺失、转发失败或没有实际返回帧均保留具体命令输出并使该轮失败，不能标记配对通过。

### 本机验证结果

- 新增 PiP Python 回归 **13 项通过**：control/watch 编排、源绑定、旧轮次/异常 JUnit/缺少 release、网络失败与清理、真实 /proc 格式解析、归档原件与五阶段 PNG、错误 owner/帧/输入/音量/关闭证据拒绝。
- 原音量 Python 回归 **14 项通过**，原双端结果优先级回归 **4 项通过**，合计 **31 项**。
- 临时脚本 `C:/Users/HEI/.fastctx/world/conversations/codex-91462209/scratch/verify_328.py` 执行通过；结果 `verification-328.json`。内存模型分别重放替换在 stop 前、替换在 stop/destroy 之间、重复 stop/destroy，并验证两种恢复回调顺序与控制/观看偏好。模型记录 closeSession 调用目标，不能代替 Android 生命周期执行。
- **17 个 Kotlin 文件**通过 tree-sitter 语法解析，**8 个 Python 文件**通过 AST 解析；Manifest XML、单一且不受 PiP 条件包围的 RemoteMediaSlot、原 AndroidView/Surface 构造数量保持检查通过。
- YAML 解析及 host-pair 内 **6 段 Python**解析通过。工作流另外 11 个 job 结构不变；并发取消策略不变。13 个关键冻结文件与 dev 基线逐字节一致；最终路径白名单、UTF-8/LF、git diff --check 均通过。
- 原始结果：同 scratch 下 `pip-tests-328.txt`、`volume-tests-328.txt`、`pair-result-tests-328.txt`；精确后续提交路径为 `paths-328.txt`。解析依赖仅复用并复制已有 Python tree-sitter wheel 内容至本会话 scratch。

### 主代理接续事项

1. 整合本分支的 321 拣选提交和后续修复提交后，由主代理统一推 dev/dispatch；同 SHA 云端执行 Android 编译/lint/androidTest 与独立名单、13 轮双端套件。
2. 父仓 `design-preview/shared-ui-contract.json` 的 `required_test_classes` 需新增 **`RemotePipPresentationTest`**；全限定类名 `io.github.chenming0v0.oreach.ui.remotemount.RemotePipPresentationTest`，含 2 项 commonTest。本任务仅交付类名，不修改该文件。
3. 已接线的现有双端设备为 API34。321 建议的客户端 API26/31/35、API24/25 不支持 PiP 分支与无 feature 设备仍属于额外云端覆盖；本报告不把这些环境写为已运行。

### 提交与写集

- 321 拣选 SHA：`0b1d429e2661af9d82bb23ffaf8015f9f917f4ed`。
- 后续修复 SHA：`31af00933fd542bd37f317f698c1c6193290034c`；标题 `fix: 修复画中画迟到回收并接通云端双端验收`。
- 提交方式：`git commit --only --file ... -- <15 个精确路径>`；核验提交父节点与路径集合一致，提交后 `git status --porcelain` 为空。
- 本轮后续修改 15 路径；连同 321 相对 dev 基线共 28 路径。精确路径清单附后。
- 本机未编译、未执行 Android/ADB/媒体、未推送/dispatch；没有派生或联系其他代理。父仓报告不纳入 Oreach 源码提交。

#### 本轮后续修复的精确 15 路径

- `.github/workflows/media-control2.yml`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipOwnerTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SystemPipEvidence.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SystemPipHostTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SystemPipUserPathTest.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipOwner.kt`
- `tests/media/android-client/cloud_instrumentation.sh`
- `tests/media/app/android/cloud_pair.py`
- `tests/media/app/android/pip_evidence.py`
- `tests/media/app/android/pip_network.py`
- `tests/media/app/android/pip_pair.py`
- `tests/media/app/android/test_pip_evidence.py`
- `tests/media/app/android/test_pip_network.py`
- `tests/media/app/android/test_pip_pair.py`
- `tests/media/app/android/test_volume_pair.py`

#### 连同 321 相对 dev 基线的全部 28 路径

- `.github/workflows/media-control2.yml`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipAvailabilityTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipOwnerTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SystemPipEvidence.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SystemPipHostTest.kt`
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/SystemPipUserPathTest.kt`
- `androidApp/src/main/AndroidManifest.xml`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaContent.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidMediaPort.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipOwner.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipSurface.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidPipWindow.kt`
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/media/AndroidRemotePlatform.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiFormalRemoteMount.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/integration/UiRemotePlatform.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionContract.kt`
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/session/RemoteSessionScreen.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/remotemount/RemotePipPresentationTest.kt`
- `tests/media/android-client/cloud_instrumentation.sh`
- `tests/media/app/android/cloud_pair.py`
- `tests/media/app/android/pip_evidence.py`
- `tests/media/app/android/pip_network.py`
- `tests/media/app/android/pip_pair.py`
- `tests/media/app/android/test_pip_evidence.py`
- `tests/media/app/android/test_pip_network.py`
- `tests/media/app/android/test_pip_pair.py`
- `tests/media/app/android/test_volume_pair.py`
