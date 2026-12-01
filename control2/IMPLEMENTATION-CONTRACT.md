# 实现契约（对照组锁定，所有实现代理先读）

当前标准传输合同依据D008/D010、报告19和任务35；正在迁移，不能将合同内容当成全部已实现。界面遵循UI-REQUIREMENTS.md，完整验收跟踪FEATURE-ACCEPTANCE.md。

## 工作边界
四仓 dev → main，main 为默认且受保护，poor-dev / poor-main 及其历史保留。用户已授权主代理统一 Git/Issues/合并、提交推送和组织子代理；子代理只在持久化任务书规定的工作树及文件范围内操作，提交权限按任务书执行，不再嵌套子代理。不能覆盖其他活动任务的独占文件。源码写 UTF-8/LF。应用与 Rust 编译只在 GitHub Actions，本地只准静态检查和编排。当前根目录 C:/Users/HEI/Desktop/MoFo-Remote(2)。首版版本 v0.1.0-control2.1，展示 0.1.0-control2.1。

## 工具链和工程
采用 Android 探索报告稳定组合：Gradle 9.7.0，AGP 9.3.1，Kotlin/Compose compiler 2.4.21，Compose Multiplatform 1.12.2，miuix-ui 0.9.4，JDK21，JVM bytecode 17，coroutines 1.11.0，serialization-json 1.13.0，JNA 5.19.1。Android min24/compile37.0/target37、NDK28.2.13676358。Rust1.100.1、UniFFI0.33.0。具体 API 以这些版本 sources.jar 为准。

Oreach 根 Gradle 单一 owner=共享 UI。模块 :app（KMP共享库，android + jvm("desktop")），:androidApp（AGP9应用），:desktopApp（JVM应用）。采用标准 src/commonMain/androidMain/desktopMain；不再使用空 common/android/desktop 目录作为 source。统一 Kotlin 包 io.github.chenming0v0.oreach；Android applicationId io.github.chenming0v0.oreach.control2。

## JVM/共享 UI 接口
由 UI 代理定义以下固定接口在 app/src/commonMain/kotlin/io/github/chenming0v0/oreach/EnginePort.kt：
```kotlin
interface EnginePort {
    suspend fun request(operation: String, payload: String = "{}"): String
    fun shutdown()
}
interface SecretStore {
    fun read(key: String): String?
    fun write(key: String, value: String)
    fun delete(key: String)
}
@Composable fun OreachApp(engine: EnginePort, secrets: SecretStore)
```
EnginePort.request 抛异常表示失败，响应是 JSON。UI 使用 kotlinx.serialization.json 解析。平台端的 EnginePort 实现负责后台 Dispatchers.IO 调用 Rust；不要在 UI 线程阻塞。原生错误不得转换为成功 mock。Android/Main 和 Windows/Main 都只注入上述两个接口。平台提供的 SecretStore 已加密，不存原始密码。可使用 key identity-pkcs8 保存长期身份、profile-<hash>保存按服务器隔离 token。

## Rust FFI（engine 代理 owner）
engine/Cargo.toml workspace；ffi package oreach-ffi，library oreach_engine (cdylib,rlib)，bindings package oreach-bindgen。UniFFI宏模式。
生成 Kotlin 包统一 io.github.chenming0v0.oreach.ffi；desktop与android配置分开文件 engine/ffi/uniffi-desktop.toml、uniffi-android.toml，android=true 仅Android，且 java_8_compatible=true 支持API24–27。FFI错误字段使用code/detail，不能以message重复生成Kotlin异常属性。
```rust
#[derive(uniffi::Object)] pub struct Engine { ... }
#[uniffi::constructor] pub fn new(identity_pkcs8: Option<String>) -> Result<Arc<Self>, EngineError>;
pub fn request(&self, operation: String, payload: String) -> Result<String, EngineError>;
pub fn shutdown(&self);
```
Kotlin 生成类 Engine(identityPkcs8: String?)、request(operation,payload)、shutdown()。平台第一次使用前初始化安全存储，读取 identity-pkcs8，创建 Engine；无身份则 request("export_identity","{}") 获取 {"pkcs8_pem":"..."} 后仅交给 SecretStore 保存。不要输出身份原文到日志或测试产物。

操作统一：
- info {} → {version,protocol,device_id,public_key,capabilities:{direct_udp,stun,backend_api,tailscale,media_host,media_client},status}
- listen {bind_addr:"0.0.0.0:0",advertise_addr?:"192.168.1.2",expected_peer_public_key?:base64url} → {invite,expires_at,address,status:"listening"}，启动有限生命周期监听并生成邀请。
- connect {invite:"ornova://invite/v1#...",expected_peer_public_key?:base64url} → {session_id,peer_device_id,peer_public_key,transport:"quic-v1",status:"connected"}，必须标准双向TLS与业务授权完成才返回。
- probe {message:"hello"} → {message:"hello",rtt_ms:number}，必须真实密文往返。
- status {} → {status,error?:...,peer_device_id?:...}。
- disconnect {} → {status:"idle"}，关闭连接/监听资源。
- export_identity {} → {pkcs8_pem}，仅本地安全存储路径可调用。
- backend {url,certificate_pem?:...,fingerprint?:...,method,path,body?:object,token?:string} → HTTP响应JSON；HTTPS-only、禁重定向、CA验证或明确pin，仅允许 /v0 路径。若尚未实现返回明确 unsupported，不能伪造。
错误稳定包含 invalid_input, identity_changed, invitation_expired, timeout, unavailable, unsupported, io；迁移新增cancelled/invitation_used/invalid_state/authorization_denied按35映射。QUIC流上的业务消息上限512字节，其中诊断kind与匹配ID占17字节，用户诊断文本上限495 UTF-8字节。加密、重传与重放处理由标准传输库负责。

## Ornova 最小跨仓 Rust API（协议代理 owner）
crate package ornova，目录 impl，edition2021；根workspace。模块细分identity、invite、stun、候选编排与transport；旧wire/crypto/handshake/replay运行时代码删除。协议标识ornova/0.2，QUIC v1/TLS1.3由Quinn0.11.12+rustls0.23.46实现。公共导出在lib.rs，新增PeerTrust/DeviceTransportIdentity/CancelHandle等签名按任务35。
```rust
pub struct Identity; // generate(), from_pkcs8_pem(&str)->Result<Self>, to_pkcs8_pem()->Result<String>, public_key()->[u8;32], device_id()->String
pub struct DirectListener;
pub struct DirectSession;
impl DirectListener {
 pub fn bind(identity: Identity, bind_addr: std::net::SocketAddr, advertise_ip: Option<std::net::IpAddr>) -> Result<Self>;
 pub fn invite(&self) -> Result<String>;
 pub fn local_addr(&self)->Result<std::net::SocketAddr>;
 pub fn accept(&mut self, timeout:std::time::Duration)->Result<DirectSession>;
}
impl DirectSession {
 pub fn connect(identity:Identity, invite:&str, timeout:std::time::Duration)->Result<Self>;
 pub fn send(&mut self, payload:&[u8])->Result<()>;
 pub fn recv(&mut self, timeout:std::time::Duration)->Result<Vec<u8>>;
 pub fn peer_device_id(&self)->String;
 pub fn session_id(&self)->String;
}
```
生命周期必须支持close/cancel与共享证书材料的Identity::Clone（不打印秘密）。同步网络接口由持续Tokio运行期驱动，有界队列；accept/recv轮询不能取消后台半帧读取。证书profile、标准TLS首次登记/正式授权依据报告19、任务35和D010；05探索及D004的自定义密码协议部分已作废。mini backend复用DirectListener。
Onexus不需要读取设备私钥；stun提供 encode_binding_request(transaction_id:[u8;12])->Vec<u8>、encode_binding_success(transaction_id,SocketAddr)->Vec<u8>、decode_binding_success(packet,expected_id)->Result<SocketAddr>。如果命名必须变更写实现报告，主代理集成。

## 依赖锁定与CI
三仓serde统一1.0.229、serde_json1.0.154。Oreach engine / Onexus 的Ornova来源为git=https://github.com/chenming0v0/Chenova-Ornova，集成时主代理固定审核commit rev，并提交云端生成的Cargo.lock；正式发布不能使用浮动branch依赖。工作流禁止自动向任何分支推送。
每个 workflow 触发 push:[dev,main]、pull_request:[main]、workflow_dispatch；branch-policy job对PR验证head=dev且同仓。构建upload-artifact必须 if-no-files-found:error。
所有工作流将 dist/（真实二进制、SHA256SUMS、构建元信息）上传；主代理发布Release。build版本固定0.1.0-control2.1；jpackage版本必须为0.1.0，产品中展示完整版本。

## 当前文件owner
- 35：Ornova全仓及Oreach engine core/mini/ffi/根Cargo/engine CI，具体见35-execution-scope；不碰TS目录、UI、后端。
- 40：Oreach app/commonMain、commonTest、app/build.gradle.kts，四导航与线路/身份模型。
- 42：Oreach engine/tunnel、engine/native/tsnet、新tunnel-control2.yml。
- 18：根design-preview及prototype-control2.yml，通过sourceSets复用commonMain。
- 22：Onexus只读审查，结束确认后44接全仓后端修复与T6迁移。
- 36：上游媒体规划与37系列实施任务，完成后按文件拆分owner。
- 主代理：根文档/交付脚本、Git/CI/Issues编排、未被owner占用的平台打包文件。不能覆盖运行中代理文件。
