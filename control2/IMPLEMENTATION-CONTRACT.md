# 实现契约（对照组锁定，所有实现代理先读）

## 工作边界
四仓 dev2，主代理统一 Git/Issues/合并。禁止切分支/提交/推送/调用子代理；不能改他人文件。源码写 UTF-8/LF。应用与 Rust 编译只在 GitHub Actions，本地只准静态检查和编排。当前根目录 C:/Users/HEI/Desktop/MoFo-Remote(2)。首版版本 v0.1.0-control2.1，展示 0.1.0-control2.1。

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
生成 Kotlin 包统一 io.github.chenming0v0.oreach.ffi；desktop与android配置分开文件 engine/ffi/uniffi-desktop.toml、uniffi-android.toml，android=true 仅Android。
```rust
#[derive(uniffi::Object)] pub struct Engine { ... }
#[uniffi::constructor] pub fn new(identity_pkcs8: Option<String>) -> Result<Arc<Self>, EngineError>;
pub fn request(&self, operation: String, payload: String) -> Result<String, EngineError>;
pub fn shutdown(&self);
```
Kotlin 生成类 Engine(identityPkcs8: String?)、request(operation,payload)、shutdown()。平台第一次使用前初始化安全存储，读取 identity-pkcs8，创建 Engine；无身份则 request("export_identity","{}") 获取 {"pkcs8_pem":"..."} 后仅交给 SecretStore 保存。不要输出身份原文到日志或测试产物。

操作统一：
- info {} → {version,protocol,device_id,public_key,capabilities:{direct_udp,stun,backend_api,tailscale,media_host,media_client},status}
- listen {bind_addr:"0.0.0.0:0",advertise_addr?:"192.168.1.2"} → {invite,expires_at,address,status:"listening"}，启动有限生命周期监听并生成邀请。
- connect {invite:"ornova://..."} → {session_id,peer_device_id,transport:"ornova-udp",status:"connected"}，必须握手确认才返回。
- probe {message:"hello"} → {message:"hello",rtt_ms:number}，必须真实密文往返。
- status {} → {status,error?:...,peer_device_id?:...}。
- disconnect {} → {status:"idle"}，关闭连接/监听资源。
- export_identity {} → {pkcs8_pem}，仅本地安全存储路径可调用。
- backend {url,certificate_pem?:...,fingerprint?:...,method,path,body?:object,token?:string} → HTTP响应JSON；HTTPS-only、禁重定向、CA验证或明确pin，仅允许 /v0 路径。若尚未实现返回明确 unsupported，不能伪造。
错误稳定包含 invalid_input, identity_changed, invitation_expired, timeout, unavailable, unsupported, io。协议DATA帧上限512字节，其中诊断kind与nonce占17字节，用户诊断文本上限495 UTF-8字节。

## Ornova 最小跨仓 Rust API（协议代理 owner）
crate package ornova，目录 impl，edition2021；根workspace。模块细分 identity,wire,crypto,handshake,stun,transport。公共导出在 lib.rs。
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
允许为生命周期补充 close/cancel 和 Identity 显式 Clone（不能打印秘密）。核心同步网络接口配合有界timeout方便Rust引擎worker；握手详规参照05探索报告、D004。mini backend复用DirectListener，不能另外实现不兼容HTTPS协议替代Ornova。
Onexus不需要读取设备私钥；stun提供 encode_binding_request(transaction_id:[u8;12])->Vec<u8>、encode_binding_success(transaction_id,SocketAddr)->Vec<u8>、decode_binding_success(packet,expected_id)->Result<SocketAddr>。如果命名必须变更写实现报告，主代理集成。

## 依赖锁定与CI
实现阶段 Oreach engine / Onexus Cargo 中 ornova 使用 git=https://github.com/chenming0v0/Chenova-Ornova，branch=dev2；集成后主代理替换为审核 commit rev，并提交云端生成的Cargo.lock。工作流禁止自动向任何分支推送。
每个 workflow 触发 push:[dev2,main2]、pull_request:[main2]、workflow_dispatch；branch-policy job对PR验证head=dev2且同仓。构建upload-artifact必须 if-no-files-found:error。
所有工作流将 dist/（真实二进制、SHA256SUMS、构建元信息）上传；主代理发布Release。build版本固定0.1.0-control2.1；jpackage版本必须为0.1.0，产品中展示完整版本。

## 文件owner
协议代理独占 Chenova-Ornova（除主代理 .gitattributes）。引擎代理独占 Oreach/engine、rust-toolchain.toml、.github/workflows/engine-control2.yml。UI代理独占根Gradle/Wrapper、app/build.gradle.kts、app/src/commonMain、commonTest。Android代理独占androidApp、app/src/androidMain、android-control2.yml和scripts/verify_android_apk.py。Windows代理独占desktopApp、app/src/desktopMain、windows-control2.yml和scripts/windows-*。后端代理分CF和Rust两块，之后派发。OpenAPI由契约规划定稿，不另维护对接文档。
