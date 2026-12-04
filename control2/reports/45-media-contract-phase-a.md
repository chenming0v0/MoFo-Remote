# 45：媒体公共合同第一阶段交接

日期：2026-11-29。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 交付结论

已在任务45独占范围实现并冻结 schema_version=1 的公共媒体合同：Rust DTO/验证方法、object-safe boxed future traits、JSON Schema与完整请求响应样例、原生C/Rust布局和函数/回调声明、所有权/线程/取消/平台注册规则。可供37-01/02/03/04/05/06按接口直接实现。

本轮完成的是合同阶段；core/ffi管理器装配和原生后端函数体留给其指定owner。所有编译与运行验证交云端。未执行本机Cargo/Rust/C/C++/Gradle/CMake编译，未执行Git写入，未派发或联系代理，未访问不带(2)的另一组。

## 精确产物

路径均相对本工作根：

- `Chenova-Oreach/contracts/media-v1.md`：冻结规范，包含六通道、配对、全部media.*操作、输入映射、C调用顺序、错误语义、平台注册与停止顺序。
- `Chenova-Oreach/engine/media-api/Cargo.toml`：`oreach-media-api` crate，Rust 1.100.1/edition2021，serde=1.0.229、zeroize=1.8.2，开发测试serde_json=1.0.154；没有平台/网络/runtime依赖。
- `engine/media-api/src/lib.rs`：公开导出、大小限制和SCHEMA_JSON。
- `engine/media-api/src/{types,capabilities,input,pairing,events,requests}.rs`：生成的DTO。
- `engine/media-api/src/backend.rs`：HostBackend、ClientBackend、GameStreamRoute、PairingControl、VideoSink、AudioSink、安全存储、认证/route运行时租约、取消及事件接口。
- `engine/media-api/src/{validation,checks}.rs`：版本/PIN/loopback/端口/流参数/输入验证，以及认证上下文、配对attempt、路由绑定、能力交集验证。
- `engine/media-api/src/native.rs`与`engine/native/include/oreach_media_v1.h`：同源生成的16个ABI结构、34个函数声明和对应回调。每个结构具有size/align/全部字段offset静态断言。
- `engine/media-api/schema/media-v1.schema.json`：Draft2020-12；通过`#/$defs/<类型名>`消费。
- `engine/media-api/schema/examples.json`：38个完整样例；包含9个media.*操作的请求/响应、pair.prepare/armed/completed/cancel、原生配置、快照和事件。
- `engine/media-api/tools/{generate_models,generate_abi,check_contract}.py`：同源生成/漂移检查及纯Python静态验证。
- `engine/media-api/tests/contract.rs`：云端Rust样例往返、非法输入、端口、lease撤销、旧attempt/generation、trait-object检查。
- `engine/media-api/tests/abi_smoke.{c,cpp}`：云端C11/C++17 include/静态布局验证入口。

除以上22个Oreach文件及本报告外，没有写入项目文件。临时依赖、样例生成脚本和语法检查脚本只放fastctx会话scratch。初始目标文件均不存在；读取过的既有engine文件为LF，新文件全部UTF-8/LF，无BOM/尾随空白。

## 消费者接入方法

所有后端先阅读`contracts/media-v1.md`；业务类型与原生repr(C)结构分开使用，不能将普通Rust DTO当C内存布局。

| owner | 精确消费入口与实现 |
|---|---|
| 37-01 | 依赖oreach-media-api；实现ClientBackend及`oreach_media_client_{create,configure,pair,list_apps,launch,start,input,interrupt,request_idr,stop,destroy}_v1`。NativeClientConfiguration/NativePairRequest/NativeLaunchRequest直接按schema解码。注入PairingControl和PairingSecretStore，使用04/05提供的sink表，保持单common-c活跃实例。 |
| 37-02 | 实现GameStreamRoute/RouteResource；open消费SessionLease+RouteOpenRequest，返回Arc<RouteLease>。使用ChannelPorts::from_base与LocalGameStreamEndpoint::validate。独占认证session的数据报分发，固定六路、同B、10字节UDP头，TCP头为schema_version/media_id/generation/channel。 |
| 37-03 | 实现HostBackend：prepare/arm_pairing/submit_pairing_pin/cancel_pairing/interrupt/stop；Windows host继续受控Sunshine子进程。arm先装stdout监听即返回，不能等getservercert才armed。 |
| 37-04 | 实现`oreach_media_windows_sinks_{capabilities,create,destroy}_v1`及VideoSink/AudioSink回调表。只由真实SDL/D3D呈现发FRAME_PRESENTED，cleanup等待线程/回调结束。 |
| 37-05 | 实现`oreach_media_android_sinks_{capabilities,create,destroy}_v1`。使用registry pin持有Surface引用；完整AU回调内复制，OnFrameRenderedListener关联PTS与frame_index，AudioTrack播放头上报实际音频。 |
| 37-06 | 实现HostBackend及android_host_* ABI，NativeHostPrepare包含本机private_state_dir和capture binding；pending pairing_id关联attempt、取消可与pin后台等待并发。 |
| 后续集成owner | 认证session登记表创建SessionLease/LeaseGuard；平台registry、operation/event/snapshot、UniFFI错误转换、manager和UI装配；本地PlatformToken getter提供壳登记令牌。 |
| 构建owner | 将media-api加入workspace及消费者path依赖，接native子目标与平台库加载。Windows各DLL仅导出自己实现的符号；公共头不把全部声明强制dllexport。 |

例如消费者位于`engine/media-client`，依赖为`oreach-media-api = { path = "../media-api" }`；位于`engine/client/windows`或`engine/host/windows`时为`../../media-api`。异步实现返回`Box::pin(async move { ... })`，不强依赖async_trait或Tokio。

## 必须沿用的冻结细节

1. SessionLease不实现Deserialize，公开LeaseDescriptor只是信息；每次敏感操作调用guard验证授权/世代。35仍需提供真实认证session、撤销通知、独占媒体控制流和QUIC数据平面接口，不能用DTO冒充授权。
2. 本机MediaSessionId与WireMediaId分离；offer/pair/route头的media_id使用host分配的共享ID，本机request使用管理器本机ID。共享ID在同session内不复用；UDP头没有额外generation，依赖session+wire ID映射失效。
3. 首次配对前applist可能尚不可读；初始offer.app.app_id允许null，app_name来自host实际配置。上游配对后必须按真实applist唯一匹配，发布ApplicationSelected，再launch实际非零ID。禁止猜1。
4. pair.prepare→host arm立即完成→pair.armed→client getservercert→host后台提交PIN→上游密码验证→completed。PIN写入成功不是配对成功。Windows取消stdin等待后重启清理；Android按确切pairing_id取消。
5. 所有media.*请求schema_version=1；成功响应为现有request返回JSON。同步失败继续走EngineError::Failure，code为snake_case，detail保存RequestFailure完整JSON，后续ffi/core不能用当前512字符消息截断逻辑破坏JSON。
6. C ABI仅64位，固定版本/大小，调用方分配buffer，跨模块不free。JSON低频控制，AU/Opus经原生sink。C_ERROR/阶段/上游码有明确映射，IDR_REQUESTED是独立事件，不冒充终结失败。
7. platform registry登记本进程对象；acquire返回pin+借用binding。unregister先失效并驱动stop，持pin时busy，join后release再注销；AndroidGlobalRef/ANativeWindow仅registry释放，Windows壳HWND保留到注销成功。
8. 停止在start中也能触达interrupt；所有回调线程join后才Closed。首次真实呈现才能Streaming；input accepted只表示整批入队。

## 已执行的本机静态验证

全部经`fastctx on hei1491`：

- `generate_models.py --check`：通过，Rust字段表和JSON Schema生成物一致。
- `generate_abi.py --check`：通过，C/Rust结构、回调、函数声明生成物一致。
- `check_contract.py --dependency-path <scratch>/contract-validation-deps`：通过；38份schema样例、16类非法样例拒绝、16个结构的ctypes独立size/align/offset核算、34个函数去重、引用完整性、22个文件LF/BOM/空白检查。
- Python AST：3个工具脚本通过；tree-sitter语法：12个Rust文件、C和C++各2个输入通过。C头仅对去除预处理外壳后的声明做语法检查，未将其宣称为编译通过。
- `git diff --check -- contracts/media-v1.md engine/media-api engine/native/include/oreach_media_v1.h`：通过。新文件由上述Python逐文件额外检查，避免未跟踪文件不进入Git diff的盲区。
- 只读Git状态显示新增目标为contracts/media-v1.md、engine/media-api/、engine/native/include/oreach_media_v1.h。并行工作区的core/ffi/tunnel/UI/工作流改动未触碰。

临时语法验证入口：`C:/Users/HEI/.fastctx/world/conversations/codex-8363d8d0/scratch/check-media-syntax.py`。纯Python依赖使用预编译wheel安装到同scratch的`contract-validation-deps/`；没有触发源码构建。

## 云端编译与运行验证交接

当前未改根Cargo。必须由构建/集成owner先登记workspace，之后才能在GitHub Actions执行以下命令。不要直接在本机尝试Cargo测试，也不要通过加入独立[workspace]绕开主workspace归属。

```bash
python -m pip install jsonschema==4.26.0
python engine/media-api/tools/generate_models.py --check
python engine/media-api/tools/generate_abi.py --check
python engine/media-api/tools/check_contract.py
cargo test --manifest-path engine/Cargo.toml -p oreach-media-api
cargo check --manifest-path engine/Cargo.toml -p oreach-media-api --target x86_64-pc-windows-msvc
cargo check --manifest-path engine/Cargo.toml -p oreach-media-api --target aarch64-linux-android
cargo check --manifest-path engine/Cargo.toml -p oreach-media-api --target x86_64-linux-android
```

每条cross-target命令放在已安装相应Rust target和仓库规定工具链的云端job。native include检查（输出目录由CI创建）：

```bash
cc -std=c11 -Wall -Werror -Iengine/native/include -c engine/media-api/tests/abi_smoke.c -o build/media-abi-c.o
c++ -std=c++17 -Wall -Werror -Iengine/native/include -c engine/media-api/tests/abi_smoke.cpp -o build/media-abi-cpp.o
```

Windows UCRT64用对应gcc/g++；MSVC使用`cl /std:c11 /c /Iengine/native/include engine/media-api/tests/abi_smoke.c`和`cl /std:c++17 /c /Iengine/native/include engine/media-api/tests/abi_smoke.cpp`。Android用NDK28.2.13676358的aarch64/x86_64 API24 clang/clang++执行同样C/C++检查。这些步骤会执行头文件和Rust的真正编译静态断言。

随后01/04/07必须运行UCRT64媒体DLL↔MSVC Rust实际加载/回调harness，覆盖结构版本/大小错误、Buffer不足、SecretStore缺key、start中interrupt、回调完结后释放Surface、第二流busy与重连。Android覆盖arm64/x86_64 JNI/GlobalRef/ANativeWindow销毁顺序。真实四方向画面输入仍按报告36，不以本次类型验证认领媒体已工作。

## 后续写范围与当前前置

- 本次不继续写集成管理器。后续集成按37-00的core/src/media.rs及media/{manager,operations,events,registry}.rs、ffi/src/media.rs和platform registry/JNI/Windows桥、共享UI与平台入口范围另派任务；须先与正在修改core/ffi的任务完成边界交接。
- 37-01/02/03/04/05/06各自实现其任务书指定目录，不修改本次冻结公共类型或另一角色实现。
- 顶层Cargo/CMake/Gradle/workflow归构建owner；任务46本轮范围也未授权改根Cargo，需由主代理明确后续构建接线owner。
- 35的认证session/dispatcher适配、workspace注册、原生符号实现及云端真实编译尚待对应任务交付，是下一阶段前置；本次合同自身静态验证已通过。

## 冻结核对哈希（SHA-256）

- `Chenova-Oreach/contracts/media-v1.md`：`8e2fd9c68c70576ffe6b7ae3fa99f59a6b525702db1432df73e3a2834dc2a3a7`
- `Chenova-Oreach/engine/native/include/oreach_media_v1.h`：`9c8756f1ac35ad92ec86fe9a4f8ddbd4b61fecc7c774e5ab150ff4ed33e30885`
- `Chenova-Oreach/engine/media-api/schema/media-v1.schema.json`：`0126f0d3eb8bde732ccd58d13e6aaf21dfec54caa0bd1ae5ba46bbbc85efe4d1`
- `Chenova-Oreach/engine/media-api/src/backend.rs`：`9ae4fa989070e5080152c8146c27fcc173b6e2a99a14a4c3f8bcde43ccb5cdd9`
