# 51：Moonlight 公共客户端实现交付

任务根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；实现根：`Chenova-Oreach`。本次在01独占目录完成真实客户端源码、固定上游补丁、CMake/Rust封装和云端协议测试入口。静态检查通过；尚无云端编译、真实 Sunshine 执行、平台画面呈现或 OS 输入结果，端到端验收仍需主流程执行。

## 已实现行为

- 直接消费任务45冻结公共头和 Rust 类型，导出全部11个 `oreach_media_client_*_v1` 符号：create、configure、pair、list_apps、launch、start、input、interrupt、request_idr、stop、destroy。每进程只有一个静态 common-c 活动会话；过期句柄、错误顺序和第二会话返回真实错误。
- 配对按认证 `PairingControl` 的 prepare→armed 顺序启动原生 HTTP；保留 Embedded 的盐、AES挑战、签名流程，并补齐固定 Qt 已有的服务器挑战哈希校验。只有验证成功后的服务器 DER 可写入 PairingSecretStore；结果回传 completed/cancel。
- 系统随机源生成 attempt、四位PIN及一次性持久化的本机 unique ID。客户端 PEM/私钥由上游 mkcert 生成并通过安全存储回调保存。身份、配对秘密及 launch key 不进入日志或进程参数。
- curl/OpenSSL 每连接上下文验证完整 DER，先与认证 offer 指纹比对；已有 pin 时 serverinfo 不退回明文。TLS使用 `SSL_VERIFYPEER=1`，以DER身份代替loopback代理地址的DNS匹配，不沿用 Embedded trust-all。
- serverinfo 获取 HTTPS 端口、codec、版本、已运行应用；真实 applist 唯一匹配 offer 的名字和可选ID，发出 ApplicationSelected。launch/resume 与 LiStartConnection 共用 STREAM_CONFIGURATION 和本次 rikey/IV，携带 LiGetLaunchUrlQueryParameters；resume只允许同一个实际运行应用。
- 端点限定 RouteLease 的loopback同base六通道。common-c窄mapper覆盖TCP、ENet控制/RTSP、视频/音频UDP及本地地址探测；不实现第二套RTP、ENet或配对密码协议。
- 逐个复制 DECODE_UNIT 的全部 LENTRY，验证总长，传出完整AU、扩展frame index、PTS、keyframe、色彩；接收和入队时间平移到桥的单调时钟。Opus以压缩包直接送sink。NEED_IDR和平台异步IDR事件均接入上游恢复路径。
- 输入整批校验后进入256事件有界队列，直接使用 LiSend 系列键鼠、文本、触摸接口；触摸依据host feature flag，必要时按公开鼠标能力退回单指鼠标。停止释放已追踪按键、按钮和触摸。
- HTTP multi可被wakeup唤醒；TCP connect和RTSP poll按50ms检查取消；start由独立取消watchdog配合LiInterruptConnection。Rust阻塞调用进入spawn_blocking，并持续检查认证/路由租约。
- Rust注入真实 NativeSinkFactory/unsafe NativeSinkOwner，保持回调、模块、平台owner和registry pin寿命。清理顺序为native stop/join→sink owner close→native destroy；失败保留对象供重试。外部start future被丢弃后后台仍执行清理。
- connectionStarted只表示上游连接阶段。协议侧只发收包统计，不产生FramePresented；平台必须实际解码、呈现后报告对应事件。

## 务实审查与修正

1. 终结回调将connected清零后，stop仍依据upstream_active执行LiStopConnection，避免遗漏线程回收。common-c终结回调线程改为join，发生在cleanupPlatform之前。
2. 保留stop失败的活动状态和Rust owner，不能提前释放回调userdata或假装清理成功。已停止句柄不能重新configure，重连创建新句柄。
3. common-c AudioStream.c真实存在 `decodeAndPlaySample(NULL, 0)` 丢包标记。桥已跳过该标记，避免弱网下误报致命错误；只统计实际Opus包。目前Windows sink拒绝空包，缺包由播放端欠载处理。统一PLC透传需平台owner约定空包与samples_per_frame语义后接入。
4. 错PIN、换证书、错误顺序、busy和取消均使用失败路径；测试没有注册表空实现、固定appId或伪造呈现事件。

## 上游补丁与构建

`0001-embedded-identity-pinning.patch`作用于Embedded的client.c/xml.c/mkcert.c：安全存储身份接入、HTTPS/DER固定、补齐挑战验证、长度与返回值检查、XML清理和launch一致性。原版权与GPL-3.0-or-later正文保留。

`0002-common-c-lifetime-route.patch`作用于common-c的Connection.c、PlatformSockets.c/h、RtspConnection.c、ControlStream.c、VideoStream.c、AudioStream.c：终结线程join、取消等待和目的端口hook。原GPL-3.0-only来源保留。

补丁在两个源码包的共同父目录按 `series` 顺序、`-p1` 应用。`prepare_sources.py`复制46已校验源码后严格重放，拒绝模糊上下文，不修改46原树。CMake直接提取libgamestream三个源文件，不走Embedded顶层构建；桥.c文件按C++17编译，上游C11，C ABI不暴露C++类型。

| 补丁 | SHA256 |
| --- | --- |
| `0001-embedded-identity-pinning.patch` | `0f2694a052536cec6efede90c6044c2e5a3ca4b902d2c99e5835a43e4762b8ee` |
| `0002-common-c-lifetime-route.patch` | `c858cbf783d8b7c4549aac429e6fa6b14756c758d77d13155938d5af545ef291` |

依赖精确来源如下；可下载URL及源码目录映射见 `tests/media/protocol/dependencies.json`。新增nlohmann-json须由46 owner合入共享锁。

| 依赖 | 固定revision | 归档SHA256 | 许可 |
| --- | --- | --- | --- |
| moonlight-common-c | `b618ef257573b49d779ed8bf47ff1f46deca7154` | `fc32098cbffec8a5c8b01c13a434692ef563d177c647e8ca2dd02de39b833ca4` | GPL-3.0-only |
| enet-98dbb897ac | `98dbb897ac4a7208038e0782cddedf89dcf0723a` | `3ae998c53eeaf5a4ff50076174764afa493f3517eb6aab7b1f2f0e29d8c58477` | MIT |
| nanors-a9b1636f9c | `a9b1636f9c98dbfdd0daeaf6982ccd24d1c30f29` | `cb12a4598d5a99f6bcc4633b684fdac7a87c7d627a81d986080840c63fd2db0f` | MIT |
| moonlight-embedded | `33142e58ebd576085a076f4ce24881d20b3c4ef5` | `7f3c9b385f72390c459e04a209d8bbae5ed71e1b22b80dd1044d4405af5a5039` | GPL-3.0-or-later |
| openssl | `c1eeb9406b6142148f267594197d853403d10208` | `4309c87a7ccb6bd73e1f89f73575d21d49ba924d950925bec48821855f372fbc` | Apache-2.0 |
| expat | `4575e52f83e0d6d7bd24939eab8952bbc7bc358f` | `a069e49bc99608dd7791dd5393697c1499e21c002cf43af4449714e76f8e7c53` | MIT |
| curl | `11b991232fbcaa88e2b1faecac224416b0001e35` | `9786d3fba271f407a3edb5586615a502ccce866d357082e7115284ee58b29c0a` | curl |
| nlohmann-json | `9cca280a4d0ccf0c08f47a99aa71d1b0e52f8d03` | `0dbc5e40a01ff142e7e68c03e85247a4dcede2f592d12d3677dee3664d17975a` | MIT |

挑战哈希流程参考固定Moonlight Qt `a85f933ed0bcdefd47e70719a3b8d2f98b840897/app/backend/nvpairingmanager.cpp:349–369`。新增独立桥、Rust调度和测试为AGPL-3.0-only；发布包的第三方许可、对应源码和SBOM由46汇总。

Rust依赖固定为serde1.0.229、serde_json1.0.154、zeroize1.8.2、rand_core0.6.4、libloading0.8.9、tokio1.54.1；oreach-media-api使用相邻路径。build.rs仅声明源码跟踪，不隐式编译本地native。

## 本次实际执行的验证

- 从固定归档副本成功严格重放两份补丁，并核对最终账本与交付补丁SHA256。负例人为改变client.c第一处上下文，applicator明确拒绝。
- check_static.py通过：29个文件UTF-8/LF、无BOM/尾随空白，Python AST、Cargo TOML、11个公共导出符号、11类ctypes ABI布局、19个C/C++/Rust源码语法检查。布局包括Bytes、Buffer、Context、Error、Event、VideoFrame、AudioPacket、VideoSink、AudioSink、Secrets、Events。tree-sitter只检查语法，不执行C预处理、类型检查或链接。
- check_launch_contract.py通过：launch与start共享STREAM_CONFIGURATION/key/IV；签名→挑战哈希→持久化顺序；六类目的网络入口及HTTP/connect/RTSP取消路径。
- 只读git diff --check通过；新增文件另外逐文件检查行尾并计算SHA256。最终29个文件哈希与本报告清单一致。
- 公共contracts/media-v1.md、头文件和schema哈希保持任务45基准。backend.rs观察到其他并行工作只做格式展开（196→258行），公共签名一致；当前哈希为 `426baddf0672acb5cef9f360a420d001b79bcc042d42542813bcbae00ec5cb7d`，45记录为 `9ae4fa989070e5080152c8146c27fcc173b6e2a99a14a4c3f8bcde43ccb5cdd9`。本任务没有写入该文件。

可复现静态命令（路径均相对Chenova-Oreach）：

```bash
python -B tests/media/protocol/prepare_sources.py --sources <46固定源码目录> --output <新源码副本> --json-source <固定json源码目录>
python -B tests/media/protocol/check_static.py --dependency-path <tree-sitter预编译Python包目录> --patched-sources <源码副本> --output <静态证据.json>
python -B tests/media/protocol/check_launch_contract.py --patched-sources <源码副本>
```

语法依赖使用预编译Python wheels：tree-sitter0.25.2、tree-sitter-c0.24.1、tree-sitter-cpp0.23.4、tree-sitter-rust0.24.0。本次静态证据保存在 `C:/Users/HEI/.fastctx/world/conversations/codex-a646c2ba/scratch/static-evidence.json`；可用上述脚本重建。

本次没有执行本机编译、媒体程序、Git写入、代理联系或再派任务。曾调用PATH rustfmt时触发rustup同步1.100.1组件，发现后立即停止；之后直接调用已有1.94 rustfmt整理授权Rust文件，没有执行Cargo构建。

## 云端测试交付与待验状态

| 入口 | 实际验证目标 | 本次状态 |
| --- | --- | --- |
| CMake protocol-c-abi / protocol_client.c | C ABI结构布局、真实create/错误顺序/stop/destroy；文件参数模式可真实pair/launch/start并输出AU | 源码完成，未编译运行 |
| protocol-abi / abi_harness.py | 真实动态库调用、invalid route/state、第二流busy、active destroy、IDR错误顺序、interrupt、stop幂等、名额重用、stale handle | 源码完成，未运行 |
| native_loading.rs | MSVC Rust加载UCRT64媒体DLL，真实create/start错误/interrupt/stop/destroy/stale | 源码完成，未运行 |
| protocol-sunshine / sunshine_harness.py | 真Sunshine错PIN/正确PIN、DER持久化与恢复、真实applist/launch/加密RTSP、H264/Opus、输入入队、IDR、busy、start中cancel、重连、换证拒绝 | 源码完成，未运行 |
| 平台renderer/系统输入E2E | 真画面、声音、首帧事件、输入落到OS | 归04/05和主集成流程执行 |

Sunshine harness只有CI=true才允许运行，需要可捕获桌面、系统音频及ffprobe；无条件即失败。至少要求30个H264 AU和Opus接收，ffprobe解析录制流。两条换证路径分别验证旧offer下TLS拒绝及新offer下已存pin拒绝。取消测试在真实launch后使用停滞RTSP端点。测试sink只复制压缩数据，证据明确presented_frames=0。私有host目录含测试密钥，不进入公开产物。完整构建、执行、产物清单见README。

## 主流程顺序接线事项

1. 根engine/Cargo.toml登记oreach-media-client及共享Cargo锁；本任务未写根workspace。
2. 46锁补nlohmann-json精确依赖；先执行prepare_sources.py再构建CMake目标。46当前按每包根目录应用patch，不能直接套用本任务共同父目录patch路径。
3. 云端构建Windows UCRT64媒体DLL及依赖、用MSVC引擎执行native_loading；Android NDK28.2/API24分别arm64-v8a/x86_64构建并校验16KB段对齐。所有依赖使用对应目标ABI，打包归构建owner。
4. 04/05与registry owner提供NativeSinkFactory/NativeSinkOwner，实现真实surface acquire、sinks create、destroy、release pin；close成功需幂等。注入实际认证PairingControl和安全存储。缺依赖返回错误，不提供成功占位。
5. 管理器停止时先interrupt，再await客户端stop，之后close RouteLease和停止host。合并STATISTICS时保留平台decoded/presented/played计数，不能被协议收包统计的零值覆盖。
6. 在真正云端交互桌面执行真Sunshine回归及平台renderer/OS输入闭环，记录实际呈现证据后才能宣告全链路通过。

## 精确文件清单

以下29项均相对Chenova-Oreach，另有本报告 `control2/reports/51-moonlight-protocol-implementation.md`，合计30个交付文件。表中哈希对应最终静态检查后的内容。

| 文件 | 行数 | SHA256 |
| --- | ---: | --- |
| `engine/media-client/build.rs` | 6 | `cee14d018d0b88101882e715134da339101174aaef7c56220cb715044d9e998c` |
| `engine/media-client/Cargo.toml` | 21 | `8ce9ae6977507d1c1afa05e9a521448dfe7f89464b3d46a5050827f701cefc32` |
| `engine/media-client/CMakeLists.txt` | 57 | `5037a738ac16ad07ce5cb74833f88ab32f14f28a2b3188bdc710c6de56cd5ba6` |
| `engine/media-client/native/bridge.h` | 127 | `ccb0a1285774c9aab04faec349070e6a407275b34d1a225b613dde11d5c38a46` |
| `engine/media-client/native/callbacks.c` | 116 | `9d097ff5678102898aa4824ec8cef28f0732dbb925587c3bf768ddf7bbaadd44` |
| `engine/media-client/native/client_bridge.c` | 151 | `21eb88fdf0f35c4b8eae81599d011f13ee680a22eaf34d5ef8d72e7d938c5482` |
| `engine/media-client/native/gamestream_http.c` | 110 | `3a08ac7dc47be9b2f5b08920cd626545cab8f1c5107f5213e8b1639b9ebd1594` |
| `engine/media-client/native/input.c` | 92 | `4db80c7ee79332f39aa9c15200a73fa314b5559ec8f810babe3271d27ac4f4ee` |
| `engine/media-client/native/oreach_upstream.h` | 35 | `f87fc5afdcd9482cb4e17307fda40b2b52bcff0d9a45ce7a14db9a4ae9e5f358` |
| `engine/media-client/native/pairing_store.c` | 93 | `abf134d3dc1d4c6bc8d32f3f16efe8336a53b54940ad1371fe5305c01a267718` |
| `engine/media-client/native/portability.c` | 156 | `d667edc5e8b0b2d8f7fbc47a3c230f4c51b7f89e0aed1ee24ad5584fc32bcc8c` |
| `engine/media-client/src/ffi.rs` | 491 | `7816dd3dc9b21a2c044d7ad6ccce740fb03e0e3299f3714093b2484ea5858b77` |
| `engine/media-client/src/lib.rs` | 7 | `6267d15c9c1856cb15dcfdae63e3de0faf518bb5b919f4a9550d4ab7e7bbe869` |
| `engine/media-client/src/pairing.rs` | 151 | `8e4ba1146d7f12f62227118c62813042a6ebeca8652a6225b5a64ed653f25c9f` |
| `engine/media-client/src/session.rs` | 497 | `038d61325b2e73aa52e416f9bcf88244dc1aeab32b84e3686316835029031450` |
| `tests/media/protocol/abi_harness.py` | 55 | `6491d455fbb43fbe25289a27d6d9e11cfc9e3af9cbd7c2e6c9f85d03ef8a5837` |
| `tests/media/protocol/check_launch_contract.py` | 47 | `0165ff1cd8a7b35559362faa1eceb4766b4055c08d6ad480e1af57476b2235e3` |
| `tests/media/protocol/check_static.py` | 105 | `359a9466de2ed57c22e5d8a3ce294b81576c99671c6a1c852ff74a3d90b76e72` |
| `tests/media/protocol/CMakeLists.txt` | 17 | `a610e673d15807e0ddda5f599a4124b7dd6a0bd8faafc42c8c56540fefdb2ece` |
| `tests/media/protocol/dependencies.json` | 74 | `a6ad78fa375aee707363698fd0cd37c398882e383123d1a3de792ec52cb4156b` |
| `tests/media/protocol/native_client.py` | 179 | `73c94fa6db4b208a6e800f53b6fdf6bb56d3c9779ee1872da75d7dac9af72e92` |
| `tests/media/protocol/native_loading.rs` | 60 | `05270238e10ff86a4ecbee642afc911f0761eda8614a7e7d5bcae4290714db0e` |
| `tests/media/protocol/prepare_sources.py` | 90 | `963e542601804b3a9eacce540b3102850203bcf9a6393bad3ef70c1e078e61d5` |
| `tests/media/protocol/protocol_client.c` | 135 | `f1416a49330328dba90a11fb0e5ef81607134e259f003747ab10b7692fe5716e` |
| `tests/media/protocol/README.md` | 102 | `765ae85a7b73bf6a6cfcfeb6f0217e1d040a2e7792cf62facc60b94b27a8a053` |
| `tests/media/protocol/sunshine_harness.py` | 237 | `cf1c0ee3a46208a0d0b8adbbe424953d072454af39e36fec3197a016fb4ab617` |
| `third_party/media/patches/moonlight/0001-embedded-identity-pinning.patch` | 622 | `0f2694a052536cec6efede90c6044c2e5a3ca4b902d2c99e5835a43e4762b8ee` |
| `third_party/media/patches/moonlight/0002-common-c-lifetime-route.patch` | 153 | `c858cbf783d8b7c4549aac429e6fa6b14756c758d77d13155938d5af545ef291` |
| `third_party/media/patches/moonlight/series` | 2 | `9969b429adceb7e21c4cef35a3d0cb62c302fa0e2c8321c19bdcc5a11bf64ffb` |
