# 02 Windows 桌面与交付探索报告

探索日期：2026-11-29。工作区：`C:/Users/HEI/Desktop/MoFo-Remote(2)`（对照组）。本轮结论来自本地源码、已发布依赖元数据与官方文档静态核查；尚无应用构建或运行结果。以下接口、任务与文件中标为“建议”的部分需要第二轮实现。

## 1. 结论与首版范围

建议首版采用 **Windows x64 + Compose Desktop/JVM + 随包 JRE 21 + Rust MSVC cdylib + UniFFI/JNA**。在 GitHub Actions `windows-2022` 上构建，交付安装 EXE 和包含整个应用目录的便携 ZIP；MSI 可以作为同源附加产物。普通用户启动时无需安装 Java。

首版打通桌面窗口、共享 miuix UI、Rust 引擎真实调用、能力与错误展示，以及已经实现的 M1 会话接口。发布标识保留 `v0.1.0-control2.1`，应用明确显示预览状态。DLL 自检通过只能证明桌面到引擎的调用链；M1 连接须另有两个端点的真实消息往返证据。Sunshine 采集编码、Moonlight 解码渲染、输入注入、tsnet 和虚拟显示器应按各自实现状态验收，不能用窗口启动或占位成功替代 M2–M4。

本轮最重要的实现决定：

- 安装 EXE 是安装器；便携运行入口是应用目录中的 EXE。便携交付必须连同 `app/`、`runtime/`、DLL、资源和许可一起压缩，单独复制启动 EXE 无法运行。
- 推荐从已发布的 miuix `0.9.4` 版本组合起步；本地源码里的 `0.9.5` 在本次 Maven Central 元数据中尚无正式发布项。
- UniFFI 官方 Kotlin 绑定通过 JNA 调用 C ABI；先设置生成绑定的 `libraryOverride` 为 DLL 绝对路径，再初始化绑定。只有 `System.loadLibrary()` 不构成完整的 UniFFI 集成。
- 根 Gradle 配置与 FFI 合约必须由主代理统一合并，避免 Android、Windows、共享 UI 各自选择版本和目录。

## 2. 当前事实与本地证据

| 当前事实 | 证据（均为本对照组绝对路径） | 实现含义 |
|---|---|---|
| Oreach 尚未编码 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/README.md:36`；`app/src/common/.gitkeep`、`app/src/android/.gitkeep`、`app/src/desktop/.gitkeep` 均位于同一 Oreach 根目录 | 没有可直接打包的桌面入口；本次文件清单未发现 Gradle wrapper、Gradle 工程、Cargo.toml 或 Oreach Actions 工作流 |
| Windows 技术选型已经明确 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/PLAN.md:24`、`:44`、`:102` | 保留 JVM + JRE 路线；共享业务放 common，平台加载放 desktop，原生能力经 engine/ffi |
| 首版允许 M0/M1，要求真实交付状态 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/DECISIONS.md:3`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/TODO.md:10` | 云端编译，main2 审核提交发布 prerelease，Windows 与 APK 资产都要齐全；Git/Issues/发布由主代理执行 |
| 本地 miuix 支持 JVM 桌面 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/miuix-ui/build.gradle.kts:38`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/example/desktop/build.gradle.kts:20` | 可以参考 `jvm("desktop")`、`compose.desktop.application`；不必复制整个上游例子工程 |
| 本地 miuix 版本组合较新 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/build-logic/src/main/kotlin/BuildConfig.kt:5`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/gradle/libs.versions.toml:2`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/gradle/wrapper/gradle-wrapper.properties:3` | 本地为 miuix 0.9.5、Kotlin 2.4.21、Compose 1.13.0-rc01、AGP 9.5.3、Gradle 9.9.3、JDK 21；不能据此认定所有坐标都已发布 |
| 上游桌面例子有额外窗口和打包复杂度 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/example/desktop/src/desktopMain/kotlin/Main.desktop.kt:45`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/miuix/example/desktop/build.gradle.kts:54` | 例子还带 Nucleus、热重载、ProGuard/JAR 裁剪；首版采用标准 Compose Window + miuix 内容即可 |
| Sunshine Windows 不是现成 Rust DLL | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/.github/workflows/ci-windows.yml:59`、`:98`、`:215`、`:230`、`:328` | 上游 x64 使用 MSYS2 UCRT64、CMake/Ninja，构建 sunshine.exe、辅助工具，检查链接并生成 MSI/ZIP；需要后续专门封装，不能直接当 MSVC Rust crate 链入 |
| moonlight-embedded 顶层面向 Unix/嵌入式 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/CMakeLists.txt:13`、`:32`、`:81`、`:226` | 顶层强依赖 evdev/udev；Windows 媒体实现应另查 moonlight-common-c 的协议层与 Windows 解码/渲染适配，不能承诺把整个 embedded 工程直接编成 Windows 引擎 |
| 现有交付校验偏结构/哈希 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_artifacts.py:42`、`:91` | 默认扫描 `.local/artifacts`，须显式传入 D001 的 `artifacts`；未校验 PE 架构、ZIP 内部运行时、EXE 启动，空根目录还会报告 0 个版本通过 |
| 工作区有统一行尾规则 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/.gitattributes:1`；`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.gitattributes:1` | 新 Markdown/Kotlin/Gradle/YAML 使用 LF，BAT 按 CRLF；本地参考源码多为 CRLF，本轮无需修改其行尾 |

## 3. 可落地的版本组合

以下为建议固定组合，并非已经云端构建通过。优先依据 miuix 正式 tag 与已发布模块的依赖关系，不把各组件“最新”独立拼接。

| 组件 | 建议版本/目标 | 核查依据与约束 |
|---|---|---|
| miuix | `top.yukonga.miuix.kmp:miuix-ui:0.9.4` | Maven Central 的 desktop 模块元数据存在，依赖 Kotlin 2.4.20 / Compose 1.12.0；按 0.9.4 API 写共享 UI |
| Kotlin/KMP/Compose compiler plugin | `2.4.20` | `org.jetbrains.kotlin.plugin.compose` 与 Kotlin 同版本；官方 KGP POM 已确认存在 |
| Compose Multiplatform plugin/runtime | `1.12.0` | 官方 plugin POM 已确认存在，与 miuix 0.9.4 发布依赖一致 |
| Gradle wrapper | `9.7.1` | miuix v0.9.4 wrapper；官方 ZIP SHA256：`acd53f1edaf02f1a8ff99879f8a34b302661a057d9b063ae9e35b552f804d20a` |
| JDK/JRE | Temurin 21 x64；本次 API 返回 `21.0.13.1+2` | 编译 toolchain 与 jpackage 使用同一个 JDK 21；发行包由 jlink 生成 runtime，保留 runtime/legal |
| Android 共用构建参考 | AGP `9.4.1` | 来自 miuix v0.9.4；Android 负责人确认其插件拓扑/SDK。不要把旧版 KMP + Android application 混用模板直接套到 AGP 9 |
| Rust | `1.100.0`，`x86_64-pc-windows-msvc` | 官方发行清单存在；目标与 PLAN 一致，锁定 toolchain/Cargo.lock |
| UniFFI | `=0.32.2`（引擎、生成器同版） | 正式发布未撤回，固定 tag 模板核实有 libraryOverride 与 ABI/checksum 检查；0.33.0 已发布，但首轮没有必须升级的需求 |
| JNA | `net.java.dev.jna:jna:5.19.1` | Maven POM 存在，JVM 使用普通 JAR；Android 的 AAR 依赖另由 Android 端配置 |
| Runner/打包工具 | `windows-2022` x64、WiX 3.14.1 | 本次 runner 镜像清单为 20261123.376.1，预装 WiX 3.14.1.8722、VS 2022；JDK 21 打包显式检查 candle/light，不借用 Sunshine 的 WiX 4 配置 |

发布元数据核查显示，miuix 当前最新列表项是 `0.9.5-rc02`（2026-11-27），最新正式版为 `0.9.4`。如共享 UI 必须使用本地新 API，可以由主代理统一改为已发布 RC 及其完整配套版本，再以云端结果锁定；本报告推荐正式版组合，避免本地 `0.9.5` 坐标无法解析。0.9.4 本身仍有 `material3-window-size-class:1.12.0-alpha03` 的传递依赖，应保留其已发布依赖关系，不人为降级。

官方依据：[miuix Maven 元数据](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui/maven-metadata.xml)、[0.9.4 desktop 模块](https://repo.maven.apache.org/maven2/top/yukonga/miuix/kmp/miuix-ui-desktop/0.9.4/miuix-ui-desktop-0.9.4.module)、[0.9.4 版本目录](https://github.com/compose-miuix-ui/miuix/blob/v0.9.4/gradle/libs.versions.toml)、[0.9.4 wrapper](https://github.com/compose-miuix-ui/miuix/blob/v0.9.4/gradle/wrapper/gradle-wrapper.properties)、[Temurin Windows x64 API](https://api.adoptium.net/v3/assets/latest/21/hotspot?architecture=x64&image_type=jdk&os=windows&vendor=eclipse)、[Rust 1.100.0 发行清单](https://static.rust-lang.org/dist/channel-rust-1.100.0.toml)、[UniFFI 0.32.2 清单](https://github.com/mozilla/uniffi-rs/blob/v0.32.2/uniffi/Cargo.toml)、[Windows runner 清单](https://github.com/actions/runner-images/blob/main/images/windows/Windows2022-Readme.md)。

## 4. 桌面入口、共享工程与 DLL 接口

建议保留 PLAN 的目录意义，在 Gradle 明确映射 `commonMain → app/src/common/kotlin`、`desktopMain → app/src/desktop/kotlin`，Android 侧另按其插件映射。现有目录只有占位，不存在必须迁移的源码。不得只创建 `src/desktop/...` 却遗漏映射，导致入口根本未参与编译。

建议 `:app` 是承载 common/desktop 的 KMP 模块，声明 `jvm("desktop")`，桌面依赖 `compose.desktop.currentOs`、JNA 和生成的 Kotlin 绑定。Android launcher 可独立模块化，由 Android 负责人定。Windows 打包配置只选择 desktop JVM target；如果 Android 方案将桌面拆成 `:desktopApp`，主代理统一替换本报告的任务路径，避免两个团队同时维护桌面打包。

桌面入口建议为 `dev.chenova.oreach.desktop.MainKt`，执行顺序：解析诊断参数 → 定位应用资源和用户数据 → 加载引擎/获取能力 → 启动 `application { Window(...) { App(...) } }`。网络、DLL 业务调用在后台执行，把结果转换成共享状态；退出时关闭引擎会话。凭据与日志放 `%LOCALAPPDATA%/Chenova/Oreach-Control2/`，凭据持久化走 DPAPI 的平台实现；不把运行数据写进安装目录。

### 建议冻结的 FFI/打包契约

| 契约项 | 建议值或语义 |
|---|---|
| Rust crate/library | package `oreach-engine`，`[lib] name = "oreach_engine"`，`crate-type = ["cdylib", "rlib"]` |
| DLL 文件 | `oreach_engine.dll`，MSVC x64；与绑定来自同次构建 |
| UniFFI namespace | `oreach_engine`（须与生成文件实际 namespace 一致） |
| Kotlin package | `dev.chenova.oreach.engine.generated`；由 engine/ffi/uniffi.toml 指定 |
| 最小真实诊断 API | `engine_info()` 返回版本、ABI、目标与已实现能力；`self_test(nonce)` 回传输入并执行实际引擎路径。确切 Kotlin 名称由 UniFFI 生成，不手工伪造绑定 |
| M1 API 交接 | 会话创建/关闭、连接状态与错误由 Rust/协议负责人定义；Windows 仅负责适配共同接口，未实现能力明确返回 Unsupported |
| UI 平台边界 | common 声明 EngineFacade/能力状态；desktop 实现调用 UniFFI。官方 Kotlin/JNA 生成代码放 JVM 平台 source set，不能直接塞进 commonMain |
| CLI 验收入口 | 建议新增 `--self-test --output <绝对路径>`；成功退出 0，返回 JSON 中 `ok/version/abi/nativeLibrary/javaHome/capabilities`；实际初始化或 API 失败非零退出 |
| UI 验收入口 | 建议新增 `--ui-smoke-test --output <绝对路径>`：创建实际共享窗口，首帧完成后留截图与状态记录，再退出；不能只在 main 开头写成功文件 |

使用 `appResourcesRootDir` 指向 `app/build/generated/appResources`，云端把引擎放到其 `windows-x64/native/oreach_engine.dll`。Compose 只选择匹配平台目录并把内容合入应用资源目录；运行时用 `System.getProperty("compose.application.resources.dir")` 定位，再解析 `native/oreach_engine.dll`。不要把 `windows-x64` 再拼进运行时资源路径。

桌面调用绑定之前执行如下等价逻辑（实现示意）：

```kotlin
val resourceRoot = Path.of(System.getProperty("compose.application.resources.dir"))
val dll = resourceRoot.resolve("native/oreach_engine.dll").toAbsolutePath().normalize()
require(Files.isRegularFile(dll)) { "缺少引擎文件：$dll" }
System.setProperty("uniffi.component.oreach_engine.libraryOverride", dll.toString())
// 此后才访问生成绑定及其初始化/版本接口。
```

开发启动可显式提供 `-Doreach.native.dir=<构建目录>`，加载器优先使用该开发参数；发行启动只按打包资源定位。不要依赖当前工作目录，或运行到一半再修改 java.library.path。原生库初始化失败要显示具体路径与错误，发行自检必须失败。

UniFFI 0.32.2 的模板读取 `uniffi.component.<namespace>.libraryOverride` 并调用 `Native.register`，且校验合约版本与 API checksum；这比手写 JNI 方法名更符合既定 FFI 边界。JNA 5.19.1 Windows 加载源码默认使用 `LoadLibraryExW(..., LOAD_WITH_ALTERED_SEARCH_PATH)`，配合绝对 DLL 路径会先在该 DLL 目录找依赖，首版无需额外全局修改 PATH。仍需把真实非系统依赖放齐；不能推断任意加载方式都会搜索 DLL 同目录。

首版纯 Rust 引擎优先按目标设置 `-C target-feature=+crt-static`，降低额外 VC runtime 部署需求；用 `dumpbin /dependents` 验证实际产物。此选项不替代 JVM/Skiko/JNA 各自的依赖审计，也不保证后续 FFmpeg/Sunshine 可静态合并。后续引入 C/C++ 媒体库时再决定 CRT 与 DLL 搜索方案；不同工具链之间保留窄 C ABI，不能直接跨边界传 C++ 对象。

接口依据：[UniFFI Gradle/JNA](https://mozilla.github.io/uniffi-rs/latest/kotlin/gradle.html)、[UniFFI 0.32.2 加载模板](https://github.com/mozilla/uniffi-rs/blob/v0.32.2/uniffi_bindgen/src/bindings/kotlin/templates/NamespaceLibraryTemplate.kt)、[JNA Windows 加载实现](https://github.com/java-native-access/jna/blob/5.19.1/native/dispatch.c)、[JNA 绝对路径处理](https://github.com/java-native-access/jna/blob/5.19.1/src/com/sun/jna/NativeLibrary.java)、[Windows DLL 搜索规则](https://learn.microsoft.com/en-us/windows/win32/dlls/dynamic-link-library-search-order)、[Rust CRT 链接](https://doc.rust-lang.org/reference/linkage.html)。

## 5. JRE 与安装/便携交付

采用 Compose 的 `createDistributable` 生成自包含目录，用 `packageExe` 生成安装器；`packageMsi` 可补充。Windows 安装包必须在 Windows runner 上构建。首版设 `includeAllModules = true`，先验证发行 runtime 中 HTTPS、JNA、桌面和实际引擎调用，再根据包体需求裁剪；静态 jdeps 无法覆盖所有运行时加载路径。

打包配置建议值（由主代理合入统一 Gradle 工程）：

```kotlin
compose.desktop {
    application {
        from(kotlin.targets["desktop"])
        mainClass = "dev.chenova.oreach.desktop.MainKt"
        buildTypes.release.proguard { isEnabled.set(false) }
        nativeDistributions {
            targetFormats(TargetFormat.Exe, TargetFormat.Msi)
            packageName = "ChenovaOreachControl2"
            packageVersion = "0.1.1"
            includeAllModules = true
            appResourcesRootDir.set(layout.buildDirectory.dir("generated/appResources"))
            windows {
                perUserInstall = true
                dirChooser = true
                shortcut = true
                menuGroup = "Chenova Oreach Control2"
                // 由主代理生成并固化对照组专属 upgradeUuid，后续版本保持不变。
            }
        }
    }
}
```

这是将要写入已配置 Compose/KMP 插件模块的配置片段，需要补 TargetFormat import；不是现有文件内容。建议先用未混淆的 `createDistributable/packageExe` 任务完成通路。上游例子有主动裁剪 JAR 的逻辑，首版不引入它，以免删掉 JNA/Skiko 或 FFI 反射所需内容。

Windows EXE/MSI 版本要求三段数字，不能直接填 `0.1.0-control2.1`。建议将首个实验安装版本映射成 `0.1.1`，后续递增第三段；完整版本写进 UI、构建信息与资产名。对照组单独使用 packageName、upgradeUuid、数据目录，防止安装/升级与其他发行通道相互覆盖，无需读取另一组目录。

建议资产：

| 资产 | 内容及用途 |
|---|---|
| `Chenova-Oreach-v0.1.0-control2.1-windows-x64-setup.exe` | 带 JRE 的每用户安装器；满足 Windows EXE 发行要求 |
| `Chenova-Oreach-v0.1.0-control2.1-windows-x64-portable.zip` | 整个 ChenovaOreachControl2 应用目录；解压运行其中的 EXE |
| `Chenova-Oreach-v0.1.0-control2.1-windows-x64.msi` | 同源可选安装格式，不可替代任务要求的 EXE |
| `SHA256SUMS` 与构建记录 | 所有交付文件哈希、Oreach/Ornova 提交 SHA、工具版本、Actions run URL、测试输出与交付状态 |

预期应用镜像包括 `ChenovaOreachControl2.exe`、`app/*.jar`、`app/ChenovaOreachControl2.cfg`、应用资源中的 `native/oreach_engine.dll`、`runtime/bin/server/jvm.dll` 及 `runtime/legal/`。实际资源位置以 Compose 注入的属性为准。便携 ZIP 指免安装运行；用户配置仍放 LocalAppData，若要随 U 盘携带配置，应另实现显式 portable-data 模式。

未配置代码签名时，交付报告记录实际签名状态；普通下载文件可能出现未知发布者/SmartScreen 提示，这影响安装体验，不以“通过哈希”替代签名。首版没有驱动或系统服务需求，按每用户安装处理；后续无人值守/UAC/锁屏输入另做服务方案。

打包依据：[Compose 原生发行文档](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-native-distribution.html)、[Compose 1.12.0 打包 DSL](https://github.com/JetBrains/compose-multiplatform/blob/v1.12.0/gradle-plugins/compose/src/main/kotlin/org/jetbrains/compose/desktop/application/dsl/AbstractDistributions.kt)、[JDK 21 jpackage 指南](https://docs.oracle.com/en/java/javase/21/jpackage/packaging-overview.html)、[JDK 21 与 WiX 4 兼容问题](https://bugs.openjdk.org/browse/JDK-8319457)。

## 6. 云端构建顺序与首版验收命令

以下命令是第二轮工程落地后的 **GitHub Actions Windows job** 验收计划，本轮没有执行。工作目录为云端 Oreach 仓库根目录；`oreach-engine`、`oreach-bindgen`、生成目录及 CLI 均须按上述契约实现。

工作流建议：`push: dev2/main2`、`pull_request: main2` 提供构建验证；最终发布由主代理针对审核通过的 main2 提交处理。构建 job 权限 `contents: read`，固定 `windows-2022` 与 JDK/Rust 版本。保存锁文件与依赖校验，Actions 本身固定审查过的 SHA；本报告不凭空填写 SHA。Ornova 依赖固定 git revision，或在父仓 checkout 后使用锁定的子仓引用，不能用浮动 dev2 或本机绝对 path dependency。

步骤：checkout 精确源码 → 安装指定工具链/核对 WiX → 构建 MSVC 引擎 → 从该 DLL 生成 Kotlin → stage DLL/许可 → 编译并打包桌面 → 解压/安装产物验收 → 资产白名单检查 → 上传。

建议在 GitHub Actions `shell: bash` 中执行：

```bash
set -euo pipefail
java -version
jpackage --version
rustup toolchain install 1.100.0 --profile minimal --target x86_64-pc-windows-msvc
rustc +1.100.0 -Vv
# runner 已安装 WiX 时，将 WIX 对应的 bin 目录加入本 job PATH，并验证以下工具。
command -v candle.exe
command -v light.exe

export CARGO_TARGET_DIR="$PWD/engine/target"
export CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_RUSTFLAGS='-C target-feature=+crt-static'
cargo +1.100.0 build --locked --release --manifest-path engine/Cargo.toml \
  -p oreach-engine --target x86_64-pc-windows-msvc
cargo +1.100.0 run --locked --release --manifest-path engine/Cargo.toml \
  -p oreach-bindgen -- generate \
  --library "$CARGO_TARGET_DIR/x86_64-pc-windows-msvc/release/oreach_engine.dll" \
  --language kotlin --config engine/ffi/uniffi.toml \
  --out-dir app/build/generated/uniffi/desktop

mkdir -p app/build/generated/appResources/windows-x64/native
cp "$CARGO_TARGET_DIR/x86_64-pc-windows-msvc/release/oreach_engine.dll" \
  app/build/generated/appResources/windows-x64/native/
./gradlew --no-daemon :app:desktopTest :app:createDistributable :app:packageExe :app:packageMsi
```

生成目录必须加入 desktopMain，生成/复制要成为相关 Gradle 编译与打包任务的依赖，避免后续单独运行 packageExe 漏库。`--locked` 以已生成并提交 Cargo.lock 为前提；初次锁文件由主代理在云端生成并纳入审查。若 WiX 预检失败，显式安装 WiX 3.14.1 或修正 PATH，再打包，不能容忍 packageExe 被跳过后仍上传成功。

在同一云端 job 的 `shell: pwsh` 中运行真实镜像自检（建议 CLI 已实现后）：

```powershell
$ErrorActionPreference = 'Stop'
$imageRoot = (Resolve-Path 'app/build/compose/binaries/main/app/ChenovaOreachControl2').Path
$launcher = Join-Path $imageRoot 'ChenovaOreachControl2.exe'
$reportPath = Join-Path $env:RUNNER_TEMP 'oreach-native-smoke.json'
if (Test-Path $reportPath) { throw '自检报告必须使用新的路径' }
if (!(Test-Path $launcher)) { throw '缺少桌面启动器' }
if (!(Test-Path (Join-Path $imageRoot 'runtime/bin/server/jvm.dll'))) { throw '缺少随包 JVM' }
$savedPath = $env:PATH
$savedJavaHome = $env:JAVA_HOME
try {
    $env:PATH = "$env:SystemRoot\System32;$env:SystemRoot"
    $env:JAVA_HOME = ''
    $process = Start-Process -FilePath $launcher -WorkingDirectory $env:RUNNER_TEMP `
        -ArgumentList @('--self-test', '--output', ('"' + $reportPath + '"')) -PassThru
    if (!$process.WaitForExit(60000)) {
        $process.Kill()
        throw '桌面自检超时'
    }
    if ($process.ExitCode -ne 0) { throw "桌面自检失败：$($process.ExitCode)" }
    $result = Get-Content -LiteralPath $reportPath -Raw | ConvertFrom-Json
    if ($result.ok -ne $true) { throw '引擎未报告成功' }
    $expectedRuntime = [IO.Path]::GetFullPath((Join-Path $imageRoot 'runtime')).TrimEnd('\')
    $actualRuntime = [IO.Path]::GetFullPath($result.javaHome).TrimEnd('\')
    if ($actualRuntime -ine $expectedRuntime) { throw '实际使用的不是随包 JVM' }
    if (![IO.Path]::GetFullPath($result.nativeLibrary).StartsWith(
        $imageRoot + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'DLL 不在发行镜像内' }
} finally {
    $env:PATH = $savedPath
    $env:JAVA_HOME = $savedJavaHome
}
```

该步骤把工作目录改到镜像外，并清空外部 Java 查找路径，验证打包路径是否独立。Windows runner 自带 VC runtime，仍须结合 DLL 依赖审计，不能据此声称覆盖所有干净用户系统。

其余必须验收的项目：

1. **打包结构与架构**：上传前检查 EXE/MSI/ZIP 都非空；Python 标准库读取启动 EXE 与引擎 DLL 的 DOS/PE 签名、PE `Machine == 0x8664`。`dumpbin /dependents` 检查 DLL 非系统依赖是否随包；MSVC 工具需先启用其开发环境。SHA256 不能代替格式与架构检查。
2. **便携重定位**：把完整镜像压成 ZIP，解压到 `$RUNNER_TEMP/辰夕 易达 (portable)/`，从别的工作目录重复相同 self-test，检查运行时/DLL 都来自解压目录；不能只对构建目录跑一次自检。
3. **失败路径**：在自检专用镜像副本中临时移走引擎 DLL，期望非零退出且错误说明缺库；恢复后再测。这样能发现假的成功返回与开发机 PATH 偶然加载。
4. **UI**：调用 `--ui-smoke-test`，确认共享 miuix 窗口实际渲染、显示正确预览版本、能力状态和关闭逻辑；保存截图。runner 无硬件图形支持时测试入口在初始化 Skiko 前选软件渲染；该结果只作为桌面 UI 验收，不作为 GPU 媒体链验收。
5. **安装/卸载**：对产出 MSI 用 `msiexec /i <包> /qn /norestart /L*v <日志>` 安装到独立测试目录，使用 `Start-Process -Wait -PassThru` 检查返回码 0/3010；运行安装目录中的同一自检，再 `msiexec /x <包> /qn /norestart` 卸载。EXE 安装器另外验证安装/卸载；静默参数以本次 JDK 21 生成包的帮助为准，不照搬其他安装器的 `/S` 参数。
6. **M1 独立证据**：仅在会话实现完成后增加两进程/两端点实际 nonce 消息往返；应记录对端、协议版本与失败原因。公网 NAT 打洞成功需真实网络测试，不能从同机 loopback 推断。
7. **资产完整性**：上传任务配置 `if-no-files-found: error`，另用显式文件清单检查 setup.exe 与 portable.zip 等每项；一个文件存在并不能证明整个 glob 全部满足。哈希在最终命名/签名之后计算。

云端验收产物下载后存到：`C:/Users/HEI/Desktop/MoFo-Remote(2)/artifacts/Chenova-Oreach-exe/v0.1.0-control2.1/`；下设 `杂项/构建记录/`、`杂项/交付报告.md`。现有结构校验命令应显式使用：

```bash
python 'C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_artifacts.py' \
  'C:/Users/HEI/Desktop/MoFo-Remote(2)/artifacts'
```

这是下载后的静态校验，可本地执行；本轮没有产物，未运行该命令。主代理需补充“预期仓库/平台/资产必须存在”的检查，避免空目录也通过。

## 7. 现实风险与处理优先级

| 触发条件 | 后果 | 建议处理 |
|---|---|---|
| 直接依赖本地 miuix 的 0.9.5 正式号 | Maven 无匹配版本，首轮构建失败 | 固定已发布 0.9.4 配套组合或统一 RC 组合 |
| 把带预发布后缀的版本交给 Windows installer | jpackage/版本校验失败 | Windows 数字版 0.1.1，完整版本保留在产品信息与资产名 |
| 只交启动 EXE，遗漏 runtime/JAR/原生资源 | 用户双击失败 | 安装器内含完整镜像；便携交付整个 ZIP |
| DLL/绑定来自不同提交或架构 | ABI checksum 失败、无法加载 | 同 job 从实际 DLL 生成绑定，锁定 x64，保留版本诊断 |
| 使用 CWD/开发机 PATH 定位 DLL | 安装目录、中文空格路径或干净机器运行失败 | 资源根 + 绝对路径；镜像外 CWD、中文空格重定位验收 |
| 裁剪 JRE/混淆未核验反射路径 | 开发运行正常，发行包缺类或 FFI 失败 | 首版完整模块且不混淆；以实际发行镜像自检为准 |
| Gradle/UI/Android 多方编辑同一根配置 | 版本冲突、source set 或插件组合不成立 | 主代理统一配置，Windows 只交桌面片段及明确边界 |
| 把 Sunshine UCRT64 工程直接并入 Rust MSVC 链接 | 工具链/ABI/依赖问题，拖延首版 | 媒体链另设构建封装与窄 C ABI；首版不伪报采集/控制能力 |
| Windows job 没测发行镜像，只测源码/JVM | 用户缺 DLL/JRE 问题被开发环境遮蔽 | self-test、便携重定位、真实 UI、安装/卸载联合验收 |

## 8. 第二轮建议文件边界与主代理交接

下列全部为建议新增/修改位置；本轮仅创建本报告。

| 负责人 | 建议绝对路径 | 责任与交接 |
|---|---|---|
| Windows | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/desktop/kotlin/dev/chenova/oreach/desktop/` | Main.kt、NativeEngineLoader.kt、DesktopEngineFacade.kt、DesktopPaths.kt、DesktopDiagnostics.kt；按职责拆文件，复用共享 App |
| Windows | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/desktopTest/kotlin/` | 只验证本次加载/诊断等实际逻辑；需要原生库的测试纳入云端依赖顺序 |
| Windows | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/gradle/desktop-packaging.gradle.kts` | 平台打包配置片段或约定插件；主代理在统一模块应用，避免多人同时改 app/build.gradle.kts |
| Windows | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/windows.yml` | Windows 构建与 artifact 上传；主代理审核并接入统一 release 流程 |
| Windows | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/windows/` | 镜像重定位、自检、安装验证、资产结构与依赖审计脚本 |
| 主代理/工程协调 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/settings.gradle.kts`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/build.gradle.kts`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/build.gradle.kts`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/gradle/libs.versions.toml`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/gradle/wrapper/` | 统一模块、插件、源集、锁定版本与生成任务；协调 Android 与 UI |
| 共享 UI | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/app/src/common/kotlin/` | App、EngineFacade、能力/状态模型；Windows 不另写一套业务界面 |
| Rust/FFI | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/Cargo.toml` | 冻结 crate/lib 名、namespace、错误语义、engine_info/self_test 与生成器；协议变更同步 UI 适配 |
| 主代理 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/scripts/verify_artifacts.py` | 后续补显式预期资产验证；本轮保持现状 |

主代理进入实现前应统一：依赖版本组合、Gradle 模块名/源集映射、FFI namespace/诊断字段、Control2 安装身份和数字版本映射。然后优先跑一次云端 DLL → Kotlin → 应用镜像 → self-test，再扩展安装包与 M1 真实通路。当前证据足以制定这一交付路线，尚不足以承诺完整远控媒体功能或给出固定完成时长。
