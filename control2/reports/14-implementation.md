# Android 第二轮实现报告（14）

日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 实际交付状态

已完成 Android owner 范围内的代码、GitHub Actions 工作流、APK 结构校验脚本和云端 instrumentation 用例，共 19 个源码/配置文件。所有新增源码 UTF-8/LF，单文件最长 216 行。未调用子代理、未向其他代理发消息，未进行分支切换、暂存、提交、推送或其他 Git 变更操作。所有 shell 均通过 fastctx on hei1491。

本轮没有执行本地 Cargo/Gradle/npm 编译或应用测试，没有发起 GitHub Actions，没有生成、签名或安装真实 APK。实际已通过的是下文列出的静态检查和 Python 产物校验器验证。云端构建、签名、安装与运行结果需由主代理触发后记录。

## 文件清单

- `Chenova-Oreach/.github/workflows/android-control2.yml`（216 行）
- `Chenova-Oreach/androidApp/build.gradle.kts`（105 行）
- `Chenova-Oreach/androidApp/ci/record-build.py`（30 行）
- `Chenova-Oreach/androidApp/ci/record-smoke.py`（18 行）
- `Chenova-Oreach/androidApp/ci/run-smoke.sh`（38 行）
- `Chenova-Oreach/androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/AndroidSmokeTest.kt`（140 行）
- `Chenova-Oreach/androidApp/src/main/AndroidManifest.xml`（28 行）
- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/MainActivity.kt`（81 行）
- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/NativeEnginePort.kt`（65 行）
- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/OreachApplication.kt`（11 行）
- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/permissions/LocalNetworkAccess.kt`（35 行）
- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/permissions/SessionPermissions.kt`（62 行）
- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/security/KeystoreSecretStore.kt`（83 行）
- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/service/SessionController.kt`（160 行）
- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/service/SessionService.kt`（68 行）
- `Chenova-Oreach/androidApp/src/main/res/drawable/ic_oreach.xml`（6 行）
- `Chenova-Oreach/androidApp/src/main/res/values/strings.xml`（10 行）
- `Chenova-Oreach/androidApp/src/main/res/values/styles.xml`（9 行）
- `Chenova-Oreach/scripts/verify_android_apk.py`（155 行）

另写本报告：`control2/reports/14-implementation.md`。未写共享 UI、根 Gradle/Wrapper、Rust engine、Windows、Ornova 或其他 owner 文件。`app/src/androidMain` 本轮不需要新增文件。

## 实现接口与行为

### Android 入口与共享 UI

- `MainActivity` 注入契约中的 `EnginePort`、`SecretStore`，调用 `OreachApp(engine, secrets)`；Android applicationId 为 `io.github.chenming0v0.oreach.control2`，debug 加 `.debug`，versionName 为 `0.1.0-control2.1`，versionCode 为 1。
- minSdk 24、compileSdk 37.0、targetSdk 37、NDK 28.2.13676358、JVM target 17。插件与主要库使用共享版本目录。Android 壳处理系统栏、IME 和权限反馈；会话由 Application 容器持有，Activity 重建不会主动关闭会话。
- `NativeEnginePort` 使用真实生成类 `io.github.chenming0v0.oreach.ffi.Engine`，创建 `Engine(identityPkcs8)` 后调用 `request(operation, payload)`。所有同步 FFI 网络操作与初始化在 `Dispatchers.IO`；串行互斥防止创建/关闭竞态。原生异常向上抛出，加载错误转成可显示的 unavailable；没有成功 mock。
- 首次使用从 SecretStore 读取 `identity-pkcs8`；不存在时调用真实 `export_identity`，只保存 `pkcs8_pem` 到安全存储。对共享请求禁止直接 `export_identity`。关闭时调用 `shutdown()` 和 UniFFI 0.33 的 `close()`。

### 权限、会话和安全存储

- API 37 上 `listen/connect/probe` 经过 `ACCESS_LOCAL_NETWORK` 门控。HTTPS backend 对私网 IP、`.local`、无域后缀主机及解析为私网的域名申请权限；DNS 判断在后台。公网 HTTPS 不因未授予 LAN 权限被平台主动拦截，实际 TLS/URL 校验仍由 Rust 负责。
- 权限请求使用 Activity Result；拒绝会抛出异常并显示中文原因及系统设置入口，原生网络调用不会继续。API 33+ 通知拒绝显示提示，但仍允许正常前台服务；页面保留共享 UI 的断开入口。
- `SessionService` 为非导出、`connectedDevice`、`START_NOT_STICKY`，声明 `CHANGE_NETWORK_STATE` 先决权限；先进入前台再发起握手，通知使用 immutable PendingIntent，提供停止动作。
- `SessionController` 串行处理连接动作，等待服务 ready，状态轮询发现终止/失败后清理。前台启动超时是可显示错误；用户停止使迟到请求失效；协程取消后在 NonCancellable 路径清理。通知停止与页面断开最终均关闭同一原生实例和服务。
- `KeystoreSecretStore` 使用 AndroidKeyStore AES-256-GCM；每次写入独立随机 IV，存储 key 作为 AAD，文件名 SHA-256，密文通过 AtomicFile 写入 `noBackupFilesDir/secrets-v1`；禁止备份。密钥丢失时不静默替换现有身份，不打印身份、token 或底层凭据异常。

## 构建和产物接口

- 工作流：`Chenova-Oreach/.github/workflows/android-control2.yml`，push 限 dev2/main2，PR 限 main2，workflow_dispatch；branch-policy 要求 PR 为同仓 dev2→main2，手动运行也限 dev2/main2。工作流权限 contents:read，不推送分支、不发布 Release。
- 非 PR：签名 arm64 release + x86_64 debug；PR：x86_64 debug，不读取 release 签名凭据。
- Rust package `oreach-ffi`，原生库 `liboreach_engine.so`，生成器 `oreach-bindgen`，使用 `engine/ffi/uniffi-android.toml`。实际核对了 UniFFI 0.33 源码：其全局配置采用 `[defaults.bindings.kotlin]`，当前 engine 文件正确；生成命令使用库文件位置参数和 `--no-format`。
- 原生库生成到 `androidApp/build/generated/jniLibs/<abi>/liboreach_engine.so`；Kotlin 绑定生成到 `androidApp/build/generated/uniffi/kotlin`，由 androidApp 的 main Kotlin source set 编译。**这一生成目录与探索报告建议不同**：放在 Android 独占模块中，避免要求 UI owner 更改 :app 的生成目录。共享包名和 EnginePort 契约不变。
- `-PandroidAbis` 只接受单个 arm64-v8a/x86_64；release 校验 arm64-v8a。Gradle preBuild 检查真实 .so 和 Kotlin 生成物，缺失即失败，不隐式调用 Cargo。
- release 使用四项 GitHub secrets：`CONTROL2_KEYSTORE_B64`、`CONTROL2_KEYSTORE_PASSWORD`、`CONTROL2_KEY_ALIAS`、`CONTROL2_KEY_PASSWORD`。临时路径通过 `CONTROL2_KEYSTORE_PATH` 提供；缺凭据失败，禁止 debug 签名回退；always 步骤删除临时 keystore。代理未创建/读取签名私钥。
- release 还要求已经审核并提交的 `engine/Cargo.lock`，缺失明确失败。debug 允许首次云端生成 lock 并放入 dist；正式集成由主代理审核、固定 Ornova revision 并提交。每份构建记录保存 Cargo metadata、Ornova 精确 Git source、Oreach SHA、run URL、工具链记录和 lock。
- 最终 APK 经过 `apksigner verify`、`zipalign -c -P 16`、`apkanalyzer manifest print` 和 Python 结构断言后才计算 SHA256SUMS。检查 applicationId/版本/SDK/debuggable、服务非导出与类型、必需权限、DEX、仅预期 ABI、真实 ELF64、未压缩 native ZIP 数据 16 KB 对齐、PT_LOAD 16 KB 对齐与 DT_NEEDED 依赖闭包。
- release 文件：`dist/Chenova-Oreach-v0.1.0-control2.1-android-arm64.apk`；artifact 名 `Chenova-Oreach-android-release-arm64-v8a`。debug artifact 名 `Chenova-Oreach-android-debug-x86_64`。所有 upload-artifact 设置 `if-no-files-found:error`。
- API 24/4 KB 与 API 37.0/16 KB 模拟器 job 使用 x86_64；先校验下载 SHA256SUMS，安装 app/test APK，明确断言 page size。逐例解析 instrumentation 的 `OK (1 test)`，不能只凭 adb 退出码判通过。保留独立 smoke artifact 和 success 标记。

## 本轮实际验证

| 检查 | 实际结果 |
|---|---|
| 改前读取任务、PLAN、DECISIONS、契约、309 行探索报告与发布清单 | 完成；同时只读核对陆续落盘的共享接口、Gradle、Rust FFI/状态/诊断逻辑 |
| 行尾、编码、尾随空白 | 19 个新增源码/配置文件全部 UTF-8/LF，无尾随空白 |
| Python AST、XML 解析 | 校验器及 CI Python 脚本、Manifest/资源全部通过 |
| GitHub Actions 静态结构 | YAML 可解析；触发分支、job 依赖、artifact fail 策略通过断言；全部 run 块通过 bash -n，内嵌 Python AST 通过 |
| smoke shell | bash -n 通过 |
| APK 校验器临时样本 | 10/10：有效样本通过；错误 ABI、缺 JNA、压缩 so、ZIP 未对齐、ELF 未对齐、缺动态依赖、错误版本、导出 service、错误 targetSdk 均被拒绝 |
| 真实 JNA 5.19.1 AAR 静态检查 | 下载到内存，arm64-v8a/x86_64 ELF 均通过同一解析器；各 2 个 LOAD，DT_NEEDED 为 libc/libdl/libm |
| AGP/UniFFI/test 依赖 API 核对 | 从官方 sources/POM 核对 AGP 9.3.1 DSL、UniFFI 0.33 close/config/CLI、instrumentation 依赖和 emulator action 镜像路径拼接 |
| git diff --check | 通过；新增文件另以 Python 逐文件检查，因为 untracked 文件不出现在普通 git diff 中 |
| Kotlin/Rust 编译、APK 签名和运行 | 尚未执行，由主代理启动 GitHub Actions；本地没有运行编译或需编译测试 |

临时静态样本存放于 fastctx scratch 的 `android-static`，没有写入仓库或 artifacts，也不是可安装 APK。

## 主代理后续 CI 步骤与需要协调的交界

1. 确认共享 UI/根 Gradle/Wrapper、engine、Ornova 在同一已审核 dev2 快照中可用。先运行 engine 工作流获取 `engine/Cargo.lock`，审核并固定 Ornova commit rev，再提交 lock；随后运行 Android workflow。release 缺 lock 或签名 secret 会主动失败。
2. 安全建立固定预览签名四项 secrets，确认后续预览版本使用同一证书。此实现只消费 secrets，不替主代理生成或输出私钥。
3. **JVM 字节码疑点**：契约要求 JVM target 17，本实现遵循该值；本轮读取 miuix-ui-android 0.9.4 AAR 确认 class major=65（Java 21）。是否在 Kotlin inline 调用处冲突需云端编译确认；若出现 target 不匹配，由主代理/UI owner 统一调整契约和各模块，不由 Android 单独修改共享 target。
4. **传递依赖事实**：activity-compose 1.13.0 官方 POM 要求 core-ktx 1.18.0，虽然版本目录声明 core 1.17.0，Gradle 通常会选择 1.18.0；本轮未越权修改版本目录。请在首次云端依赖解析结果中确认实际版本，并统一锁定。
5. 云端通过后下载 release/debug/smoke artifacts，核验 SHA256SUMS、签名证书、source SHA 和 Ornova revision。主代理按发布清单归档 run API JSON/完整日志/构建记录并发布 prerelease。
6. instrumentation 覆盖真实 FFI 信息和身份恢复、真实双 Engine loopback 握手/加密 probe、Keystore 隔离/密文互换拒绝/删除、API37 LAN 拒绝、旋转和通知停止。**它没有证明两台物理设备间 LAN 可达，也没有覆盖 arm64 真机运行**；请补 arm64 安装/启动/真实 FFI 与两设备连接验收。

## 未完成能力

Android 媒体采集/编码/解码/渲染、输入注入、MediaProjection、Accessibility、音频、手机副屏、进程内 tsnet 和自动发现不属于本轮已实现能力；未声明这些功能的额外权限。首版为真实 Ornova 控制通道的 Android 接入和云端交付链路，不能据此宣称完成远程桌面或 M2–M4。arm64 release 构建/签名/安装及全部模拟器用例仍待实际云端执行。

## 核对来源

- [Android 局域网权限](https://developer.android.com/privacy-and-security/local-network-permission)
- [前台服务类型](https://developer.android.com/develop/background-work/services/fgs/service-types)
- [AGP 内置 Kotlin](https://developer.android.com/build/migrate-to-built-in-kotlin)
- [UniFFI 0.33.0 源码包](https://crates.io/api/v1/crates/uniffi/0.33.0/download)
- [UniFFI bindgen 0.33.0 源码包](https://crates.io/api/v1/crates/uniffi_bindgen/0.33.0/download)
- [miuix Android 0.9.4 AAR](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui-android/0.9.4/miuix-ui-android-0.9.4.aar)
- [Activity Compose 1.13.0 POM](https://dl.google.com/dl/android/maven2/androidx/activity/activity-compose/1.13.0/activity-compose-1.13.0.pom)
