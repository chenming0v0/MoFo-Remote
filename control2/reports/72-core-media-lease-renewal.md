# 72：引擎消费标准 HTTP 双端媒体续租

## 实施前方案与源码核对

2026-11-29，直接编辑 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach` 的 `dev2` 工作目录。已完整读取任务72、CLOUD-ONLY、报告65/69及正式 `Chenova-Onexus/openapi.yaml`（3271行），核对控制面、coordination、MediaManager授权guard、Engine停止路径、HTTPS客户端与真实云端测试入口。

1. 在控制面增加绑定会话/参与者公钥/grant/profile epoch的共享授权状态。锁内检查revision、双端generation、固定协调截止与8小时max；到期/终态/取消不可恢复。同一AuthenticatedSessionRef的克隆和MediaManager现有SessionLease读取同一状态。
2. mTLS与明确批准完成后，两端分别每30秒PUT自己的lease_generation并GET当前Session。超时重放同代，不从邮箱事件推导期限。旧accepted无media_lease和诊断不续租。
3. 使用可信HTTPS capabilities.server_time与Instant换算保守单调截止；媒体expires_at与固定coordination_expires_at分离，短admission与候选不随续租延长。
4. 保留25ms本地失效监视，HTTP独立执行；退出/切账号/设备注销/主动停止先取消真实授权与传输，再独立尽力DELETE lease，避免已退出profile阻止撤销。迟到响应不得恢复授权。
5. 增加边界测试源码与云端真实双HTTPS/双Engine长时用例；跨初始120秒确认实际流与DATAGRAM仍通，单端停止续租、控制面失联、后端终态必须撤销，诊断维持原语义。增加运行预算并保留日志。

改动前限定范围 `git diff --check` 通过；16个既有目标文件均UTF-8、LF、无BOM，`git ls-files --eol`为i/lf、w/lf，无需行尾转换。SHA256基线：`C:/Users/HEI/.fastctx/world/conversations/codex-c1a1e5ab/scratch/baseline72.json`。

源码确认：reference.rs原来保存不可变expires_at；authorization.rs的LeaseGuard每次调用该引用validate，因此共享状态能真正改变现有媒体租约。transport.rs原来比较滚动expires_at为固定值，已改为固定coordination_expires_at。旧worker退出后的close_session经过Profile.check，logout后会被拦截，媒体DELETE改用独立短请求。

## 交付状态

实现及本机静态验收完成：修改13个既有Oreach文件，新增4个文件，共17个；另更新本报告。云端编译、Clippy、单元测试和真实网络运行均待执行，当前没有本轮云端run URL或运行通过结论。

全部编辑在指定独占目录。未改media_manager、FFI、桌面、Android、shared/prototype、Onexus、Cargo、lock或workflow；标准TLS/QUIC与密码算法未改。coordination.rs核对后无需修改，与开工基线一致。无Git写入、提交、推送，无派发或联系代理。本机仅文件读取/编辑、静态解析、格式与hash检查。

## HTTP接口消费

唯一正式合同：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml`。

| 方法与路径 | 本轮core行为 |
|---|---|
| `GET /v0/capabilities` | 沿用建立前请求，核对固定server_instance_id，读取server_time并记录请求发出/返回的Instant。HTTPS origin、证书pin/CA策略沿用原Source。 |
| `PUT /v0/sessions/{session_id}/lease` | 新增内部自动消费，仅真实mTLS、明确媒体批准与MediaManager安装成功后启用。设备Bearer；正文严格为`{"expected_grant":"media_session","lease_generation":N}`；不加Idempotency-Key。双方各自从服务端初始代数0发出1，之后按本端已确认代数递增。 |
| `GET /v0/sessions/{session_id}` | 每个续租周期在PUT后读取；PUT响应丢失也尝试GET。既有邮箱提示仍触发GET，所有有效快照进入同一个授权校验/更新入口，事件本身不能延长授权。 |
| `DELETE /v0/sessions/{session_id}/lease` | 媒体worker结束后独立尽力执行，无正文/幂等键。使用原profile的设备Bearer与原HTTPS信任，独立取消标记，单次最多10秒；不经过已停止Profile的门禁，不阻塞worker退出。 |
| 原`POST .../close`、账号退出、设备撤销 | 原公开调用保持。主动close先本地取消；媒体worker退出还会尽力DELETE。logout/切配置/注销触发Profile取消链，设备注销原有后端原子撤销继续保留。 |

首个续租周期在媒体安装完成后30秒开始；成功周期按30秒调度。未确认请求保留pending_generation，超时、不可用或读取失败后5秒重试同代；429按Retry-After等待。可信GET可以确认响应丢失但已提交的同代请求。401/403、404、409、410、身份/合同错误停止授权；失联不增加期限。

每次快照核对：原Profile对象及epoch、原session_id、wire_version、requested_grant、双方公钥与其派生device_id、created_at、固定coordination_expires_at、固定max_expires_at、双方代数与各自期限、共同expires_at。max必须为协调截止减120再加28800；renew_after_seconds必须为30；共同期限必须等于双方期限及max的最小值。同代不能改变该端期限，本端代数不能越过已发出的pending_generation。

较旧accepted revision忽略；同revision不能携带不同期限/租约；终态优先取消，即使其revision较旧。已到期、已取消或已撤销的共享授权不会被后续accepted恢复。旧accepted媒体没有media_lease时保留固定期限，不创建续租worker；诊断同样保持固定期限与原诊断通路。

## 精确Rust接口与实际授权路径

新增唯一公开Rust方法：

```rust
// oreach_core::control_plane::AuthenticatedSessionRef
pub fn expires_at(&self) -> oreach_core::Result<u64>;
```

返回最近可信Session快照确认的Unix秒期限；引用已失效时返回错误。原`validate/session_id/peer_device_id/peer_public_key/route_id/grant`签名保留；调用方保留的旧克隆现在读取同一个`Arc<Mutex<SessionAuthorization>>`。

实际路径为：`RouteTransport.lease` → MediaManager既有`Authorization::validate/is_cancelled` → 同一`AuthenticatedSessionRef::validate` → 共享授权的单调deadline。新快照更新的是该deadline及expires_at，已交给平台的真实SessionLease随之生效。媒体generation仍为既有会话世代1，HTTP lease_generation是另一套独立计数，不改变媒体描述符或权限。

`Profile.active_reference`使邮箱GET、续租PUT/GET与建立后安装使用同一引用。安装时在同一锁序下复核已缓存快照，处理最后一次协调GET与安装之间到达的终态。退出先置取消标记；25ms媒体监视循环取消原生连接、撤销manager并清理一次性transport。网络线程不承担到期计时，HTTP等待不会阻塞本地停止。

JSON不新增操作。`status.expires_at`在续租周期后更新，`control_plane.sessions`保留公开Session的media_lease与coordination_expires_at；`AuthenticatedSessionRef`和SessionLease是实时授权判据。原`media_authorized`、`media_ready=false`、grant、role与route_id含义保持。

内部适配变化：`transport::establish`返回`(DirectSession, SessionAuthorization)`；`established::serve`接收该共享状态的初始值；`material::validate/materials`接收服务端时间估计；`candidates::gather`接收服务端时间下界。公开`coordination::ApprovedContext`与`coordination::connect/ContextRegistry`签名不变。

服务端时间换算采用保守上界：`deadline = capabilities请求发出Instant + max(expires_at - server_time - 1, 0)`。秒级精度和网络往返只会减少本地可用时长；运行中系统墙钟回拨不延长媒体deadline。发布候选用响应返回时锚定的服务端时间下界，避免把慢请求耗时加到候选TTL。候选/准入仍受固定协调窗口与原60秒准入限制，续租不重发或重新消费context。

## 测试源码与证据分类

新增`lease_tests.rs`的6个纯快照/单调时钟测试，覆盖双角色同代重试、共同期限与共享引用更新、较旧revision、同revision不一致、双方身份/grant/固定上限/代数、终态优先、取消/到期不可复活、旧媒体/诊断不续租、8小时截止、网络往返预算与终态/续租并发。`material_tests.rs`新增滚动期限不能延长准入与协调窗口的测试。上述均只完成静态解析，执行留在云端。

云端编排保留原49场景与65前三个媒体场景，将65第四个固定到期场景改为控制面失联后真实到期；新增4个媒体lease场景，总计9个：

1. 原49真实HTTPS登记、批准、mTLS诊断、撤销与profile隔离。
2. 原65显式grant、offer控制帧、唯一读者、双向流/DATAGRAM及关闭回收。
3. 原65拒绝、诊断不得升级与设备注销撤销。
4. 原65profile logout使保留的媒体租约失效。
5. 两端控制面完全失联，等待真实已确认期限；引用与真实发送失效，网络恢复后不得复活。
6. 双端真实续租并持续130秒检查同一媒体租约和双向DATAGRAM，超过初始窗口后再验证流与反向数据；真实后端已提交PUT丢响应后必须同代重试；确认协调截止/max不变、原准入与候选消失，再由后端DELETE终态撤销两端。
7. 仅阻断target的PUT lease；initiator正常递增，target保持0，共同期限不延长；临近原截止仍检查字节通路，到期后两端必须失效。
8. 真实diagnostic_echo保持原期限、probe有效、不能领取媒体transport，至固定截止失效，HTTP日志中不得出现媒体PUT lease。
9. 主动MediaManager撤销立即使本地SessionLease失效，worker尽力DELETE后端；等待对端关闭并跨下一个30秒周期确认续租停止。

故障代理只在云端测试脚本中实现，使用真实后端生成的证书并验证上游TLS。它通过测试目录中的fault.json阻断HTTP、丢弃一次已提交PUT响应或调用真实DELETE，不改数据库/时钟/租约数据，不提供生产Engine测试开关。每个场景独立创建两套真实Onexus HTTPS实例，避免注册配额和前一场景污染。媒体host/route仍为65的受控fixture；HTTPS、mTLS与QUIC字节真实，音视频呈现/输入反馈未由这些测试覆盖。

编排预算：云端预编译最多900秒，网络场景总预算1800秒、单场景最多360秒。每场景保留`control-plane-test.log`、两份Onexus日志及脱敏`https-events.jsonl`（方法、路径、设备ID、代数、revision、期限，不记录Bearer/准入秘密）。根目录保留build.log及增量control-plane-results.json，失败/超时也写failed状态与当前场景；全部场景成功才写passed。

## 本机实际验收

- rustfmt 1.9.0-stable，edition2021、skip_children=true：本轮Rust文件语法与格式检查通过。
- `python -B engine/ci/control_plane_static.py`：29个文件、原注册签名向量及控制面调用链检查通过。
- `python -B tests/media/manager/check_connection_static.py`：66个文件静态合同检查通过。脚本保留的accepted_expiry标识现在明确指固定coordination_expires_at。
- `python -B engine/ci/check_static.py`：277个文件UTF-8/LF、TOML、Python AST、绑定配置检查通过。
- 正式派生OpenAPI的PUT/DELETE operation与SessionLeaseRequest/MediaSessionLease字段、9个云端场景入口静态匹配通过。
- 限定范围`git diff --check`、UTF-8/LF/BOM/尾随空白/末尾换行和SHA256检查通过；coordination.rs、grant.rs、registration.rs与开工基线一致。

静态证据目录：`C:/Users/HEI/.fastctx/world/conversations/codex-c1a1e5ab/scratch/`，文件为baseline72.json、static72.json、validation72.json。没有执行本机cargo编译/测试、网络、媒体程序或自托管runner。

## 云端引用、命令与待验

只读Git核对：Onexus本地HEAD及本地`origin/dev2`均为`b5cf51fbbd1afaa7c61981bf89b448570411128f`，提交标题“feat: 增加双方独立媒体续租与撤销接口”，合同及相关实现无工作区差异。本轮未联网重新核实远端。Oreach核对时HEAD为`20eeeee80f95a0b495142c3e7701f9bd75f496e4`；72修改仍在工作区，尚未形成包含本轮代码的提交。

主代理整合并推送72后，需将`Chenova-Oreach/.github/workflows/engine-control2.yml`的`Checkout fixed real control-plane server`中ref从`8629e79143bba7552945011a3e30b5cb46ec73c5`改为确认已推送的`b5cf51fbbd1afaa7c61981bf89b448570411128f`，运行脚本时附`--backend-sha`记录完整后端版本。现有证据上传目录递归包含新增的逐场景日志。job当前timeout-minutes=40，整合时应按完整构建加最长测试预算核对，必要时提高至60；本轮不编辑workflow。

以下命令只在真正GitHub托管runner执行（假设按现有workflow将Onexus检出到`build/onexus-control-plane`）：

```bash
# Chenova-Oreach仓库根目录；Onexus须检出上述完整SHA。
cargo +1.100.1 build --locked --release \
  --manifest-path build/onexus-control-plane/Cargo.toml -p onexus-server
cargo +1.100.1 test --locked --manifest-path engine/Cargo.toml \
  -p oreach-core --lib
cargo +1.100.1 test --locked --manifest-path engine/Cargo.toml \
  -p oreach-core --test coordination --test routes \
  --test media_manager_lifecycle --test media_manager_pairing -- --test-threads=1
cargo +1.100.1 clippy --locked --manifest-path engine/Cargo.toml \
  -p oreach-core --all-targets -- -D warnings
RUSTUP_TOOLCHAIN=1.100.1 python -B engine/ci/control_plane_e2e.py \
  --onexus-bin "$GITHUB_WORKSPACE/build/onexus-control-plane/target/release/onexus-server" \
  --engine "$GITHUB_WORKSPACE/engine" \
  --backend-sha b5cf51fbbd1afaa7c61981bf89b448570411128f \
  --output "$RUNNER_TEMP/control-plane72-evidence"
```

脚本要求CI=true、GITHUB_ACTIONS=true、RUNNER_ENVIRONMENT=github-hosted，由真实runner提供；不得在本机设置这些值运行。云端需归档整个control-plane72-evidence目录，并记录包含72的Oreach提交SHA与workflow run URL。

待验：Rust类型/编译/Clippy；6个状态边界及新增准入测试执行；9个真实网络场景（含跨120秒持续字节、单边续租失败、双端失联、终态、主动停止、logout/注销与诊断回归）。8小时上限由快照/单调时钟边界测试覆盖，本轮没有8小时真实长跑证据；CF后端运行沿69的独立合同测试，当前Engine编排使用Rust Onexus。平台66/67的真实音视频和输入反馈仍由对应云端验收取得。

## 完整改动路径

以下路径相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`：

- `engine/core/src/control_plane/candidates.rs`
- `engine/core/src/control_plane/established.rs`
- `engine/core/src/control_plane/lease_state.rs`（新增）
- `engine/core/src/control_plane/lease_tests.rs`（新增）
- `engine/core/src/control_plane/material.rs`
- `engine/core/src/control_plane/material_tests.rs`
- `engine/core/src/control_plane/mod.rs`
- `engine/core/src/control_plane/polling.rs`
- `engine/core/src/control_plane/profile.rs`
- `engine/core/src/control_plane/reference.rs`
- `engine/core/src/control_plane/renewal.rs`（新增）
- `engine/core/src/control_plane/signaling.rs`
- `engine/core/src/control_plane/transport.rs`
- `engine/core/tests/control_plane_media.rs`
- `engine/core/tests/control_plane_media_lease.rs`（新增）
- `engine/core/tests/support/control_media.rs`
- `engine/ci/control_plane_e2e.py`

报告：`C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/72-core-media-lease-renewal.md`。
