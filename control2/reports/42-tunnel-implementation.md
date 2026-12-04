# 42 · 进程内 Tailscale 实现与集成交接

日期：2026-11-29。根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 结果与当前状态

已在独占目录实现官方 Go tsnet 的薄 C ABI、Rust 动态加载与资源所有权封装、真实登录/状态/设备路径探测、TCP/UDP 用户态网络栈拨号及监听，以及独立云端工作流。安全传输全部使用官方 Tailscale/WireGuard/DERP，没有自研密码协议、系统 VPN 或系统 Tailscale 客户端回退。

**本轮完成源码实现与静态验收；未执行编译、真实网络测试或云端 workflow，不能据此宣称 Windows/Android 已连通。** 工作流已包含无个人凭据的官方 testcontrol 双节点验收。按本任务权限未进行 Git 写操作、提交/推送/触发远端运行，也未再派代理。主集成方应提交本文件列出的源文件和根 workflow，执行该 workflow，依据实际结果继续修复并完成应用整合。

未改公共 engine/Cargo.toml、core、ffi、UI、Android/Desktop 壳或原有 workflow。旧 `TAILSCALE_SUPPORTED` 保持 false，原因更新为“实现已提供，应用需加载与接入”。它表示旧 core 的应用集成状态；最终应由 `TunnelEngine::load` 成功结果生成运行时能力，不能简单把常量改 true。

## 实施前读取与方案依据

已读根 PLAN、D008/D009、UI-REQUIREMENTS、04 报告 194–212、engine 根 manifest、core/ffi 路由以及 tunnel 原有全部内容。原 tunnel 仅两个能力常量，无运行时。原文件均为 LF；修改前后 diff --check 通过。

1. 官方 `tailscale-rs v0.7.1` 的固定 README 仅列 Linux/macOS/Windows；Android 在 Unsupported。下载 crates.io 0.7.1 包核对 `Device::new(config, Option<String>)`、`is_authorized`、`ipv4_addr`、`ipv6_addr`、`udp_bind`、`tcp_listen`、`tcp_connect`、`self_node`、`peer_by_name`、`peer_by_tailnet_ip`、`peers_with_route`、`shutdown`。该版本存在真实 UDP/TCP 用户态栈，但不能覆盖本任务 Android 平台。
2. 官方 libtailscale C 实现使用 POSIX fd、socketpair、sys/socket.h、unistd.h；不直接移植到 Windows MSVC。采用任务允许的替代方案：Windows 与 Android 共用 Go tsnet，以 opaque uint64 handle 和字节缓冲跨 C ABI，不跨语言传 fd、Go 指针或 Go runtime 对象。
3. 固定 `tailscale.com v1.104.1`，其 go.mod 要求 `go 1.27.1`。go.mod/go.sum 保留该版官方模块图和 sum.golang.org 的模块校验值；Rust 固定 libloading 0.8.9、serde 1.0.229、serde_json 1.0.154、zeroize 1.8.2。
4. 核对 Go 1.27.1 `internal/platform/supported.go`：c-shared 支持 windows/amd64、android/arm64。Android 以 NDK clang/API28 构建，不使用 GOOS=linux 冒充 Android。
5. 核对官方 `client/local` 的 Start、StartLoginInteractive、Logout、Status、Ping；进一步核对官方 CLI up 的 Start(AuthKey,UpdatePrefs) 后触发登录状态机，已用于本实现。
6. 核对 `tsnet.Start/Close` 约束：Close 不可在 Start 前或与之并发。封装为单次启动、独立就绪事件、后台清理、stop 等待完成；同一身份目录清理前禁止另起实例。
7. 核对 `Server.Dial → UserDial`：通用路由在 peer 不存在时有系统拨号分支。为确保 TS 线路不会退到系统 socket，本实现先按 stable peer ID 选择官方状态地址，再直接调用 `server.Sys().Dialer.Get().NetstackDialTCP/UDP`。这些是 tsnet 自身初始化的官方函数，仍使用同一安全传输和源地址绑定。
8. Android 官方接口枚举会遇到 targetSdk30+ NETLINK_ROUTE 权限限制。本实现通过 `netmon.RegisterInterfaceGetter` 注入来自应用壳的真实网卡快照，并通过 `NetMon.InjectEvent` 通知网络变化。没有注册 VpnService 或 protect hook。
9. 单独设置 NoLogsNoSupport 不保证本地日志不含授权 URL。主包强制 `ts_omit_logtail` build tag，使用官方无日志实现；本地 logger 设 Discard，错误只输出固定代码和中文信息。

选择 Go tsnet 相对 PLAN 首选 tailscale-rs 的依据是上述固定版本源码核查，**不是 Android 已通过运行测试的实测结论**。此差异已转化为 Android 云端构建门禁和明确的壳接口。

## 文件清单

全部路径相对根目录：

| 路径 | 内容 |
|---|---|
| Chenova-Oreach/engine/tunnel/Cargo.toml | 固定直接依赖；native-tests feature；保留根 workspace 继承 |
| Chenova-Oreach/engine/tunnel/src/lib.rs | 公共类型导出和原能力兼容常量 |
| Chenova-Oreach/engine/tunnel/src/native.rs | 单次动态加载、ABI 核对、跨 C 分配释放、请求缓冲清零 |
| Chenova-Oreach/engine/tunnel/src/session.rs | TunnelEngine/Node/Socket/Listener/Cancellation，RAII |
| Chenova-Oreach/engine/tunnel/src/types.rs | 请求与 Snapshot/Peer/Measurement/Error/ReadResult |
| Chenova-Oreach/engine/tunnel/src/network.rs | Android NetworkState / NetworkInterface 类型 |
| Chenova-Oreach/engine/tunnel/tests/native.rs | 实际 SO/DLL 加载、取消、stop 和目录重用验收 |
| Chenova-Oreach/engine/native/tsnet/main.go | cgo 导出 6 个 C ABI 入口 |
| Chenova-Oreach/engine/native/tsnet/include/oreach_tsnet.h | ABI v1 头文件 |
| Chenova-Oreach/engine/native/tsnet/internal/bridge/types.go | 有界 IO、脱敏错误、JSON 数据结构 |
| Chenova-Oreach/engine/native/tsnet/internal/bridge/registry.go | 句柄、取消、JSON 路由、资源归属 |
| Chenova-Oreach/engine/native/tsnet/internal/bridge/node.go | 官方身份、登录、注销、状态和探测 |
| Chenova-Oreach/engine/native/tsnet/internal/bridge/io.go | 官方 netstack TCP/UDP、accept、超时、边界和清理 |
| Chenova-Oreach/engine/native/tsnet/internal/bridge/network*.go | Android 官方网卡替代入口、其他平台显式拒绝 |
| Chenova-Oreach/engine/native/tsnet/internal/bridge/integration_test.go | 官方控制/DERP/STUN 双实例与生命周期测试 |
| Chenova-Oreach/engine/native/tsnet/upstream-sources.json | 固定上游源码 URL、下载内容 SHA256 与静态核查标记 |
| Chenova-Oreach/engine/native/tsnet/go.mod、go.sum | 官方固定依赖图与校验和 |
| Chenova-Oreach/engine/native/tsnet/ci/static_check.py | 静态契约、换行、版本和 workflow 边界验证 |
| Chenova-Oreach/engine/native/tsnet/ci/prepare_rust.py | 仅复制到 CI 临时独立 workspace，不动根 Cargo |
| Chenova-Oreach/engine/native/tsnet/ci/windows_toolchain.py | 固定 LLVM-MinGW 20240619/UCRT，下载 SHA256 校验与运行时许可收集 |
| Chenova-Oreach/engine/native/tsnet/ci/smoke_abi.py | 真正装载动态库并验证分配释放、生命周期 |
| Chenova-Oreach/engine/native/tsnet/ci/check_elf.py | 验证 Android arm64 每个 LOAD 段的 16KB 对齐 |
| Chenova-Oreach/engine/native/tsnet/ci/package.py | 依赖清单、许可证、源代码归档、SHA256 |
| Chenova-Oreach/engine/native/tsnet/README.md、NOTICE.md、licenses/* | 固定契约和 Tailscale/Go BSD、AGPL 原文 |
| .github/workflows/tunnel-control2.yml | 新独立 Linux/Windows/Android workflow |
| control2/reports/42-tunnel-implementation.md | 本报告 |

## 实际行为与资源语义

- 身份持久化由官方 tsnet FileStore 保存至传入绝对目录。Unix 收紧目录 0700；Windows 依赖应用用户目录 ACL。每个目录在进程内独占，解析符号链接后去重，Windows 路径大小写归一。
- 默认控制地址明确固定为官方 `https://controlplane.tailscale.com`；自建需 HTTPS。明文只允许 CI 环回地址。外部 TS_AUTHKEY/TS_AUTH_KEY/TS_CLIENT_SECRET 等认证环境变量存在时明确拒绝创建，防止隐式登录污染应用身份选择。
- `logged_in` 以官方 Running、本机 Self/地址和未过期状态计算；无授权、审批中不会返回 true。display_name 来自官方用户资料。交互登录返回授权 URL 后仍可能是 false，需轮询官方 snapshot。
- `ping` 使用官方 disco ping，目标固定到 peer stable ID 与其地址。路径来自 Endpoint/DERPRegionID/PeerRelay；RTT 记录目标 IP 和 Unix 毫秒。超过 30 秒 stale，失败 unreachable 且 RTT=null。不会把控制服务请求耗时或 home DERP 地区当作当前远控路径。
- TCP/UDP 数据经官方 netstack；监听只绑定本节点实际 Tailnet 地址。TCP accept 无缓冲交接，每个监听器最多持有一个未交付连接。取消不会为每次 accept 遗留后台 goroutine。
- 每资源一读一写可并发，等待锁和 IO 共用超时预算。UDP 全包读取并显式报告截断，最大发送 65507 字节，C 缓冲最大 65536。支持零长度 UDP 包；TCP 的零长度读表示 EOF。
- TCP 部分写入/错误会保留 transferred 数量；集成方必须从未写部分继续。字节数据不经 JSON/base64 编码。
- stop/logout 回收子句柄；资源 epoch 阻止注销前迟到的拨号/accept 回流。目录只在官方 Close 完成后释放。stop 幂等，关闭后不能再 start 该 Node，须重建；close 的 Node 清理异步，显式 stop 可等待完成。
- cancellation 是独立句柄，可跨线程 cancel；句柄关闭也会取消等待。登录等待取消不会伪造注销；撤销登录需明确 logout，终止节点需 stop。
- Go 运行时不卸载；Rust 在进程级缓存中持有一个可信绝对路径库。所有 C 返回字符串用同库 free；跨语言不传 Go 内存指针。

## 精确集成接口

### Rust / core

`core/Cargo.toml` 已有 `oreach-tunnel = { path = "../tunnel" }`，无需改 engine 根 Cargo。新模块可从以下类型开始接入：

```rust
use oreach_tunnel::{Config, TunnelEngine, Node, Cancellation};
let runtime = TunnelEngine::load(trusted_library_absolute_path)?;
// Android 在 start 前 runtime.network_update(&actual_network_state)?;
let node = runtime.create(&Config {
    state_dir: private_state_absolute_path,
    hostname: device_hostname,
    control_url: None,
})?;
let status = node.start(10_000, None)?;
let pending = node.login_interactive(10_000, None)?;
// pending.login_url 只交给受信任 UI 打开，不写日志。
let status = node.snapshot(10_000)?;
let measurement = node.ping(&selected_peer_id, None, 10_000, None)?;
let socket = node.dial("udp", &selected_peer_id, None, media_port, 10_000, None)?;
```

上述为新增 core 适配器所需的精确库调用；不是已经改入公共 core 的代码。`TunnelEngine/Node/Socket/Listener/Cancellation` 可 Clone，最后持有者 drop 关闭对应句柄。`Node::stop` 会影响所有 clone。网络阻塞调用放工作线程，不持有 core 的全局 worker 锁；Cancellation 从另一线程触发。

当前 `core/src/lib.rs` 的 `Engine`（本轮读取约 26 行）需新增独立 tunnel 状态容器；初始化中设置空值。`request` 中现有 `"tailscale" | "media_host" | "media_client"` 的统一 unavailable 分支，应拆出 tailscale 并交给新适配器。`info.capabilities.tailscale`（当前约 125 行）改为该 runtime 是否加载成功。shutdown 先取出 Node/取消对象，再释放锁并 stop。不要仅改常量。

建议沿用现有 `ffi::Engine::request(operation,payload)`，operation=`tailscale`，payload 内 op 固定如下；core 持有单个 Node，UI 不持有原生 socket handle：

| payload.op | 额外字段 | core 调用 | 返回 JSON |
|---|---|---|---|
| initialize | library_path,state_dir,hostname,control_url? | load + create + start | Snapshot |
| snapshot | timeout_ms? | Node::snapshot | Snapshot |
| login_interactive | timeout_ms? | Node::login_interactive | Snapshot |
| login_auth_key | auth_key,timeout_ms? | Node::login_auth_key | Snapshot |
| logout | timeout_ms? | Node::logout | Snapshot |
| ping | peer_id,ip?,timeout_ms? | Node::ping | Measurement |
| cancel | 无 | 当前 Cancellation::cancel | {} |
| stop | timeout_ms? | Node::stop；完成后清空 Node | Snapshot |
| network_update | network_state | TunnelEngine::network_update | {} |

这是提交给主集成方的 **core 映射合同，尚未添加进 core**。native 原始 JSON 合同已经在代码实现，允许多节点和 socket 句柄，见下一节。两层不要混用 handle：媒体侧使用 Rust Node/Socket 对象；UI 只用上述账号和线路操作。现有 ffi request 已转发 core，因此这一设计无需 KMP 直接调用 Go/C 库。

initialize 的 library_path 必须由平台壳构造，不能来自远程消息或邀请。core 错误映射 `oreach_tunnel::Error {code,message,..}` 到现有 core Error；媒体 IO 还必须保留 transferred。Serde JSON 只序列化结果，不记录请求体、Snapshot.login_url 或 auth_key。

### 原生 JSON 与字节 ABI（已实现）

C ABI v1：`oreach_tsnet_abi_version`、`oreach_tsnet_call`、`oreach_tsnet_free`、`oreach_tsnet_close`、`oreach_tsnet_read`、`oreach_tsnet_write`。精确参数类型见 `include/oreach_tsnet.h`，Rust 函数指针已一一对应。

原始控制 op：create(config)、start(handle)、snapshot(handle)、login_interactive(handle)、login_auth_key(handle,auth_key)、logout(handle)、stop(handle)、ping(handle,peer_id,ip?)、dial(handle,network,peer_id,ip?,port)、listen(handle,network,ip?,port)、accept(handle)、cancel_new、cancel(handle)、close(handle)、network_update(network_state)。可阻塞操作支持 timeout_ms/cancel_id。完整表及所有字段见 native README，属于 ABI v1 固定合同。

Snapshot：`{logged_in,display_name,login_url,backend_state,local_addresses,peers}`。Peer：`{id,name,addresses,online,path,rtt_ms,measured_at,measurement_state,derp_region?,target_ip?}`。path=`unknown|direct|derp|peer_relay`；measurement_state=`unmeasured|ok|unreachable|stale`。rtt_ms/measured_at 未测为 null。

成功 envelope 为 `{ok:true,result:...}`；失败为 `{ok:false,error:{code,message},result?:...}`。原生 IO 的 result 为 `{count,from}`，失败也保留 count；Rust 映射错误时转入 Error.transferred。超时默认 10000ms，范围 1–60000；请求最大 1MiB；总句柄上限 4096。

### 平台与媒体交接

- Windows：将 `oreach_tsnet.dll` 与 native README/NOTICE/licenses 随程序安装；从可信安装目录加载绝对路径。身份放用户 LocalAppData 下私有子目录，保留用户 ACL。Rust MSVC 通过 C ABI 动态加载，云端有真实 DLL 加载测试。
- Android：将 SO 放入打包的 `arm64-v8a` native 库目录，壳提供 `applicationInfo.nativeLibraryDir` 的绝对文件路径；若 APK 使用直接从 zip 加载且无法提供真实文件路径，打包层启用原生库提取。身份目录使用 `noBackupFilesDir`。只需 INTERNET 和 ACCESS_NETWORK_STATE，不需 VPN 权限。
- Android 必须先提供真实 NetworkState，随后网络变化更新：`{default_interface,default_gateway,interfaces:[{index,mtu,name,up,loopback,multicast,point_to_point,addresses:["192.168.1.20/24"]}]}`。接口来自 Java NetworkInterface，默认路由来自 ConnectivityManager/LinkProperties，IPv6 去 zone 并保留 InterfaceAddress 的 prefix length。无网络时数组可为空。遗漏初次快照返回 network_not_initialized。
- 本轮产物只检查 ELF 16KB 对齐；APK 的 zipalign/安装与 16KB 设备运行仍由应用打包流程验收。Android 真机/模拟器验证必须覆盖上述网卡回调和 HTTPS 控制登录。
- UI 线路 ID 应同时携带 provider=tailscale 和 peer_id；选线必须改变后续会话调用的 Rust Node::dial。会话中改变选择只影响下次连接，需当前切换时先关闭旧 Socket 再建立新 Socket。
- Moonlight/Sunshine 的系统 socket 不会自动进入本库。媒体集成方需使用 Socket::read/write 接入传输回调，或者以明确的 loopback TCP/UDP 转发层连接媒体原有端口。此任务提供完整用户态 socket 原语，未改媒体管线，也没有把 Tailnet IP 交给系统 socket 冒充接入。

## 云端验收与已执行证据

新 workflow：push 仅 dev2/main2；PR 仅同仓 dev2→main2；workflow_dispatch 同样检查 ref；权限 contents:read。所有 GitHub Actions 固定完整 SHA。Windows C 工具链固定 LLVM-MinGW 20240619 UCRT x64，已完整下载并计算 SHA256 `810703594a7e3eea03385b5329c7ea3bd65f5e496b44cf1b68c17ff436d265e7`，CI 下载后校验再使用。Linux 成功后才进入 Windows/Android 构建。

已写入的 Linux 测试：

- 官方 testcontrol + 本地 DERP/STUN + 两个内嵌 tsnet 实例；未授权不成功，CompleteAuth 后获得真实身份与 peer。
- peer disco ping、路径/RTT/测量目标、过期标记。
- 真正 TCP 与 UDP 双端回文，UDP 两种包长及零长度包、截断和超大包拒绝。
- 目录身份恢复，重复 start/stop，logout 后重新启动不能自动授权；auth key 无效/有效及同实例注销后重登。
- 独立 net.Pipe 验证封装自身的取消、deadline 恢复、stop 唤醒、句柄/目录回收；该测试不替代真实网络测试。
- 迟到连接回收、重复目录拒绝、请求字段校验和错误凭据脱敏。
- `go test -race`；SO/DLL 真正 C ABI 装载；Rust native-tests 使用实际产物。

本机实际执行结果：

| 检查 | 结果 |
|---|---|
| gofmt 格式化/解析全部新增 Go | 通过 |
| rustfmt --edition 2021 --check | 通过 |
| Python AST + Cargo TOML + workflow YAML 解析 | 通过 |
| static_check.py：LF、UTF-8、固定依赖、C/Go/Rust 符号一致、无系统拨号、workflow 边界 | 通过 |
| prepare_rust.py 生成临时独立 manifest；根 workspace 不变 | 通过，未调用编译器 |
| check_elf.py 正反向构造输入：16KB 接受、4KB 拒绝 | 通过；不是实际 SO 产物验收 |
| 根/子仓限定路径 git diff --check | 通过 |
| Go/Rust 编译、race、双节点真实链路、Windows/Android 运行 | 未执行；等待新 workflow 的真实结果 |

没有个人 TS 凭据阻碍：官方 testcontrol 可在 CI 内自动完成授权，无需用户搭建本地控制环境。工作流产物分别为 tunnel-linux-evidence、tunnel-windows-x64、tunnel-android-arm64，后缀根仓 SHA；包含原生库、头文件、源归档、许可证、依赖清单、校验和，以及 Linux test-results.jsonl / Android ELF 段记录。

## 官方来源

- [tailscale-rs v0.7.1 README](https://github.com/tailscale/tailscale-rs/blob/v0.7.1/README.md)
- [tailscale 0.7.1 crate](https://crates.io/api/v1/crates/tailscale/0.7.1/download)
- [libtailscale POSIX C 层](https://github.com/tailscale/libtailscale/blob/main/tailscale.c)（仅比较路线，没有依赖其浮动 main）
- [固定 tsnet 源码](https://github.com/tailscale/tailscale/blob/v1.104.1/tsnet/tsnet.go)
- [固定 local.Client](https://github.com/tailscale/tailscale/blob/v1.104.1/client/local/local.go)
- [官方 CLI up 登录流程](https://github.com/tailscale/tailscale/blob/v1.104.1/cmd/tailscale/cli/up.go)
- [官方状态及 PingResult](https://github.com/tailscale/tailscale/blob/v1.104.1/ipn/ipnstate/ipnstate.go)
- [官方 testcontrol](https://github.com/tailscale/tailscale/blob/v1.104.1/tstest/integration/testcontrol/testcontrol.go)
- [官方 tsnet 测试及本地控制环境](https://github.com/tailscale/tailscale/blob/v1.104.1/tsnet/tsnet_test.go)
- [官方 Android 网卡入口](https://github.com/tailscale/tailscale/blob/v1.104.1/net/netmon/state.go)
- [Go 1.27.1 c-shared 支持矩阵](https://github.com/golang/go/blob/go1.27.1/src/internal/platform/supported.go)
- [官方无 logtail 构建](https://github.com/tailscale/tailscale/blob/v1.104.1/logtail/logtail_omit.go)
- [Android 16KB 对齐要求](https://developer.android.com/guide/practices/page-sizes)
