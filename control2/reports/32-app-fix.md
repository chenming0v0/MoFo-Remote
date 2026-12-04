# 32 · Oreach 首轮应用集成修复

日期：2026-11-29。根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。Oreach 当前分支：`dev2`。

## 结果

按已确认的任务32和审查23完成 Oreach 源码修复，修改13个已有文件、新增4个测试文件，另写本报告。F01/F02/F03/F04/F06的修复及云端回归入口已落盘；本机静态检查通过。真实 Rust/Kotlin 编译、绑定生成、APK/EXE 和设备运行仍待云端执行。

已完整读取任务32、审查23、实施报告12/13/14/15、CI-STATUS，并核对 `.local/control2-ci` 的三个 Oreach 失败日志。改前 Oreach 工作区干净，`git diff --check` 通过；105文件保存SHA-256基线，80个源码/配置文本均为LF。全部shell经 `mcp__fastctx.run on hei1491`，没有本地编译、Git写操作、云端任务触发或子代理调用。写入仅限本目录的 `Chenova-Oreach` 与本报告；临时工具和静态证据在本会话fastctx scratch。

## 修复与对应验证

### F01：FFI错误字段与生成Kotlin属性冲突

- `engine/ffi/src/lib.rs`：`EngineError::Failure { code, message }` 改为 `{ code, detail }`，同步 thiserror 显示和从core错误的映射；稳定code不变，status JSON继续使用 `error.message`。
- `engine/ffi/tests/engine_lifecycle.rs`：新增 `ffi_failure_preserves_code_and_detail`，校验unsupported、非空且不超过512字节的detail与显示映射。
- Android `nativeIdentitySurvivesEngineRestart` 改为捕获实际生成的 `EngineException.Failure`，检查 `code/detail/message`，避免宽泛捕获掩盖绑定类型问题。
- Windows `DesktopDiagnostics` 自检同样通过真实DLL/生成绑定检查 `code/detail`，成功报告新增 `ffiErrorDetail=true`。
- 已对照审查下载的UniFFI 0.33.0官方源码，确认Error→Exception命名及异常message模板。两平台真实绑定编译和运行由云端完成。

### F02：Android API24–27兼容

- `engine/ffi/uniffi-android.toml` 增加 `java_8_compatible = true`，保留全局配置层级和 `android = true`。
- `engine/ci/check_static.py` 新增该配置的强制断言，已实际通过。
- 云端重新生成绑定后，在现有API24/4KB和API37.0/16KB矩阵执行真实身份导出、恢复、错误传递和UDP探测。API24成功才构成低版本运行验收。

### F03：握手中Activity重建取消Application会话

- `SessionController.request` 将listen/connect/disconnect放入controller自己的 `SupervisorJob + Dispatchers.IO` scope，通过 `async(...).await()`向页面交付结果。页面取消只结束等待，已发起的建立任务继续归Application所有。
- 通知stop、显式disconnect及异常服务销毁继续使epoch失效；有界原生调用返回后检查epoch并清理，避免迟到成功恢复连接。显式disconnect也不再被随后的页面销毁取消。
- 建立失败写入controller notice，保证旧页面消失后仍可反馈失败。
- 新增 `SessionLifecycleTest.rotationDuringHandshakeKeepsApplicationSession`：由真实Activity的lifecycleScope发起请求，透明UDP转发器截住真实首包，确认请求进行中且服务存在，重建Activity后放行，检查旧等待已取消、实际connected、真实加密probe回文及服务仍存在。
- 新增 `explicitStopDuringHandshakeRejectsLateSuccess`：首包受控等待时明确stop，放行后要求请求失败、最终idle且服务退出。
- `HeldUdpPeer`仅在androidTest中使用真实生成Engine，修改测试邀请的候选端口以接入本机UDP转发；原始握手和密文逐包透传，不实现密码学。它依赖当前公开邀请的candidates格式，协议D008集成时需一起在云端复核。

### F04：退出登录取消后令牌仍留在本地

- `AccountStore.logout` 以 `CoroutineStart.UNDISPATCHED` 立即捕获选定profile并进入try/finally；读取token、网络等待都在try内。
- finally中的 `withContext(NonCancellable)` 调度原存储dispatcher清除选定profile令牌，并清空可见登录身份。普通远端失败仍明确提示撤销失败，取消仍向上传播。
- 新增commonTest三例：token读取调度前取消、远端等待中取消、不可取消远端迟到成功；均重载真实AccountStore/ProfileRepository，断言选定token为空、另一服务器token保留、busy恢复、无已登录身份。
- 新增Android `rotationDuringLogoutClearsOnlySelectedKeystoreToken`：在真实Activity重建时取消正式AccountStore，使用实际KeystoreSecretStore重开读取并恢复账号状态。只有远端撤销等待使用测试替身；该用例验证生命周期与安全存储，不声称验证远端HTTPS撤销。
- commonMain只增加kotlinx.coroutines引用，EnginePort/SecretStore/OreachApp接口不变，继续可由根design-preview的sourceSets直接包含。

### F06与Windows早期失败证据

- Android build、Android emulator、Windows三处 `setup-android@v3` 均显式设置 `packages: platform-tools`；固定SDK/NDK后续安装保留。
- Windows关键步骤增加id；失败上传前运行独立PowerShell摘要步骤，创建 `dist/checks/failed-run.json`，记录run URL、attempt、source SHA、job状态和每步outcome/conclusion。即使Java/SDK等早期工具安装失败，仍有可上传证据。
- 摘要仅归档步骤状态，不归档action outputs。原失败状态、lint/tests和 `if-no-files-found:error` 均保留。
- 已从修改后YAML提取并实际执行该摘要片段：在空scratch目录注入“Java安装失败”的fixture，成功写出JSON、准确记录failure，且不包含测试注入的step outputs。这是摘要脚本验证，不是GitHub Actions执行记录。

### 监听关停与长度说明

- 已只读确认当前Ornova listener在多次accept间保留pending，并具备close。`engine/core/src/lifecycle.rs` 将监听accept窗口由10秒改为既有 `session::POLL`（200毫秒），在循环边界及时响应取消。
- 强化 `stop_waiting_listener_and_reopen_same_address`：先让监听进入accept，要求disconnect在2秒内完成，并继续检查同端口重新监听及shutdown释放端口。该时间门禁待Linux/Windows云端执行。
- `engine/README.md` 同步FFI detail、Android兼容、controller任务所有权及轮询说明；明确协议DATA上限512字节，诊断头17字节，用户文本上限495 UTF-8字节。没有改协议API或密码学。

## 保留给跨仓集成的实际阻塞与判断

1. **F05仍需主代理/协议迁移处理。** 本次复核时Oreach精确serde/serde_json为1.0.229/1.0.154，Ornova本地仍为1.0.219/1.0.140；首轮CI已证明serde无法解析。本任务按要求保留Oreach精确版本，等待D008迁移统一依赖。随后必须云端生成并审核Cargo.lock、固定Ornova rev；Android release缺lock继续失败，不绕过门禁。
2. **JVM17/miuix21尚无实际冲突证据。** 重新静态读取固定miuix0.9.4发行物：Desktop562个class、Android568个class均major65；三个消费者模块仍统一target17，CI运行JDK21。现有云端失败发生在编译前，无法据此判定Kotlin inline/D8是否失败。本次三个Gradle模块逐文件哈希与基线相同。先跑真实共享Kotlin、D8/lint/API24/Windows；如出现目标版本错误，由主代理同步合同和三个模块统一调整。
3. **Windows `--library`保留。** 审查23已核对UniFFI0.33.0兼容该开关，不作为故障修复。
4. 主代理需固定包含pending跨accept保留及后续成熟TLS1.3/QUIC实现的Ornova快照，再验证200毫秒轮询和透明UDP测试。当前报告不将协议迁移或依赖锁定记为已完成。

## 本机实际检查

| 检查 | 结果 |
|---|---|
| 17个改动/新增文件UTF-8、LF、无BOM、末尾换行、无尾随空白 | 通过 |
| 改动中的8个Kotlin、3个Rust文件tree-sitter语法解析 | 通过，0个ERROR/缺失节点；不等同类型检查 |
| Android/Windows workflow YAML、分支与只读权限、3处SDK参数、失败上传策略、release lock/lint门禁 | 通过 |
| 13段Bash（含smoke）、9段PowerShell语法及嵌入Python AST | 通过 |
| 空目录早期工具失败摘要脚本实际执行 | 通过，摘要含run与失败状态，outputs未落盘 |
| `python engine/ci/check_static.py` | 38文件通过UTF-8/LF、TOML、Python AST、绑定配置检查 |
| `git diff --check` | 通过；新增4文件另做直接字节检查 |
| Rust/Kotlin/commonTest/instrumentation实际执行 | 待云端；本机未编译或运行这些用例 |

临时可重放静态脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-f65d5597/scratch/validate32.py`。
结果：同目录 `validation32-results.json`、`source-before.json`、`empty-windows-run/dist/checks/failed-run.json`。不使用Python事件模型替代设备验收。

## 完整改动文件

以下均相对于 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/`：

1. `.github/workflows/android-control2.yml`
2. `.github/workflows/windows-control2.yml`
3. `androidApp/ci/run-smoke.sh`
4. `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/service/SessionController.kt`
5. `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/AndroidSmokeTest.kt`
6. `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/SessionLifecycleTest.kt`（新增）
7. `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/HeldUdpPeer.kt`（新增）
8. `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/AccountLifecycleTest.kt`（新增）
9. `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt`
10. `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountLogoutTest.kt`（新增）
11. `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopDiagnostics.kt`
12. `engine/ffi/src/lib.rs`
13. `engine/ffi/uniffi-android.toml`
14. `engine/ffi/tests/engine_lifecycle.rs`
15. `engine/core/src/lifecycle.rs`
16. `engine/ci/check_static.py`
17. `engine/README.md`

另写 `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/32-app-fix.md`。

## 待云端验收

1. 协议依赖统一后运行Engine工作流：fmt/clippy、完整既有UDP/TLS/FFI测试、新detail用例、监听取消时间门禁、真实两平台Kotlin绑定生成。主代理审核云端lock并固定rev。
2. Windows运行 `control2SharedCheck`，确认新增3个AccountLogoutTest和既有commonTest均执行；生成DLL/绑定后编译桌面、打包EXE/便携包，实际自检通过 `ffiErrorDetail`、DPAPI、身份恢复、probe与原安装/卸载/首帧门禁。检查失败run是否保留可用摘要。
3. Android执行arm64 release和x86_64 debug/instrumentation构建及lint，核验release锁文件和签名；在API24/4KB、API37.0/16KB执行run-smoke全部8例。重点检查真实错误detail、握手中重建后probe成功、stop拒绝迟到成功、注销重建后的Keystore清除。
4. 若JVM字节码目标发生真实编译错误，主代理统一合同与 `app`、`androidApp`、`desktopApp` 三模块后重跑；保持lint/tests开启。
5. 收取真实APK/EXE与运行记录后，再完成arm64真机和两设备邀请/加密probe/断开验收。当前没有本轮云端成功构建或设备通过结果。
