# 06：共享 KMP、Compose、miuix UI 探索报告

日期：2026-11-29。对照组根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。目标版本：`v0.1.0-control2.1`。

## 1. 结论与当前事实

首版可实施共享登录、服务器配置档、设备、通路状态、设置及双角色入口，配合引擎完成真实的控制面与连接通路。远程画面、输入控制、Android 被控和副屏仍须各自的媒体及系统适配，不能由 UI 的“连接成功”代替验收。

建议锁定 **Kotlin 2.4.21 + Compose Multiplatform 1.13.0-rc01 + miuix 0.9.5-rc02 + AGP 9.5.3 + Gradle 9.9.3 + JDK 21**。已直接读取 Maven/Google 仓库验证发布坐标，并比较发布 sources.jar 与本地源码；这是一套可解析的候选版本，应用编译与运行仍由后续云端 CI 验收。

当前证据：

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/README.md:36` 明确为骨架阶段。实际 `app/src/common/.gitkeep`、`app/src/android/.gitkeep`、`app/src/desktop/.gitkeep` 和引擎子目录均为占位；没有 Gradle 工程、页面、UniFFI 绑定或现成业务接口。Oreach HEAD：`79cebcf1763058a877c4a862f7e2fc867ead072e`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/webui/.gitkeep` 为空；没有可接续的前端框架。Onexus HEAD：`2f15baec79dd24fd09da1d54b7b9103e63fb5421`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/PLAN.md:42` 要求共享 UI、平台壳和引擎 FFI 分层；`:86`、`:108`、`:109`、`:110` 给出登录、HTTPS、凭据隔离与证书确认需求。`:113` 的“账号 API 完全跑在 cf-edge”与同文 `:107` 的 all-in-one 自有账号存在表述冲突；UI 应按后者及 Onexus README 的双后端独立账号设计，避免硬编码公益账号依赖。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/DECISIONS.md:6` 规定编译和需编译的测试全部在 GitHub Actions，`:9` 规定首版关键路径为 M0/M1。本轮仅静态阅读与网络元数据检查，没有执行 Gradle、Cargo、npm 构建或启动应用。
- 本地 miuix HEAD：`0485ae81bc26d8df0a189a110e63f4f75c3fb5b8`。其 README 明示 API 实验性，源码已包含尚未发布的图标改造。
- 根目录与 Oreach 的 `.gitattributes` 规定普通文本 LF、BAT CRLF；本地 miuix 源文件多为 CRLF。只读 `git diff --check` 在根、Oreach、Onexus 均返回 0。本报告新建为 UTF-8/LF，不转换现有文件。

## 2. 已验证的版本与依赖约束

| 项目 | 首版建议值 | 依据与实施约束 |
|---|---|---|
| Kotlin / Compose Compiler 插件 | 2.4.21 | 本地 `gradle/libs.versions.toml:3,72`；Kotlin 插件 POM 已取得。两插件版本保持一致 |
| Compose Multiplatform | 1.13.0-rc01 | 本地 catalog `:11`；miuix 已发布 `.module` 明确依赖同版 foundation |
| miuix-ui / miuix-preference | 0.9.5-rc02 | 两个 Maven metadata 均列此版，更新时间分别为 20261127094522 / 20261127094517；不得写 `0.9.5` 或 `+` |
| Android Gradle Plugin | 9.5.3 | 本地 catalog `:2`；Google Maven 对应 POM 已取得；官方 9.5 文档要求 Gradle 至少 9.6.0 |
| Gradle Wrapper | 9.9.3 | 本地 `gradle/wrapper/gradle-wrapper.properties:3`；官方分发 checksum 已取得 |
| JDK | 21 | 本地 `build-logic/src/main/kotlin/BuildConfig.kt:16`；上游 CI 使用 21。Gradle/JVM 工具链与 Windows 打包 JDK 统一 |
| Android compileSdk | 37，minorApiLevel 2 | **发布 AAR** 的 aar-metadata 为 `minCompileSdk=37`、`minCompileMinorSdk=2`，不是只看示例推测 |
| Android minSdk / targetSdk | 24 / 37 | 发布 miuix-ui AAR manifest 声明 minSdk 24；targetSdk 37 为跟随上游的建议，Android 负责人按目标行为验收；引擎若提高运行下限需合并为产品下限 |
| SDK / Build Tools 安装包 | `platforms;android-37.2` / `build-tools;37.0.0` | Google SDK repository XML 已核实两项均在 channel-0 |
| kotlinx-coroutines-core | 1.11.0 | Maven metadata 已核实；UI 状态用 StateFlow，测试用同版 coroutines-test |
| kotlinx-serialization-json（需要 JSON DTO 时） | 1.13.0 | 本地 catalog `:4,34`，序列化编译插件仍用 Kotlin 2.4.21；最终依赖解析纳入 CI |
| androidx.activity:activity-compose | 1.13.0 | 本地 catalog `:8,41`；只进入 Android 壳 |
| JNA（采用官方 UniFFI Kotlin 后端时） | 候选 5.19.1 | 本地 catalog `:17,37`；最终与引擎绑定生成器锁定。Android 使用 AAR 变体，desktop 使用 JVM JAR |
| Web 构建 Node | 24.22.3 | 官方 Node 24 LTS 发布记录；仅云端 Wasm 构建需要，应用运行时不需要 |

上述本地 catalog 完整路径：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/gradle/libs.versions.toml`。BuildConfig 完整路径：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/build-logic/src/main/kotlin/BuildConfig.kt`。

Gradle 9.9.3 官方 SHA256：`4f2135b741f272acc88c168a52202a0a63fceee0cd61ee753da79694cd2b1e4b`，建议写入后续 wrapper 的 `distributionSha256Sum`。

依赖入口放在 `commonMain.dependencies`：

```kotlin
implementation("top.yukonga.miuix.kmp:miuix-ui:0.9.5-rc02")
implementation("top.yukonga.miuix.kmp:miuix-preference:0.9.5-rc02")
implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0")
```

仓库配置为 `google()`、`mavenCentral()`，插件仓库另加 `gradlePluginPortal()`。不要从整个上游 build-logic 复制插件版本解析方式：其 Android/Kotlin plugin alias 不含 version，实际由 build-logic 的 implementation 注入；Oreach 的新 catalog 应显式填 `version.ref`，根插件使用 `apply false`。

真实版本差异及取舍：

1. 本地 `BuildConfig.LIBRARY_VERSION="0.9.5"` 只是不带后缀的基数。`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/build-logic/src/main/kotlin/module.publication.gradle.kts:12` 会根据 release/rc/beta 属性追加后缀，默认甚至是 hash-SNAPSHOT。
2. 发布包 `miuix-ui` 与本地的 Button、NavigationBar、Scaffold、TextField、OverlayDialog、MiuixTheme 完全一致（比较时仅规范 CRLF）；SwitchPreference 也一致。NavigationRail、ArrowPreference 的外部签名一致，内部图标已从发布版 Basic 转向本地 Symbol。
3. `miuix-icons-symbol` 的 Maven metadata 请求返回 **404**。首版不要依赖本地 README 的这一新模块；可使用发布包实际存在的 `MiuixIcons.Basic` 图标或项目自己的 ImageVector。导航项要求 ImageVector，不能把 Symbol painter 直接传进去。
4. 发布版 material-color-utilities 是 6.0.0，本地 catalog 是 6.1.0；消费发布版时保留传递依赖，不把本地全部依赖强制覆盖进去。
5. 首版不引入 `miuix-blur` / `miuix-glass`：前者 minSdk 33，后者传递依赖前者。加入它们会直接影响 Android 24–32 的 manifest 合并。依据：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-blur/build.gradle.kts:32`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/docs/guide/glass.md:8`。
6. `miuix-window` 属于 desktop 可选外观层；首版普通 Compose Window 已可承载完整共享 UI。无需复制示例的 nucleus、热重载、原生窗口特效与多平台裁剪脚本。

## 3. 工程组织与平台调用边界

建议 Oreach 创建三模块：`:app` 为 Android/JVM 共享 KMP 库，`:androidApp` 为 Android application，`:desktopApp` 为桌面启动与打包工程。共享库启用 `org.jetbrains.kotlin.multiplatform`、`org.jetbrains.compose`、`org.jetbrains.kotlin.plugin.compose`、`com.android.kotlin.multiplatform.library`；Android application 单独启用 `com.android.application` 和 Compose compiler。AGP 9 已内置 Android Kotlin 支持，不再向 Android application 混装旧 `org.jetbrains.kotlin.android` 模板。

这种拆分直接对应本地上游 `example/shared`、`example/android`、`example/desktop`，也是官方 Android-KMP 插件文档的应用/库分离方式。commonMain 是源码集，并非第三个可运行 target；实际目标只有 Android 和 desktop JVM。

共享库的关键 DSL 形状：

```kotlin
kotlin {
    jvmToolchain(21)
    android {
        namespace = "io.github.chenming0v0.oreach.shared"
        compileSdk { version = release(37) { minorApiLevel = 2 } }
        minSdk = 24
        withHostTest {}
    }
    jvm("desktop")
}
```

应用包名属于待主代理锁定的工程决策，示例采用 GitHub 反向域名。采用标准 `app/src/commonMain`、`androidMain`、`desktopMain`；原有 common/android/desktop 只有空占位，可在实现轮统一调整 README，不需要为占位目录引入特殊 Gradle sourceSets。若主代理保留旧目录，则必须显式映射，不能把 Kotlin 放到 Gradle 不读取的目录。

- `commonMain` 只依赖平台无关 UI、DTO、状态机、EngineGateway 接口；不 import Android Context、Win32、JNA 或生成绑定中的 `java.*`。
- Android 壳持有 Activity、权限结果、前台服务、Keystore 存储适配；desktop 壳持有窗口、系统托盘/退出生命周期、DPAPI、DLL 搜索路径和本机输入/渲染桥。
- 官方 UniFFI Kotlin 生成代码通常面向 JVM/JNA；当前两平台均为 JVM，可在 androidMain 与 desktopMain 分别编入同一份生成目录，或抽 JVM 共享层。**不把 JVM 生成代码直接加进 commonMain。** common 通过注入的 EngineGateway 调用。是否换 Gobley 等生成器由引擎负责人锁定，不额外引入第二套生成流程。
- FFI、HTTPS、发现、握手和证书验证由引擎统一实现；UI 不另写一套 Ktor TLS、打洞或密钥代码。与 Rust 原生对象有关的生命周期由平台适配层持有，Composable 不在重组时创建引擎。
- 阻塞调用在工作线程；事件汇入 StateFlow。取消必须传至引擎 operationId/sessionId，切换服务器时取消旧操作；仅取消页面协程不能保证原生会话停止。
- 视频帧和高频输入不穿过通用 StateFlow/JSON。未来媒体层返回平台渲染句柄/Surface 绑定与低频状态；共享 UI 负责工具栏、连接状态和结束按钮。

## 4. 可直接采用的 miuix API

以下均来自 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/src/commonMain/kotlin/top/yukonga/miuix/kmp/`；发布版关键接口已比对。

| 用途 | 确认的调用形式 | 源码绝对路径与约束 |
|---|---|---|
| 全局主题 | `MiuixTheme(colors = ...)` 或 `MiuixTheme(controller = ...)` | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/src/commonMain/kotlin/top/yukonga/miuix/kmp/theme/MiuixTheme.kt:25,65`；颜色读 colorScheme，文字读 textStyles，主题跟随系统或显式明暗 |
| 页面根 | `Scaffold(topBar, bottomBar, snackbarHost) { padding -> ... }` | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/src/commonMain/kotlin/top/yukonga/miuix/kmp/basic/Scaffold.kt:79`；自带 MiuixPopupHost，消费 padding 和 insets |
| 页面标题 | `TopAppBar(title = "设备", expandable = false)` | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/src/commonMain/kotlin/top/yukonga/miuix/kmp/basic/TopAppBar.kt:114`；title 为 String，不是 Material 的 composable lambda |
| 窄屏导航 | `NavigationBar { NavigationBarItem(selected, onClick, icon, label) }` | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/src/commonMain/kotlin/top/yukonga/miuix/kmp/basic/NavigationBar.kt:79,160`；Item 是 RowScope 扩展，icon 为 ImageVector；首版三项设备/本机/设置 |
| 宽屏导航 | `NavigationRail(expanded = ...) { NavigationRailItem(...) }` | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/src/commonMain/kotlin/top/yukonga/miuix/kmp/basic/NavigationRail.kt:92,330`；与底栏共用同一选中路由状态 |
| 角色入口 | `TabRow(tabs, selectedTabIndex, onTabSelected)` | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/src/commonMain/kotlin/top/yukonga/miuix/kmp/basic/TabRow.kt:86`；切 Tab 仅改视图，不能隐式启动/结束会话 |
| 普通输入 | `TextField(state = TextFieldState(...), label = "服务器", lineLimits = TextFieldLineLimits.SingleLine)` | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/src/commonMain/kotlin/top/yukonga/miuix/kmp/basic/TextField.kt:87`；label 为 String，键盘动作用 onKeyboardAction |
| 密码输入 | 首版封装旧 `TextField(value, onValueChange, visualTransformation = PasswordVisualTransformation())` | 同文件 `:325`；重载仍存在但已 deprecated，可局部抑制。新 state 重载没有 visualTransformation 或专用 secure 参数；不能只设 KeyboardType.Password 就认为已隐藏文字。原始密码不进入 rememberSaveable/持久 UiState |
| 操作按钮 | `Button(onClick, enabled) { Text("连接") }` | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/src/commonMain/kotlin/top/yukonga/miuix/kmp/basic/Button.kt:50`；长任务禁用重复提交，并保留取消入口 |
| 证书/退出确认 | `OverlayDialog(show = Boolean, title, onDismissRequest) { ... }` | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/src/commonMain/kotlin/top/yukonga/miuix/kmp/overlay/OverlayDialog.kt:55`；放在 miuix Scaffold 的组合树内；show 不是 MutableState 参数；默认渲染至根 Scaffold |
| 设置开关/入口 | `SwitchPreference(checked, onCheckedChange, title)`、`ArrowPreference(title, onClick)` | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-preference/src/commonMain/kotlin/top/yukonga/miuix/kmp/preference/SwitchPreference.kt:44`、同目录 `ArrowPreference.kt:50`；需要独立 miuix-preference 依赖 |

导入应显式采用 `top.yukonga.miuix.kmp.basic.*` / `theme.*` / `overlay.*` / `preference.*` 对应符号，防止 IDE 导入同名 Material Scaffold/TextField。首版导航使用小型 route 状态和返回栈即可，不为三个首页引入额外导航框架。

自适应按可用 dp 宽度判断：建议 <600dp 底栏；600–839dp rail；≥840dp 设备列表和详情双栏。断点是产品建议，依据上游 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/example/shared/src/commonMain/kotlin/utils/AdaptiveUtils.kt:15` 的窗口测量方式。窗口缩放保留选中设备、输入和会话状态，不能按“Android/Windows”写死布局。

## 5. 首版页面与真实状态

| 页面 | 首版应交付的行为 | 判定方式 |
|---|---|---|
| 登录 | 默认公益配置；高级管理自建配置；每个配置独立账号；显示服务器名和 HTTPS origin；提交前验证必要字段 | 真实 auth 结果更新状态；公益 URL 尚未配置时显示未配置，不能使用虚构地址报成功 |
| 服务器配置 | 添加/编辑 URL、显示名、信任模式、指纹；账号密码与 URL/指纹分组展示 | HTTP 拒绝；跨 origin 重定向不得携带账号；配置切换清理旧设备/会话/凭据引用 |
| 证书确认 | 初次自签名展示完整 SHA256、URL 与“核对后信任”；轮换同时展示旧新指纹 | 验证完成前不发送账号密码；拒绝后保持未认证；已经钉扎的配置遇到变化必须阻止自动登录 |
| 设备 | 在线/离线/发现来源、最近在线时间、本机标记、能力、连接按钮、真实空态与重试 | 设备键由 serverProfileId + deviceId 构成；本机与对端能力分别判断 |
| 连接详情 | 当前对端、所选角色、路径、阶段、错误原因、取消/断开；时延仅在引擎有测量时显示 | 至少区别协调、打洞、握手、通路建立、媒体启动和画面可用；不能用计时器模拟成功 |
| 本机/被控 | 本机标识、允许连接开关、配对/授权请求、权限说明及停止入口 | 仅引擎报告监听已启动后显示“可接受连接”；“允许被控”不等于已取得系统权限 |
| 设置 | 系统/亮/暗主题、服务器档案、连接路径策略、当前能力、版本、开源声明 | 不可用路径显示具体原因；禁用无实现的设置，不保存无效开关制造功能假象 |
| 关于 | 完整 prerelease 版本、构建提交、引擎/协议版本、许可证链接 | 自有项目与 miuix/媒体上游各自声明保留；miuix 发布 POM 声明 Apache-2.0，不写成小米官方库 |

推荐三个独立状态维度，避免双角色和登录状态混用：

- 账号：`SignedOut → Authenticating → SignedIn`，证书问题进入 `TrustRequired` / `FingerprintChanged`，失败回可重试状态。
- 通路：`Idle → Resolving → Negotiating → TransportReady → Closing → Closed`，任意执行阶段可进入 `Failed(code)`。`TransportReady` 的条件为协议约定的已认证握手/通路探测通过，而非单纯 TCP/UDP socket 创建成功。
- 媒体：`Unavailable / Idle / Starting / Streaming / Failed`。首版没有媒体实现时固定为 Unavailable 并注明“通路已建立，当前版本未接入画面与输入”。

角色设计：本机允许被控是设备级 HostAvailability，主动控制是会话级 SessionRole.Controller；UI 标签页只切入口。模型保留 role 与 sessionId，但首版可限制同时一个活动会话，并在第二次发起时显示 Busy。只有引擎明确报告支持双向并发后再开放。Android 平台授权流程由壳回传 Pending/Granted/Denied；能力不支持时不触发空权限流程。

本地上游也证实媒体不能简单共用壳：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/README.md:5` 面向 embedded Linux，`:7` 另列 PC/Android 客户端；`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/README.md:425` 系统列表没有 Android，并在 `:444` 写 Windows 11+。Android host、Windows/Android client 与系统支持下限需媒体负责人单独实现和验证。

## 6. UI 与引擎、后端的接口提案

本节是建议在实现前锁定的契约，当前仓库没有这些接口。协议、CF 和 Rust 负责人最终统一字段及路由，UI 不另行发明另一套协议。

共享 Kotlin 接口建议：

```kotlin
interface EngineGateway {
    val snapshot: StateFlow<EngineSnapshot>
    suspend fun selectProfile(profile: ServerProfile)
    suspend fun inspectServer(profile: ServerProfile): ServerIdentity
    suspend fun confirmTrust(challengeId: String, sha256: String)
    suspend fun login(username: String, password: String)
    suspend fun logout()
    suspend fun refreshDevices()
    suspend fun connect(request: ConnectRequest): String
    suspend fun cancel(operationId: String)
    suspend fun disconnect(sessionId: String)
    suspend fun setHostEnabled(enabled: Boolean)
    suspend fun answerIncoming(requestId: String, accept: Boolean)
}
```

接口语义必须同时约定：

- `ServerProfile`：稳定 id、HTTPS baseUrl、displayName、`SystemCa`/`PinnedCertificate` 模式及 pin；账号令牌另由 CredentialStore 存储。建议 pin 明确为 **叶证书 DER 的 SHA-256**，32 字节、展示 64 位十六进制；TUI 必须完全同定义，不能一边证书 hash、一边 SPKI hash。
- `inspectServer` 只取得证书/服务信息，不携带账号；未知自签名证书只可返回待确认挑战。确认与 origin、证书和短期 challengeId 绑定，再次登录 TLS 连接仍要重新比较，不把一次 UI 确认当全局跳过验证。
- SystemCa 按系统 CA/主机名验证；PinnedCertificate 已记录的指纹在后续连接仍必须匹配，包括新证书恰好 CA 有效的情况，避免绕过计划要求的轮换确认。是否允许更改信任模式是显式设置动作。
- CredentialStore 按规范化 origin/profileId 与账户隔离。Android Keystore 保存加密密钥，令牌密文另存应用私有区；Windows 用 DPAPI 保护令牌。首版优先保存可撤销令牌，密码仅登录时使用。
- `DeviceSummary`：deviceId、displayName、platform、presence、lastSeen、discoverySource、capabilities。服务端列表与局域网发现合并前须有可信设备标识，不能按名字去重。
- `EngineSnapshot`：profileId、generation、auth、devices、hostAvailability、sessions、capabilities。UI 切换 profile 后忽略旧 generation 事件，解决慢请求返回导致跨服务器串号的现实问题。
- `ConnectRequest`：peerId/显式直连目标、role、pathPolicy。Path 为 Local/OrnovaDirect/Tailnet/Relay 等明确枚举；不支持的路径不进入自动回退。公益打洞失败要显示失败，自建 relay 仅在后端与引擎能力均启用时可选。
- 事件包含 operationId/sessionId、阶段、结构化错误码及是否可重试。建议区分 InvalidCredentials、CertificateMismatch、PermissionDenied、PeerOffline、UdpBlocked、Timeout、Unsupported、EngineUnavailable、Busy，避免全都显示“网络错误”。
- `connect` 返回操作标识，真实成功由 snapshot 报告；取消、拒绝授权、远端断开必须成为终态。连接取消后到达的旧成功事件不能恢复已取消会话。

供两套 Onexus 统一的最小 HTTP 契约建议：

| 路由提案 | UI 所需内容 |
|---|---|
| `GET /v1/meta` | apiVersion、backendKind、registrationEnabled、relaySupported、signalMode、管理功能能力 |
| `POST /v1/auth/login` / `POST /v1/auth/logout` | 独立后端账号认证、有效期、撤销语义；错误码一致 |
| `GET /v1/devices` | 当前用户设备与能力，空列表与离线含义一致 |
| `POST /v1/sessions`、`GET /v1/sessions/{id}`、`DELETE /v1/sessions/{id}` | 信令创建/观察/取消；数据面握手和传输仍由引擎处理 |
| `GET /v1/admin/status` | 管理员可见的健康状态、部署模式、版本、聚合计数和真实已实现能力 |
| `GET /v1/admin/devices`、`POST /v1/admin/devices/{id}/revoke` | 管理设备、撤销授权；仅在服务端具有相应鉴权时启用 |

错误响应建议统一 `code`、`message`、`requestId`，请求成功必须验证状态码和 DTO；管理权限由服务端检查。注册 UI 按 registrationEnabled 启用；不在第一轮凭空默认开放注册。实时性按后端已实现方式选择轮询或事件推送，首版轮询仅页面可见时运行并有退避，避免 CF 免费请求预算被高频刷新消耗。

## 7. Onexus Web UI 的具体方案

建议 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/webui` 创建独立 Gradle KMP Wasm 应用，使用相同 Kotlin/Compose/miuix 版本；首版管理功能为管理员登录、健康/版本、设备列表及已实现的撤销操作。`miuix-ui-wasm-js:0.9.5-rc02` 的 `.module` 已实取，Web 目标可解析。两套后端复用完全相同的构建产物。

本地模板依据：

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/example/web/build.gradle.kts:15`：`wasmJs { browser { commonWebpackConfig { outputFileName = "onexus.js" } }; binaries.executable() }`。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/example/web/src/webMain/kotlin/Main.web.kt:34`：`ComposeViewport(viewportContainerId = "composeApp")`，需要对应 ExperimentalComposeUiApi opt-in。
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/example/web/src/webMain/resources/index.html:182`：真实容器和脚本入口。Onexus 可使用标准 wasmJsMain 目录，无需复制为兼容多目标创建的 webMain 层。

这里复用的是同一组件库和交互规则，不要求 Onexus 依赖 Oreach 仓库。后者携带原生 FFI、角色状态和安全存储，不能整包编译成浏览器应用。Web 专用 BrowserAdminApi 通过浏览器 fetch 对接 HTTP；服务端能力控制菜单，不能用隐藏按钮代替鉴权。

部署合同：

1. 云端 `wasmJsBrowserDistribution` 生成完整静态目录，含 HTML、JS、Wasm、Compose 资源和所需字体。完整目录作为同一 artifact 供 server 内嵌及 CF Pages 发布；Rust 构建内嵌步骤必须依赖 webui 构建成功，不静默内嵌空目录。
2. all-in-one 建议入口 `/admin/`，静态资源用相对 URL；管理 API 为同源 `/v1/admin/*`。必须为 `.wasm` 返回 `application/wasm`，JS/字体正确 MIME，缺失文件返回 404；不能把 API 或 Wasm 请求统一重写成 SPA HTML。
3. CF Pages 默认根路径，运行时 `config.json` 提供 HTTPS apiBaseUrl。文件只保存公开配置，不包含 Worker secret、管理员密码或令牌；采用 hash 路由可减少两套服务器的路由回退配置。
4. Pages → Workers 跨域允许精确的 UI origin、必要方法和 Authorization/Content-Type 请求头，并正确处理 OPTIONS。不能用 `mode: no-cors` 解决，否则 JSON 响应不可读。
5. 首版管理认证可用短期 bearer token，仅存内存；重载后重新登录。若后端决定 cookie 会话，则补齐 Secure/HttpOnly/SameSite、跨域 credentials 和 CSRF 合同，不混用两套未经约定的认证。
6. 浏览器 fetch 不提供应用自定义证书 pin 验证入口。Pages 不能靠用户在页面填指纹访问未受浏览器信任的自签名 API；Web 管理入口应使用有效 CA 或预先安装到浏览器/系统信任库的证书。原生 Oreach 的 TOFU 仍独立工作。
7. 本地示例 `Main.web.kt:28,54` 从外部加载 MiSans，并调用 InternalComposeApi 与自定义字体加载器。首版不要照搬整套演示逻辑；将有明确许可证的中文字体作为本地资源随产物交付，验收中文登录/设备名和首次离线资源加载。

Web UI 与 Oreach 的视觉共性为 miuix 主题、卡片、输入与确认交互；管理页面不包含虚假的桌面串流窗口。若必须极简化首版，先交付只读管理状态和设备页，撤销等管理动作随后端实际接口开放。

## 8. 建议文件边界与协作交接

以下为未来实现路径，本轮没有创建其中任何源码。建议共享 UI 负责人持有根 Gradle/catalog，平台负责人消费既定模块名，避免三人同时重写 settings。

| 负责人/模块 | 建议绝对路径 | 职责 |
|---|---|---|
| 共享 UI 工程 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/settings.gradle.kts`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/build.gradle.kts`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/gradle/libs.versions.toml`、同仓 gradle/wrapper | 锁版本与三模块注册；wrapper 来源及 SHA 固定 |
| 共享 UI | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/build.gradle.kts` | Android/JVM target、common 依赖、测试 source set |
| 共享 UI | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt` | 装配主题、路由与注入，不堆积页面实现 |
| 共享 UI 页面 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/` | 分 login/servers/devices/session/host/settings；独立 OreachTheme、AppShell、TrustDialog |
| 共享状态/契约 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/` | EngineGateway、ServerProfile、DeviceSummary、SessionState、AppStore 与转换逻辑 |
| Android | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/androidApp/`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/androidMain/` | Activity、manifest、前台服务、权限、Keystore、FFI 适配、APK 签名 |
| Windows | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/desktopApp/`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/desktopMain/` | Main、Window 生命周期、DPAPI、DLL 装载、JRE/EXE 打包 |
| 引擎 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/` | 原生接口、能力查询、事件与绑定生成；交付绑定、ABI/生成器版本和目标原生库 |
| Web UI | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/webui/src/commonMain/kotlin/` | 管理页面、共享 DTO 与状态；AdminApp/Login/Overview/Devices 分文件 |
| Web 平台/部署 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/webui/src/wasmJsMain/kotlin/`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/webui/src/wasmJsMain/resources/` | ComposeViewport、fetch 桥、HTML、公开配置与静态字体 |
| 服务契约 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/spec/control-api-v1.md`（建议新建） | 由 CF/Rust 负责人统一路由、认证、错误码、Capabilities；UI 按同一契约消费 |
| UI 验证 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/commonTest/`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/desktopTest/` | 状态转换、跨配置隔离、关键 Compose 交互；测试用 fake 放测试源集 |

工程实现顺序：锁模块/版本与契约 → 两平台加载同一个 App → 配置/信任/登录 → 设备与真实引擎事件 → 通路取消/断开及 HostAvailability → 云端打包与验收 → Web UI 静态产物接入。设计允许 UI 与引擎并行，但生产发布必须使用真实适配器；引擎缺失应报告 EngineUnavailable。

## 9. 与本轮直接相关的真实风险

| 风险 | 会发生的场景与影响 | 首版处理 |
|---|---|---|
| 本地 HEAD 超前发布包 | 复制 Symbol 导入或使用 0.9.5 裸版本导致依赖/编译失败 | 锁 rc02，使用已比对接口，不依赖未发布 Symbol 模块 |
| compileSdk 少了 minor 2 | 只安装 android-37 或常见旧 SDK，AAR metadata 检查失败 | CI 显式安装 android-37.2，DSL 指定 minorApiLevel=2 |
| 工程模板混合旧 AGP | KMP 与 Android application 放一个模块，或 alias 没有版本来源 | 使用三模块与显式 catalog，两个平台各做编译关卡 |
| 原生绑定放 commonMain | java/JNA 类型无法解析，Web 依赖污染 | Gateway 接口在 common，生成代码在 JVM/Android 实现侧 |
| 登录档案隔离不完整 | 切后端时旧回调覆盖设备或令牌串用 | profileId/generation 过滤与凭据命名空间 |
| 弹窗/表单套旧教程 | overlay 没有 Scaffold host、密码可见、导航参数不匹配 | 采用本报告实际签名，少量 UI 用例验证 |
| 原生调用阻塞或取消无效 | 登录/握手卡 UI，用户取消后仍连入 | 后台执行、操作标识、引擎取消和终态事件 |
| 通路被标为远控成功 | 首版缺少媒体链却出现“正在控制” | 独立 transport/media/capability 状态，首帧事件才进入 Streaming |
| 双角色入口越权承诺 | Android 没有采集/输入能力却显示“可被控” | 结合平台权限与引擎能力；首版角色可见、未实现能力有明确状态 |
| Web 自签名/CORS | Pages 的登录请求被浏览器拒绝 | 同源优先；跨域精确允许；Web 使用浏览器信任证书 |
| Windows 安装器版本 | 将 0.1.0-control2.1 直接作为 jpackage 数字版本会失败 | 安装包数值版本用 0.1.0；完整版本放应用界面、文件名和 Release；Windows 构建 EXE |
| 仅检查构建退出码 | 跨系统打包被跳过、native 库未进包仍“绿灯” | runner 匹配目标；断言 APK/EXE存在且非空，安装后验证加载引擎 |

## 10. 云端首版验收命令与通过条件

以下命令是**后续实现对应模块后的 GitHub Actions 验收方案**，本轮没有运行，也不表示仓库目前已有这些 Gradle task。模块名按本报告方案；若主代理调整名字，应同步改 CI。

### 10.1 Android 与共享状态

Runner：Ubuntu，JDK 21，Gradle wrapper 9.9.3；工作目录为 Actions checkout 的 `Chenova-Oreach`。先由引擎 job 提供绑定与 ABI 对应 `.so`。

```bash
sdkmanager "platforms;android-37.2" "build-tools;37.0.0" "platform-tools"
bash ./gradlew --no-daemon :app:desktopTest :androidApp:assembleDebug :androidApp:lintDebug
```

`desktopTest` 执行 commonTest 中的跨平台状态测试；若同任务有 Compose UI 测试，在预装 Xvfb 的云端 runner 用 `xvfb-run -a bash ./gradlew --no-daemon :app:desktopTest` 单独执行。测试代码未编入 native 适配器时无需 Linux Rust 库；fixture 必须明确为测试依赖。

发布 job 使用已配置的持久 Android 签名：

```bash
bash ./gradlew --no-daemon :androidApp:assembleRelease
```

然后按任务产生的精确 APK 路径执行 Android build-tools 的 `apksigner verify --verbose`，断言 manifest 的 applicationId/version/minSdk、必要权限、`lib/arm64-v8a/` 引擎库和绑定版本。Debug APK 只能作为预览构建验收，不代替 Release 签名交付。

Android UI 仪器测试在 `:androidApp` 中配置 test runner 后，云端 emulator 执行：

```bash
bash ./gradlew --no-daemon :androidApp:connectedDebugAndroidTest
```

首版原生库如仅 arm64，默认 x86_64 emulator 不能承担完整引擎联调：UI 测试使用专门 fixture variant，另用 arm64 runner/设备验真实引擎，或让引擎云端提供 x86_64 测试构建。不得将 fixture UI 测试标成 arm64 真机通路通过。

### 10.2 Windows 编译与 EXE

Runner：Windows x64，JDK 21，jpackage 所需 Windows 安装器工具；先取得 `x86_64-pc-windows-msvc` 引擎库与绑定。工作目录 `Chenova-Oreach`，Actions shell 为 bash：

```bash
./gradlew.bat --no-daemon :app:desktopTest :desktopApp:createDistributable :desktopApp:packageExe
```

前提：`:desktopApp` 配置 `compose.desktop.currentOs`、正确 mainClass、`nativeDistributions.targetFormats(TargetFormat.Exe)`、`packageVersion="0.1.0"`，并在打包依赖中包含 engine DLL、Skiko、JNA 及 JRE。若实现启用了 Compose release/ProGuard 构建类型，对应任务改为 `createReleaseDistributable` / `packageReleaseExe`，并验证反射/FFI keep 规则；首版可先不启用压缩。

CI 必须检查 `desktopApp/build/compose/binaries/main/exe/` 中真实 EXE 非空、记录 SHA256，并在没有预装开发 JDK 的 Windows 验收环境安装启动；检查启动页、配置切换、实际引擎加载和退出后的资源释放。EXE 是安装器或应用入口须在 Release 中说清，不能仅发布孤立入口 EXE 而遗漏运行时目录。

### 10.3 Onexus Web

Runner：Ubuntu，JDK 21、Node 24.22.3；工作目录为独立 Gradle 工程 `Chenova-Onexus/webui`：

```bash
bash ./gradlew --no-daemon wasmJsBrowserDistribution
```

在存在 commonTest/browser 测试及 Chrome 环境后追加：

```bash
bash ./gradlew --no-daemon wasmJsBrowserTest
```

约定交付 `webui/build/dist/wasmJs/productionExecutable/` 完整目录，CI 校验 HTML、JS、Wasm、资源与字体确实存在。分别在 all-in-one `/admin/` 同源配置和 Pages + Worker 跨域配置执行浏览器冒烟：中文可显示、首次资源加载成功、登录/退出、设备空态、401 回登录、无管理权限显示拒绝、OPTIONS/CORS 成功、缺失静态文件返回 404。

`wasmJsBrowserTest` 只能证明所写测试；真实 TLS/CORS/路径验收须浏览器访问 HTTPS 测试部署，或在云端以可信测试证书启动完整服务后执行浏览器用例。

### 10.4 与目标直接相关的最小用例

1. 同一设备分别登录服务器 A/B，切换时慢到的 A 设备列表和成功事件不能覆盖 B；退出清除对应令牌。
2. HTTP 被拒绝；正确/错误 CA、自签名首信、指纹变化、拒绝确认均按契约处理；未确认前服务端收不到账号密码。
3. 设备列表真实空态、离线态、刷新失败；设备名含中文和长文本时不挤坏操作按钮。
4. 两个真实引擎实例完成协议约定握手，UI 进入 TransportReady；取消、超时、远端拒绝和断开恢复可操作状态。未实现媒体时不进入 Streaming。
5. 控制端与本机被控入口切换不自动停会话；权限拒绝后不开监听，重复连接不会创建第二个无管理的活动会话。
6. Android 窄屏/键盘弹出与 Windows 窗口缩放至少各一轮交互；暗色主题、Tab/Enter、返回、证书弹窗、密码隐藏和大字体可用。

只有构建、产物、真实接口联调及上述核心交互均通过，才可将首版记录为“共享 UI 与 M0/M1 通路预览可用”。Windows/Android 串流、Android 被控输入及副屏继续按各自里程碑验收。

## 11. 外部核验来源

网络读取日期均为 2026-11-29；发布包以仓库原始元数据为准。

- [miuix-ui 发布元数据](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui/maven-metadata.xml)、[miuix-preference 发布元数据](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-preference/maven-metadata.xml)。
- [miuix-ui 0.9.5-rc02 源码包](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui/0.9.5-rc02/miuix-ui-0.9.5-rc02-sources.jar)，SHA256 `2fec9a4b4f94e69a74f0f85131852eeac280afa40a84489e10e4eb2d4d56a6d0`；[miuix-preference 源码包](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-preference/0.9.5-rc02/miuix-preference-0.9.5-rc02-sources.jar)，SHA256 `ef44a5db156fadf9603f54e1db31706a1549faa7b690c1fd787ab2e5f7062fe9`。
- [Android 变体元数据](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui-android/0.9.5-rc02/miuix-ui-android-0.9.5-rc02.module)、[Android AAR](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui-android/0.9.5-rc02/miuix-ui-android-0.9.5-rc02.aar)、[Desktop 变体](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui-desktop/0.9.5-rc02/miuix-ui-desktop-0.9.5-rc02.module)、[Wasm 变体](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui-wasm-js/0.9.5-rc02/miuix-ui-wasm-js-0.9.5-rc02.module)。
- [Kotlin Gradle 插件 POM](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-gradle-plugin/2.4.21/kotlin-gradle-plugin-2.4.21.pom)、[Compose 插件 POM](https://repo.maven.apache.org/maven2/org/jetbrains/compose/compose-gradle-plugin/1.13.0-rc01/compose-gradle-plugin-1.13.0-rc01.pom)、[AGP POM](https://dl.google.com/dl/android/maven2/com/android/tools/build/gradle/9.5.3/gradle-9.5.3.pom)、[Gradle checksum](https://services.gradle.org/distributions/gradle-9.9.3-bin.zip.sha256)、[Android SDK 包索引](https://dl.google.com/android/repository/repository2-3.xml)。
- [Android-KMP 官方插件说明](https://developer.android.com/kotlin/multiplatform/plugin)、[AGP 9.5 兼容表](https://developer.android.com/build/releases/agp-9-5-0-release-notes)、[compileSdk minor 配置](https://developer.android.com/build)。
- [Compose 1.13.0-rc01 发布说明](https://kotlinlang.org/docs/multiplatform/whats-new-compose-113.html)、[Compose 原生分发及 packageExe](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html)、[UniFFI Kotlin Gradle/JNA 集成](https://mozilla.github.io/uniffi-rs/latest/kotlin/gradle.html)。
- [Fetch 标准](https://fetch.spec.whatwg.org/)、[浏览器 Fetch 与 CORS](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)、[Node 24.22.3 官方发布](https://nodejs.org/en/blog/release/v24.22.3)。

本轮唯一写入文件：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/06-ui-explore.md`。未改源码、任务书、TODO/DECISIONS、分支、提交、Issues 或其他实验组；未调用子代理或执行本地编译。
