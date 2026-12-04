# Android 工程与 APK 云端构建探索报告

日期：2026-11-29。任务：01，第一轮只读探索。根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

本报告依据当前源码、上游本地快照、官方文档、Maven/Google SDK/crates.io 已发布元数据。依赖归档只在 Python 内存中读取；没有运行 Gradle、Cargo、SDK 安装或本地编译。本轮唯一写入文件为本报告。下文尚不存在的模块、接口和命令均为第二轮实现契约建议，实际通过情况须由云端构建记录确认。

## 1. 当前事实与首版边界

| 当前事实 | 本地依据及影响 |
|---|---|
| Oreach 尚未实现 Android 工程 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/README.md:38` 明确骨架阶段；`app/src/common`、`app/src/android`、`app/src/desktop`、`engine/ffi`、`engine/client/android`、`engine/host/android` 只有 `.gitkeep`。未发现 settings/build Gradle、Wrapper、Manifest、Kotlin 源码、Cargo.toml 或 Oreach Android workflow。 |
| Android 主目标为 arm64 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/README.md:15` 列出 `aarch64-linux-android`；首个 APK 应明确标注 arm64，x86_64 用于云端模拟器验证。 |
| 根工作流只检查工作区 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.github/workflows/control2.yml:21` 仅有 checkout、diff/产物跟踪检查和文档存在性检查，不会生成 APK。Android 构建须落到 Oreach 独立仓库。 |
| 首版为实验预览 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/DECISIONS.md:6` 规定全部编译在 GitHub Actions；版本 `v0.1.0-control2.1`，M0/M1 为关键路径。发布要求见 `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/RELEASE-CHECKLIST.md`。 |
| Moonlight Embedded 不含可直接使用的 Android 客户端壳 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/README.md:5` 定位嵌入式 Linux；`CMakeLists.txt:13`、`:32` 强依赖 evdev/udev；Android 客户端是 README 另列的上游项目。 |
| Sunshine 当前快照无 Android 采集实现 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/src/platform/` 为 Windows/Linux/macOS 及共用代码；`README.md:249` 采集矩阵没有 Android。CMake 依赖文件里出现 ANDROID 判断不等于拥有 Android host。 |
| 行尾策略已存在 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.gitattributes:1` 指定文本 LF、bat CRLF。读取时该文件自身为 CRLF，且初次状态显示为未跟踪；现有根仓/子仓改动由主代理管理。本轮 `git diff --check` 无报错，未归一化或改动既有文件。 |

**首版建议交付：** 可签名安装的 arm64 APK；共享 miuix 页面；真实加载 Rust 引擎并显示版本/能力；HTTPS 服务器配置及凭据安全存储；在协议与服务端契约落定后完成一次实际设备连接、往返探测和断开；正在连接/连接中会话的通知与停止入口；权限拒绝、加载失败、连接失败可见且状态真实。

用“引擎已加载”“控制通道已连接”区分“远程画面已开始”。若第二轮只接通 FFI，则只能交付 M0 APK；只有实际配对/连接/往返成功才能认领对应 M1 通路。不能因 UI 有控制端/被控端切换就认领媒体链、tsnet 或完整 M1。

**后续媒体链：** Android 控制端需要协议接收与 MediaCodec 解码、Surface 输出、输入回传；Android 被控端需要用户授权的 MediaProjection、编码和无障碍输入桥。Windows→Android/Android→Windows 端到端画面与输入、后台恢复、音频、手机副屏分别验收。当前骨架不支持把 M0–M4 描述为一次短周期即可完整完成。

## 2. 可落地版本组合与核实证据

推荐先由主代理与共享 UI 方向锁定下面一套版本，Android、Desktop 共用版本目录。它是已核实发布物与官方兼容范围的候选组合，尚未经过本项目云端编译。

| 项目 | 推荐固定值 | 依据/用途 |
|---|---|---|
| Gradle Wrapper | `9.7.0` | 在 Kotlin 2.4.21 官方完整支持范围内；官方发行 checksum 已读取。 |
| Android Gradle Plugin | `9.3.1` | Google Maven POM 可读取；AGP 9.3 支持 API 37，最低 Gradle 9.5.0。 |
| Kotlin / Compose compiler 插件 | `2.4.21`，两者同版 | KGP 文档支持 Gradle 至 9.7.0、AGP 至 9.3.1。 |
| Compose Multiplatform | `1.12.2` | Maven Central 已发布稳定版；Android 映射 Compose 1.12.1。 |
| miuix UI | `top.yukonga.miuix.kmp:miuix-ui:0.9.4` | 已发布稳定版；metadata 要求 Kotlin stdlib 2.4.20、Compose foundation 1.12.0，建议用上述补丁版本对齐。 |
| JDK / JVM target | Temurin `21` / target `21` | 已解析 miuix 0.9.4 Android classes.jar 与 desktop JAR：全部类的 major version=65（Java 21）。工具链及 Java/Kotlin target 均设 21，桌面随包 JRE 也必须 ≥21；Android 由 D8 转换，平台 API 使用仍按 minSdk 24 约束。 |
| SDK | `minSdk=24`、`compileSdk=37.0`、`targetSdk=37` | miuix-ui/core/squircle 0.9.4 的 AAR Manifest 为 min 24，AAR metadata 为 minCompileSdk 37、minor 0；Compose Android UI 1.12.1 同样要求 compile 37。 |
| SDK 包名 | `platforms;android-37.0`、`build-tools;37.0.0` | Google repository2-3.xml 已确认存在；不要写成不存在的 `platforms;android-37`。 |
| NDK | `28.2.13676358`（r28c） | Google SDK 索引已确认；使用其 clang/linker，并验收 16 KB ELF 对齐。 |
| Activity Compose | `androidx.activity:activity-compose:1.13.0` | Google Maven AAR 已读取，minCompileSdk 36、minSdk 23，适配本组合。 |
| Android Core | `androidx.core:core-ktx:1.17.0` | Google Maven AAR 已读取，minCompileSdk 36；用于 ServiceCompat 等。 |
| Coroutines | `1.11.0` | Central metadata 及 Android POM 已核实；common 使用 core，Android 使用 android 调度器。 |
| UniFFI / bindgen | `=0.33.0`，同版固定 | crates.io 已发布；由 Rust 方向统一生成 Kotlin 绑定。 |
| JNA | Android `net.java.dev.jna:jna:5.19.1@aar`；Desktop 同版本普通 JAR | UniFFI Kotlin 使用 JNA；AAR 内含 Android `libjnidispatch.so`。 |
| Rust / cargo-ndk | Rust `1.100.1`；cargo-ndk `4.1.2` | stable channel 与 crate 已核实；cargo-ndk 要求 Rust ≥1.86。Rust workspace 最终统一值由 Rust 方向锁定。 |

Wrapper `gradle-9.7.0-bin.zip` 的 `distributionSha256Sum`：

```text
84fbba45c7f4c64abc77460e1c00f541e9f960e3c7ed2538f1ede19eacd873ae
```

兼容依据：[Kotlin Gradle 兼容表](https://kotlinlang.org/docs/gradle-configure-project.html)、[AGP 9.3 兼容表](https://developer.android.com/build/releases/agp-9-3-0-release-notes)、[Compose 平台版本映射](https://kotlinlang.org/docs/multiplatform/compose-compatibility-and-versioning.html)、[Gradle 发行 checksum](https://services.gradle.org/distributions/gradle-9.7.0-bin.zip.sha256)。发布物证据：[miuix 0.9.4 metadata](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui/0.9.4/miuix-ui-0.9.4.module)、[miuix Android AAR](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui-android/0.9.4/miuix-ui-android-0.9.4.aar)、[SDK 索引](https://dl.google.com/android/repository/repository2-3.xml)。

### 与本地 miuix 快照的差异

`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/gradle/libs.versions.toml:2` 为 AGP 9.5.3 / Kotlin 2.4.21 / Compose 1.13.0-rc01；`gradle/wrapper/gradle-wrapper.properties:3` 为 Gradle 9.9.3；`build-logic/src/main/kotlin/BuildConfig.kt:5` 写 `LIBRARY_VERSION=0.9.5`、compile 37 minor 2、min 24、JDK 21。

查询 Maven metadata 时，0.9.5 最高发布物是 `0.9.5-rc02`，没有稳定 `0.9.5`。因此不可从 BuildConfig 数字直接拼发布坐标；也不能用 Kotlin 2.1.x / Compose 1.8.x 去消费当前 miuix 二进制。推荐 0.9.4 的原因是已有稳定发布物与可检查的 AAR，不是声称其所有传递依赖均为稳定版：其 metadata 仍含 `material3-window-size-class:1.12.0-alpha03`，需锁依赖并在 CI 解析。

当前快照可参考结构，API 以选定版本 sources.jar 为准。已在 0.9.4 sources.jar 核实 `top.yukonga.miuix.kmp.basic.Button(onClick, ..., content)`、`TextButton(text, onClick, ...)`、`Scaffold(..., content: (PaddingValues) -> Unit)` 和 `TextField(state: TextFieldState, ...)`；不要把 Material3 同名组件的参数照搬过来。使用 `MiuixTheme`，正常消费 Scaffold 提供的 padding；Android 输入法与系统栏避让由 Android 壳和共享页面协作处理。首版只依赖 miuix-ui；不因演示工程使用 blur、glass、HiddenApiBypass 就一并引入。上游 `AGENTS.md:36` 还特别标明 blur 的 Android minSdk 33。

## 3. Gradle 工程与共用接口

建议采用 AGP 9 的分模块结构：

- `:app`：KMP 共享库，`org.jetbrains.kotlin.multiplatform` + `com.android.kotlin.multiplatform.library` + `org.jetbrains.compose` + `org.jetbrains.kotlin.plugin.compose`；包含 `android { ... }`、`jvm("desktop")` 两个 target。
- `:androidApp`：普通 `com.android.application` 模块，依赖 `project(":app")`，提供 APK、Activity、Manifest、服务及 Android 系统入口。AGP 9 内置 Kotlin，不叠加 `org.jetbrains.kotlin.android`。
- `:desktopApp`：桌面入口及打包，由 Windows 方向维护，消费相同 `:app`。

这种拆分与本地参考 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/example/shared/build.gradle.kts:7`、`example/android/build.gradle.kts:7` 的实际结构一致。新 Android-KMP 插件只生成库，不能在同一个 KMP 模块上照旧挂 `com.android.application` 产 APK。官方：[Android-KMP 插件](https://developer.android.com/kotlin/multiplatform/plugin)、[AGP 内置 Kotlin](https://developer.android.com/build/migrate-to-built-in-kotlin)。

当前 `app/src/common` 等目录只是空骨架。建议采用默认 `commonMain/androidMain/desktopMain` 目录，主代理同步更新文档目录约定；若决定保留旧目录，则共享 Gradle 明确 `kotlin.srcDir(...)` 映射，不能只往 `src/common` 写 Kotlin 后期待默认编译。下节文件边界采用默认 source set 命名。

统一配置约束：

1. 版本唯一来源为根 `gradle/libs.versions.toml`；KMP 和 Android 插件复用同一 AGP，Compose compiler 与 Kotlin 同版。
2. `settings.gradle.kts` 在插件仓库声明 `google()`、`mavenCentral()`、`gradlePluginPortal()`；依赖仓库声明前两者。禁止依赖本地 `.temp` 源码目录。
3. :app 的 Android namespace 建议 `io.github.chenming0v0.oreach.shared`；Android applicationId 建议 `io.github.chenming0v0.oreach.control2`，应用名“辰夕易达·对照预览”；debug 后缀 `.debug`，versionName `0.1.0-control2.1`、初始 versionCode `1`，后续单调递增。
4. Java/Kotlin target 统一 21；AGP 内置 Kotlin 与 KMP 使用根插件解析到的 2.4.21，不在不同模块引入两套编译器版本。API 37.0 在新 DSL 中表达为 `compileSdk { version = release(37) { minorApiLevel = 0 } }`，不要把 `37.0` 当 Kotlin 整数赋值；:androidApp 的 `targetSdk=37`、minSdk=24。
5. 需要 Android 资源的 KMP 模块显式 `androidResources.enable=true`；首版壳资源放 :androidApp。Android-KMP tests 需显式启用 `withHostTest` / `withDeviceTest`，普通 :androidApp 的 `src/test` / `src/androidTest` 不受这一命名影响。
6. Gradle 不隐式触发本地 Cargo。生成绑定、原生库作为 CI 显式前置步骤；缺产物时构建明确失败。

### UI ↔ Android ↔ Rust 接口建议

这些名称应先进入共享接口契约，随后各方向实现，不是现有 API：

| 提供者 | 接口 | 调用约束 |
|---|---|---|
| 共享 UI | `OreachApp(engine: EngineClient, platform: PlatformServices)` | Android Activity 仅在 `setContent` 注入实现。 |
| 共享业务接口 | `EngineClient.getInfo()`、`connect(request)`、`disconnect(sessionId)`、`observeSession(): Flow<SessionState>`、`probe(sessionId)` | Kotlin common 不引用 JNA、Context、Intent、Surface。connect/probe 必须有真实结果。 |
| Rust FFI | `engine_info()`、`connect(...)`、`disconnect(...)`、结构化事件与错误 | 至少返回 engine 版本、协议版本、能力集合；媒体/tsnet 未实现时 capability 为 false；生成接口由 Rust 方向最终锁定。 |
| Android 平台 | `PlatformServices.permissions`、`SessionLifetime`、`CredentialStore` | 权限状态与业务连接状态分开；开启/停止服务由可见用户动作触发。 |
| Android 凭据存储 | `read(profileId)`、`write(profileId, secret)`、`delete(profileId)` | profile 按规范化服务器地址隔离；Keystore AES-GCM 加密后存私有数据，优先保存会话 token，避免持久化原始密码。 |
| 后续采集桥 | 请求授权、启停采集、挂接/释放 Surface 的平台接口 | 授权 Intent/MediaProjection 保留在 Android；不序列化到 common、Rust 或持久化文件。 |

同步的 JNA/网络调用放后台调度器，不能阻塞 Compose 主线程。Rust 异步导出按生成器要求接入 coroutine；回调到 UI 时切到 Main。会话对象由应用级容器/服务持有，不绑定 Activity 重建；通知停止和页面断开调用同一终止路径，避免双会话和泄漏。

Keystore 存密钥；token 密文、nonce、版本存到 `noBackupFilesDir` 等受控位置。密钥失效时重新登录并显示原因。HTTPS 与证书钉扎由网络实现层执行；Manifest 的 `usesCleartextTraffic=false` 不能替代 Rust socket/TLS 层验证。CA 验证、自签名指纹确认、换证书重新确认需与后端契约一致，不能用全局 trust-all。依据：[Android Keystore](https://developer.android.com/privacy-and-security/keystore)。

## 4. 权限与前台服务

### 首版权限

| 功能 | 声明/入口 | 行为 |
|---|---|---|
| 公网连接、网络状态 | `INTERNET`、`ACCESS_NETWORK_STATE` | 普通权限；断网事件反映到会话。 |
| target 37 局域网直连/发现 | `ACCESS_LOCAL_NETWORK`，Android 17/API 37+ 运行时申请 | 用户点击发现/局域网连接时请求；拒绝后停止相关 socket 尝试并说明原因。该限制也覆盖原生 socket，不能只在 Java 网络栈处理。 |
| 会话通知 | `POST_NOTIFICATIONS`，API 33+ 申请 | 拒绝后仍需创建 FGS 所需 Notification；系统允许启动 FGS，通知抽屉可能不显示，页面必须保留停止入口。 |
| 持续与另一设备通信 | `FOREGROUND_SERVICE`、`FOREGROUND_SERVICE_CONNECTED_DEVICE`，服务类型 `connectedDevice` | 首版实际会话服务使用；Manifest 声明满足先决条件的 `CHANGE_NETWORK_STATE`。不要把短暂登录/待机心跳当持续会话。 |
| mDNS 自己持有 multicast lock 时 | `CHANGE_WIFI_MULTICAST_STATE` | 仅发现实现确实需要时添加；后台停止发现时释放 lock。发现由 Ornova 原生或 Android NsdManager 哪层负责，须只选一个 owner。 |

Android 17 的局域网权限是本轮必须纳入的现实需求：官方已说明 target≥37 默认阻断本地网络，低 target 的兼容授予不适合作为新工程方案。手动输入 LAN IP 同样要经过权限门控。若后续选系统介导的 NsdManager picker，可使用其特定服务授权路径；首版原生 UDP/直连方案按广泛局域网权限实现。依据：[Local network permission](https://developer.android.com/privacy-and-security/local-network-permission)、[NsdManager](https://developer.android.com/reference/kotlin/android/net/nsd/NsdManager)。

`SessionService` 建议 `exported=false`、`START_NOT_STICKY`。从可见 Activity 的连接动作启动，及时调用 `ServiceCompat.startForeground`，之后执行握手；握手失败、用户停止、Rust 会话关闭均释放资源并停止服务。通知使用专用 channel、持续会话说明和明确“断开”动作，PendingIntent 设置 immutable，通知不包含 token/PIN。

`connectedDevice` 适用于实际网络设备交互；屏幕采集阶段应使用 `mediaProjection` 的正确服务流程。`remoteMessaging` 指跨设备文本消息用途；`dataSync` 在 Android 15+ 有累计后台时限，不用它充当长期远控服务。不要为了保活同时声明与实际任务无关的 FGS 类型。依据：[FGS 类型及先决条件](https://developer.android.com/develop/background-work/services/fgs/service-types)、[FGS 启动限制](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start)、[FGS 时限](https://developer.android.com/develop/background-work/services/fgs/timeout)、[通知拒绝后的行为](https://developer.android.com/about/versions/13/behavior-changes-13)。

### 后续 Android 被控端

屏幕采集顺序必须是：

1. 可见页面用 Activity Result API 启动 `MediaProjectionManager.createScreenCaptureIntent()`。
2. 用户同意后才启动 `ProjectionService`，服务声明 `FOREGROUND_SERVICE_MEDIA_PROJECTION` 与 `foregroundServiceType="mediaProjection"`。
3. 服务先进入前台，再调用 `getMediaProjection`；先注册 `MediaProjection.Callback`，再创建 VirtualDisplay。
4. 一次授权对应一次会话。用户取消、系统停止、锁屏导致的停止、连接断开均释放 VirtualDisplay/Surface/编码器并更新 UI；重新开始再次申请，旋转时按尺寸变化调整现有资源，不能复用旧授权重复创建。

官方：[MediaProjection 授权及生命周期](https://developer.android.com/media/grow/media-projection)。Android 系统授权不受 Rust/JNI 封装影响。应用不应承诺无人值守自动恢复投屏；此事实直接影响 Android 被控端产品文案与状态机。

输入控制单独接入 `AccessibilityService`：在 service 节点声明 `android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"`、intent-filter 与 XML metadata；由用户在系统设置启用，不能按普通运行时权限申请。XML 开启 `canPerformGestures` 后可用 API 24+ `dispatchGesture`，系统返回/主页用 `performGlobalAction`。能力限定在真正实现的触控/全局动作，不能据此宣称任意硬件键鼠注入。服务只执行已授权会话的输入，断开后拒绝。依据：[AccessibilityService](https://developer.android.com/guide/topics/ui/accessibility/service)。

首版没有采集/音频功能时，不提前弹出录屏、无障碍、麦克风等授权。后续音频需分别设计麦克风和系统播放采集；录屏授权不能直接被解释为具备全部声音采集权限。

按现有 PLAN 的引擎边界，Android 壳持有系统授权与渲染 Surface，编码/解码调度归 `engine/host/android`、`engine/client/android`。原生侧可通过 NDK AMediaCodec 与 ANativeWindow 接入；少量必须调用的 Java 系统对象通过 Android 平台桥处理。共享 UI 只消费会话与能力状态，不能直接操作编解码管线。

## 5. 原生库与 Kotlin 绑定打包

1. Rust 方向在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/Cargo.toml` 定义包 `oreach-ffi`，`[lib] name="oreach_ffi"`、`crate-type=["cdylib","rlib"]`。Android 输出 `liboreach_ffi.so`。包名/库名先锁定，再由 Android workflow 引用。
2. Android release 编译 `aarch64-linux-android`，NDK API level 24；云端模拟器另编 `x86_64-linux-android`。两 ABI 的 FFI 签名保持相同。`abiFilters` release 为 arm64-v8a，测试包为 x86_64；不要把 JNA 自带但引擎不支持的 ABI 自动带进 APK。
3. 固定 UniFFI runtime 与 bindgen 为 0.33.0；由同一工作区工具二进制针对本次编出的 `.so` 执行 `generate --library`。绑定输出到构建目录；Android 设置 `[bindings.kotlin] android=true`、`package_name="io.github.chenming0v0.oreach.ffi"`、`cdylib_name="oreach_ffi"`。Android 与 Desktop 的配置文件分开，避免 Android cleaner/import 混进桌面。
4. UniFFI 官方 Kotlin 绑定使用 JNA，不能放入 KMP `commonMain`。Android 绑定加入 :app 的 androidMain；Desktop 绑定加入 desktopMain。Android 依赖 JNA `@aar`，桌面依赖 JAR。普通 `System.loadLibrary` 成功不等于 JNA/UniFFI 整条链成功，必须调用至少一个真实导出函数。
5. 原生输出目录建议 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/build/generated/jniLibs/<abi>/`，:androidApp 的 main jniLibs source directory 指向它；绑定目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/build/generated/uniffi/android/kotlin/`。CI 先生成，再运行 Gradle；不把编译产物提交到源码。
6. minSdk≥24，采用未压缩原生库（`packaging.jniLibs.useLegacyPackaging=false`）。所有原生库检查 ELF LOAD 对齐和 APK ZIP 对齐。已对官方 JNA 5.19.1 AAR 的 arm64-v8a/x86_64 `libjnidispatch.so` 做内存静态解析，两者全部 PT_LOAD 的 p_align 都为 16384；最终 APK 仍应逐库检查。
7. Rust Android linker 显式传 `-Wl,-z,max-page-size=16384`，避免把 NDK 对 C/C++ 的默认行为当成 Rust 全链路保证；NDK r28 + 正确打包为基线。首版纯 Rust 通路无需引入完整 FFmpeg/Sunshine；后续引入 C/C++ 时检查 DT_NEEDED，只附带实际需要且同 NDK 构建的依赖，不能用 pickFirst 掩盖不同 libc++ 版本冲突。
8. 首版 release 先关闭缩减优化，简化反射/JNA 定位；若后续开启 R8，单独验收所需 JNA/生成绑定 keep rules 与 release 调用。加载错误输出 ABI、库名和可操作错误，不泄露凭据，也不回退成假连接成功。

依据：[UniFFI Kotlin/JNA 集成](https://mozilla.github.io/uniffi-rs/latest/kotlin/gradle.html)、[library-mode 与跨架构生成](https://mozilla.github.io/uniffi-rs/latest/tutorial/foreign_language_bindings.html)、[cargo-ndk](https://github.com/bbqsrc/cargo-ndk/tree/v4.1.2)、[16 KB 页支持](https://developer.android.com/guide/practices/page-sizes)、[预编译 jniLibs 打包](https://developer.android.com/studio/projects/gradle-external-native-builds)、[原生依赖冲突](https://developer.android.com/ndk/guides/middleware-vendors)。

## 6. APK 云端构建与签名方案

工作流建议路径：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/android-control2.yml`。普通编译运行在固定 `ubuntu-24.04` hosted runner；模拟器另建 job，配置 KVM。Runner 镜像只提供宿主环境，SDK/NDK/JDK/Rust 版本显式安装。

- push 仅 `dev2/main2`，PR 仅面向 main2；同仓 dev2→main2 branch-policy 与根仓一致。工作流不推分支、不上传 Release，发布由主代理整合全部平台后执行。
- 只 checkout 当前实验对应提交。CI 将 Oreach 与 Ornova 放成兄弟目录，并显式 checkout 已审核 Ornova commit；单独 checkout Oreach 不会自动得到父仓的其他子模块。Cargo path 相对声明它的 manifest 解析：在 Oreach/engine/ffi/Cargo.toml 中指向兄弟仓需 `../../../Chenova-Ornova/impl`，在 Oreach/engine/Cargo.toml 的 workspace.dependencies 中则为 `../../Chenova-Ornova/impl`。路径由 Rust owner 统一。根 `.gitmodules` 不能当作 Oreach 子仓的构建依赖配置。
- Android build job 产 APK、SHA256SUMS、源码 SHA、Ornova SHA、工具链与依赖记录；上传时 `if-no-files-found: error`。检查正常权限/普通 PR 不使用 release signing secrets；禁止 pull_request_target 执行 PR 的构建脚本。
- release 由受保护构建使用固定预览签名证书。建议环境名 `OREACH_KEYSTORE_PATH`、`OREACH_KEYSTORE_PASSWORD`、`OREACH_KEY_ALIAS`、`OREACH_KEY_PASSWORD`；keystore 从 secret 解码到 runner 临时目录，口令不写日志，工作结束清理临时密钥。所需 secrets 是否已配置，本轮没有读取，需在首次云端发布构建检查。
- PR/debug APK 可用于 smoke；缺少签名材料时 release 应失败，不回退到临时 debug key。每次 runner 重新生成 debug key 会导致同 applicationId 覆盖安装签名不一致，不能作为连续预览版本的发布签名。
- release 产物建议 `Chenova-Oreach-v0.1.0-control2.1-android-arm64.apk`。签名与所有重写结束后再生成哈希；主代理下载到 `C:/Users/HEI/Desktop/MoFo-Remote(2)/artifacts/Chenova-Oreach-app/v0.1.0-control2.1/`。构建记录与交付报告遵循 RELEASE-CHECKLIST。

### 云端构建命令（以下均未在本地执行）

前置：工作目录为 Oreach checkout 根目录；已 checkout 审核后的 Ornova commit；已配置 JDK 21、Android command-line tools、Rustup，并完成 CI 所需 SDK license 配置；已提交 Gradle Wrapper、Cargo.lock、下文所引用的工具 crate 和生成目录配置。首次生成 Cargo.lock/Wrapper 也放在授权的云端初始化步骤，之后构建使用固定锁文件。

```bash
set -euo pipefail
sdkmanager 'platform-tools' 'platforms;android-37.0' 'build-tools;37.0.0' 'ndk;28.2.13676358'
export ANDROID_NDK_HOME="$ANDROID_HOME/ndk/28.2.13676358"
rustup toolchain install 1.100.1 --profile minimal
rustup target add --toolchain 1.100.1 aarch64-linux-android x86_64-linux-android
cargo +1.100.1 install cargo-ndk --version 4.1.2 --locked
export CARGO_TARGET_AARCH64_LINUX_ANDROID_RUSTFLAGS='-C link-arg=-Wl,-z,max-page-size=16384'
export CARGO_TARGET_X86_64_LINUX_ANDROID_RUSTFLAGS='-C link-arg=-Wl,-z,max-page-size=16384'

(
  cd engine
  cargo +1.100.1 ndk -t arm64-v8a -t x86_64 --platform 24 \
    -o "$PWD/../androidApp/build/generated/jniLibs" \
    build --release --locked -p oreach-ffi --lib

  cargo +1.100.1 run --locked -p uniffi-bindgen -- \
    generate --library ../androidApp/build/generated/jniLibs/arm64-v8a/liboreach_ffi.so \
    --language kotlin --config ffi/uniffi-android.toml \
    --out-dir ../app/build/generated/uniffi/android/kotlin
)

bash ./gradlew --no-daemon --stacktrace -PandroidAbis=arm64-v8a \
  :androidApp:assembleRelease :androidApp:lintRelease
```

`-PandroidAbis` 是建议新增的 Gradle 项目属性，由 :androidApp 读取并配置 `ndk.abiFilters`；不处理该属性就不能声称上面的命令能切 ABI。`uniffi-bindgen` 是建议加入 `engine/tools/uniffi-bindgen` 的 host CLI 包，其依赖与 FFI 完全同版，cli feature 放在工具包中；不要尝试在 runner 直接执行 Android `.so`。生成器在 engine Cargo workspace 内运行。模拟器若生成了与 arm64 不同的条件导出，应针对 x86_64 库再次生成对应绑定，不共享不一致的 FFI 元数据。

### 云端产物静态验收

以下命令针对普通 release APK，无 flavor；最终重命名之前验证：

```bash
set -euo pipefail
APK=androidApp/build/outputs/apk/release/androidApp-release.apk
BT="$ANDROID_HOME/build-tools/37.0.0"
test -s "$APK"
"$BT/apksigner" verify --verbose --print-certs "$APK"
"$BT/zipalign" -c -P 16 -v 4 "$APK"
"$BT/aapt2" dump badging "$APK"
python3 - "$APK" <<'PY'
import sys, zipfile, struct
with zipfile.ZipFile(sys.argv[1]) as z:
    names=set(z.namelist())
    required={'AndroidManifest.xml','classes.dex',
              'lib/arm64-v8a/liboreach_ffi.so',
              'lib/arm64-v8a/libjnidispatch.so'}
    assert required <= names, required-names
    assert z.testzip() is None
    native=[n for n in names if n.startswith('lib/') and n.endswith('.so')]
    assert {n.split('/')[1] for n in native} == {'arm64-v8a'}
    for name in native:
        data=z.read(name)
        assert data[:6] == b'\x7fELF\x02\x01', name
        assert struct.unpack_from('<H',data,18)[0] == 183, name
        offset=struct.unpack_from('<Q',data,32)[0]
        size,count=struct.unpack_from('<HH',data,54)
        loads=[offset+i*size for i in range(count)
               if struct.unpack_from('<I',data,offset+i*size)[0] == 1]
        assert loads, name
        for p in loads:
            align=struct.unpack_from('<Q',data,p+48)[0]
            file_offset=struct.unpack_from('<Q',data,p+8)[0]
            virtual_addr=struct.unpack_from('<Q',data,p+16)[0]
            assert align >= 16384, (name,align)
            assert (virtual_addr-file_offset) % 16384 == 0, name
print('APK ZIP、arm64 库集合、ELF 与 16 KB LOAD 对齐通过')
PY
mkdir -p dist
cp "$APK" dist/Chenova-Oreach-v0.1.0-control2.1-android-arm64.apk
(cd dist && sha256sum Chenova-Oreach-v0.1.0-control2.1-android-arm64.apk > SHA256SUMS)
```

此外，自动断言 manifest 的 applicationId、versionName、versionCode、min/target SDK、debuggable=false，以及服务 exported/type；`aapt2 dump badging` 的输出仅供读取，不能代替这些断言。对提取后的每个 `.so` 用 NDK `llvm-readelf -d` 记录 DT_NEEDED，出现非系统库时检查对应 ABI 内是否齐全。

现有 `C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_artifacts.py:92` 默认检查 `.local/artifacts`；主代理调用它时应传实际 `artifacts` 根目录。该脚本主要验目录与 hash，APK 内部结构验收按 RELEASE-CHECKLIST 和后续 `scripts/verify_delivery.py` 接口整合。

### 云端运行验收

x86_64 测试包生成命令：

```bash
bash ./gradlew --no-daemon --stacktrace -PandroidAbis=x86_64 \
  :androidApp:assembleDebug :androidApp:assembleDebugAndroidTest
```

建议最小模拟器矩阵：API 24（minSdk、4 KB）和 API 37.0（target 行为、16 KB）。Google 已发布的 16 KB 镜像包名为 `system-images;android-37.0;google_apis_ps16k;x86_64`，不要猜测 `android-37`。来源：[Google APIs 系统镜像索引](https://dl.google.com/android/repository/sys-img/google_apis/sys-img2-3.xml)。

在 workflow 已启动目标 emulator 后执行：

```bash
adb wait-for-device
adb shell getconf PAGE_SIZE
adb install -r androidApp/build/outputs/apk/debug/androidApp-debug.apk
adb install -r androidApp/build/outputs/apk/androidTest/debug/androidApp-debug-androidTest.apk
adb shell am start -W -n io.github.chenming0v0.oreach.control2.debug/io.github.chenming0v0.oreach.android.MainActivity
adb shell am instrument -w \
  io.github.chenming0v0.oreach.control2.debug.test/androidx.test.runner.AndroidJUnitRunner
```

16 KB job 断言 PAGE_SIZE=16384；测试 runner 必须把 instrumentation failures 解析为 workflow 失败，不能只检查 adb 命令的退出码。推荐覆盖这些实际边界，不扩展为无关全量测试：

- `NativeSmokeTest`：真实调用 `engine_info()`，断言期望 engine/protocol 版本与真实能力，捕获缺库/符号或 ABI 错配。
- `SessionLifecycleTest`：从可见界面建立/取消会话，切后台再恢复、旋转、通知停止后状态一致；没有真实连接不得显示已连接。
- API 37 `LocalNetworkPermissionTest`：拒绝→连接被门控；授予→与云端测试 peer 真实交换消息。模拟器访问 runner 可用 10.0.2.2；该测试验证原生连接通路，公网 NAT 打洞另由协议方向做多网络验证。
- API 33+ `NotificationPermissionTest`：拒绝通知仍能清晰显示会话并在页面终止，不因误判权限而崩溃。
- `CredentialStoreTest`：两服务器凭据隔离、写入/重启读取、删除；拒绝错误证书和变更指纹的端到端用例由 HTTPS 实现 owner 联合提供。

arm64 release 还需云端 arm64 设备或设备农场执行安装、启动、真实 FFI 调用；x86_64 模拟器通过只能覆盖测试 ABI，不能替代 arm64 运行结论。若首版没有可用 arm64 云端设备，交付报告应明确“arm64 编译/签名/结构通过，运行验收待完成”，并保留实际已有证据。

## 7. 第二轮建议文件边界

所有路径均位于带 `(2)` 的工作区；下列拟新增路径目前不存在。共享 Gradle 文件必须单一 owner，防止 Android/Windows/UI 同时改根配置。

| owner | 绝对路径与职责 |
|---|---|
| 主代理/共享 UI 工程 owner | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/settings.gradle.kts`、`build.gradle.kts`、`gradle.properties`、`gradle/libs.versions.toml`、`gradle/wrapper/*`、`gradlew`、`gradlew.bat`；统一版本、模块名、source sets、仓库、JVM target。 |
| 共享 UI owner | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/build.gradle.kts`、`app/src/commonMain/kotlin/io/github/chenming0v0/oreach/`；定义 OreachApp、EngineClient、平台接口、状态模型与共享页面。 |
| Android owner | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/build.gradle.kts`、`androidApp/src/main/AndroidManifest.xml`、`androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt`；APK 配置、入口和注入。 |
| Android owner | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/permissions/`、`service/`、`security/` 及 `androidApp/src/main/res/`；权限、SessionService、通知、CredentialStore。后续 ProjectionService/AccessibilityService 独立文件。 |
| Android owner | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/androidMain/kotlin/io/github/chenming0v0/oreach/`；Android EngineClient 适配，消费已生成绑定；不编辑共享接口。 |
| Android CI owner | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/android-control2.yml`、`androidApp/src/androidTest/`、`scripts/verify_android_apk.py`；ABI 构建/验收、签名及产物元信息。脚本在第二轮才新增。 |
| Rust owner | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/Cargo.toml`、`engine/Cargo.lock`、`engine/ffi/`、`engine/tools/uniffi-bindgen/`；导出与生成工具、库名、Rust 版本、Ornova revision、各 ABI 输出契约。 |
| Windows owner | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/desktopApp/`、`app/src/desktopMain/`；消费共同 UI/FFI 约定，桌面库依赖用 JAR、加载 DLL，不改 Android Manifest/服务。 |
| 后续媒体 owner | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/client/android/`、`engine/host/android/`；NDK 编解码和平台桥，与 Android owner 协调 Surface/MediaProjection 生命周期。 |

以上边界是报告建议，主代理第二轮派工前统一确认模块命名即可；无需每个方向分别再向用户请求许可。

## 8. 真实风险与进入实现前需锁定的项目

| 风险/触发 | 实际影响 | 落地处理 |
|---|---|---|
| 用旧 Gradle/compileSdk 模板或不存在的 miuix 0.9.5 坐标 | 首轮依赖解析/AAR 校验直接失败 | 固定本报告版本组合；验证实际 metadata；正确安装 android-37.0。 |
| Android/Windows/UI 分别维护根 Gradle | 插件冲突、source set 未编译、共享 UI ABI 不一致 | 根 Gradle 单 owner；分离 :app/:androidApp/:desktopApp；统一接口。 |
| target 37 未请求局域网权限 | 原生 UDP/LAN 连接在新系统失败 | API 37 权限门控与真实 peer 测试。 |
| 普通 Kotlin JAR 代替 JNA AAR，或 APK ABI 与引擎不一致 | 应用启动/首次调用 UnsatisfiedLinkError | AAR、abiFilters、真实 FFI smoke、逐 ABI 库清单。 |
| Android 14/API 34+ 录屏启动次序错误/复用授权 | MediaProjection SecurityException 或无法恢复 | 独立 ProjectionService、用户每会话授权、回调清理。 |
| Manifest 禁明文但 Rust 绕过 TLS 校验 | 服务器配置声称安全但实际连接不符合 PLAN | 网络层拒绝 HTTP，执行证书链/指纹验证，不以 manifest 代替。 |
| Oreach CI 缺兄弟 Ornova 仓库/用了浮动分支 | 路径依赖失败或构建不同协议版本 | checkout 审核 commit，并把两个 SHA 写入构建记录。 |
| 仅 assemble 或只有 x86_64 运行测试 | 无法证明 arm64 安装/原生调用成功 | 分列编译、结构、签名、目标 ABI 运行结果；不扩大发布结论。 |
| 临时签名/未签 release | 无法安装或预览升级失败 | 固定预览签名，校验 signer certificate 与 APK 版本。 |
| 当作移植目标直接编译 Moonlight Embedded/Sunshine | Linux 依赖/缺 Android backend 阻塞首版 | M0/M1 专注原生通信通路，媒体阶段选 common-c + Android 专用适配。 |

进入第二轮前，主代理需在既有决定记录中锁定：①本报告与 UI 方向合并后的唯一版本表；②三 Gradle 模块及源目录约定；③FFI 包/库名、导出、错误码与 capabilities；④LAN 发现 owner 与权限时机；⑤Ornova 固定 revision；⑥预览签名与 arm64 云端运行渠道。这些是实现交界面，不意味着本轮已经实现或验收。

本轮结论：Android 可从当前空骨架建立可安装的 M0/M1 预览通路。最先影响成败的是版本与模块形态、API 37 局域网权限、JNA/原生库打包和真实云端验收；Android 媒体与被控能力需要后续独立平台实现。
