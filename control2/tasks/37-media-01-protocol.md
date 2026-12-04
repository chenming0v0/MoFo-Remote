# 37-media-01：共享GameStream客户端与上游C ABI

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。先读报告36§3–5、00的`contracts/media-v1.md`和实际上游。全部shell fastctx on hei1491；禁止其他组目录、代理联络/再派代理、Git写和本地编译。需要的CI构建由主代理/07执行。

## 参考源码与固定版本

- `.temp/media-plan36/moonlight-common-c-b618ef257573b49d779ed8bf47ff1f46deca7154/src/{Limelight.h,Connection.c,RtspConnection.c,SdpGenerator.c}`。
- `.temp/moonlight-embedded/libgamestream/{client,http,xml,mkcert}.{c,h}`；固定commit33142e58ebd576085a076f4ce24881d20b3c4ef5。
- `.temp/media-plan36/moonlight-qt-a85f933ed0bcdefd47e70719a3b8d2f98b840897/app/backend/{nvhttp.cpp,nvpairingmanager.cpp,identitymanager.cpp}`。
- `.temp/media-plan36/moonlight-android-b48494cb96bff23d8886c4775cc4f39a1075495d/app/src/main/java/com/limelight/nvstream/{NvConnection.java,http/PairingManager.java,http/NvHTTP.java}`。

以上完整路径均加工作根。common-c统一b618ef，ENet98dbb897…、nanors a9b1636f…按报告固定。Android上游旧gitlink不得另编一份。

## 唯一可写文件

相对实现根：`engine/media-client/{Cargo.toml,build.rs,CMakeLists.txt}`、`engine/media-client/src/{lib.rs,ffi.rs,session.rs,pairing.rs}`；`engine/media-client/native/{client_bridge.c,callbacks.c,input.c,gamestream_http.c,pairing_store.c,portability.c}`及私有头；`third_party/media/patches/moonlight/{series,*.patch}`；`tests/media/protocol/`。

不修改公共`engine/native/include/oreach_media_v1.h`（00）、根锁与build（07）、平台decoder/renderer（04/05）、网络代理（02）。上游源由07按锁解包到build目录；修改以可复现patch保留，不编辑`.temp`原参考。

## 实施清单

1. 建CMake静态common-c目标和共享适配目标，明确OpenSSL/ENet/nanors；不直接调用Embedded顶层CMake。提取libgamestream必要源，去掉Avahi/discovery/evdev等未使用路径，跨平台替换arpa/UUID/mkdir但保留配对密码步骤和验证顺序。原始版权/SPDX保留。
2. C ABI按00公共头实现 `client_create/configure/pair/list_apps/launch/start/input/interrupt/stop/destroy`及event回调；对象管理线程串行调用LiStartConnection/LiStopConnection，进程全局最多一个活跃common-c会话。创建失败、连接中取消与stop失败不能留下busy锁。
3. GameStream流程序列：serverinfo读取HttpsPort/ServerCodecModeSupport/appversion→PIN配对验证→保存服务器证书→applist选择host offer公布的应用（Windows为Desktop，Android为Android Screen）→生成本次rikey/IV→launch/resume→用返回sessionUrl0及同一key调用LiStartConnection。启动参数附加LiGetLaunchUrlQueryParameters。找不到offer对应应用时明确报错，不能猜appId固定为1。配对前按00的pair.prepare/armed调度预留本次attempt，armed后才发getservercert；后台继续完整挑战/签名验证，完成后回报pair.completed，取消使attempt失效。
4. HTTP adapter绕过Embedded `http.c:59–65`的trust-all实现：使用libcurl/OpenSSL连接上下文，配对证书DER精确钉扎；仅经过上游pairing签名/挑战验证的证书可存入PairingStore。错PIN/证书变化失败；恢复后重新批准配对。不能对Onexus/QUIC启用GameStream专用自签名策略。
5. 将Embedded固定uniqueid改为生成一次随机值并持久化。客户端证书/私钥由成熟上游生成逻辑产生，保留其格式。私钥持久化经00安全存储callback或受ACL保护短生命周期解密文件；不放日志/参数。HTTP调试日志屏蔽rikey、pin、private key。
6. native callbacks分别适配VideoSink和AudioSink：setup传format/尺寸/fps、submit传完整Annex-B access unit和frameIndex/PTS；`DECODE_UNIT.bufferList`遍历所有LENTRY，回调返回前完成复制或约定接管。返回DR_NEED_IDR触发恢复。禁止高频原始帧穿UniFFI。
7. 输入映射直接调用LiSendMouseMoveEvent/LiSendMousePositionEvent/MouseButton/Scroll/KeyboardEvent2/Utf8Text/TouchEvent。检查host feature flag，对不支持touch按已公开鼠标模式退回；保持keypress/up顺序与断开释放。
8. 单独状态：connectionStarted、packetReceived、frameDecoded、framePresented；最后一个仅由平台renderer回调，01不能在LiStartConnection成功时伪造。错误透传stage、code、detail，日志脱敏。
9. endpoint来自02 RouteLease，保持http/https/RTSP完整映射；初始stream packetSize=1024且remote flag显式，H.264/ENCFLG_ALL。按双方capability选择codec，不假设所有Android有HEVC。
10. 02若后续异base映射需要common-c补丁，本任务提供窄destination mapper钩子并覆盖TCP/ENet/UDP所有入口；首轮同base代理不需此补丁。

## 云端回归与交付

`tests/media/protocol/`提供实际客户端harness（C或Rust）及CMake测试：成功/失败PIN、证书持久化与变化拒绝、launch字段与LiStartConnection配置一致、取消连接、第二流busy、重连。至少一组跑真正随包Sunshine，不能全用HTTP stub。对两ABI生成结构size/offset与C ABI调用结果；07把Windows UCRT64媒体DLL与MSVC引擎一并加载，Android arm64/x86_64一起构建。

完成标准：Windows/Android适配器能只通过此模块配对和建流，日志包含真实上游stage，传出的H.264能由04/05解码显示，输入经Sunshine落到OS。提交patch来源映射、公开ABI消费示例、依赖/许可证清单以及CI证据；只报现实缺陷，不重写上游密码/媒体协议。
