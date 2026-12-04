# 67：Android 正式应用媒体入口与权限接线

## 实施前方案

2026-11-29。任务与 CLOUD-ONLY、UI-REQUIREMENTS、55/56/58/61 完整报告、media-v1 合同、host integration、client/host 测试 README 和 registry README 已读。实现根为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。

1. 核对正式 MainActivity、Application、NativeEnginePort、生成绑定/原生源集与生命周期代码，记录只读 diff、行尾和文件哈希。先修云端 run46251475542 已证实的 AndroidMediaView Editable? 编译错误，并只读分析 run46249321877 的 API24 失败。
2. 将 Engine 改为应用级持有，短锁获取调用租约、锁外执行 request；关闭先撤销/停止，等待调用和平台引用回收再销毁。status、cancel、disconnect 与网络等待并发执行。
3. 使用已存在的可信平台 JNI/registry 与实际生成接口接 Surface、MediaProjection 和本机会话授权；不猜 66 尚未生成的方法。正式 Android 外层增加媒体入口、身份确认、系统权限、配对状态、取消/重试/停止，保留共享四导航。必要的跨 owner 接口提供明确片段。
4. 以应用私有目录与随包可信配置初始化 TS/官方服务，接网络状态；接 Java 源集、权限与前台服务、R8、库加载次序及 instrumentation assets/jni。
5. 实现使用正式 UI/真实媒体链的 HostDeviceHarness 与 client instrumentation，缺另一端/fixture 时明确失败并保存证据。增加仅供 GitHub 云端执行的复现/验收脚本与参数说明。
6. 本机只进行源码静态解析、格式、hash 与只读 Git 检查；不执行编译、应用、媒体测试或 runner，不 Git 写入，不联系/再派代理。最终逐项记录已验证、云端待验、新公开签名与 shared slot 需求。

## 行尾与源码基线

方案先行；随后检查记录追加于此，完成检查后才编辑源码。

已核对 MainActivity/Application、两层请求锁、host/client 生命周期、ffi 导出、UniFFI 0.32.2 实际 Kotlin 命名与类型模板、原生 ABI 和构建流程。两仓当前 dev2；独占范围 git diff --check 通过，45 个源码文件均 UTF-8/LF，无 CRLF/孤立 CR。基线哈希位于 scratch/baseline67.json。API24 云端日志显示 getconf: not found，exit 127，未进入 instrumentation；原始日志及 smoke artifact 已只读下载 scratch。

## 交付状态

独占范围内的正式 Android 页面、权限/服务、Surface/Projection 注册、应用级生命周期、并发取消修复、打包与真实云端测试驱动已实现。**当前仍不能认领 Android 媒体可运行：实际 FFI 的媒体业务装配只有 Windows 分支，Android configure 和本机租约核验尚未提供。** 正式应用通过 `PendingAndroidMediaIntegration` 明确报告 unsupported；没有伪造授权、媒体状态或系统音频。

最终重新只读确认 `engine/ffi/src/assembly/api.rs`：现有 media_authorization_start/status/cancel/release、media_start_authorized 的 Android 分支返回 unsupported；没有猜测未生成的方法或反射方法名。任务66/68/共享源码均未修改。本轮未触发新云端构建：本地改动尚未由主集成方提交到云端，任务禁止 Git 写入。

## 实际实现

- `androidApp/src/main/.../MainActivity.kt` 和新 `media/AndroidMediaPanel.kt`：保留 OreachApp 四导航，Android外层明确媒体按钮；本机真实公钥、对端公钥核对、明确媒体同意、手动邀请、配对/协商/等待首帧状态、录屏和系统音频授权、打开无障碍、取消/重试/停止、真实呈现/采集/播放计数。
- 新 `MediaCoordinator/MediaBindings/MediaState/PlatformObjects`：应用级授权和平台对象租约；一会话一角色；系统回调只失效/投递；后台 stop/join。Projection 回调绑定具体会话序号，迟到授权不进入新会话；旧停止任务不关闭新会话。失败保留回收编号。输入队列有界、整批确认、关闭后丢弃旧session批次。
- `NativeEnginePort`：锁内取实例/计数、锁外原生请求。close先拒绝新的调用，主动disconnect唤醒握手，等进行中调用退出，再调用可返回错误的shutdownMedia，成功才close；平台资源/授权持有Lease时禁止销毁Engine。`SessionController` 同时移除整请求服务锁，保持短服务状态锁、Application异步连接、取消世代和迟到结果拒绝；正常控制会话断开不销毁媒体共用Engine。
- `src/main/cpp/registry_jni.cpp`：薄JNI只调用同一oreach_engine register/unregister C ABI，保留真实busy及stale错误；无第二份原生registry。Surface立即detach/cancel/失效，join后再注销；Projection只消费一次系统token。
- `AndroidPlatformConfiguration/AndroidNativePaths`：官方origin来自随包BuildConfig（`-PoreachOfficialOrigin`，未配置保持未发布）；TS私有state目录、系统真实network_state与变化通知；页面不得注入库路径/目录/控制地址。媒体库路径取ClassLoader；TS从本APK按SHA256提取到私有只读文件以满足Rust canonicalize，保持APK原有不压缩/16KB验证规则。
- Gradle/Manifest/R8：host+client Java源集、Projection前台服务/录屏/音频/无障碍声明、UIAutomator、generated instrumentation assets/jni、缺原生模块直接构建失败、host→client JNI→engine→shim加载次序、release R8保留所有真实JNI查找类（含CodecSelector）。未改其他owner的workflow或scripts/media。
- 修复云端46251475542已经报告的AndroidMediaView三处Editable? unsafe call，并防止null变成字符串“null”发送到远端；输入文本迭代改为API24可用Character.codePointAt。
- 实现 `ProductionHostDeviceHarness`、正式客户端instrumentation、debug动态窗口夹具、PixelCopy像素解码与跨设备云端驱动。实际窗口含随机nonce/递增帧号/按钮计数/文本hash；两端以真实视频像素和host控件监听器交叉验证；另含拒绝录屏、旋转、再次启动、重复消费、无障碍关闭、受保护画面和API34仅观看。没有将55的合成码流sink单测算成真实采集E2E。
- 新 `SessionLifecycleTest.statusAndCancelDoNotWaitForHandshake` 暂停真实UDP握手后要求2秒内读取status并断开；测试只供云端运行，不是mock成功。

## 真实云端失败分析

1. `.local/control2-ci/failure-46251475542.log`：debug x86_64与release arm64均在AndroidMediaView第72/78/82行因Editable? unsafe call失败。本轮已改对应源码，**修复后的Kotlin编译尚待云端证明**。
2. [run46249321877](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46249321877) 整体cancelled，API24 job141305025232 failure。原始job日志1434行 `/system/bin/sh: getconf: not found`，exit127；模拟器已经正常启动，未执行应用instrumentation。已改 `androidApp/ci/run-smoke.sh` 用AndroidSmokeTest的真实 `Os.sysconf(_SC_PAGESIZE)` 验证，不用API24缺失命令。保留 `scratch/api24-job.log`、`run46249321877.json`、`api24-evidence/{apk-build-info,smoke-info}.json` 与原SHA256SUMS；没有把旧run的debug构建成功计为本轮成功。

## FFI装配接缝（交主集成方，未写Rust）

实际Kotlin接口位于 `androidApp/src/main/.../media/MediaBindings.kt`：

```kotlin
interface AndroidMediaIntegration {
    fun configure(engine: Engine, nativeDirectory: String, privateDirectory: String,
                  secrets: PlatformMediaSecrets)
    fun isAuthorized(engine: Engine, authorizationId: ULong,
                     mediaId: ULong, generation: ULong): Boolean
}

fun androidIntegration(
    configureNative: (Engine, String, String, PlatformMediaSecrets) -> Unit,
    validateLease: (Engine, ULong, ULong, ULong) -> Boolean,
): AndroidMediaIntegration = BoundAndroidMediaIntegration(configureNative, validateLease)
```

此片段只使用实际存在的Kotlin类型，可放在 `io.github.chenming0v0.oreach.android.media` 包并import ffi.Engine/PlatformMediaSecrets。主集成方将最终生成的两个可信函数绑定进去，替换OreachApplication中的PendingAndroidMediaIntegration。configure负责58管理器与真实AndroidHostBackend、55 sink factory、51 client、独占QUIC route/控制读者、Keystore回调；isAuthorized必须直接核验仍有效的本机SessionLease/作业/media/generation，不能通过JSON或固定true替代。host授权Ready必须先于等待host.prepare/offer；client Ready需已有可信offer。媒体库目录可能为APK `!/lib/ABI` 安装路径，不能canonicalize媒体zip路径或复制加载第二份DSO。

所有新增公开签名、精确参数/返回值和构造参数已逐项列在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/app/android/README.md` 的“新公开签名”表；包含NativeEnginePort.Lease、平台注册JNI、平台配置、媒体bindings/coordinator/panel、ProjectionConsent及新增测试入口。

## 云端调用与证据

完整可执行命令及前置产物见上述README。主要入口：

```bash
# 在真正 GitHub hosted，仓库根执行；原生包由68和主集成方构建。
ABI=x86_64 NATIVE_STAGING="$RUNNER_TEMP/native-staging" \
BINDGEN="$GITHUB_WORKSPACE/engine/target/release/oreach-bindgen" \
MEDIA_TEST_JNI="$RUNNER_TEMP/media-test-jni" \
bash tests/media/app/android/cloud_build_check.sh

python3 tests/media/app/android/cloud_pair.py \
  --host emulator-5554 --client emulator-5556 --advertise-ip 10.0.2.2 \
  --app-apk androidApp/build/outputs/apk/debug/androidApp-debug.apk \
  --test-apk androidApp/build/outputs/apk/androidTest/debug/androidApp-debug-androidTest.apk \
  --case realThirtySecondCaptureAndInputThenRestart
```

构建脚本生成与主库匹配的UniFFI，`-PmediaInstrumentation=true`要求真实测试JNI及样本。双设备脚本采集两端录屏、logcat、设备信息、JUnit、PixelCopy PNG、host原始观察、stop状态、SHA256；包括失败时留证。API34使用realThirtySecondViewOnly和`--view-only`；API29+ `--audio`；其余case与instrumentation参数详列README。缺fixture/另一端/权限/装配直接失败，不skip。Windows真实另一端需其owner提供相同窗口标记驱动；本任务没有提供或运行Windows fixture。

## 已执行的验证

本机仅文件检查，无编译/应用/媒体/模拟器/网络用例运行：

- 最终 `check_static.py`：66个文件、49份Kotlin/Java/C++语法树，ERROR/缺失节点0；XML、Python AST、UTF-8/LF、BOM/末尾换行/空白通过。JNIEXPORT/JNICALL由语法检查按已知宏去除后解析，不冒充NDK编译。
- 实际ffi业务方法/平台导出符号存在性核对通过；UniFFI Kotlin名称和ULong/ByteArray规则核对安装的0.32.2模板。
- `bash -n androidApp/ci/run-smoke.sh tests/media/app/android/cloud_build_check.sh` 通过。
- 独占范围 `git diff --check` 通过；新增未跟踪文件另由静态脚本覆盖。两仓当前dev2。初始45个文件未删除，36个文件新增/修改（不含本报告）；最大修改Kotlin为MediaCoordinator，240行。
- 冻结media-v1 SHA256仍为 `8e2fd9c68c70576ffe6b7ae3fa99f59a6b525702db1432df73e3a2834dc2a3a7`；公共头仍为 `9c8756f1ac35ad92ec86fe9a4f8ddbd4b61fecc7c774e5ab150ff4ed33e30885`。
- 原始基线/最终哈希/变更列表在 `C:/Users/HEI/.fastctx/world/conversations/codex-6399c59a/scratch/{baseline67,static67,changes67}.json`。本报告统计以最终脚本输出为准。

## 待验与shared统一slot需求

1. 主集成方接上述Android可信FFI，实现真实权限租约核验和通用授权业务的Android分支；68生成两ABI全部原生库/TS/同版libc++。这是当前媒体运行前的实际阻塞。
2. 云端debug Kotlin/Java/C++链接、instrumentation APK、arm64 release R8运行、JNI加载顺序/同一registry与SONAME、全部16KB ELF/ZIP、签名和库依赖；两条原始云端失败修复后的复跑。
3. 云端实际系统录屏授权、拒绝/取消/旋转/重建/退出/再次启动，cancel/status/logout并发延迟、旧Surface/Projection/世代拒绝、pin归零/端口回收/前台服务退出。
4. 双AVD API24–33横屏真实输入闭环与API34+仅观看，系统音频允许/拒绝/源应用禁止捕获；30秒动态nonce与按钮/文字回传。Windows↔Android及arm64真机由真实另一端/云端设备验收。
5. 四导航共享slot：在远程协助提供“控制/共享此设备”动作槽，在设备详情传递已核对目标身份，在共享会话区域提供媒体状态/Surface宿主slot。当前Android外层面板独立手动邀请；共享diagnostic_echo和TS transport_ready不升级为媒体授权，现有账号/线路选择尚不直接创建media_session。未来shared slot须把真实批准session/peer/route交可信装配，保持明确的独立媒体授权。

全程shell仅mcp__fastctx.run/on hei1491；未Git写入/提交/推送、未安装或运行本机应用/媒体/runner、未联系或再派代理。
