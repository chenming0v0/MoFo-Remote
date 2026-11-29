# 66：原生媒体 facade 与 Windows 正式入口

## 交付状态

2026-11-29，Oreach `dev2`。在66白名单完成真实原生装配、可取消手动媒体授权、DPAPI配对存储、正式Windows可达媒体窗口、输入及回收接线、云端测试源码。**当前不能认领媒体可用或端到端完成：Ornova固定1200 MTU与上游ENet 1400上界冲突，当前真实连接会报mtu_unsupported；还需主代理合并ffi依赖、生成绑定并云端编译/运行。** 不伪造授权、backend、首帧或测试结果。

全程仅本机源码/文档编辑、静态解析/格式/文件/hash检查。没有编译、安装、运行APP/媒体/应用测试，没有Git写入、提交/推送/dispatch，没有联系或派代理。65的core、trusted.rs、ffi/Cargo.toml，63的media-transport，61的commonMain均未写入。

## 实施前方案与现有逻辑

完整读取任务66、CLOUD-ONLY、UI-REQUIREMENTS、报告51/52/54/55/57/58/60/59、231行media-v1及相关实际源码。先写本报告方案，再编辑源码。初始限定diff检查通过，目标均UTF-8/LF，无CRLF需要修复。基线在`C:/Users/HEI/.fastctx/world/conversations/codex-e695e198/scratch/baseline66.json`。

原来58提供同Engine manager/registry、可信手动邀请及offer，却没有原生backend装配；Windows入口只显示共享诊断UI，并持synchronized跨全部native请求；关闭不论成功与否都会退出。

实施方案为：可信Windows配置与真实backend → 独立取消授权线程 → 同token Canvas/输入/首帧 → Closed/pin回收后关闭 → 可信官方/tsnet配置 → 只在云端运行的测试源码。共享四导航保留，独立“远程画面”窗口由主窗口按钮打开；安装器配置区不改。

## 实现与实际接线

- `assembly/windows.rs`直接构造`NativeLibrary → MoonlightClient(manager.pairing_control(), Store, WindowsSinkFactory)`，`WindowsMediaLibrary + SurfaceRegistry(当前Engine DLL, 当前platform_token)`；AWT输入模式关闭SDL原生输入，避免重复发送。库Arc、回调、安全存储owner由实际client/manager持有到停止。
- `WindowsHost(HostPaths, RouteSlot)`保留稳定路由所有者；真实授权后RouteSlot安装GameStreamProxy。HostHooks分别调用实际`WindowsHost::bind_route`和`pairing_completed`，close_transport调用实际`proxy.shutdown().await`。RouteSlot未安装时返回Unauthorized，不提供成功占位。
- `assembly/paths.rs`要求绝对安装/私有路径，canonicalize；用GetModuleHandleExW(FROM_ADDRESS)验证传入Engine DLL正是当前模块，client/sink DLL必须在同一可信根。固定相邻DLL名，不从普通JSON选择库、对象指针或远端地址。
- `configure_platform_windows`只在本机UniFFI配置路径使用，manager与Engine/platform registry为同一实例。默认能力来自真实host/client探测；DLL缺失返回配置错误，Sunshine/显示器/解码能力由真实backend报告。
- 独立授权编号、显式role、对方base64url Ed25519公钥与必填user_confirmed。UI每次连接/重连重新确认，创建全新媒体邀请。58真实Grant::MediaSession/mTLS建立后才authorize，使用真实descriptor的session/peer/generation，不读取诊断echo权限自证。
- accept/connect在独立线程，取消句柄发布给本机业务方法，取消不等连接锁。失败/取消撤销已登记会话；release等待线程、控制流/route回收；busy保留同一授权编号及资源，禁止新授权抢占。
- host授权可直接取incoming；client等待58控制读者消费真实offer后再取得唯一acceptor。直接调用`new_quic_readers(session, lease, requirements, incoming, datagrams)`，没有第二读者或new_quic抢占。
- client最终options.packet_size采用真实MtuPlan；其余StreamOptions/HostOptions按冻结DTO解析。offer在Rust从同manager取得，普通壳不能替换为另一个host证书。
- `PlatformMediaSecrets`回调以`Vec<u8>`保留DER/PEM字节，通过现有DpapiSecretStore加密持久化；base64仅作DPAPI内部字符串封装，namespace保持`gamestream/v1/<peer>/...`，与Ornova身份/服务token分离。回调失败转真实错误，不保存明文文件。
- 主窗口可达按钮打开独立miuix媒体窗口，提供角色、双端公钥核对、邀请、真实显示器选择、静音/声音、键鼠授权、配对PIN等待、取消/停止和停止后重试。保留OreachApp四导航；错误显示用户文案，未把ConnectionStarted当首帧。
- Canvas在同DLL同token注册真实HWND，media_start返回真实media_id后才activateInput。DesktopInputMapper/Queue负责键鼠、中文IME、相对模式、全屏原HWND与resize；send检查schema_version及accepted_count整批长度。只有实际首帧事件或带真实presented计数/时间戳的snapshot恢复，才显示已连接并启用输入。
- 停止顺序：停止输入/释放按键 → media.stop → 等snapshot Closed → release授权/route → unregister surface → 移除Canvas。失败保留窗口与回收状态；新一轮使用新授权/Canvas/ID。原生start结果用NonCancellable短区间登记，避免UI取消丢失已接受操作的ID。
- 应用退出等待媒体窗口停止，再调用`shutdown_media`成功才关闭UniFFI对象/退出。DesktopEnginePort只短锁计数和关闭状态，native调用/DPAPI回调在锁外；原诊断调用点按新数据目录参数同步。
- 随包`resources/oreach-platform.json`注入官方origin和内置tsnet，TS私有目录ACL仅当前用户/SYSTEM。configure成功后官方ServerProfile与实际COMPUTERNAME通过现有OreachApp参数传入；没有写commonMain。缺可信配置明确提示，不硬编码假官方地址。仅嵌入tsnet，不安装系统TS；TS媒体明确未开放。

## 专用API精确签名

Rust导出的UniFFI方法（Kotlin按camelCase，u64→ULong，u32→UInt，Vec<u8>→ByteArray）：

```rust
Engine::configure_platform_windows(
    &self, install_root: String, private_data: String,
    engine_library: String, secrets: Box<dyn PlatformMediaSecrets>,
) -> Result<(), EngineError>
Engine::media_authorization_start(
    self: Arc<Self>, role: PlatformMediaRole, expected_peer_key: String,
    user_confirmed: bool, invitation: Option<String>, advertise_ip: Option<String>,
) -> Result<u64, EngineError>
Engine::media_authorization_status(&self, authorization_id: u64)
    -> Result<MediaAuthorizationView, EngineError>
Engine::media_authorization_cancel(&self, authorization_id: u64) -> Result<(), EngineError>
Engine::media_authorization_release(&self, authorization_id: u64) -> Result<(), EngineError>
Engine::media_start_authorized(
    &self, authorization_id: u64, options: String, surface_id: Option<u64>,
) -> Result<String, EngineError> // OperationAccepted JSON
```

`PlatformMediaRole={Host,Client}`。`MediaAuthorizationPhase={Connecting,Listening,Preparing,Ready,Stopping,Cancelled,Failed}`。`MediaAuthorizationView`包含authorization_id/role/phase、可选invitation/session_id/peer_device_id、generation:u64、packet_size:u32、可选failure；Ready只表示真实认证/route装配就绪。

```rust
trait PlatformMediaSecrets: Send + Sync {
    fn read(&self, key: String) -> Result<Option<Vec<u8>>, EngineError>;
    fn write(&self, key: String, value: Vec<u8>) -> Result<(), EngineError>;
    fn remove(&self, key: String) -> Result<(), EngineError>;
}
```

沿用58已有`media_offer() -> Result<String, EngineError>`、`platform_token() -> u64`、`shutdown_media() -> Result<(), EngineError>`及冻结C ABI register/unregister。业务JSON仍消费冻结九项media请求，不新增指针/路径注册操作。

65后续可信Rust挂接（不导出JSON、不联系65）：

```rust
Engine::install_approved_media(
    self: &Arc<Self>, approved: ApprovedMedia, role: PlatformMediaRole,
) -> Result<u64, EngineError>
Engine::install_media_transport(
    self: &Arc<Self>, transport: RouteTransport, role: PlatformMediaRole,
) -> Result<u64, EngineError>
```

65当前`take_media_transport(route_id)`已经返回同manager授权后的RouteTransport，优先走第二个方法，禁止再次authorize；第一个用于尚未交给manager的真实ApprovedMedia。调用方须先完成其业务session/revision/peer/key/grant确认，并先停止66旧授权。没有自动将共享诊断线路升级成媒体。66内部release使用65已出现的`MediaManager::revoke_session(&str)`，需要65最终整合版本包含retirement逻辑。

## 精确依赖片段和接线diff

主代理合并`tests/media/app/windows/ffi-dependencies.toml`到`engine/ffi/Cargo.toml`普通Windows依赖（本任务未修改manifest）：

```toml
[target.'cfg(windows)'.dependencies]
base64.workspace = true
oreach-media-client = { path = "../media-client" }
oreach-media-transport = { path = "../media-transport" }
oreach-windows-media = { path = "../client/windows" }
oreach-host-windows = { path = "../host/windows" }
tokio = { workspace = true, features = ["sync"] }
```

根workspace在并行工作中已经登记上述成员，主代理统一Cargo.lock；无需66再改根Cargo。既有ffi的media-api/tunnel/serde_json/zeroize/rand_core/core/uniffi/thiserror保留。Windows dev-dependencies中的host/transport不足以编译生产assembly，须增加上面普通依赖。

`desktopApp/build.gradle.kts`只增加业务/测试依赖：`implementation(libs.miuix.ui)`、`testImplementation(kotlin("test-junit"))`、`testImplementation(compose.desktop.uiTestJUnit4)`、`testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.11.0")`。其余打包/安装器与原HEAD配置区逐字节一致。

相对进入任务时的58入口，关键接线为：

```diff
+ pub mod assembly;
  pub struct Engine {
+     #[cfg(windows)] assembly: Mutex<Option<Arc<WindowsAssembly>>>,
  }
  pub fn shutdown_media(&self) -> Result<(), EngineError> {
+     if let Some(assembly) = self.assembly.lock().unwrap().clone() {
+         assembly.close()?;
+     }
      self.platform.begin_close();
      self.media.shutdown()?;
      self.platform.finish_close()?;
  }
- synchronized(monitor) { native.request(operation, payload) }
+ 短锁借用计数 → 锁外native.request → 短锁归还
- OreachApp(engine, secrets)
+ 可达“远程画面”按钮 + MediaWindow(同Engine)
+ OreachApp(engine, secrets, officialServer, localDevice)
- finally { exitApplication() }
+ media.stop()/Closed/注销 → engine.shutdownMedia成功 → exitApplication()
```

63的真实`new_quic_readers`已在本次只读检查中出现且签名匹配；本任务没有写media-transport、没有应用58 transport patch。61未来统一入口所需slot建议：`onOpenMedia: () -> Unit`放共享协助/设备页；由Windows外层传入当前MediaWindow打开动作。现有独立按钮已可达，slot合并是统一UI收尾，不是本次入口的前置。

## 实际静态结果

- 32份交付源码/配置/说明通过check_static.py：Python AST、TOML/JSON、Rust/Kotlin tree-sitter、UTF-8/LF/无BOM/末尾换行/尾空白及接线检查。DesktopInputMapper沿54记录的长类语法歧义，所有出错成员独立解析通过。
- 现有绝对路径`rustfmt 1.100.1 --edition 2021 --config skip_children=true --check`检查ffi/lib及assembly全部Rust，未调用Cargo/rustup。
- 限定范围`git diff --check`通过；新增未跟踪文件由静态脚本逐个检查，不依赖diff覆盖。
- 初始保护文件中73项稳定不变，Windows sink的native/registry/sink/traits四份Rust被并行工作外部更新；复核当前工厂/registry接口仍一致。trusted.rs及ffi/Cargo.toml哈希与开工相同；根Cargo/lock被外部工作更新。未把并发全仓差异冒认成66改动。
- 证据：本会话scratch的`baseline66.json`、`validation66.json`、`scope66.json`；validation记录每份交付SHA256。未产生编译、运行日志或实际首帧截图。

## 云端入口与确切待验

完整命令、安装布局、测试参数在`Chenova-Oreach/tests/media/app/windows/README.md`。`run_cloud.py`拒绝非GitHub/非Windows/hei1491；主代理先完成引擎/UniFFI/包stage，再执行单元及双机host/client。真实测试点击与产品相同MediaPanel中的按钮/字段，测试监听取消、显式确认、两轮mTLS+正式QUIC+真实backend+持续30秒呈现、Closed/Surface注销和shutdown，保存PNG/hash/真实帧数。单元受控backend只测并发/状态，不标E2E成功。

必须先处理：

1. **MTU阻塞**：`Chenova-Ornova/impl/src/transport/tls.rs:103–105`固定1200并关闭探测；51固定common-c的ENet默认1400及AudioStream最大1400。66保守要求DATAGRAM≥1410，当前不满足即真实失败。主代理在Ornova/51范围协调足够的真实路径MTU或准确约束上游控制/音频生成包长，再传回已证明的上界；不截断、不自制分片、不把测试512/1024常量当正式上界。66仅静态识别并报出，未修改这些目录。
2. 合并Windows普通ffi依赖、生成UniFFI绑定；云端Rust类型/链接/Clippy、Kotlin/Compose/test类型编译。所有本次接口仍待这些检查，静态语法不能替代。
3. 真正双云端交互Windows、各自独立端口空间、真实显示器/受控Sunshine包；测试邀请交换目录私有且不上传。执行首帧、配对等待取消、重连、busy保留窗口、程序退出/资源释放验证。
4. 键鼠/IME/全屏/resize/DPI实际运行和远端OS/OCR反馈，真实音频（本次云端窗口测试默认muted，证据明确audio=muted、os_input_feedback=not_tested）。54已有验证源可复用，但正式QUIC下尚需主代理跑通。
5. 65最终后端批准路径挂接第二个可信Rust方法；TS媒体缺有效媒体lease/控制流装配，当前仍明确不可用。官方/tsnet本机启动配置已接，实际登录/持久身份与包重定位须云端验收。

## 精确修改文件

相对`Chenova-Oreach`，另有本报告：

- `engine/ffi/src/lib.rs`（在58现有内容上新增assembly字段/初始化/关闭调用）。
- `engine/ffi/src/assembly/{mod,api,authorization,windows,paths,route,secrets}.rs`。
- `desktopApp/build.gradle.kts`（仅上述4项依赖）。
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/{Main,DesktopWindow,DesktopEnginePort,DesktopDiagnostics,DesktopPlatformConfiguration,DesktopMediaSecrets}.kt`。
- 同目录`media/app/{MediaBackend,MediaModel,MediaSessionController,MediaPanel,MediaConnectionForm,MediaWindow}.kt`。
- 同目录`media/client/{DesktopInputMapper,DesktopMediaLifecycle,DesktopMediaView}.kt`（真实ID后启用输入、初帧门控、回收及错误回传）。
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/app/{MediaModelTest,MediaCancellationTest,NativeMediaWindowCloudTest}.kt`。
- `tests/media/app/windows/{README.md,check_static.py,run_cloud.py,ffi-dependencies.toml,oreach-platform.example.json}`。
