# 13：Oreach 共享 UI 与根 Gradle 第二轮实现报告

日期：2026-11-29。工作目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。目标版本：`0.1.0-control2.1`。

## 实际结果

已创建 24 个所属源码/工程文件，完成三模块 Gradle、经官方 SHA-256 验证的 Gradle 9.7.0 Wrapper、共享固定接口、明暗主题和自适应中文 miuix UI、真实引擎状态驱动的邀请/连接/探测/断开，以及 HTTPS 服务器配置和账号页。已写 10 个供 GitHub Actions 执行的 commonTest 测试。静态核验通过；尚无本轮云端编译、测试执行、APK/EXE 或真实设备连通验收结果。

根目录与 Oreach 的 `git diff --check` 均通过；新建未跟踪文件另逐个检查编码、行尾、尾随空白。没有运行本地 Gradle/Cargo/npm、Kotlin/JVM 编译或测试，没有 git 切换/暂存/提交/推送，没有调用子代理或向其他代理发消息。

本任务以 IMPLEMENTATION-CONTRACT 第 78 行 owner 表为准。没有写平台壳、引擎、已有 workflow 或其他 owner 文件。GitHub Actions 集成通过本任务拥有的根 Gradle 任务 `control2SharedCheck` 完成；只读确认 Windows workflow 已调用此任务。Android/Windows/engine workflow 文件由对应 owner 实现，不能把它们计为本任务写入。

## 文件清单

以下为本任务创建/编辑的全部工程文件：

- `Chenova-Oreach/settings.gradle.kts`
- `Chenova-Oreach/build.gradle.kts`
- `Chenova-Oreach/gradle.properties`
- `Chenova-Oreach/gradle/libs.versions.toml`
- `Chenova-Oreach/gradle/wrapper/gradle-wrapper.properties`
- `Chenova-Oreach/gradle/wrapper/gradle-wrapper.jar`
- `Chenova-Oreach/gradlew`
- `Chenova-Oreach/gradlew.bat`
- `Chenova-Oreach/app/build.gradle.kts`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionState.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ConnectionStore.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/EngineJson.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/Preferences.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/ServerProfiles.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/EnginePort.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/AccountScreen.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/Components.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/ConnectionScreens.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/Navigation.kt`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/SettingsScreen.kt`
- `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountStoreTest.kt`
- `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/ConnectionStoreTest.kt`

另写本报告 `control2/reports/13-implementation.md`。下载的依赖源码与静态工具在会话 scratch 内，不加入仓库。

## 工程与接口

- 根 settings 注册 `:app`、`:androidApp`、`:desktopApp`，仓库为 Google Maven、Maven Central 和插件门户。
- 固定 Gradle 9.7.0、AGP 9.3.1、Kotlin/Compose compiler 2.4.21、Compose Multiplatform 1.12.2、miuix 0.9.4、coroutines 1.11.0、serialization-json 1.13.0、JNA 5.19.1。没有沿用报告 06 的 RC 建议。
- `:app` 使用 Android KMP library + `jvm("desktop")`、JDK 21、JVM target 17，compile SDK 37 minor 0、min SDK 24；标准 commonMain/androidMain/desktopMain。平台生成绑定目前分别由 `androidApp` 和 `desktopApp` 自己编入，common 不引用生成类/JNA/平台 API。
- `EnginePort.request(operation: String, payload: String = "{}"): String`、`shutdown()`、`SecretStore.read/write/delete` 与 `@Composable OreachApp(engine, secrets)` 完全保留合同签名。
- 平台负责在 IO 线程调用 FFI、创建身份并安全保存 `identity-pkcs8`、应用退出时关闭 Engine；UI 只读取公开身份，不请求导出私钥。
- `control2SharedCheck` 依赖 `:app:desktopTest`。它会编译共享生产代码并执行 commonTest，不自动启动 Cargo，也不写分支。真实绑定/库的生成仍在平台 workflow 显式步骤内。
- `gradlew` 用 `bash ./gradlew` 执行即可，不依赖 git 执行位；`gradlew.bat` 内容保持官方版本，仅按已有 `.gitattributes` 改成 CRLF。其他新建文本全部 UTF-8/LF。

## 页面与行为

- 连接/本机/账号/设置四页；600 dp 起侧栏，1000 dp 起连接与状态双栏，1200 dp 起展开侧栏。表单草稿及连接状态放在布局分支外，窗口缩放不会重新创建状态层。
- 外观为跟随系统/浅色/深色，偏好通过平台存储保存；miuix Theme、Scaffold、TopAppBar、NavigationBar/Rail、Card、Button、TextField、OverlayDialog 均对照 0.9.4 sources.jar 编写。
- 本机页显示设备 ID、公钥；按真实 listen 返回展示短期邀请、地址和 UTC 到期时间；选择文本即可复制。连接页接受完整 `ornova://` URI，也可以粘贴邀请文件文本。
- connect 只有返回 `status=connected`、`transport=ornova-udp`、真实 session/peer 字段才进入已连接状态。每两秒读取真实 status，可观察被动接入、失效与远端关闭。无定时伪造成功。
- probe 检查返回消息与请求相等，并要求有限且非负的 rtt_ms。当前引擎诊断封装后的文本上限为 495 UTF-8 字节，UI 使用相同上限。
- 原生请求期间禁用重复提交并保留停止入口。取消使旧操作代次失效；等待已经进入原生层的有界调用结束，再执行 disconnect。状态轮询同样检查代次，迟到结果不会覆盖停止/断开状态。
- 明确显示 M1 连接诊断预览，通路建立不显示为远程桌面已启动；媒体、Tailscale、STUN、backend 等能力直接来自引擎 info。
- 默认公益服务器 URL 尚未发布时展示未配置；高级页支持多个 HTTPS origin、名称、叶证书 SHA-256 pin 和可选 PEM。禁止明文地址、userinfo、路径、query/fragment；标准化 host/443 端口。
- pin 首信、轮换和移除均显式确认；轮换显示旧/新 pin。变更信任材料清除旧令牌，后续 TLS 验证由引擎执行。没有全局信任所有证书或绕过校验。
- 账号走真实 backend 请求：`POST /v0/auth/login`、`GET /v0/account`、`POST /v0/auth/logout`。保存 access_token 前校验 Bearer、expires_at 与 account 字段。恢复本地令牌仅显示待验证，调用服务器确认后才显示已登录。
- 账号操作进行时禁止切换/编辑配置，避免慢登录串到另一服务器；配置切换清除可见账号身份。服务器配置与主题也通过 SecretStore 保存，token key 为 `profile-<递增稳定配置ID>`，不是 URL hash；每个标准化 origin 有唯一稳定 ID。密码不写状态模型或安全存储，输入使用 PasswordVisualTransformation，不用 rememberSaveable；切账号页/切服务器/提交后清空输入。
- logout 即使服务器撤销失败也清除本地令牌，并明确显示远端撤销未完成；原始密码、token、邀请与身份不会进入日志或异常展示。邀请只在当前页面内存展示。

## 本机实际静态核验

1. Python tree-sitter-kotlin 解析 18 个 Kotlin/Gradle 源文件，语法 ERROR/缺失节点为 0。这是语法解析，不是 Kotlin 类型检查或 Gradle 配置执行。
2. Python tomllib 成功解析版本目录，检查 app/Android 消费端使用的 catalog accessor 全部存在。
3. 所有 miuix 显式 import 均在官方 0.9.4 源码对应包中找到；人工核验关键参数及 overload。AGP 9.3.1 API 源码确认 android KMP target 支持 compilerOptions/compileSdk DSL；Kotlin 2.4.21 源码确认 Clock 已稳定。
4. 所有所属文本的 UTF-8、无 BOM、LF（BAT 为 CRLF）、无尾随空白通过。最大生产 Kotlin 文件 178 行。
5. Wrapper JAR SHA-256 与官方同版本校验文件完全一致；Gradle 分发 SHA 已写入 wrapper properties。BAT 与官方脚本在统一行尾后逐字节一致。
6. 只读解析三个现有 workflow 的 YAML；push=[dev2,main2]、PR=[main2]、workflow_dispatch、branch-policy job 存在，所有 upload-artifact 均设置 if-no-files-found:error。未运行 workflow。
7. 根目录及 Oreach `git diff --check` 退出码 0；本轮新增源码另做上述直接字节检查，避免未跟踪文件被 diff 忽略。

## 云端测试与主代理操作

10 个 commonTest 覆盖：握手失败不报成功、取消后的迟到原生成功、旧 refresh 不覆盖停止、probe 回包一致性、被动接入/邀请过期状态、HTTPS origin 限制、令牌按服务器隔离/密码不落盘、慢登录时禁止切配置、pin 确认与轮换清令牌、unsupported 与注销失败状态。测试替身只存在 commonTest。

主代理完成提交/推送后，在 GitHub Actions 执行：

```text
Windows（生成真实 DLL/绑定后）：
  ./gradlew.bat --no-daemon --stacktrace control2SharedCheck
  ./gradlew.bat --no-daemon :desktopApp:createDistributable :desktopApp:packageExe
Android（生成对应 ABI so/绑定及设置固定签名后）：
  bash ./gradlew --no-daemon -PandroidAbis=arm64-v8a :androidApp:assembleRelease :androidApp:lintRelease
```

Windows workflow 已在 “Compile shared UI checks and collect JVM dependencies” 步骤调用 `control2SharedCheck`，不需另加重复编译步骤。成功发布前建议把 `app/build/test-results/desktopTest/` 和 `app/build/reports/tests/desktopTest/` 复制到对应 dist/checks，保留测试执行证据；现有 workflow 仅失败时上传 app/build/reports。

云端必须进一步验证 Kotlin 类型/依赖解析、JVM target 17 消费上游 Java 21 二进制、Android D8、中文排版/暗色/键盘/窗口缩放、APK/EXE 安装启动、双方真实邀请握手及 probe/断开。当前未运行这些验证，不认领其通过。

## 需要主代理协调的具体集成项

1. **Windows SDK 包名**：只读发现 `Chenova-Oreach/.github/workflows/windows-control2.yml` 的 “Prepare shared project Android SDK” 步骤使用 `platforms;android-37`（读取时第 66 行）。契约与 Android workflow 使用 `platforms;android-37.0`。请 Windows owner/主代理统一为后者，否则共享工程配置前可能安装 SDK 失败。未越界修改此文件。
2. **HTTP 正式契约尚待发布**：实现依据已有 `control2/contracts/openapi.planned.yaml` 的 LoginRequest/AccountSession/Account/logout 字段，草案声明全部 planned；读取时 `Chenova-Onexus/openapi.yaml` 尚不存在。请主代理发布已实现裁剪版并验证上述三条路由。UI 不以草案存在推断服务已运行，unsupported/请求异常均真实显示。
3. **probe 上限差异**：合同第 47 行写 512 字节；实际 `engine/core/src/diagnostic.rs` 帧增加 17 字节，`Engine::probe` 文本上限 495。共享 UI 已按实际实现收紧，主代理应在合同/发布说明统一“帧上限”和“消息上限”。
4. **错误细分**：当前 engine backend 对 HTTP 非成功统一抛 unavailable；账号界面因此不能精确区分密码错误、401 过期和限频。真实失败会展示，但如需精准中文提示需引擎保留 HTTP/OpenAPI 错误码。没有在 UI 伪造服务端错误。
5. **CA 信任实现**：当前引擎使用 webpki 公共根，不是操作系统自定义根；UI 已写“公共 CA”。自签名使用明确 pin + 名称/有效期校验。该差异需要产品说明与引擎 owner 对齐。

## 尚未实现或尚未验收的能力

- 本轮实现的是共享诊断 UI，媒体采集/解码、远控输入、音频、Android 被控、副屏驱动、进程内 Tailscale、自动发现/打洞/中继入口尚未实现。
- 邀请导入支持文本粘贴，未添加平台文件选择器；固定接口不含文件 API，且平台壳不在本任务写范围。
- 没有自动抓取未知自签名证书的 inspect 操作；目前从部署工具取得 pin/可选 PEM 后手动确认，pin 变化不能静默接受。
- 注册、账号设备列表、信令 mailbox 等未来 OpenAPI 路由没有加入本版 UI。
- Android Activity 重建后可从 status 恢复通路状态，但固定 status 不返回原邀请文本；若监听仍在进行，需先停止再重新生成邀请。邀请不持久化。
- 没有本轮云端执行结果和可交付二进制；发布前需主代理完成 CI 和真实设备验收。

## 下载来源与校验

- Wrapper JAR：[Gradle v9.7.0 官方源码](https://raw.githubusercontent.com/gradle/gradle/v9.7.0/gradle/wrapper/gradle-wrapper.jar)，SHA-256 `7a9ce74cff467ca1bf60a4fcd9f05185acceda4d0f382434d393e17864262c5d`，已对照 [官方校验文件](https://services.gradle.org/distributions/gradle-9.7.0-wrapper.jar.sha256)。
- Gradle 9.7.0 bin 分发 SHA-256 `84fbba45c7f4c64abc77460e1c00f541e9f960e3c7ed2538f1ede19eacd873ae`，来自 [官方分发校验文件](https://services.gradle.org/distributions/gradle-9.7.0-bin.zip.sha256)。未下载/执行 Gradle 分发，首次云端 wrapper 下载时再次强制校验。
- miuix 0.9.4 sources.jar SHA-256 `f1c48c211813391084d87f8416aeec3e30b313ccbf6f0f49d760dfccfb4753d1`，来自 [Maven Central 源码包](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui/0.9.4/miuix-ui-0.9.4-sources.jar)。
