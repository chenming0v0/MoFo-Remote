# 49 · 控制面与真实线路闭环

## 实施前方案与范围

已完整读取任务49、43、报告35/40/42/44、正式 Onexus/openapi.yaml（3051行），并检查 core 全部控制面、session/lifecycle、mini、FFI 转发与 tunnel Node API。当前控制面尚未接入；现有诊断 worker 独占 DirectSession.recv。基线 git diff --check 通过，core 现存文件均 LF，无需换行转换。

唯一源码写范围：Chenova-Oreach/engine/core/src/{lib,backend,coordination,devices,routes,tunnel}.rs、control_plane/**、core/Cargo.toml、core/tests/control_plane*.rs 与 route*.rs、ffi/tests/control_plane*.rs、ci/control_plane*。另写本报告。Ornova、其他 core 文件、媒体公共合同、平台/UI、根 Cargo/workflow 全部由各 owner 维护。只用 fastctx；不进行 Git 写、本机编译、代理调用或联系。

1. backend 保留 HTTPS/证书校验/禁止重定向，增加有界结构化错误分类、幂等头及可取消请求。注册在 core 内重建完整域分离 signing_input，核对规范 origin、capabilities 实例、真实账号、设备、公钥、60秒期限；以 Zeroizing PKCS8 和 ed25519-dalek 完成受限注册签名，绝不新增通用签名入口。
2. 新增按 profile + origin + instance + account 隔离的设备控制状态；账号/设备令牌分开驻留并清零。串行登记，显式监听窗口、90秒租约且续租间隔至少30秒、至少2秒邮箱轮询、游标失效后快照恢复、revision 去重、明确批准/拒绝/关闭。退出/撤销先取消本地工作并清理状态。
3. routes 保存30秒不透明路由选择，绑定目标、来源、账号授权、peer key、权限和生命周期。connect 保留 invite 输入，route_id 明确失效则失败。当前 HTTPS 服务线路统一标 direct-quic，测量明确 server 与 device。
4. 协调使用同一 UDP socket 发布候选和公开根证书、校验获批参与者/期限，再调用35 coordination::connect / ContextRegistry::listener。新 control_plane 装配线程在 mTLS 成功后只调用已有 session::serve，不新增 recv 消费者。提供仅含已认证身份/权限/撤销状态的 Rust 安全引用，后续媒体会话管理另行接入。
5. tailscale 按42 payload.op 接入真实 Node；可信 Rust 平台入口初始化库，通用 JSON 不接受任意库路径加载。状态/登录/peer/ping 来自 Node；路由拨号实际调用 Node::dial，socket 留在 Rust，明确 transport_ready 与媒体完成状态的差别。
6. 新增 GitHub 专用临时真实 Onexus HTTPS + 双 Engine 测试编排入口，覆盖注册、租约、审批、候选、mTLS、双向 probe、关闭/撤销/多配置隔离；加注册绑定与路由过期/取消回归。仅在本机运行静态脚本、rustfmt语法/格式、字段映射和差异检查，编译/运行证据交主代理云端产生。

## 实施与验证结果

2026-11-29：独占范围内的源码实现、静态检查和云端真实测试入口已完成。Rust 编译、Clippy、真实 HTTPS/mTLS、Tailscale 数据测试尚未运行，由主代理在 GitHub 执行并依据实际结果继续集成。没有将静态检查计为网络运行通过。

### 文件清单

下列路径相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine`：

| 文件 | 结果 |
|---|---|
| core/Cargo.toml | 增加精确版本 ed25519-dalek 2.2.0，开启 pkcs8/pem/zeroize |
| core/src/lib.rs | 注册 control_plane/routes/tailscale 操作，运行时能力、安全引用及可信配置入口，取消和会话所有权管理 |
| core/src/backend.rs | 可取消 HTTPS、幂等头、结构化错误码、响应大小与日志脱敏边界 |
| core/src/coordination.rs | context 单次消费；复用35的标准传输协调接口 |
| core/src/devices.rs | 设备控制 JSON 路由、审批后启动连接、超时精确取消当前 worker |
| core/src/routes.rs | 引擎存储的限时选线、权限/身份绑定、真实邀请/控制面/TS连接 |
| core/src/tunnel.rs | 42 Node 适配、可信初始化、真实登录/状态/测量/拨号、退出代次和 socket 回收 |
| core/src/control_plane/mod.rs、profile.rs | 配置隔离、登记生命周期、内存凭据、退出/撤销和重新登记互斥 |
| core/src/control_plane/registration.rs | 完整绑定校验、本机重建域分离原文、受限注册签名 |
| core/src/control_plane/polling.rs、signaling.rs | 租约、邮箱、revision、游标恢复、批准/拒绝/关闭及幂等重试 |
| core/src/control_plane/candidates.rs、material.rs | 同 UDP socket 的 host/STUN、候选/证书/权限/准入检查 |
| core/src/control_plane/transport.rs、reference.rs | HTTP 协调到真实 mTLS 的装配、单一诊断读者、可撤销认证引用 |
| core/src/control_plane/material_tests.rs | 候选身份、证书、权限、期限回归；registration/backend 各自附单元测试 |
| core/tests/routes.rs | 真实邀请选线、旧 connect 兼容、错误目标、30秒到期和有界取消 |
| core/tests/control_plane_e2e.rs | 双 Engine + 双真实 HTTPS 实例集成测试（ignored，仅云端） |
| core/tests/control_plane_tailscale.rs | 真实原生 Node peer/ping/UDP 拨号及注销后失效测试（ignored，仅云端） |
| ffi/tests/control_plane.rs | 现有 FFI 转发、能力及稳定错误码回归 |
| ci/control_plane_static.py | 独占文件/正式合同/注册向量/调用链静态检查 |
| ci/control_plane_e2e.py | GitHub 专用真实 Onexus 实例创建、HTTPS 就绪、测试与结果归档 |

### 冻结 JSON 合同

仍使用 `Engine::request(operation, payload)`；payload 为 JSON 文本，沿现有 FFI 透传。正常返回 JSON；错误沿现有 `Error {code,message}` / FFI `Failure {code,detail}`。

`operation=control_plane`：

| payload.op | 字段 | 返回与语义 |
|---|---|---|
| register | source、token 或 username/password、display_name、platform | source={profile_id,url,fingerprint?,certificate_pem?}；platform=windows/android；返回公开账号/设备/租约状态 |
| status | profile_id | profile_id/source/origin/server_instance_id/account/device/registered/expires_at/lease/listening_until/polling_until/sessions/error |
| list | profile_id、cursor? | 正式设备列表分页 items/next_cursor |
| listen | profile_id、listen_window_seconds | 1–120秒；首次返回 lease_expires_at/heartbeat_after_seconds/listening_until |
| stop_listening | profile_id | 本地批准窗口立即关闭；租约限频期间返回 update_pending，下一次续租同步服务器 |
| sessions | profile_id | 本地公开快照 items，移除 admission/candidate_sets |
| accept | profile_id、session_id、expected_revision、expected_peer_public_key、user_confirmed、idempotency_key、bind_addr?、advertise_addr? | 必须明确确认；返回公开 accepted 快照，异步执行握手；重复同批准不会替换已有 listener |
| reject | profile_id、session_id、expected_revision、idempotency_key | 返回公开 rejected 快照 |
| close | profile_id、session_id、reason | reason=user_cancelled/connect_failed/coordination_complete；先取消匹配本地会话 |
| logout | profile_id | logged_out=true、remote_revocation=pending；本地取消完成后后台撤销设备及账号 token |
| revoke | profile_id、device_id | 撤销本机设备时立即取消，返回 revoked=true、remote_revocation=pending；其他设备等待 DELETE 成功再返回 revoked=true |

账号 token 必须为 a1_，设备 token 为 d1_，二者隔离保存；注册响应不返回设备 token、签名器或私钥。token 与密码登录不能混用。幂等键为非零16字节小写十六进制，peer key为32字节规范base64url。`url` 只接受 HTTPS origin，不允许路径、跨源重定向或凭据。

`operation=routes` 示例：

```json
{
  "target_device_id": "设备ID或Tailnet稳定peer ID",
  "sources": [{"profile_id":"home","url":"https://server.example","fingerprint":"已确认的证书指纹"}],
  "include_tailscale": false
}
```

- sources 为已登记配置；可传 token，但必须等于该配置的账号 token。certificate_pem/fingerprint 与注册时信任配置必须一致。返回 `{target_device_id,generated_at,routes}`。
- 每条可用 route 含 route_id、target_device_id、expires_at、available=true、source、path、grant；HTTPS 控制来源额外有 profile_id/name/latency。不可用来源返回 available=false/reason_code，不产生可连接 ID。
- route_id 是引擎内随机记录，最长30秒，绑定目标、profile epoch、peer key、授权；TS再绑定 runtime epoch/generation/network/port。到期返回 route_expired，失效或目标不匹配返回 route_unavailable。
- 自建与可信官方 HTTP 服务都标 `path=direct-quic`；HTTPS 耗时标 `latency.target=server`。probe 才是设备 RTT，并绑定 session_id/route_id/peer_device_id 和 Unix毫秒 measured_at。没有虚构 relay 数据通道。
- 邀请来源可传 invite/expected_peer_public_key。TS来源传 include_tailscale=true、tailscale_port、tailscale_network（默认udp，可tcp）；peer身份来自真实 Node Snapshot。
- `source=official` 只能由可信 Rust 平台入口 `configure_official_origin` 设置。普通 JSON 来源不能自称官方。
- route expires_at/generated_at/latency.measured_at 为 Unix毫秒；control_plane 中正式 Onexus 的 expires_at/listening_until 等仍为 Unix秒。

`operation=connect`：

```json
{"route_id":"引擎返回的ID","target_device_id":"对应目标","bind_addr":"0.0.0.0:0"}
```

可附 advertise_addr/expected_peer_public_key；当前 verification_code 返回 unsupported。指定 route_id 不得同时传 invite。现有 `{"invite":"...","expected_peer_public_key":"..."}` 保持可用。显式选线失败不回退到其他来源。

控制面 connect 返回真实 `connected`；中间状态为 connecting/awaiting_approval，可从 status 获取 control_session_id。等待上限85秒，超时只取消该次 worker，不误取消后续连接。Tailscale connect 真正执行 Node::dial 后返回 `status=transport_ready, media_ready=false`；socket 保留于 Rust。

`operation=tailscale` 的 op 固定：initialize/snapshot/login_interactive/login_auth_key/logout/ping/cancel/stop/network_update。字段沿42合同，额外允许 initialize 携带 network_state。initialize 前必须由可信 Rust 平台调用 `configure_tailscale(PathBuf, oreach_tunnel::Config)`；JSON 可省略 library_path/state_dir/hostname/control_url，传入时必须与可信值相同。没有可信配置时返回 permission_denied。平台 FFI 配置包装由后续任务补入。

Snapshot、Peer、Measurement 沿42原生合同原样序列化：TS path=unknown/direct/derp/peer_relay，measurement_state=unmeasured/ok/unreachable/stale。不把本轮诊断的 success 标签强加给 TS。

### 身份、生命周期与资源所有权

1. 注册必须核对 capabilities 实例、账号主体、规范 origin、本机设备ID/公钥和60秒期限，再逐字节重建 `ornova/register/v0\0` signing_input。PKCS8 临时字符串由 Zeroizing 管理，dalek SigningKey 开启 zeroize feature 的 Drop 清零。没有新增任意消息签名接口。
2. 每个配置独立持有 origin/instance/account/token/epoch/信令状态。单一 Engine 的同 origin 本机身份只属于一个活动配置，最多16配置；登记串行，防止轮换token交叉失效。账号与设备token只驻留core内存，退出后释放；重启需重新登记。平台SecretStore持久化不在本轮实现中。
3. 租约由服务器给90秒，续租至少31秒；监听上限120秒，续租沿用最初授权终点。邮箱至少4秒且只在服务器授权窗口内读取；429/503读取Retry-After，游标过期先取得新水位再分页恢复快照，revision防旧状态覆盖。登记后的恢复只取公开快照，不恢复旧context。
4. 参与者ID由公钥重新派生，校验 diagnostic_echo/ornova/0.2、candidate generation/期限/地址、证书与公钥绑定。host/STUN使用同一个UDP socket，Endpoint接管前完成；context 在本地单次消费，不能通过HTTP重取重新发行。
5. 调用35的 ContextRegistry::listener / coordination::connect 建立真实 mTLS，成功后完整 DirectSession 交给现有 session::serve。新增模块没有第二个 DirectSession.recv；session.rs 无需 patch。
6. `Engine::authenticated_session()` 返回可 Clone 的 AuthenticatedSessionRef，只公开 session_id/peer_device_id/peer_public_key/route_id/grant/validate。每次消费应调用 validate；退出、撤销、断开或协调会话期限到达立即失效。当前 grant仅diagnostic_echo，最长随accepted协调会话约120秒，不是媒体授权。
7. `Engine::tailscale_socket(route_id)` 返回真实 oreach_tunnel::Socket，供后续媒体传输层接入 read/write；不暴露UI原生句柄。注销/停止/重选线关闭旧socket，generation阻止注销前或注销期间选线继续拨号。
8. HTTP等待每25ms检查取消，总请求上限10秒，Tokio运行时使用有界shutdown以免DNS退出阻塞。worker停止等待上限900ms；超过时保留旧worker所有权，后续切换必须等其退出，防止旧线程写入新会话。TS snapshot最多1000ms，logout最多900ms等待取消再1000ms原生调用。
9. logout/本机revoke先完成本地取消，后台DELETE和账号logout各最多10秒；remote_revocation=pending表示尚未确认服务器完成。后台撤销期间禁止同origin重新登记，避免旧DELETE误撤销新token。其他配置继续可用。
10. HTTPS保持证书验证/指纹确认、禁止redirect、独立凭据请求；错误仅保留固定中文说明与稳定code，不返回服务端任意message。新增源码没有请求、TLS材料或AUTHKEY日志。

### 已执行静态验收

| 检查 | 证据与结果 |
|---|---|
| control_plane_static.py | 22个独占源码/测试/脚本文件；UTF-8/LF、Python AST、Cargo TOML、6组正式请求字段、正式签名向量逐字节匹配、真实调用链与唯一recv检查通过 |
| engine/ci/check_static.py | 最终复查176个文件通过；数量含并行任务文件，本任务未改这些文件 |
| rustfmt --edition 2021 --config skip_children=true | 独占Rust源和测试解析/格式检查通过；非编译检查 |
| git diff --check | Oreach与本报告差异无空白问题 |
| 非独占core哈希 | session/lifecycle/diagnostic/error/media/trust六文件与任务开始基线完全一致 |
| Rust编译/Clippy/网络用例 | 本机未执行，待主代理GitHub运行 |

本机静态证据：`C:/Users/HEI/.fastctx/world/conversations/codex-b335f26f/scratch/validation49.json`、`scope49.json`、`baseline49.json`。没有Git写、代理联系或本机媒体运行。

### 主代理云端执行入口

先由主代理完成已知 Ornova 类型推导编译修复及依赖rev更新，并在云端更新 engine/Cargo.lock 以纳入新增 dalek 依赖。本轮未修改根Cargo/lock/workflow，也未把已知 Ornova 问题归咎于控制面运行。

在 GitHub Linux runner 的 engine 目录执行（路径由checkout位置决定）：

```bash
cargo clippy --locked -p oreach-core -p oreach-ffi --all-targets -- -D warnings
cargo test --locked -p oreach-core --lib
cargo test --locked -p oreach-core --test routes -- --test-threads=1
cargo test --locked -p oreach-ffi --test control_plane
```

真实HTTPS测试需先云端构建 Chenova-Onexus 的 `onexus-server`，再执行：

```bash
python -B "$GITHUB_WORKSPACE/Chenova-Oreach/engine/ci/control_plane_e2e.py" \
  --onexus-bin "$GITHUB_WORKSPACE/Chenova-Onexus/target/release/onexus-server" \
  --engine "$GITHUB_WORKSPACE/Chenova-Oreach/engine" \
  --output "$RUNNER_TEMP/control-plane49-evidence"
```

脚本要求 `CI=true` 和 `GITHUB_ACTIONS=true`，使用CLI init生成两个独立真实HTTPS实例和数据库；证书由CLI生成，Python验证其TLS并计算pin供Engine核对，不关闭TLS验证。自动注册临时账号，不需要个人密码。实际执行 `cargo test --locked -p oreach-core --test control_plane_e2e -- --ignored --test-threads=1`。测试包括：注册签名、两个实例配置隔离、租约真实续期且监听终点不延长、拒绝及未确认批准拒绝、pending取消小于1秒、重复同批准、真实候选/证书交换、双向mTLS probe、安全引用、远端设备撤销、本地logout和另一配置继续工作。输出control-plane-test.log及成功时的control-plane-results.json（含GitHub run/SHA）；进程在finally回收。

TS额外集成测试使用42的真实原生库与官方testcontrol测试实例，环境需提供 OREACH_TSNET_TEST_LIBRARY、OREACH_TSNET_TEST_CONTROL、OREACH_TSNET_TEST_AUTH_KEY（一次性测试key）、RUNNER_TEMP、CI=true：

```bash
cargo test --locked -p oreach-core --test control_plane_tailscale -- --ignored --test-threads=1
```

该测试构造core客户端与原生Node服务端，验证真实peer/ping、route选择后的UDP回文，以及logout后旧route/socket失效。testcontrol实例由云端42测试环境提供；本轮没有新增其进程编排或修改42目录。

后续平台与媒体集成需要：添加受信FFI配置包装、从安装路径初始化TS及Android网卡快照、使用Rust认证引用/TS Socket接入媒体session manager。本任务的控制面诊断连接和TS socket就绪不作为远控媒体完成的验收结论。
