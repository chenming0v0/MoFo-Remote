# 314：Windows 自启动与防休眠

## 开工记录与方案

- 任务：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/314-windows-system-settings.md`；已完整读取任务、CLOUD-ONLY、288 任务与全量审计报告，核对只读原型 `C:/Users/HEI/Desktop/MoFo-Remote(3)/js/desktop-pages.js:172-190`。
- 父仓开工 HEAD：`a6cdecb94cd76f7efaffd1d9287c166d349dbc50`。Oreach `dev` 开工 HEAD：`16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e`，Oreach 初始工作区干净。
- owner：当前任务执行者 `codex-e1e6abc1`，不派生或联系代理。代码唯一工作区：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings`；分支 `codex/oreach-desktop-system-settings`，从上述 Oreach dev HEAD 创建。
- 现状：DesktopRoot 只注入业务运行时；DesktopModel.prefs 返回固定 false 且 setter unsupported；DesktopSettingsPage 两行静态未接入；DesktopWindow 负责窗口和媒体生命周期，已有 JNA / JNA-platform 5.19.1。正式 launcher 包名为 `ChenovaOreachControl2`，正常与 UI smoke 启动模式已经分开。
- LF/diff：4 个授权已有源文件均为 `i/lf w/lf attr/text=auto eol=lf`；`git diff --check` 无输出。父仓已有其它任务的修改，不纳入本任务提交。

实施顺序：

1. 新增独立 desktop settings 合同与状态控制器，经 DesktopRoot 默认 Unavailable port 注入 DesktopModel。状态区分初始读取、busy、实际值、不可用原因与失败；只在真实调用完成后回填，保留重试入口。
2. Windows 自启动使用当前用户 HKCU Run 明确产品条目；识别实际打包 launcher，完整引用含空格/中文路径；开发 JVM、诊断模式无可靠启动命令时不可用。读取并核验自己的值，对冲突或额外用户参数保留原值。
3. 防休眠使用 PowerCreateRequest / PowerSetRequest(PowerRequestSystemRequired) / PowerClearRequest / CloseHandle，选择句柄所有权而非线程绑定。窗口所有者负责关闭与异常 finally 清理；保存用户选择，启动恢复实际请求后回填，API 或保存失败返回真实状态。默认测试、preview 与 UI smoke 不申请系统请求。
4. 新增 common fake-port 回归与 Windows fake/native 云端测试入口，覆盖请求前后、busy、错误恢复、保存恢复、退出释放、注册表隔离 fixture、路径引用和实际 power acquire/release。平台测试须显式云端 opt-in，随机 HKCU fixture 与 finally 清理，禁止写真实 Run。
5. 本机仅 Python 文件/mock/静态和真实来源审查，检查精确写集、LF、diff；不执行 Java、Gradle、编译、应用或 Windows 系统操作。以精确路径 commit --only，更新本报告 SHA、实际验证与主代理云端接线步骤；不推送、不 dispatch。

允许写集：app ui/desktop 的 DesktopSettingsPage.kt、DesktopModel.kt、DesktopApp.kt、新独立 settings 合同/状态文件；desktopApp 的 DesktopWindow.kt、新 system settings 模块及对应 commonTest/desktopApp test。UiRuntime / UiContract / UiSnapshot / UiActions、Android、媒体、原型、preview、workflow、ABI、vendor 和锁文件保持只读。

## 交付状态

已在原有指定工作树完成实现和限定提交。代码提交：`4e0ec0100fc9a2eecf6c4e42c9f64fbc7fae581f`，标题 `feat: 接入 Windows 自启动与防休眠设置`，父提交为开工基线 `16424e0d7d73e66cf15f9ba39ad5a0b6fe53f54e`。提交使用 13 个精确路径的 `git commit --only`，提交后隔离工作树干净。工作树未重建，也未清理或覆盖其他工作。

本机完成 Python 静态解析、文件/ABI 布局校验和门禁 XML 模拟；新增 Kotlin 回归尚未编译或运行。Windows 平台操作、应用启动和最终运行验收均待主代理在真实云端执行。本任务未推送、dispatch、派生或联系代理。父仓仅更新本报告，产品代码提交全部位于隔离工作树。

## 最终实现

### 独立合同和页面回填

`DesktopSystemSettingsPort` 独立于 UiRuntime / UiContract / UiSnapshot / UiActions，DesktopRoot 默认注入 `Unavailable`。正式 Windows 窗口提供实际 owner；所有诊断模式、UI smoke、默认测试和 preview 都不创建真实系统请求。

每个选项分别维护实际值、busy、错误、不可用原因。初始值未确认，启动和重新进入常规设置时读取平台。请求期间保持旧值并禁止重复提交，平台返回后才回填；未知错误或取消不会伪造开启状态。设置失败留在对应行，提供刷新重试。两项设置和既有业务动作使用独立入口，登录、远控、主题等共享合同未改动。DesktopModel.prefs 的自启动/防休眠字段投影真实状态，其余 setter 保留原有 unsupported 行为。

### Windows 自启动

- 当前进程 executable 必须是已打包的 `ChenovaOreachControl2.exe`，且同目录 `app/ChenovaOreachControl2.cfg` 包含正式 MainKt 入口。使用实际 launcher 的规范路径，保留当前 `--data-dir` 参数。JVM/dev、诊断模式、缺少可靠 launcher 或超出 Run 260 字符限制时不可用。
- 对 launcher 和参数逐项执行 Windows 命令行引用，覆盖空格、中文、引号和尾部反斜杠。
- 只使用 `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` 的 `ChenovaOreachControl2` 值。状态直接读取注册表；写入、删除后复读核验。只删除与当前产品命令完全一致的值，其他路径/用户参数保持原样并显示不可用。
- 使用 JNA `registryGetStringValue` 读取未经环境变量展开的原始命令。非字符串类型读取失败时不写入，避免把其它值当作空项覆盖。
- 只读 Windows `StartupApproved\Run` 的本产品标记；已禁用或未知标记不显示开启，也不改写批准状态。卸载后残留禁用标记时，用户开启会重新登记本产品 Run 值，页面仍显示禁用原因，用户可在 Windows 启动应用设置中找到本项并启用。

### 防休眠所有权和失败处理

选用 `PowerCreateRequest` / `PowerSetRequest(PowerRequestSystemRequired)` / `PowerClearRequest` / `CloseHandle`，避免 `SetThreadExecutionState` 的同线程释放限制。只申请系统空闲休眠请求，不申请 DisplayRequired、AwayMode，不修改电源计划或锁屏。

WindowsSystemSettings 是窗口级 owner，持有 PowerRequestLease；所有读写与关闭由同一把锁串行化，开始的平台操作放在 NonCancellable IO 区间内完成。关闭标记阻止排队请求在退出后重新申请。正常关闭、application 的 finally 和独立 shutdown hook 都提供释放入口；成功清理后移除 hook，仍有句柄时保留重试所有权。

PowerSetRequest 失败会关闭已创建句柄；PowerClearRequest 失败仍尝试 CloseHandle，结果保留错误。CloseHandle 失败保留句柄和实际 active 状态，以便再次清理。关闭失败不会先丢弃 owner，也不会在持有请求时显示关闭成功。

用户选择通过既有 DpapiSecretStore 的独立键 `desktop.system-settings.prevent-sleep.v1` 保存。先完成请求变更，再保存选择；保存失败尝试回滚请求，并返回实际状态及失败原因。退出只释放请求，不清除保存选择。后续启动读取选择并重新申请，失败显示关闭及重试说明。系统明确休眠和 Modern Standby 电池策略按 Windows 官方行为优先，页面已说明这一点；开关反映已被 API 接受的请求，不修改系统策略来延长其效力。

## 精确提交路径

以下 13 个文件均位于本任务 worktree，全部 UTF-8 无 BOM、LF。新增生产模块各不超过 112 行；没有把平台实现堆入 DesktopModel。

```text
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopApp.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopModel.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSettingsPage.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSystemSettings.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/ui/desktop/DesktopSystemSettingsTest.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopWindow.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/settings/WindowsAutoStart.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/settings/WindowsPowerRequest.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/settings/WindowsSystemSettings.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/settings/SystemSettingsFixtures.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/settings/WindowsAutoStartTest.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/settings/WindowsSystemSettingsTest.kt
C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-314-desktop-settings/desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/settings/WindowsSystemSettingsNativeCloudTest.kt
```

## 回归清单与实际验证

新增 25 个 Kotlin 用例，均已编写，执行状态为待云端：

| 测试类 | 数量 | 覆盖内容 |
|---|---:|---|
| `io.github.chenming0v0.oreach.ui.desktop.DesktopSystemSettingsTest` | 7 | 默认/preview 不可用，首次读取 busy，操作前后真实回填，重复提交，失败重试，外部状态变化，异常与取消清理，业务动作和另一设置独立工作 |
| `io.github.chenming0v0.oreach.desktop.settings.WindowsAutoStartTest` | 5 | 重建 owner 后读取真实值，仅删除自己的命令，参数/其他应用/类型冲突保护，写后核验，Windows 禁用/残留标记，中文/空格/引号/尾部反斜杠 |
| `io.github.chenming0v0.oreach.desktop.settings.WindowsSystemSettingsTest` | 9 | 默认关闭、保存/重启恢复、退出释放、acquire 失败恢复、保存失败回滚、两个设置错误隔离、clear/close 失败和重试、异常 cleanup、关闭后排队请求、诊断模式不可用 |
| `io.github.chenming0v0.oreach.desktop.settings.WindowsSystemSettingsNativeCloudTest` | 4 | 随机 HKCU fixture 读写/冲突/邻居值/批准状态；真实 CommandLineToArgvW 路径引用；跨线程真实 power acquire/release 与异常释放；临时 DPAPI 存储重建 owner 后重新申请 |

原生测试默认通过 JUnit Assume 跳过，只有 `OREACH_WINDOWS_SETTINGS_NATIVE_TEST=1` 才进入；进入后严格要求 `GITHUB_ACTIONS=true`、`RUNNER_OS=Windows` 和 `RUNNER_ENVIRONMENT=github-hosted`。注册表仅操作 `HKCU\Software\ChenovaOreachSettingsTest-<UUID>\Run` 与 `Approved`，finally 删除本次随机树。没有任何测试注册真实 Run 启动项，测试 launcher 文件不被执行。临时 DPAPI 文件由 TemporaryFolder 清理，power 请求均在 finally 关闭。

已实际完成的本机检查：

1. Git：开工和提交前 `git diff --check` 通过；提交后核对父 SHA、13 个提交路径和干净状态。已有源文件起始 i/lf/w/lf，最终 13 文件逐字节检查 UTF-8、无 BOM、LF。
2. Python + tree-sitter Kotlin 静态解析：13 个改动文件最终均为 0 syntax errors。这是语法解析，不是 Kotlin 类型检查、编译或运行。首次解析对连续换行 catch 报错，已改为常规多行 catch 后复验通过。
3. Python ctypes 仅进行结构布局推导：REASON_CONTEXT 的 union 偏移为 8，x86 总长 24、x64 总长 32，与官方字段宽度和代码分配一致。没有加载或调用 Windows API。
4. Python 源码/合成 XML 检查现有 windows_platform_tests.py：新增 18 个 desktopApp 测试全部进入动态清单，本分支总清单 51 项。模拟 4 个新原生用例跳过时，门禁准确产生 4 个“不允许跳过”错误。此结果是门禁模拟，不是任何 Kotlin/JUnit 执行结果。
5. 只读审阅 JNA 5.19.1 注册表/Shell32 源码、OpenJDK 21 Windows launcher 源码与 Microsoft API 文档，确认 raw registry 读取、参数数组释放、jpackage 进程 launcher、REASON_CONTEXT 和 power request 生命周期。

临时检查文件（位于本会话 scratch，不纳入产品提交）：

```text
C:/Users/HEI/.fastctx/world/conversations/codex-e1e6abc1/scratch/verify-314.py
C:/Users/HEI/.fastctx/world/conversations/codex-e1e6abc1/scratch/314-static-results.json
C:/Users/HEI/.fastctx/world/conversations/codex-e1e6abc1/scratch/314-gate-mock-results.json
```

## 主代理需要接线的具体依赖与云端执行步骤

本任务没有越过源码写集。需要主代理在整合时处理一个 workflow 依赖：

`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/windows-control2.yml:181` 的 `Run formal Windows platform tests` 步骤添加环境变量 `OREACH_WINDOWS_SETTINGS_NATIVE_TEST: '1'`。该步骤已运行完整 `:desktopApp:test`；新原生测试默认跳过，现有 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/scripts/release_media/windows_platform_tests.py:76` 会拒绝这 4 项跳过，因此不能只 cherry-pick 代码后忽略环境接线。无需降低或修改门禁的跳过规则，新增类已由当前动态扫描自动识别。

1. 主代理审查并整合提交 `4e0ec0100fc9a2eecf6c4e42c9f64fbc7fae581f`，记录整合后的准确 Oreach source SHA；保留本工作树供复核。
2. 共享 UI 云端 job 使用现有 JDK 21、Android SDK 与 Gradle 环境，执行完整 `:app:desktopTest`，覆盖新增 7 项及原有 DesktopBusiness/UiContract/Guide 等回归：

   ```bash
   bash ./gradlew --no-daemon --stacktrace :app:desktopTest
   ```

3. Windows 原生 job 使用真正 GitHub-hosted Windows，在现有 engine / UniFFI / windows-stage 资源步骤完成后执行。desktopApp 的 compileKotlin 已依赖 verifyWindowsInputs，不能绕过或用伪绑定代替。以下仅供主代理在云端执行：

   ```powershell
   $env:OREACH_WINDOWS_SETTINGS_NATIVE_TEST = '1'
   ./gradlew.bat --no-daemon --stacktrace --no-build-cache --rerun-tasks :desktopApp:test
   if ($LASTEXITCODE -ne 0) { throw 'Windows 系统设置及既有平台回归失败' }
   ```

4. 运行原有正式平台 JUnit 完整性/来源门禁，要求新增 18 项全部通过且 0 failure/error/skip；保留原有双机媒体条件和全部原测试。不得用 `--tests` 过滤结果替代全量门禁。源码清单在整合后动态计算，不能将本分支的 51 当作固定上限。
5. 保存 `app/build/test-results/desktopTest/`、`desktopApp/build/test-results/test/`、对应 HTML 报告和现有 gate.json / Gradle 日志，绑定整合后 source SHA、run、attempt。缺少这些运行证据时，314 状态应为“实现已提交，云端待验”。
6. 通过云端正式桌面入口复核常规设置的读取、busy、错误刷新、窗口关闭和重启回填。UI smoke 默认不可用，不得拿 smoke 截图代替正式设置平台验收；原生 fixture 测试不执行登录启动器，也不对 runner 设置持久自启动。

## 真实来源

- Microsoft [Run / RunOnce keys](https://learn.microsoft.com/en-us/windows/win32/setupapi/run-and-runonce-registry-keys)：HKCU Run 与 260 字符限制。
- Microsoft [PowerCreateRequest](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-powercreaterequest)、[PowerSetRequest](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-powersetrequest)、[PowerClearRequest](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-powerclearrequest)、[REASON_CONTEXT](https://learn.microsoft.com/en-us/windows/win32/api/minwinbase/ns-minwinbase-reason_context)：Kernel32 调用、系统请求、手动休眠/Modern Standby 行为和句柄释放。
- JNA 5.19.1 [Advapi32Util.java](https://github.com/java-native-access/jna/blob/5.19.1/contrib/platform/src/com/sun/jna/platform/win32/Advapi32Util.java)、[Shell32.java](https://github.com/java-native-access/jna/blob/5.19.1/contrib/platform/src/com/sun/jna/platform/win32/Shell32.java)：原始注册表字符串与 CommandLineToArgvW / LocalFree。
- OpenJDK 21 [WinLauncher.cpp](https://github.com/openjdk/jdk21u/blob/master/src/jdk.jpackage/windows/native/applauncher/WinLauncher.cpp)、[AppLauncher.cpp](https://github.com/openjdk/jdk21u/blob/master/src/jdk.jpackage/share/native/applauncher/AppLauncher.cpp)：Windows jpackage 使用产品 executable 和 app/<产品名>.cfg。另与仓内 scripts/windows-verify.py 的实际镜像结构核对。
