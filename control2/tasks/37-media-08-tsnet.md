# 37-media-08：Windows/Android进程内Tailnet与媒体代理

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，实现根 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。先读报告36§4/§5/§8、00合同和02路由接口。禁止其他组、联络/再派代理、Git写和本地编译；Go/Rust/NDK编译及网络测试全部由主代理通过07的GitHub Actions运行。

## 固定参考与唯一写入范围

参考根在本工作区`.temp/media-plan36/`：tailscale-rs-f4dc4d0b1c519db7d5c712c5505e016f8ff57466、libtailscale-dacde75057ff350e146505829beff446e6823966、tailscale-9a522a9786c97eb7910c01ccb7bd66557b04c910。实际阅读 `tailscale-rs/src/lib.rs`、`src/config/mod.rs`、README；libtailscale的tailscale.h/tailscale.go/fd_linux.go/go.mod；Go tailscale `tsnet/tsnet.go`的Dial/Listen/ListenPacket。

仅写 `engine/tunnel/{Cargo.toml,src/lib.rs,src/types.rs,src/windows.rs,src/android.rs,src/proxy.rs}`；`engine/tunnel/android-go/{go.mod,go.sum,bridge.go,streams.go,packets.go,handles.go,bridge.h,export.map}`；`tests/media/tsnet/`。02的tailnet route由其消费TunnelProvider，00装配FFI/登录UI，07修改顶层workspace/工作流/锁；不抢写。

## 接口和实施

1. TunnelProvider统一start/status/stop、TCP listen/accept/dial及byte read/write、UDP bind/recv_from/send_to和取消。返回opaque资源句柄，不返回系统假fd；每个数据报保留payload/source/destination/length。所有阻塞操作有deadline，close能唤醒等待。
2. Windows使用固定tailscale-rs `Config::default_with_key_file`、`Device::new`、`is_authorized`、`ipv4_addr`、`tcp_listen/tcp_connect/udp_bind`与shutdown。README明确Android unsupported，不能在Android上无条件启用同依赖。Rust声明目标限定dependency，ABI方法集合仍一致。
3. Android Go1.27.1 + tailscale.com v1.104.1，NDK28.2 clang构建c-shared，arm64发行/x86_64测试。复用官方tsnet.Server，状态在应用私有目录；不调用VpnService、不要求系统Tailscale App。由07锁Go工具链下载hash和go.sum。
4. Android UDP必须调用Server.ListenPacket（固定源码tsnet.go:1350）取得net.PacketConn，然后ReadFrom/WriteTo；只传完整数据报。官方libtailscale `newConn`走SOCK_STREAM socketpair/io.Copy，不能直接把`tailscale_dial("udp")`返回fd当正确UDP桥。无需重写WireGuard/控制协议，只补平台C ABI。
5. ABI为ts_create(state_dir,hostname)→handle，ts_start(auth_key?)，ts_status(outbuf)，ts_tcp_listen/accept/dial/read/write，ts_udp_bind/recvfrom/sendto，ts_cancel/close。C返回buffer由调用方分配，Go内部资源用整数registry handle，不能把Go指针交Rust长期持有。明确错误码timeout/cancelled/auth_required/network_unavailable。
6. 登录缺auth key时提供实际auth URL，00壳打开浏览器并轮询真实登录状态；不把打开网页当登录完成。auth key入Keystore/DPAPI，日志不输出。状态持久化重启保留节点身份，logout/关闭释放连接并反映UI。
7. 用户态隧道与02配合转发GameStream六个端口；仅对批准peer/会话开放，不转发管理UI，不接受任意目的地。TCP与UDP代理都使用Tailnet用户态socket；普通系统socket连接100.x不代表已接入。
8. 网络变更/Android后台恢复时重新评估隧道状态，旧route不能持续报告connected；保活遵从真实会话前台服务，断开后停止Go协程/native线程。系统VPN可同时运行，不占其槽位。

## 云端门槛

第一门：各ABI真实链接/加载、16KB页对齐、所有native符号限定导出、create/start/cancel/close无挂起；若Go Android支持/NDK链接错误，记录具体文件与错误并修适配，不伪报支持。

第二门：两个实际Tailnet节点完成TCP双向、UDP不等长包（含0字节payload、多包连续、source地址）、取消/重连、节点状态持久化、授权撤销阻断。需要受保护测试tailnet凭据；主代理提供既有测试资源，缺失明确blocked，不造登录成功结果。

第三门：Windows↔Android两个角色方向经Tailnet跑报告36真实媒体+输入；记录实际direct/DERP、codec、第一帧与输入回显。已分配Tailnet IP/echo成功只能证明局部，不替代媒体。另在Android系统已有VPN时运行，确认没有创建Oreach VpnService而仍有媒体。

交付接口实现、Go/Rust依赖锁、符号/ABI说明、真实测试证据和确切阻塞。公网控制服务/凭据问题与本机库构建分别记录，不泛化为“tsnet无法做”。
