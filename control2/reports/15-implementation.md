# 15 Windows 第二轮实现报告

日期：2026-11-29。
工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 实际结果

Windows 所属范围的源码、打包配置、GitHub Actions 和验收脚本已写入，共 15 个源码/配置文件。本报告是第 16 个文件。实现按 `control2/IMPLEMENTATION-CONTRACT.md` 的固定接口及版本完成。

本次只做源码/API 阅读与静态检查。没有在本机运行 Cargo、Gradle、npm、Kotlin 编译、应用或安装器；没有切分支、暂存、提交、推送或启动云端工作流；没有调用子代理或向其他代理发消息。尚未生成实际安装 EXE、便携 ZIP 或 UI 截图，不能据此报告构建/运行验收通过。主代理负责提交集成结果和发起 CI。

## 写入文件清单

以下路径均相对于 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/`，全部为新增文件。

| 文件 | 实现 |
|---|---|
| `desktopApp/build.gradle.kts` | 独立 JVM/Compose 模块；JDK 21、Java/Kotlin 字节码 17；共享 UI 依赖；生成绑定源集；打包输入预检；JVM 依赖清单；完整 JRE；EXE/应用镜像 |
| `desktopApp/distribution/NOTICE.txt` | 发行说明、许可边界、源码位置和真实预览状态 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/Main.kt` | 固定入口、模式分派、启动异常、shutdown hook 和退出码 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopArguments.kt` | `--self-test`、`--ui-smoke-test`、`--output`、`--data-dir`；绝对路径与报告覆盖保护 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopPaths.kt` | 版本与用户数据路径 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/NativeEngineLoader.kt` | Windows x64 检查、绝对 DLL 加载配置、缺配置/缺 DLL 立即失败 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DpapiSecretStore.kt` | 当前用户 DPAPI、按键附加熵、散列文件名、密文临时文件替换、身份初始化文件锁 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopEnginePort.kt` | 真实生成绑定、IO 调度、身份导出安全存储、同步生命周期、关闭原生句柄 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopDiagnostics.kt` | 真引擎版本/状态、DPAPI、身份重载、双端点握手与 probe、断开、JSON 诊断 |
| `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopWindow.kt` | 共享 `OreachApp` 注入、窗口关闭、真实首帧等待与 PNG 截图 |
| `.github/workflows/windows-control2.yml` | 分支策略、云端 Rust/UniFFI/Gradle 构建、打包与验收、哈希、dist 上传 |
| `scripts/windows-stage.py` | 验证 DLL PE/x64 和生成绑定 namespace；暂存 DLL/许可；收集 Cargo 依赖源码、许可及锁文件 |
| `scripts/windows-audit.py` | JAR 许可提取和 PE 依赖检查；非系统 DLL 缺失即失败 |
| `scripts/windows-smoke.ps1` | 发行镜像、中文路径重定位、缺库失败、UI 首帧、EXE 安装/卸载验收 |
| `scripts/windows-verify.py` | 发行结构/x64 检查、完整 ZIP、验收报告门禁、构建记录、SHA256SUMS |

另新增本报告：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/15-implementation.md`。

没有编辑根 Gradle、版本目录、`app/build.gradle.kts`、共享 UI、Android 或 Rust 引擎等其他 owner 文件。现有 `app/src/desktopMain` 无需新增源码；Windows 适配全部放在专属 `desktopApp`，生成绑定也由该模块编译，避免要求共享模块额外配置。

## 接口与路径

- 入口：`io.github.chenming0v0.oreach.desktop.MainKt`。
- UI：`io.github.chenming0v0.oreach.OreachApp(engine, secrets)`；实现固定 `EnginePort`、`SecretStore` 签名。
- 绑定：`io.github.chenming0v0.oreach.ffi.Engine(identityPkcs8)`，直接调用 `request`、`shutdown`，最后调用 UniFFI 的 `close()` 释放句柄。
- 首次启动读取 `identity-pkcs8`；仅缺失时从真实引擎调用 `export_identity` 并保存。损坏或解密失败不会静默重新生成身份。
- `EnginePort.request` 在 `Dispatchers.IO` 执行；原生异常直接传播。共享业务调用不能经该接口导出私钥。
- 默认数据目录：`%LOCALAPPDATA%/Chenova/Oreach-Control2/`；密文存于其 `secrets/`，不写安装目录。
- 首次访问绑定之前设置 `uniffi.component.oreach_engine.libraryOverride`，值是规范化的 DLL 绝对路径。
- 发行资源由 `compose.application.resources.dir/native/oreach_engine.dll` 定位；开发可显式设置 `-Doreach.native.dir=<绝对目录>`。不依赖当前工作目录，不按系统路径回退。
- 生成绑定目录：`desktopApp/build/generated/uniffi/kotlin`。
- 原生资源目录：`desktopApp/build/generated/appResources/windows-x64/native`；许可和 NOTICE 位于同一资源根的 `common`。Compose 1.12.2 会合并 `common` 和当前平台目录。
- 产品完整版本 `0.1.0-control2.1`；jpackage 数字版本 `0.1.0`；安装身份 `ChenovaOreachControl2`；固定 upgrade UUID `f2bf3d95-58e5-4ec9-9359-52f3fb460cba`。
- `includeAllModules = true`，不混淆；便携 ZIP 包含整个应用目录及 runtime/legal。

协作契约覆盖旧探索报告中的 Gradle/Kotlin/UniFFI 版本、旧包名、`:app` 打包任务及 `0.1.1` 安装版本建议。本实现使用最新契约的 `:desktopApp` 和 `0.1.0`。

## 已编码的云端验收

`--self-test --output <绝对 JSON 路径> --data-dir <绝对测试目录>`：

1. 输出实际 `info` 的版本、协议、公开身份和能力，以及实际 JVM/DLL 路径。
2. DPAPI 写入后创建新的存储实例读取，再删除并确认缺失。
3. 创建第二个真实引擎实例；监听 `127.0.0.1:0`、导入邀请、完成握手、随机 nonce 加密 probe 往返、断开。
4. 关闭并重新初始化首个引擎，比较设备 ID，验证身份从加密存储恢复。
5. 成功返回 0；缺库、协议/版本不匹配、调用失败或验收不符返回非零。诊断不输出邀请秘密、私钥或请求载荷。

`--ui-smoke-test --output <绝对 JSON 路径>`：

- 在初始化 Skiko 前指定软件渲染；实际调用共享 `OreachApp`，等待首次内容绘制及后续帧后抓取窗口。
- 写入与 JSON 同名的 PNG，记录 `firstFrameRendered` 和 runtime/DLL 路径。
- 真正 headless 时记录 `status: skipped`、`ok: false`、`reason: headless`；其他 UI 错误仍失败。主代理需检查截图和 skipped 状态。

工作流还会：

- 清除被测进程的外部 Java 环境变量，PATH 仅保留 Windows 系统目录，从镜像外工作目录启动。
- 对构建镜像、中文空格括号路径解压后的便携包和 EXE 安装目录分别自检。
- 在解压副本暂时改名引擎 DLL，要求非零退出及明确缺库错误，随后恢复。
- 使用 JDK 21 EXE 对应参数 `/qn /norestart` 安装、`uninstall` 卸载，检查退出码和实际启动器位置；记录签名状态。
- 检查启动器、JVM 和引擎均为 x64，审计镜像内落盘 PE 的非系统 DLL 依赖，验证资源/许可/启动配置。
- 在全部必需验收通过后生成 `build-info.json`、`SHA256SUMS`，再上传 `dist/`；失败日志使用独立 failure artifact。

同机双端点结果只证明本机真实握手和加密往返。公网/NAT、媒体远控、Tailscale 和驱动不在该结果中。

## 主代理 CI 操作与集成事项

1. 将 UI、Android、协议与引擎 owner 的实现集成到各仓 `dev2`，保留既定模块和接口。已只读核对当前根 Gradle、共享接口与 Rust 实现，未发现需要改签名的交接冲突。
2. 先确保 Ornova `dev2` 已具备引擎所需 API，再提交 Oreach Windows 文件与其他 owner 的集成结果；由主代理 push 或手动触发 `Windows Control2`。该工作流只授权 `contents: read`，没有自动提交/推送。
3. 云端使用 Windows 2022、Temurin 21、Rust 1.100.1、UniFFI 0.33.0；配置共享工程所需 Android SDK 37/build-tools 37.0.0；验证 WiX 3 并准备 MSVC dumpbin。
4. 首次没有 `engine/Cargo.lock` 时仅在 CI 生成，后续 build/run/metadata 都使用 `--locked`。主代理下载并审查产物中的 `Cargo.lock`，将 Ornova 浮动分支依赖替换为审核 commit rev，再提交锁文件并重跑 CI。
5. 核心 Gradle 任务为 `control2SharedCheck :desktopApp:stageJvmDependencies`，随后 `:desktopApp:createDistributable :desktopApp:packageExe`。生成绑定和资源由前序云端步骤准备；单独打包缺输入会失败。
6. 下载 artifact `Chenova-Oreach-exe-v0.1.0-control2.1-windows-x64`，逐项检查 `checks/*.json`、首帧 PNG、安装日志、签名状态、Ornova 精确 source 和 SHA256SUMS。
7. 将审核产物放入大仓 `artifacts/Chenova-Oreach-exe/v0.1.0-control2.1/`，由主代理处理交付记录与 prerelease。

预期必需发行文件：

- `Chenova-Oreach-v0.1.0-control2.1-windows-x64-setup.exe`
- `Chenova-Oreach-v0.1.0-control2.1-windows-x64-portable.zip`
- `Chenova-Oreach-v0.1.0-control2.1-source.zip`
- `Chenova-Oreach-v0.1.0-control2.1-native-sources.zip`
- `Cargo.lock`、`build-info.json`、`SHA256SUMS`、`checks/` 中实际验收证据。

## 本次实际检查记录

- 首次阅读全部任务书、PLAN、DECISIONS、IMPLEMENTATION-CONTRACT 和完整 02 探索报告；核对现有源码、所属范围和行尾。
- 只读下载/核对 UniFFI 0.33.0 crate/模板、JNA 5.19.1 `Crypt32Util`、Compose 1.12.2 Gradle DSL 和 ui-desktop sources.jar。
- 根据 OpenJDK 21 官方 `WindowsHelper.createExePackageHandlers` 核对 EXE 安装与卸载参数。
- 15 个源码/配置文件 UTF-8 解码、LF、末尾换行和无尾随空白检查通过。
- 3 个 Python 文件经 `ast.parse` 检查通过；没有运行其打包、应用验收逻辑。
- PowerShell Parser 检查 `windows-smoke.ps1` 和工作流的 8 个 PowerShell run 块，共 9 段，均无语法错误；没有执行这些云端构建和安装步骤。
- YAML 解析及固定分支、同仓 PR 策略所需配置、只读权限、job 依赖、上传缺文件失败策略检查通过。
- Oreach `git diff --check` 通过；新增文件另做上述字节/空白检查，因为未跟踪文件不包含在普通 diff 中。

静态复核中已修正 Compose `dependsOn` 的任务提供器/API 不匹配、Java/Kotlin 目标版本差异，并补全根工程配置所需 SDK 准备。

## 尚未完成或尚无运行证据

- Windows 首次云端编译、安装包生成、DPAPI 实测、真实引擎回环、首帧截图、安装卸载均等待主代理触发 CI；当前没有成功构建 run 或二进制资产。
- 没有配置 Authenticode 签名证书；工作流记录安装器实际签名状态。
- 图形 runner 不可用时 UI 验收明确 skipped，需要在有桌面的 Windows 环境补图形验收。
- JAR 内由 JNA/Skiko 释放的 DLL 未做独立递归依赖审计；当前 PE 审计覆盖镜像落盘的 EXE/DLL，实际加载由自检和 UI smoke 覆盖。发布前的干净 Windows 机器验收仍由主代理安排。
- 远程画面、音频、输入注入、后台服务、锁屏/UAC、tsnet、虚拟显示器不在本轮 Windows 壳实现内；UI 使用引擎真实能力字段。
