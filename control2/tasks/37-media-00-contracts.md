# 37-media-00：冻结公共媒体合同与最终装配

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。阅读 `control2/reports/36-media-integration-plan.md`全文及PLAN、DECISIONS D007/D008，再重读既有引擎/平台入口。本任务负责公共接口和集成，不替其他角色写媒体实现。不得访问其他组、联系其他代理、再派代理、Git写入或本地编译；全部需编译验证由主代理在GitHub Actions执行。

## 先决决定

主代理记录采用“一个Oreach入口，Windows host内部受控Sunshine子进程”。固定客户端common-c b618ef257573b49d779ed8bf47ff1f46deca7154与报告中的上游组合。先冻结本任务接口，再给其他任务实现；最后回到本任务完成注册和UI装配。35标准QUIC任务是媒体跨网依赖，不能继续扩建已撤销H1–H4。

## 唯一可写范围

以下相对Oreach根：

- `contracts/media-v1.md`、`engine/media-api/Cargo.toml`、`engine/media-api/src/{lib.rs,types.rs,backend.rs}`。
- `engine/native/include/oreach_media_v1.h`、`engine/native/CMakeLists.txt`：仅公共ABI和子目标注册表；顶层工程接入由07消费。
- 既有`engine/core/src/media.rs`作为模块入口（不另建`media/mod.rs`）以及新增`engine/core/src/media/{manager.rs,operations.rs,events.rs,registry.rs}`；`engine/core/src/{lib.rs,session.rs,lifecycle.rs}`仅媒体装配。35修改尚在进行时由主代理按最终接口顺序整合，不抢写。
- `engine/ffi/src/{lib.rs,media.rs}`、`engine/ffi/src/platform/{mod.rs,registry.rs,windows.rs,android_jni.rs}`；UniFFI配置若需要更改也归本任务。
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/EnginePort.kt`及`media/{MediaModels.kt,MediaStore.kt,MediaPlatformUi.kt,MediaScreen.kt}`；既有App/会话页面仅注入媒体入口。
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/{Main.kt,DesktopWindow.kt,DesktopEnginePort.kt}`及`media/MediaWiring.kt`。
- `androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/{MainActivity.kt,OreachApplication.kt,NativeEnginePort.kt}`、`service/{SessionService.kt,SessionController.kt}`及`media/MediaWiring.kt`；`androidApp/src/main/AndroidManifest.xml`仅汇总05/06所需声明。
- `engine/core/tests/media_lifecycle.rs`、`app/src/commonTest/kotlin/io/github/chenming0v0/oreach/media/`。

不修改任何顶层Cargo/Gradle/workflow/依赖锁（07），不改平台media/client、media/host目录（03–06），不改Ornova（35）、tunnel（08）、virtual-display（09）。

## 必须交付的合同

1. 按报告§4定义MediaSessionId、SurfaceId、CaptureId、SessionLease、MediaOffer、RouteLease、LocalGameStreamEndpoint、StreamOptions、HostOptions、InputEvent、MediaEvent、MediaError、PairingPin。生成一个schema_version=1的JSON契约；不要让每个实现自行拼另一套字段。
2. HostBackend `prepare/submit_pairing_pin/stop`；ClientBackend `start/input/stop`；GameStreamRoute `open/close`；平台解码/音频callbacks与C ABI分开。C结构带abi_version/struct_size；统一opaque handle、调用方缓冲、所有权和线程约束。
3. 既有`Engine::request`新增 `media.capabilities/host.prepare/client.start/pair/input/snapshot/events/cancel/stop`，完整请求与响应示例入contracts；异步操作立即返回operation_id。现有diagnostic行为保持可用，其Connected不能映射成媒体Streaming。
4. 生命周期不持有全局锁等待LiStartConnection/录屏授权；Android Mutex与Windows synchronized仅保护实例取用/关闭状态。停止在连接中也能触达LiInterruptConnection。上游回调只投递事件，不能重入stop/销毁自身。
5. 平台registry只接受本进程登记对象，Engine可通过UniFFI导出一个本地platform_token供JNI注册查表；不能接受远端传入native指针。Windows HWND验证所属进程；Android Surface/桥对象GlobalRef与ANativeWindow分别引用/释放。统一注册到`oreach_engine`，JNI辅助函数留在ffi边界。
6. 内部高频帧不经过JSON/UniFFI；媒体输入可小批量经过request，移动合并、键按钮不能丢抬起；SecretStore继续负责DPAPI/Keystore。GameStream私钥和配对证书与Ornova身份、服务器pin分开key namespace。
7. cap分host/client、编译具备/当前权限、具体input/audio/display能力。FirstFramePresented只接平台呈现回调，input accepted只表入队。停止必须等待资源终结后发布Closed；单进程client max_sessions=1。
8. 35交付认证session后才发SessionLease，分配一个媒体控制流及数据route；generation标识关闭后失效。诊断读取和媒体读取各有通道所有者，禁止竞争同一recv。35 API未到位时给主代理精确方法需求，不实现自制安全替身。
9. 冻结报告§5的pair.prepare/armed/completed/cancel业务消息、attempt_id与SessionLease/generation关联。01收到armed才发getservercert；03用无换行stdin提示，06用上游pending pairing_id；PIN提交和上游完成等待不阻塞cancel。每host只允许一个待配对attempt，取消后的PIN不能进入下一轮。
10. common媒体页：角色选择、配对/权限进度、视频视图槽、输入能力提示、停止按钮、真实统计。平台授权来自可见用户操作；未同意采集不发布host ready。Android系统授权/无障碍设置及返回值交给06，客户端Surface交给05。

## 实施顺序

先核对diff/行尾→写contracts、types、ABI及ownership清单→交主代理冻结→实现MediaManager/状态与registry→消费01/02/03/04注册Windows闭环→接05/06→接08/09→完成共用UI。每轮检查是否只改本任务范围，禁止为了编译临时返回成功的后端。

## 云端验证与完成条件

07在CI运行 `cargo test --manifest-path engine/Cargo.toml -p oreach-core --test media_lifecycle`及common媒体状态测试。测试使用可控的后台操作验证start→cancel→Closed、旧generation拒绝、停止后不能再呈现、第二client返回busy；另外通过真实原生回调验证一个媒体会话，不能全靠mock认领集成。

最终与07验收四方向：每次收到远端实际画面、输入改变远端测试窗口、断开后资源释放、同应用切换角色重连。提交给主代理：公共合同、装配文件清单、FFI生成说明、真实运行证据位置和剩余明确阻塞。仅报告现实会发生且影响本任务的缺陷。
