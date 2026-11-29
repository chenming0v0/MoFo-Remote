# 23 · Oreach 应用独立审查

日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

审查结论：发现 **4 项 P1 阻塞、2 项 P2 生命周期问题**，当前不具备交付验收条件。源码保持只读；本次仅写本报告和当前 fastctx scratch 中的依赖样本、临时脚本及证据。没有本地编译、Git 写操作、触发云端任务或调用子代理。

## 云端状态与证据时间边界

任务发起及本次首次查询时，云端尚未启动：四份实施报告均明确未运行；首次 `gh run list --repo chenming0v0/Chenova-Oreach --branch dev2 ...` 返回 `[]`。

审查过程中其他工作已提交集成快照并启动 CI。本次后续只读查询发现真实失败记录，因此报告截止状态更新为：**云端工作流已启动，但均在编译前失败；没有成功编译、APK/EXE 或运行验收证据**。本次未发起这些工作流。

读取了以下 run 的 job JSON 和 `gh run view --log-failed`，均对应 Oreach `6d79e09f04df2bb52f7b9484e830c1448dc78e07`，创建时间为 2026-11-29 03:58:01 UTC / 北京时间 11:58:01：

| 工作流 | 实际失败点 | 后续状态 |
|---|---|---|
| [Engine control2 · 46222683199](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46222683199) | `Bootstrap lock only when absent`：serde 精确版本冲突，退出 101 | Rust 测试、编译、绑定生成跳过；Windows/Android job 跳过 |
| [Windows Control2 · 46222683253](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46222683253) | `android-actions/setup-android@v3`：找不到 `tools` 包，退出 1 | DLL、Kotlin、EXE 未开始；失败证据上传另因不存在输出文件而失败 |
| [Android control2 · 46222683202](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46222683202) | debug x86_64 的 `setup-android` 同样找不到 `tools` | APK 编译未开始；emulator-smoke 跳过 |

以下 F01/F02 的绑定问题是源码与固定版本模板展开证据，F03/F04 是受源码断言约束的事件序列复现；均不伪称为已运行 Kotlin、Rust 或设备测试。F05/F06 另外具有上述实际 CI 失败日志。

## 问题

### F05 · P1：Oreach 与 Ornova 的精确依赖版本互斥，锁文件无法生成

- **位置**：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/Cargo.toml:16`、`:17`；对应依赖 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/Cargo.toml:27`、`:28`。Git 依赖入口在 Oreach 同文件第 14 行。
- **触发**：任何平台首次解析当前工作区，Ornova 从 `dev2` 解析到日志中的 `125064eb`。
- **复现证据**：`review23_ci_repro.py` 从两个真实 TOML 提取精确约束，得到 `serde =1.0.229 / =1.0.219`、`serde_json =1.0.154 / =1.0.140`。真实 Engine run 日志第 15–27 行明确报 `failed to select a version for serde`，并同时列出前两项 serde 约束。
- **影响**：引擎连 Cargo.lock 都不能生成，三个原生目标及依赖它们的平台构建均被阻塞。serde_json 的约束差异也应一起处理；当前云端首先报出的是 serde。
- **最小修复建议**：由跨仓集成人统一兼容依赖的精确版本，云端重新生成并审核 Cargo.lock，固定 Ornova rev 后再运行各平台工作流。

### F06 · P1：SDK 初始化沿用已失效的默认 `tools` 包，两平台工作流提前退出

- **位置**：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/windows-control2.yml:63`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/android-control2.yml:51`、`:179`。
- **触发**：执行 Windows、Android build 或后续 emulator 的 SDK 初始化步骤。
- **复现证据**：官方 `android-actions/setup-android@v3` 的 `action.yml:21–24` 将 `packages` 默认设为 `tools platform-tools`，这三个调用均未覆盖。临时脚本提取三个实际调用并验证默认参数；Windows 与 Android 实际日志同时包含 `packages: tools platform-tools`、`Warning: Failed to find package 'tools'` 以及 sdkmanager 退出 1。
- **影响**：后面的固定 SDK 安装、编译和运行验证完全到不了；不能用后续正确的 `platforms;android-37.0` 配置弥补此前失败。
- **最小修复建议**：三个 setup-android 调用显式指定有效的 `packages: platform-tools`，保留后续固定版本 SDK/NDK 安装，再重跑云端。首轮失败前无产物导致 Windows failure artifact 上传报错是次生现象，不另列问题。

参考：[setup-android v3 官方 action.yml](https://github.com/android-actions/setup-android/blob/v3/action.yml)。

### F01 · P1：FFI 错误字段 `message` 与 UniFFI Kotlin 生成属性冲突

- **位置**：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/src/lib.rs:9`，导出 `Failure { code: String, message: String }`；两个生成配置均未设 rename：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/uniffi-android.toml:2`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/uniffi-desktop.toml:2`。
- **触发**：使用固定 UniFFI 0.33.0 为实际 FFI 生成并编译 Kotlin。
- **复现证据**：下载固定版本 `uniffi_bindgen-0.33.0`，核对 `ErrorTemplate.kt:31–38`、`macros.kt:151–155`、`gen_kotlin/mod.rs:473–479`、`kotlin/mod.rs:107–125`。非 flat 错误模板为每个字段生成 `val`，然后无条件生成 `override val message`；命名转换只做 camelCase/反引号，当前配置无重命名。临时脚本从本仓 Rust 字段提取并展开对应模板片段，得到同一个类中的两项 `message` 声明：

```kotlin
class Failure(
    val `code`: String,
    val `message`: String
) : EngineException() {
    override val message
        get() = "code=${ `code` }, message=${ `message` }"
}
```

脚本断言输出 `conflicting_properties = {"message": 2}`。展开结果保留在 `ffi-error-template-expanded.kt`，不是实际 bindgen 或编译产物。

- **影响**：Android/Windows 生成绑定存在重复属性声明，Kotlin 编译无法完成。现有 Python FFI smoke 不编译 Kotlin；Windows 暂存脚本只查包名和 Engine 方法，也不能发现这个问题。
- **最小修复建议**：优先在 Android/Desktop 两个 UniFFI 配置中统一重命名错误字段，例如将 `EngineError.Failure.message` 映射为 `detail`；或协调修改 FFI 字段名及契约。保留稳定 `code`，不要手改临时生成的 Kotlin。云端必须生成真实绑定并编译两端确认。

参考：[UniFFI 0.33.0 固定源码包](https://static.crates.io/crates/uniffi_bindgen/uniffi_bindgen-0.33.0.crate)。

### F02 · P1：Android minSdk 24 未启用 UniFFI 的低版本 Java 兼容选项

- **位置**：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/uniffi-android.toml:2–5`；最低版本声明 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/build.gradle.kts:26`；真实调用入口 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/NativeEnginePort.kt:43`。
- **触发**：在声明支持的 Android API 24–27 上首次导出身份或调用 Engine.request。
- **复现证据**：0.33.0 `Config.java_8_compatible` 默认 false；当前 Android TOML 只设 `android=true`。`ObjectTemplate.kt:225–240` 的 `uniffiCloneHandle()` 默认分支直接调用 `java.lang.ref.Reference.reachabilityFence(this)`，未做 SDK 分支。官方 Android API 页标明该方法从 API 28 才加入。临时脚本读取配置、模板及下载的 API 文档，断言受影响版本为 `[24,25,26,27]`。固定版本 UniFFI 文档也明确要求 minSdk 低于 28 时开启此选项。
- **影响**：APK 的最低系统支持与生成绑定使用的运行时 API 不一致；修复前述编译阻塞后，API 24 smoke/低版本设备会在实际句柄调用处触发缺少方法或相关 lint 失败，无法完成引擎初始化。`android=true` 仅解决 Android cleaner 选择，不会自动开启这个兼容分支。
- **最小修复建议**：在 Android 的 `[defaults.bindings.kotlin]` 下加入 `java_8_compatible = true`，重新生成绑定；云端检查生成代码并运行已配置的 API 24 真实 FFI 用例。

参考：[UniFFI v0.33.0 Kotlin 配置文档](https://github.com/mozilla/uniffi-rs/blob/v0.33.0/docs/manual/src/kotlin/configuration.md)、[Android Reference.reachabilityFence](https://developer.android.com/reference/java/lang/ref/Reference#reachabilityFence(java.lang.Object))。本次未执行 D8 或 Android 设备代码。

### F03 · P2：Android 在握手途中旋转屏幕会关闭 Application 持有的会话

- **位置**：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/service/SessionController.kt:88–95`；调用 scope 来源 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt:53–55`；清理在 SessionController 同文件 `:146–155`。
- **触发**：用户点击连接，前台服务 ready，原生握手仍在运行时旋转屏幕或触发 Activity 重建。
- **复现证据**：共享 ConnectionStore 使用 `rememberCoroutineScope`，旧 Composition 销毁会取消其 operation。SessionController 的 request 仍继承此调用 Job；同步 FFI 结束后 `ensureActive()` 抛 CancellationException，由通用 `catch (Exception)` 捕获，随后以 NonCancellable 调用 `finishLocked()`，执行 `native.close()` 和 `stopService()`。临时脚本先断言这些真实源码分支，再用明确的 entered/release 事件复现：`service ready → rotation cancels scope → handshake connected → finishLocked → engine closed/service false`；未旋转对照组保持 connected/service true。
- **影响**：前台服务/Application 持有的连接仍受页面临时 Job 取消影响，用户仅旋转屏幕就会中止连接，重建后只能看到 idle 并重新交换邀请。
- **现有测试边界**：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/AndroidSmokeTest.kt:123–126` 等 listen 已返回后才 `scenario.recreate()`，没有覆盖请求进行中的重建。
- **最小修复建议**：让会话建立操作归 Application/SessionController 的任务作用域所有，区分页面订阅取消与用户明确停止；仅明确停止递增 epoch 并清理。保留有界握手和迟到成功防护，云端增加“握手受控等待时重建 Activity”的针对性用例。

此处事件模型证明控制流，实际 Kotlin 调度与设备重建仍需云端 instrumentation 验收。[Kotlin withContext 取消语义](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/with-context.html)。

### F04 · P2：退出登录遇到 Activity 重建时，本地令牌清除被取消绕过

- **位置**：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:127–139`，尤其 `:133`；调用 scope 同样来自 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt:53–55`。
- **触发**：用户点击“退出并清除本地令牌”，HTTPS logout 等待期间旋转屏幕；IO 返回到已取消页面 Job 时触发 CancellationException。
- **复现证据**：logout 对普通错误会继续执行 `repository.clearToken`，但专门对 CancellationException 立即重抛，清理不在 finally，也未使用 NonCancellable。临时事件脚本复现真实顺序，远端已经撤销成功而调用方取消时，输出 `remote_revoked=true, token=test-token`；正常对照输出 `token=null`。
- **影响**：已经按下退出的用户重建页面后仍恢复该服务器令牌，显示“发现安全存储令牌”；若取消发生在等待平台请求锁、尚未向服务器发送前，本地与远端会话都会保留。这违背该按钮和实现报告声明的“退出清除本地令牌”行为。
- **最小修复建议**：对用户确认退出的选定 profile，在取消安全的 finally 路径清除本地令牌，或先清除本地凭据再尝试远端撤销；网络操作仍保持有界。补充 logout 中途取消后重新加载安全存储的针对性云端测试。

同 F03，本项为源码约束下的事件模型复现，未执行 Kotlin/设备测试。

## 用户指定疑点的核查结果

### UniFFI 0.33 CLI：`--library` 仍兼容，不列为缺陷

Windows workflow `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/windows-control2.yml:113` 确实仍写 `generate --library target/.../oreach_engine.dll`。

但固定版本源码 `uniffi-0.33.0/src/cli/uniffi_bindgen.rs:79–99` 明确保留 `#[clap(long = "library")] _library_mode: bool`，标记 Deprecated；`source: Utf8PathBuf` 独立作为位置参数。因此这条命令中的 DLL 路径仍解析为位置参数，不是传给一个已删除的选项。`oreach-bindgen` 直接调用官方 `uniffi_bindgen_main()`，没有另一层不兼容解析。

临时脚本根据真实声明提取并检查 Windows 命令参数，得到 `COMPATIBLE`。可以清理旧开关以统一风格，但它不是当前阻塞；没有冒充已运行真实 bindgen CLI。两个 `[defaults.bindings.kotlin]` 全局配置形式正确，Android 与 Desktop 包名、库名一致。

### Java target 17 / miuix Java 21：版本差异已证实，编译失败尚未证实

- 本组 `.temp/miuix/build-logic/src/main/kotlin/BuildConfig.kt:5,16` 实际是 **0.9.5 / JDK21**；`.temp/miuix/gradle/libs.versions.toml:11` 是 Compose 1.13.0-rc01。该参考 checkout 与应用锁定的 miuix 0.9.4 不同，因此另外下载官方 0.9.4 sources.jar、Desktop JAR、Android AAR 和 Gradle module 元数据核查。
- 直接读取 class header：Desktop **562 个 class 全部 major 65**，Android **568 个 class 全部 major 65**，即 Java21。消费者 `app/build.gradle.kts:19,22,50–51`、`desktopApp/build.gradle.kts:14,21–22`、`androidApp/build.gradle.kts:57–58,70` 均设 Java/Kotlin target17，CI JDK 为21。
- 发布的 Desktop module 变体没有 `org.gradle.jvm.version=21` 属性；本次应用直接调用的 miuix UI API 也未发现公共 inline 入口。因此不能仅凭 major65 就断言“Gradle 无匹配变体”或“必然 inline 编译错误”。JDK21 本身能够加载这些类。
- **保留为首轮云端验证点**：F01/F02/F05/F06 排除后，实际执行共享 Kotlin 编译、Android D8/lint、API24 与 Windows 打包运行。当前 CI 在这些步骤之前失败；现有证据不足以确认完整依赖树和转换链兼容，也不足以把此差异列为确定缺陷。

### Windows SDK 包名

当前 `windows-control2.yml:66` 已为 `platforms;android-37.0`，与 Android workflow 一致。报告13中旧的 `android-37` 疑点不适用于当前源码。

## 已检查边界与实际证据

| 边界 | 本次核查内容与结果 |
|---|---|
| 固定接口与原生加载 | EnginePort/SecretStore/OreachApp 签名与契约一致；平台调用真实生成 Engine，无成功 mock。Windows 先设置绝对 `uniffi.component.oreach_engine.libraryOverride` 再创建 Engine，模板使用同一属性；配置/命名一致。发现的绑定阻塞见 F01/F02。 |
| 状态与真实诊断 | UI connect 检查 connected、transport、session/peer；probe 校验回文及非负有限 RTT、495 UTF-8 字节限制。Engine probe 经工作线程送入 DirectSession，等待真实解密回复；无本地假 echo。监听/连接错误发布 snapshot。已检查 UI generation、取消后 disconnect 等待、防迟到覆盖。 |
| 断线与关停 | Ornova `transport/session.rs:198–208` 有 15 秒保活、60 秒无接收过期和一小时会话期限，不能误报为永久假 connected。Rust Worker stop 设置取消标志并 join；Engine shutdown/Drop 关闭工作线程。监听取消最坏约10秒、连接约8秒，平台 IO 调度；Windows关闭窗口先在IO线程shutdown再退出。Android通知停止/服务销毁走同一controller，正常停止先使token失效，避免递归清理。进行中的页面重建问题见F03。 |
| Android权限/前台服务 | Manifest 声明 INTERNET、ACCESS_LOCAL_NETWORK、通知和 connectedDevice FGS；具备 CHANGE_NETWORK_STATE 先决声明。请求 LAN 授权后才启动监听/连接；私网 HTTPS 经权限门控；通知拒绝仍允许服务。服务非导出、START_NOT_STICKY、immutable PendingIntent、先前台 ready 再握手。已对照官方 Android17 权限及 FGS 文档。实际授权弹窗、后台限制和服务调度尚未运行。 |
| Android终止状态 | controller 会把异常状态的消息保存到 notice 后回收原生实例；后续 status 会重新创建 idle 实例。完整结构化错误码不会由 controller 保留，但当前 MainActivity 订阅 notice 显示终止消息；没有把这个行为单独写成“错误完全丢失”的缺陷。 |
| Android Keystore | AES-GCM随机IV、key作AAD、哈希文件名、AtomicFile、noBackupFilesDir和allowBackup=false；已有密文而密钥缺失时拒绝静默重建。初始化通过同一NativeEnginePort Mutex；实际Keystore运行待云端。 |
| Windows DPAPI | 当前用户 DPAPI，无 LOCAL_MACHINE；key进入附加熵与文件名散列；加密后原子替换，身份创建有跨进程文件锁；损坏密文不会当作不存在重新生成身份。实际DPAPI往返待云端。 |
| 服务器隔离 | 脚本按真实normalizeOrigin正则验证大小写、默认443与尾斜线归一；不同端口保持独立，拒绝http/userinfo/path/query/越界端口。相同origin重用稳定profile ID；不同origin独立token key；信任材料变化先清令牌。账号busy期间阻止切换、恢复令牌先显示待验证。当前正式OpenAPI的login/account/logout字段与调用相符。注销取消问题见F04。 |
| HTTPS与凭据 | backend独立client、HTTPS-only、no_proxy、禁止重定向、同origin、/v0路径限制、有界body/response/超时。pin为前置条件并验证证书名称/有效期/TLS签名；不跨server复用连接池/token。非2xx真实抛错，目前统一unavailable导致401/限频提示不细分，作为已知体验限制而非伪成功。TLS集成测试源码已读，未运行。 |
| APK/SO路径 | workflow产物 `androidApp/build/generated/jniLibs/<abi>/liboreach_engine.so` 与sourceSets、绑定目录和固定library名一致。校验器要求最终 `lib/<abi>/liboreach_engine.so` 与 `libjnidispatch.so`，检查DEX、ABI、manifest、ZIP/ELF16KB对齐和依赖闭包。独立下载真实JNA5.19.1 AAR，调用现有纯Python ELF解析器：arm64/x86_64均2个LOAD、依赖仅libc/libdl/libm，对齐检查通过。尚无Oreach APK可作最终包验收。 |
| EXE/JRE/DLL路径 | native暂存windows-x64/native，Compose资源根与loader一致；includeAllModules=true；应用镜像预期包含runtime/bin/server/jvm.dll和app cfg；便携ZIP打包完整目录。smoke明确清外部Java环境并检查javaHome/current镜像DLL路径、中文路径、缺库、安装卸载。未生成或运行实际EXE/JRE镜像。 |
| 签名与版本 | Android release要求四项固定签名secret，缺失不退debug签名；versionName=0.1.0-control2.1、versionCode=1、arm64 release；Windows展示完整版本，jpackage=0.1.0，固定upgrade UUID。Windows没有Authenticode签名，脚本仅记录状态。secret是否就绪、最终签名证书和哈希均无可验证产物。 |
| Workflow验收门禁 | push/PR分支限制、upload-artifact缺文件失败、Cargo锁/来源与SHA256SUMS记录已读；Android emulator依赖build、真实instrumentation文本判定，Windows真实自检/首帧/安装链已编码。UI headless允许明确skipped并记录build-info，故云端绿灯也不能自动等同UI运行通过。当前真实失败见F05/F06。 |
| 原有功能与范围 | 初始工程主要为空目录骨架；未发现原有媒体功能被删。本次M1诊断UI明确不含媒体、输入控制、tsnet或副屏；能力位保持false。未把这些已明示的后续能力缺口重复列为本轮代码缺陷。 |

Android资料：[局域网权限](https://developer.android.com/privacy-and-security/local-network-permission)、[前台服务类型](https://developer.android.com/develop/background-work/services/fgs/service-types)。

## 可重放证据

临时目录：`C:/Users/HEI/.fastctx/world/conversations/codex-9dc4cb98/scratch`。

| 文件 | 内容 |
|---|---|
| `review23_repro.py` / `review23-results.json` | F01/F02源码模板与API边界复现、F03/F04事件模型及正常对照、CLI反证、miuix class版本、origin隔离、源码哈希 |
| `ffi-error-template-expanded.kt` | 从当前Rust错误字段和0.33.0模板展开的冲突片段；未编译 |
| `review23_ci_repro.py` / `review23-ci-results.json` | F05精确依赖交集、F06 SDK默认参数及实际失败日志交叉断言 |
| `run-46222683199.json`、`run-46222683253.json`、`run-46222683202.json` 与各自 `-logs.txt` | 实际job/step结论和失败日志 |
| `oreach-runs.json` | 后续查询返回的43条run记录，含6条本组失败记录 |
| `review23-jna.json` | 真实JNA AAR/ELF哈希、16KB与DT_NEEDED校验结果 |
| `source-before.json` | 审查开始时Oreach105个文件的SHA256基线 |
| `deps/downloads.json` | 固定UniFFI/miuix下载URL、大小及SHA256；`deps/`还保留官方文档和SDK action元数据 |

复核命令（均无需编译）：

```text
python C:/Users/HEI/.fastctx/world/conversations/codex-9dc4cb98/scratch/review23_repro.py
python C:/Users/HEI/.fastctx/world/conversations/codex-9dc4cb98/scratch/review23_ci_repro.py
```

两份临时脚本全部断言通过，表示上述缺陷/反证/对照按说明复现，并非产品测试通过。另执行引擎现有纯静态 `check_static.py`：38文件通过UTF-8/LF、TOML、Python AST及配置检查；`git diff --check`通过。审查开始到本报告写入前，Oreach **105文件哈希逐项相同**；期间Git提交状态变化来自其他工作，本次没有Git写操作。

## 后续验收门槛

先处理F05/F06使云端走到构建，再处理F01/F02并验证真实生成绑定、Android API24、Windows Kotlin/JNA加载。F03/F04需要进行中重建/取消测试，不能用目前“listen完成后才旋转”的用例替代。之后才能验证实际APK/EXE结构、签名、系统安全存储、前台服务、UI首帧与两台设备的邀请/加密probe/断开；本次无这些运行通过结论。
