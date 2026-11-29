# 75：Android可信媒体装配与共享入口

## 交付状态

2026-11-29。Android真实FFI装配、71共享MediaPlatformPort/MediaContent、系统权限和云端正式控制面harness已实现，静态解析与格式检查通过。**本轮没有Rust/Kotlin类型编译、JNI链接或设备运行结果；首帧、声音和输入闭环等待主集成方统一云端验收。** 当前ffi manifest缺Android直接依赖，精确补丁见下文。

工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；以下实现路径以 `Chenova-Oreach/` 为前缀。相对任务75基线，新增/修改35个文件，删除旧独立AndroidMediaPanel，另更新本报告，共37项。修改的Rust/Kotlin文件最大280行。

## 实施前方案与基线

完整读取任务75、CLOUD-ONLY、UI-REQUIREMENTS、报告55/56/58/65/67/71、Android app README及host integration，核对真实core批准引用、单次RouteTransport、manager、平台registry、Android后端/Java桥、71共享port与67生命周期。收尾只读对照73的实际MTU实现及报告。

1. 独立android_assembly及android_media_*可信导出，核对同Engine批准引用、profile/route/session/peer/role/generation/grant，领取唯一RouteTransport，装配真实AndroidHostBackend、MoonlightClient、AndroidSinkFactory、GameStreamProxy、HostHooks与Keystore回调。
2. 装配层绑定实际HostPrepare上下文，以真实Projection桥探测编码能力解决首次prepare前capabilities不可用的循环依赖；isAuthorized直接校验活引用、lease、平台token和上下文。
3. Application级port接71 OreachApp/MediaContent；authorization出现即挂载Surface；取消与start独立，busy保留所有者，权限回调绑定会话。API34+保持真实仅观看。
4. harness改为正式共享申请/审批及可信平台入口，保留PixelCopy动态nonce、按钮/文本回传、真实音频观察与失败证据，补权限取消、重复消费及旧授权核验。
5. 本机仅编辑、静态解析、格式和hash；Cargo补丁交主集成方，所有应用验证云端执行。

修改前独占范围git diff --check通过；既有目标文件UTF-8/LF，无CRLF。251个文件基线在 `C:/Users/HEI/.fastctx/world/conversations/codex-496506ea/scratch/baseline75.json`。所有shell通过fastctx/on hei1491；未Git写入、未联系或派遣代理，未在本机安装/启动/调试应用、媒体程序、模拟器或runner，未执行编译或测试runner。

## 实际装配与授权

- `lib.rs`仅增加Android模块、Engine所属AndroidAssembly槽位、初始化和shutdown接线。继续使用已有同一PlatformRegistry、随机PlatformToken和MediaManager，不建立第二份registry或管理器。
- 可信初始化仅由Application的MediaBindings调用，媒体DSO路径来自本APK ClassLoader，私有目录为noBackupFilesDir/media-v1。保持APK zip路径；不canonicalize、不复制媒体DSO。沿67加载顺序host→client JNI→oreach_engine→registry shim。
- `AndroidMediaRouteBinding`是匹配材料，不能创建授权。Binding读取同Engine `AuthenticatedSessionRef`，检查validate、grant、route、session、peer device/public key，再核对同Engine状态里的profile、role、generation、协议/传输和media_authorized，最后重新validate。core未公开profile/role getter，所以这些补充字段来自同Engine生成的状态，授权根始终为活引用与lease。
- `begin`只调用一次 `engine.take_media_transport(route_id)`，不重新邀请、不再次authorize。领取后立即保留Job及lease/cancel，线程创建或装配失败仍保留编号供release。
- client先等待同manager的真实received_offer并验证lease，再取唯一incoming，使用 `GameStreamProxy::new_quic_readers` 交接acceptor/datagrams。host取得其唯一incoming后Ready，即可进入系统录屏授权；不等待host.prepare后的offer。
- MTU使用真实max_datagram_size和73标准PMTU，视频开销64、音频/控制保守1400、请求视频packet_size1024。探测不足原样返回mtu_unsupported；不缩小声明规避实际大包。
- MoonlightClient接manager.pairing_control、真实NativeLibrary及AndroidSinkFactory；factory借同Engine registry pin。host接AndroidHostBackend与实际HostHooks：route/context/endpoint一致性、attempt绑定、Sunshine PairingVerified与可信Completed双向关联；停止清空状态，旧attempt不能污染新会话。
- Keystore callback按 `profile/<base64url(profile_id)>/gamestream/v1/...` 隔离client秘密，host证书/配对state在应用私有media-v1/host。没有日志输出PIN/私钥。
- host开始时先读取真实登记CaptureId的 `HostCaptureBridge.capabilitiesForPreparation()`，枚举本机H264 Surface encoder、720p30/Baseline及权限。native prepare仍实际configure/start编码器和VirtualDisplay、监听GameStream端口后才Ready。
- `android_media_is_authorized`完全不读取JSON或快照，逐次验证平台token、Job未取消/释放、活引用、lease和实际HostPrepare的media/session/generation，且要求同一lease Arc。登记Projection之前仅允许尚未绑定上下文的0/0；绑定后只接受准确media/generation。

## 共享入口与生命周期

MainActivity向71 OreachApp注入AndroidMediaPort和AndroidMediaContent，正式设备、线路、审批和首帧状态沿共享实现。删除旧独立邀请面板及PendingAndroidMediaIntegration。71目前只为client调用mediaContent，host录屏权限控件固定放在共享页面上方，继续消费同一个已批准会话。

Surface按authorization挂载，不等target；ClientSurfaceOwner固定每个视图的批准，旧视图迟到失败不能关闭新会话，登记/注销使用短锁防止回收期间新增Surface；Application MediaCoordinator等待Surface后start返回真实OperationAccepted。共享层从同manager的事件/快照显示首帧，host仅显示HostActive。API34+无法可靠证明捕获坐标对应全屏，真实输入能力保持false；API24–31仅同比例，API32–33使用全屏映射。无障碍需用户在系统设置启用。

interrupt不取得start/cleanup等待锁：Kotlin立即标取消并完成启动deferred，Rust条件变量唤醒offer/探测等待并取消真实MediaSession，manager并发撤销。disconnect由共享层或离屏任务同时触发；关闭引擎沿67先disconnect再等待进行中的调用，避免握手占住取消路径。

回收等待有明确边界：Rust对start交接用try_lock，忙时返回busy；轮询Closed与路由线程退出最多5秒，每10–20ms复查，只有已结束线程才join；随后关闭代理dispatcher。Kotlin等待20秒并保留失败状态。只有stop/Closed/join成功后才销毁系统资源、注销平台对象、释放Engine租约；busy期间port拒绝新owner，显示当前资源仍被占用。

权限窗口的callbacks在发起时固定会话serial，音频权限等待后再核对原MediaAuthorization；取消/旧session迟到结果不能作用于新会话。ProjectionConsent保留真实inFlight到系统返回，取消只清除pending owner，不复用旧Intent。MediaProjection只消费一次；停止时同步完成主线程服务收尾后才返回，避免立即重启碰到旧consumed状态。Activity清理由共享DisposableEffect统一投递Application scope；旧离屏任务检查owner revision。输入失焦/关闭/停止沿mapper/manager发送ReleaseAll，队列消费及失败回调核对media/generation。

运行时音量、全屏、PIN展示保持不可用/空值，因为当前平台接口未提供这些实际操作；配对本身由真实控制流自动执行。

## 精确导出接口

新增类型在 `engine/ffi/src/android_assembly/api.rs`：

```rust
pub struct AndroidMediaRouteBinding {
    pub profile_id: String,
    pub route_id: String,
    pub session_id: String,
    pub peer_device_id: String,
    pub peer_public_key: String,
    pub role: PlatformMediaRole,
    pub generation: u64,
    pub grant: String,
}
// 独立 #[uniffi::export] impl Engine
pub fn configure_platform_android(&self, native_directory: String,
    private_directory: String, secrets: Box<dyn PlatformMediaSecrets>) -> Result<(), EngineError>;
pub fn android_media_take_route(self: Arc<Self>, binding: AndroidMediaRouteBinding) -> Result<u64, EngineError>;
pub fn android_media_status(&self, authorization_id: u64) -> Result<MediaAuthorizationView, EngineError>;
pub fn android_media_start(&self, authorization_id: u64, options: String,
    surface_id: Option<u64>) -> Result<String, EngineError>;
pub fn android_media_interrupt(&self, authorization_id: u64) -> Result<(), EngineError>;
pub fn android_media_release(&self, authorization_id: u64) -> Result<(), EngineError>;
pub fn android_media_is_authorized(&self, authorization_id: u64, media_id: u64,
    generation: u64, platform_token: u64) -> bool;
```

Kotlin对应configurePlatformAndroid/androidMediaTakeRoute/androidMediaStatus/androidMediaStart/androidMediaInterrupt/androidMediaRelease/androidMediaIsAuthorized，u64为ULong，复用现有PlatformMediaRole、PlatformMediaSecrets、MediaAuthorizationView。普通request没有新增路径/指针注册操作。

新增私有JNI调用为HostCaptureBridge.capabilitiesForPreparation `()Ljava/lang/String;`，现有R8 public保留规则覆盖它。平台registry新增crate级validate_token/capture_capabilities；公共七符号、冻结C头、45 DTO及71 MediaPlatformPort接口均未改变。原assembly公共方法仍由其owner维护；Android实际调用本轮独立入口，不依赖修改assembly/api.rs。

## 主集成方manifest补丁

本轮未写Cargo或lock。请在 `Chenova-Oreach/engine/ffi/Cargo.toml` 已有Android target dependencies表中保留jni并增加：

```toml
[target.'cfg(target_os = "android")'.dependencies]
jni = "=0.21.1" # 已有条目，保留
base64.workspace = true
oreach-media-client = { path = "../media-client" }
oreach-media-transport = { path = "../media-transport" }
oreach-android-media = { path = "../client/android" }
oreach-host-android = { path = "../host/android" }
tokio = { workspace = true, features = ["sync"] }
```

不要复制出第二张同名表。当前root workspace已登记对应members；主集成方在云端重新解析Cargo.lock，按当前workspace固定版本构建并重新生成UniFFI。build.rs还要求 `OREACH_ANDROID_HOST_LIB_DIR` 指向同ABI真实liboreach_android_host.so目录。

本轮没有修改engine/client/android/java或engine/host/android/java：基线中6个client Java、4个host Java文件SHA256全部相同。没有固定来源Java hash待更新。新增Kotlin探测器和FFI入口不要求改公共source锁；如主构建记录应用材料清单，取本轮changes75/static75中的实际hash。

## 精确变更文件

以下全部相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/`，花括号逐项展开为实际文件：

- `engine/ffi/src/lib.rs`。
- `engine/ffi/src/android_assembly/{mod,api,binding,job,runtime,lifecycle,host,secrets}.rs`。
- `engine/ffi/src/platform/{android,registry}.rs`。
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/{MainActivity,OreachApplication}.kt`。
- 同一android根的 `media/{AndroidCaptureControls,AndroidMediaContent,AndroidMediaPort,ClientSurfaceOwner,MediaBindings,MediaCoordinator,MediaState}.kt`。
- 同一android根的 `media/host/{CapturePreparation,HostCaptureBridge,ProjectionConsent,ProjectionService}.kt`。
- 删除同一android根的 `media/AndroidMediaPanel.kt`，其独立邀请入口由共享正式流程取代。
- `androidApp/src/debug/AndroidManifest.xml`。
- `androidApp/src/debug/kotlin/io/github/chenming0v0/oreach/android/media/CloudMediaRouteActivity.kt`。
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/app/{CloudControlProfile,CloudMediaUi,MediaClientUserPathTest,MediaPeerFaultPathTest,ProductionHostDeviceHarness}.kt`。
- `androidApp/src/androidTest/kotlin/io/github/chenming0v0/oreach/android/media/host/HostSystemTests.kt`。
- `tests/media/app/android/{README.md,check_static.py,cloud_pair.py}`。
- 本报告 `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/75-android-trusted-media-route.md`。

未写assembly/**、trusted.rs、core/**、shared app/**、media-client/**、Cargo/锁、scripts/media/**、native C++或workflow。基线比较观察到这些范围内部分文件被并行任务更新，列在changes75的concurrent_protected_changes；没有回退或覆盖这些更新。media-client基线15个文件及冻结合同/ABI哈希保持相同。

## 云端harness与验证命令

harness使用真实HTTPS登录填入共享账号存储，通过生产四导航进行查询线路、请求和明确批准；随后使用生产Android port。debug Activity只指定双AVD固定bind/advertise地址，没有伪造授权或媒体后端。两端核对profile、实际peer公钥和角色。所有脚本强制GITHUB_ACTIONS=true且RUNNER_ENVIRONMENT=github-hosted。

保留30秒PixelCopy动态nonce和递增帧号、正式mapper经GameStream改变host按钮/文本并出现在返回视频、真实AudioTrack播放头和host系统音频采集统计。失败也采集JUnit、两端logcat/录像、窗口层级、PixelCopy、host观察、停止/授权边界与SHA256。

新增实际云端场景：重复领取同route/重复start拒绝；正确host上下文通过而错误token/generation拒绝；系统录屏弹窗打开时interrupt在2秒内返回，停止后再同意仍不创建CaptureId；旧session route/start拒绝。保留真实拒绝、重启新CaptureId、旋转、API34重复token、无障碍丢失、受保护内容及仅观看用例。

在Chenova-Oreach根、真正云端，先应用上文manifest条目并更新lock：

```bash
OREACH_ANDROID_HOST_LIB_DIR="$NATIVE_STAGING/x86_64" \
  cargo check --locked --manifest-path engine/Cargo.toml -p oreach-ffi --target x86_64-linux-android
OREACH_ANDROID_HOST_LIB_DIR="$NATIVE_STAGING/arm64-v8a" \
  cargo check --locked --manifest-path engine/Cargo.toml -p oreach-ffi --target aarch64-linux-android

ABI=x86_64 NATIVE_STAGING="$RUNNER_TEMP/native-staging" \
BINDGEN="$GITHUB_WORKSPACE/engine/target/release/oreach-bindgen" \
MEDIA_TEST_JNI="$RUNNER_TEMP/media-test-jni" \
  bash tests/media/app/android/cloud_build_check.sh

export OREACH_MEDIA_TEST_PASSWORD
python3 tests/media/app/android/cloud_pair.py \
  --host emulator-5554 --client emulator-5556 --advertise-ip 10.0.2.2 \
  --control-url https://10.0.2.2:8443 --control-pin "$CONTROL_PIN" --control-user "$CONTROL_USER" \
  --app-apk androidApp/build/outputs/apk/debug/androidApp-debug.apk \
  --test-apk androidApp/build/outputs/apk/androidTest/debug/androidApp-debug-androidTest.apk \
  --case realThirtySecondCaptureAndInputThenRestart
```

主构建需先产出所有真实DSO与55测试JNI，设置NDK链接器。控制面需云端预建临时账号、证书SAN与地址一致，并可从两AVD访问。脚本默认host/client UDP48751/48752，10.0.2.2模式分别添加/最终移除AVD重定向。API34+运行realThirtySecondViewOnly并加--view-only；API29+以--audio另跑系统声音。全部case和完整前置条件见更新后的tests/media/app/android/README.md。

尚待云端证明：两ABI类型/链接、实际UniFFI/JNI/R8、同一DSO/registry、16KB ELF与ZIP、真实系统授权和前台服务、标准1500网络首帧/30秒持续呈现、输入及音频、取消延迟与资源回收、Windows↔Android和arm64真机。API34+输入仍属仅观看边界，未计为完成。

## 已执行静态证据

本机没有编译或执行应用/测试runner。实际完成：

- `python -B tests/media/app/android/check_static.py --dependency-path C:/Users/HEI/.fastctx/world/conversations/codex-86d77c9e/scratch/static-deps --output C:/Users/HEI/.fastctx/world/conversations/codex-496506ea/scratch/static75.json`：86个文件、69棵Kotlin/Java/C++/Rust语法树，ERROR/缺失节点0；Python AST、XML、UTF-8/LF、无BOM/尾随空白/末尾换行通过。新增未跟踪文件也计入。
- rustfmt `--edition 2021 --config skip_children=true --check`：android_assembly全部模块、lib.rs、platform/android.rs及registry.rs通过；不会递归改assembly。
- `bash -n tests/media/app/android/cloud_build_check.sh androidApp/ci/run-smoke.sh` 通过。
- 独占范围只读 `git diff --check` 通过。
- 七个Android导出、唯一take_media_transport、真实offer/new_quic_readers、isAuthorized无JSON、无PendingAndroidMediaIntegration等静态接线检查通过。
- 冻结 `contracts/media-v1.md` SHA256：`8e2fd9c68c70576ffe6b7ae3fa99f59a6b525702db1432df73e3a2834dc2a3a7`。
- 冻结 `engine/native/include/oreach_media_v1.h` SHA256：`9c8756f1ac35ad92ec86fe9a4f8ddbd4b61fecc7c774e5ab150ff4ed33e30885`。

证据目录 `C:/Users/HEI/.fastctx/world/conversations/codex-496506ea/scratch/`：baseline75.json、static75.json、changes75.json。static75明确记录compiled=false/device_run=false；当前SHA256为 `a2985bb29bc5ff51a44517aeab3cbc4b09605cc60959e4765ee052abd42d4398`。changes75保存完整路径、交付文件hash、删除清单及并行变动观察。源码静态完成与云端运行通过分别记录，不将旧任务结果算成本轮通过。
