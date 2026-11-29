<!-- SPDX-License-Identifier: AGPL-3.0-only -->
# 63 · tsnet 写方向半关闭与六通道云端 CI

## 实施前方案与行尾检查

2026-11-29。已完整读取任务63、报告57、CLOUD-ONLY、任务与报告42/53及传输测试README，并核对Go资源注册、取消/写锁、C ABI、Rust加载及六通道代理源码。根仓与Oreach当前均为dev2。原生Go实际目录为`Chenova-Oreach/engine/native/tsnet`。

修改前限定目录53个文件均为UTF-8/LF、无CRLF、无孤立CR、无BOM；Oreach `git diff --check`通过。基线SHA256与行尾统计保存于`C:/Users/HEI/.fastctx/world/conversations/codex-c1f67e2c/scratch/baseline63.json`。其他任务已有改动，保留原样。

1. 在现有ABI v1追加`oreach_tsnet_shutdown_write`，不改旧函数签名或结构布局。Rust可选加载新增符号，旧库仍能加载，调用新功能明确返回unsupported。公开`Socket::shutdown_write(timeout_ms, cancel) -> Result<(), Error>`。
2. Go在现有writeGate与统一取消/超时预算内调用官方netstack TCP.CloseWrite，成功状态保证幂等；不关闭read、不发私有FIN帧。UDP明确unsupported；关闭/注销/取消沿用现有资源寿命。
3. 依据固定Tailscale/gVisor源码精确映射真实监听冲突为address_in_use，普通io继续保留io。新增真实双节点半关闭、重复调用、UDP拒绝、取消/关闭、冲突与回收回归。
4. media-transport的tailnet::finish接真实API，审查QUIC FIN、六端口、取消/撤销/MTU相关源码与签名。保留完整FIN门禁且移除跳过路径，云端必须执行。
5. 新增独立media-transport-control2.yml，branch-policy仅dev2/main2及同仓dev2→main2，contents:read、GitHub hosted Ubuntu、固定Actions SHA与工具版本。实际检出本次Oreach SHA及Ornova f1ba4df5caabde818794a88899133957f4062f0b；分别运行完整quic/tailnet入口。官方testcontrol/DERP驱动真实两节点，归档源码SHA、锁文件、构建信息、日志与校验清单。
6. 本机只做静态解析/格式/hash/diff检查；Go/Rust编译与网络测试由主代理提交推送后在云端执行。本任务不执行Git写入/推送，不联系运行代理，不派子代理。

## 最终交付状态

源码与独立云端CI已实现，完成本机静态验收。`tailnet::finish`已从Unsupported替换为Rust→C ABI→Go→官方gonet.TCPConn.CloseWrite真实调用。TCP单向FIN保留反向读、重复调用幂等、UDP明确拒绝，原生bind冲突有稳定错误码。

**本轮未运行Go/Rust编译、Go测试、网络/媒体程序或GitHub工作流，因此完整`tailnet_fin_contract_gate`仍待云端真实运行，不能标为已经通过。** 新CI强制包含此门禁及全部QUIC/Tailnet用例，没有局部通过替代完整通过的选项。主代理提交推送后即可触发。

## 精确签名及ABI兼容

```rust
impl oreach_tunnel::Socket {
    pub fn shutdown_write(
        &self,
        timeout_ms: u32,
        cancel: Option<&oreach_tunnel::Cancellation>,
    ) -> Result<(), oreach_tunnel::Error>;
}
```

```c
char *oreach_tsnet_shutdown_write(uint64_t handle,
                                uint32_t timeout_ms,
                                uint64_t cancel_id);
```

```go
func (r *Runtime) ShutdownWrite(id uint64, ms int, cancelID uint64) error

// cgo导出
func oreach_tsnet_shutdown_write(handle C.uint64_t,
    timeoutMS C.uint32_t, cancelID C.uint64_t) *C.char
```

新C函数返回既有IO JSON envelope，成功为`{"ok":true,"result":{"count":0,"from":""}}`，调用者仍用同库`oreach_tsnet_free`释放。失败字段继续为`error.code/message`，Rust使用既有decode路径。

ABI版本仍为1；原6个C函数签名逐项比对当前HEAD完全相同，未修改公共结构布局。Rust的新增函数指针为可选符号；旧v1库仍可加载，调用半关闭时明确返回`unsupported`。新媒体门禁固定使用同次源码构建的新库。

## 半关闭、取消与寿命

- Go读取现有资源句柄，UDP返回`unsupported`，TCP监听器句柄返回`invalid_handle`。
- shutdown_write与Write共享`writeGate`，等待既有写入计入同一timeout/cancel预算；readGate独立，反向读取可并行。
- 排队取得资源后复查节点寿命、取消与超时，仅对官方`*gonet.TCPConn`执行`CloseWrite()`。固定gVisor实现直接调用`Endpoint.Shutdown(tcpip.ShutdownWrite)`，不等待对端ACK，不新增goroutine或系统TCP转接。
- 成功状态`writeClosed`仅在writeGate内读写，后续半关闭幂等返回成功，后续write返回`write_closed`。取消在提交FIN前生效；FIN已提交则保持成功结果。
- close/stop/logout沿用done唤醒与资源回收；已移除句柄返回`invalid_handle`，排队中关闭返回`closed`。Rust Arc继续持有原生库和句柄内存。
- media-transport使用3000ms预算调用此API，既有route/connection取消钩子调用socket.close以中断排队。正常FIN不触发该全关闭路径，双向复制继续等待另一方向结束。

没有改变GameStream TCP头或UDP封套，没有新增加密、分片或重传协议。

## bind冲突分类

`listenError`只在实际`Server.Listen/ListenPacket`失败处执行：

1. `errors.Is(err, syscall.EADDRINUSE)`映射`address_in_use`。
2. 固定Tailscale v1.104.1的TCP注册表错误是无类型`fmt.Errorf("tsnet: listener already open for %s, %s", network, addr)`，按本次network与完整地址精确比较。
3. 同版本UDP的`netstack.ListenPacket`将`ep.Bind`错误以`%v`转为字符串。使用本次地址构造相同`tcpip.FullAddress{NIC:1,...}`，只与`tcpip.ErrPortInUse`的精确结果比较。
4. 不匹配的原错误保留既有转换，普通io仍为`io`；媒体层既有映射将`address_in_use`转换为`MediaErrorCode::PortInUse`。

这种精确兼容层针对已固定上游源码；真实TCP/UDP冲突与重绑回归已加入云端测试。普通错误、错误地址、仅含类似“in use”的文本均有反向测试。

## QUIC、六端口与回归覆盖

核对固定Ornova提交的`MediaStream::split`、`MediaSendStream::finish`、`MediaRecvStream::read`与当前代理调用一致；写方向finish后读方向仍继续。现有QUIC代理保留原样，完整7项用例继续执行，包括FIN、NUL字节、UDP边界、端口占用/回滚、撤销、MTU、回压取消和会话隔离。

固定六端口继续是TCP B/B−5/B+21、UDP B+9/B+10/B+11，B+1为管理端口。没有单侧换B逻辑。

Tailnet云端完整执行5项：

| 用例 | 实际验证目标 |
|---|---|
| tailnet_fin_contract_gate | 官方双节点，三TCP在单向EOF之后反向返回4096字节并收到反向EOF，同时三UDP往返 |
| tailnet_six_channels_native_sockets_and_cancel | 三TCP与三UDP并发、含NUL、零长度/不同长度/最大配置UDP、关闭及时回收 |
| tailnet_socket::tailnet_socket_fin_idempotence_cancel_udp_and_bind | Rust→真实SO→Go→netstack；取消FIN不影响后续写，重复FIN、写关闭错误、反向响应、UDP拒绝后仍收发、真实bind冲突/重绑、stop后句柄失效 |
| tailnet_socket::tailnet_conflict_rolls_back_and_revocation_releases_ports | 最后TCP冲突时回收此前3UDP+2TCP；租约撤销后六监听全部释放 |
| tailnet_limits::tailnet_mtu_and_operation_cancel_release_six_ports | operation取消、超MTU错误携带captured_udp长度、oversize统计与六端口释放 |

Go既有完整bridge测试增加实际拨号/accept两侧FIN、真实TCP/UDP冲突与UDP拒绝；额外测试写锁预算、cancel/close/stop唤醒和错误分类。只有封装排队测试使用net.Pipe，FIN成功验证必须经官方testcontrol双节点。

修复云端testcontrol就绪文件竞态：临时文件写完后原子重命名，避免启动器解析半写JSON。

## 云端CI与固定来源

独立文件：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/media-transport-control2.yml`。

- push与dispatch仅dev2/main2；PR仅同仓dev2→main2。transport依赖branch-policy，contents:read，无self-hosted runner。
- Oreach检出本次事件完整SHA（PR使用head.sha）；Ornova实际检出`f1ba4df5caabde818794a88899133957f4062f0b`。入口再次验证两仓HEAD和干净状态。
- runner为GitHub hosted Ubuntu 24.04；Rust1.100.1、Go1.27.1、Python3.12.8、GCC13.3.0；实际工具版本严格检查，runner ImageVersion及OS信息归档。若未来托管镜像移除该GCC版本，任务会明确失败，需要云端工具配置更新。
- Actions完整固定SHA：checkout `11bd71901bbe5b1630ceea73d27597364c9af683`，setup-go `44694675825211faa026b3c33043df3e48a5fa00`，setup-python `a26af69be951a213d495a4c3e4e4022e16d87065`，upload-artifact `ea165f8d65b6e75b540449e92b4886f43607fa02`。
- 两个独立矩阵任务调用run_cloud.py quic/tailnet；源检出不修改，独立workspace在RUNNER_TEMP组装，因此不要求本任务修改顶层Cargo。
- 新独立Cargo.lock以固定Ornova锁为基础，加入现有Oreach固定libloading/windows-link及4个本地crate，共140包。云端Cargo仅整理可达图，然后检查所有registry版本/来源/checksum属于种子锁；新增或升级条目立即失败。编译/测试均`--locked`。Go沿用固定go.mod/go.sum、`-mod=readonly`及实际`go mod verify`，构建前后还比对文件hash。
- Tailnet构建本次真实c-shared SO，跑Go bridge `-race`和C ABI装载/释放，再启动官方testcontrol/DERP/STUN服务，Rust创建两实际tsnet Node登录。临时key在CI内生成，无个人账号凭据依赖。
- Rust使用`--include-ignored --test-threads=1`强制执行所有云端用例；解析真实测试日志，要求非空passed、零ignored/filtered且必测名称齐全。删除旧`--tailnet-byte-tests-only`与外部库替代参数。
- 执行失败/超时保存命令、退出状态与日志；testcontrol非零退出或超时使整项失败。子进程超时结束进程组，避免遗留控制测试进程。

产物名`media-transport-{quic|tailnet}-{Oreach完整SHA}-{run_attempt}`，always归档：

- `source-revisions.json`：Oreach/Ornova实际提交。
- `sources.tar.gz`、`sources-sha256.json`：复制到临时workspace的Rust/Go/fixture源与逐文件hash。
- `Cargo.seed.lock`、实际`Cargo.lock`、`go.mod`、`go.sum`。
- `BUILD-INFO.json`：工具版本、源SHA、OS/runner镜像版本、run ID/attempt、route。
- compile/unit/quic或tailnet、Go race/build/verify、ABI及testcontrol日志，`results.json`与`SHA256SUMS`。
- Tailnet额外包含本次SO、生成ABI头和冻结手写头及库SHA256。

节点状态目录及临时认证key不入归档。results保留`media_presented=false`、`input_feedback_verified=false`；此门禁验证六通道传输，不产生画面/音频/输入验收证据。

## 本机实际验证记录

| 检查 | 结果 |
|---|---|
| 完整任务63/报告57与42/53相关说明读取 | 完成 |
| 修改前53文件行尾/BOM及diff检查 | 通过，全部LF |
| 修改后限定62文件UTF-8/LF/尾随空白检查 | 通过 |
| Rustfmt 1.100.1解析与格式检查，Go gofmt解析与格式检查 | 通过；未做类型检查或编译 |
| 全部限定Python AST、Cargo TOML/锁、workflow YAML | 通过 |
| 原有native static_check.py及新增transport static_check.py | 通过 |
| 旧六个C ABI声明与HEAD逐项比较 | 完全一致，仅追加第7入口 |
| 140包锁依赖边唯一解析 | 通过；版本突变的静态锁输入被拒绝 |
| 分支策略8组输入 | dev2/main2及同仓PR接受，main/dev/外仓/错误PR拒绝 |
| 结果解析器文件样例 | 有效、空跑、ignored、filtered、缺门禁及锁变更共7项检查通过；样例仅位于scratch，不是传输运行结果 |
| 限定路径git diff --check | 通过 |
| Go/Rust编译、race、真实SO、两节点网络、完整FIN门禁 | 未运行，等待主代理推送后云端执行 |

静态证据：`C:/Users/HEI/.fastctx/world/conversations/codex-c1f67e2c/scratch/validation63.json`；基线`baseline63.json`；静态复核脚本`check63.py`；格式/diff日志`static63-0.log`至`static63-2.log`。这些检查没有执行run_cloud.py或装载原生库。

环境记录：首次调用rustfmt经过rustup代理，自动恢复了仓库指定且原先未完整安装的1.100.1工具链；发现后请求停止时安装已结束。后续直接调用已安装rustfmt.exe。没有执行rustc/cargo/go编译、应用启动或本机网络测试。

## 上游依据

实际下载固定源码到本会话scratch，只作读取与SHA256核对：

- [Tailscale v1.104.1 tsnet](https://github.com/tailscale/tailscale/blob/v1.104.1/tsnet/tsnet.go)：TCP dial/入站类型、listen注册冲突。下载hash `33cbbdde2afc71fd1ae92dcad811604d81d56b2b23906ce8c1dc06f2bc0bbaf7`。
- [Tailscale固定netstack](https://github.com/tailscale/tailscale/blob/v1.104.1/wgengine/netstack/netstack.go)：UDP绑定NIC=1及格式化错误。下载hash `2eafcead8f32d3b58755aa6982eedeebb0fd152439e1dd498edc152cc5751d1f`。
- [固定gVisor gonet](https://github.com/google/gvisor/blob/a6f909f08a72/pkg/tcpip/adapters/gonet/gonet.go)：CloseWrite直达ShutdownWrite。对应版本由官方go.mod固定为`v0.0.0-20260915211658-a6f909f08a72`，下载hash已追加到native/upstream-sources.json。

## 集成交接与待运行

主代理提交本报告列出的改动及57尚未提交的media-transport/tests基线后，推送Oreach dev2触发新workflow。消费本次相同SHA构建的原生库；旧库虽可加载，但半关闭会明确unsupported。顶层workspace注册和其他装配仍由主代理处理，本任务未修改顶层Cargo、media-api、core/ffi、平台UI或其他workflow。

新workflow必须两个矩阵均成功，并在Tailnet results中看到`tailnet_fin_gate=passed`、5个完整用例记录、testcontrol_exit_code=0，在QUIC results中看到7项完整用例。还需查看本次编译日志，以确认Go/Rust类型和依赖解析真实通过。本轮没有可引用的任务63云端run ID，不借用旧CI结果。

当前授权内的源码、CI、文档与静态工作已完成；待运行项是上述云端编译、Go race/C ABI及完整网络合同门禁。未Git写入/推送、未联系运行代理、未派子代理。

## 完整文件清单

以下清单仅列本轮相对基线实际修改/新增文件；报告之外共26个，均位于任务63限定范围。具体列表附后。

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/tunnel/src/native.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/tunnel/src/session.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/main.go`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/README.md`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/upstream-sources.json`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/ci/smoke_abi.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/include/oreach_tsnet.h`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/internal/bridge/bind_error.go`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/internal/bridge/integration_test.go`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/internal/bridge/io.go`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/internal/bridge/shutdown.go`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/internal/bridge/shutdown_test.go`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/native/tsnet/internal/bridge/types.go`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/media-transport/src/error.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/media-transport/src/tailnet.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/Cargo.lock`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/cloud_evidence.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/README.md`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/run_cloud.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/static_check.py`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/support.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/tailnet_limits.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/tailnet_routes.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/tailnet_socket.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/tests/media/transport/cloudcontrol/control_test.go`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/.github/workflows/media-transport-control2.yml`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/63-tailnet-fin-transport-ci.md`

执行签名：Codex · 任务63 · 2026-11-29（Asia/Shanghai）。验证等级：源码审查与静态检查通过；云端编译/网络/媒体运行待执行。
