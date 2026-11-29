# 69：双后端媒体会话长期租约与撤销

## 实施前方案

已完整阅读任务69、CLOUD-ONLY、报告59、DECISIONS与正式OpenAPI（3085行）。先记录方案，再核对当前源码、下游消费和CRLF；源码核对结论随后追加。全部工作在原目录直接编辑，仅会话合同、双后端实现/迁移/相关测试及本报告；无Git写操作，不联系或再派代理，编译与应用运行只能在真正GitHub云端进行。

1. 确认120秒是否实际取消媒体。当前OpenAPI明确规定过期取消连接，报告59指出core会将期限传给媒体取消链；须以当前源码再次确认并记录路径与行号。
2. 保留pending审批60秒、准入60秒与候选交换120秒。只有显式创建且目标明确批准的media_session可续租；diagnostic_echo保持原语义。
3. 双方分别使用设备Bearer经标准HTTP续租；每端120秒、建议30秒一次，有效会话期限取双方较早值，单次授权最多8小时，到期须新建并重新批准。续租绑定不可变参与者和grant，并处理设备撤销、重复请求和并发，不能单方无限续期。
4. 独立保留协调截止时间，不重发或延长准入秘密、不重开候选窗口；会话快照公开租约状态供端侧更新媒体期限。任一参与端可通过HTTP撤销，终态和过期不可恢复。说明退出、账号logout与设备撤销的准确边界。
5. SQLite/D1增量迁移兼容旧记录，不延长旧会话或改写诊断权限；OpenAPI唯一接口契约，派生合同保持一致。
6. 提供双方正常续租、单边停止、非参与者、未批准、过期重建、撤销不可恢复、诊断权限、重试/并发及迁移共享场景与双后端测试入口。仅本机静态解析、SQL检查、格式、hash，真实运行留待云端。

时间常量决策理由：120秒滚动期限与原初始会话窗口一致，30秒心跳提供多次网络重试机会；有效期限取双方最早确认，单端离线不能被对端续期掩盖；8小时覆盖普通工作时段，同时要求长时使用重新取得明确同意。主代理可据此发Issue记录决定。

## 源码与行尾核对（编辑前）

- Onexus当前分支dev2，工作区干净，`git diff --check`通过，`git ls-files --eol`所有文本均i/lf、w/lf；无需CRLF转换。105个原文件的SHA256基线保存在本会话scratch/baseline69.json。
- Rust `server/src/api/sessions.rs:206`与CF `cf-edge/src/sessions.ts:47`批准均写`expires_at=now+120`；Rust `store.rs:168`和CF `session-store.ts:9`按该值转expired并移除连接材料。
- Oreach `engine/core/src/control_plane/material.rs:113`把Session.expires_at作为连接期限；`transport.rs:309`交回该值；`established.rs:34-42`保存到AuthenticatedSessionRef，`:83-90`在validate失败后cancel并撤销MediaManager会话；`reference.rs:25`明确按该值到期。当前120秒会真实终止媒体，必须增加续租。
- 下游还有`material.rs:43`的now+120上界校验、`transport.rs:233`协调期间expires_at不可变校验，续租接入需区分固定coordination_expires_at与滚动expires_at。本任务仅记录影响，不编辑core/FFI。

实现采用每端独立lease_generation（从1开始，每次加1，同代重试无写入）。新增PUT/DELETE `/v0/sessions/{session_id}/lease`；原close继续对媒体作撤销。旧v3已accepted媒体保持原期限且没有media_lease，续租409，须重新申请；旧pending媒体在明确批准后可获得新租约。

## 实施结果

已在原工作目录实现双后端媒体续租/撤销、OpenAPI、v4迁移、共享HTTP场景及双后端迁移测试。Onexus修改20个现有文件、新增9个文件；另新增本报告和control2/contracts/media-session-renewal.scenarios.json。本轮仅静态验证已通过，真实编译、类型检查、workerd/D1、Rust HTTPS及媒体全链路均待GitHub云端验收。

没有Git写入、提交或推送，没有联系/再派代理，没有改其他仓库或工作流，没有本机安装/运行应用或runner。现有GitHub工作流仅检出远端分支，没有注入当前未提交工作区的入口；因此本轮没有触发检出旧代码的CI，也没有可归属于本次改动的云端run URL。主代理整合后执行既有Rust control2与CF control2工作流即可覆盖新增测试。

## 正式接口与字段（以OpenAPI为准）

唯一契约为 `Chenova-Onexus/openapi.yaml`。本节记录交付定位和消费影响；字段定义、认证、状态码和客户端期限义务均已写入正式OpenAPI。

| 入口/字段 | 精确行为 |
|---|---|
| `PUT /v0/sessions/{session_id}/lease`，operationId=`renew_session_lease` | 仅设备Bearer，正文严格为 `{"expected_grant":"media_session","lease_generation":1}`。每端各自从1开始，下一次加1；同代重试不增加期限、revision或事件，旧代/跳代409。无需Idempotency-Key。 |
| `DELETE /v0/sessions/{session_id}/lease`，operationId=`revoke_session_lease` | 无正文，任一参与设备可撤销pending/accepted媒体，返回当前Session。首次关闭reason=user_cancelled并清除连接材料；重复终态撤销不再次通知。诊断409，非参与者404，账号令牌403，已清理404。 |
| `Session.expires_at` | pending为60秒审批截止；诊断accepted仍固定120秒；新批准媒体为 `min(initiator_expires_at,target_expires_at,max_expires_at)`。每次有效续租只更新调用端，服务器取双方共同期限。 |
| `Session.coordination_expires_at` | accepted有效快照返回；批准时刻+120，媒体续租不修改。原60秒admission不重发、不延长；候选提交和输出受这个独立截止时间约束，窗口结束后PUT candidates为410 SESSION_EXPIRED，即使媒体租约仍有效。 |
| `Session.media_lease` | 只在新批准且仍有效的媒体快照出现。包含 `max_expires_at`、`renew_after_seconds=30`、`initiator_expires_at`、`target_expires_at`、`initiator_generation`、`target_generation`。两端初始generation=0、期限=批准+120；max固定批准+28800。 |
| `MailboxEvent.event_type=session_lease_renewed` | 每次真实续租递增会话revision，通知双方；不含秘密、候选或新的权限。客户端读取当前Session，不能凭事件延长本地授权。 |
| `Capabilities.limits` | 新增 `media_lease_ttl_seconds=120`、`media_lease_renew_after_seconds=30`、`media_session_max_seconds=28800`；原accepted_session_ttl_seconds=120保留。features.media仍false，不把控制面支持等同媒体验收完成。 |
| 原POST accept/create/close | 创建媒体必须显式请求且目标显式批准；不能用诊断授权转换。close的所有reason（含coordination_complete）对媒体都撤销整个会话，不能在媒体刚建立时调用close结束协调。 |

续租拒绝规则：未批准、诊断、已关闭/拒绝、旧accepted媒体无media_lease、对端有效设备凭据缺失均409；调用方token失效401；过期410，purge后404。同账号第三设备与跨账号设备404；账号令牌403。会话归属和两端设备身份固定，CF额外对存储公钥逐端比对；Rust设备ID由公钥派生且注册恢复不改密钥、先撤销旧会话。原权限不可变迁移触发器继续生效。

Rust借既有单连接事务把鉴权、维护、续租、通知和撤销串行提交。CF把双方有效凭据/归属/公钥/状态/代数检查和条件UPDATE放入同一D1 batch，失败全部回滚；每端代数独立，避免双方续租竞争一个expected_revision。响应前重取快照，关闭竞争最终不能恢复accepted。

## 撤销与客户端消费影响

- 用户主动结束媒体：本端立即停止媒体/输入、取消传输并停止自动续租，再DELETE lease或POST close。服务端提交即不可再续租。对端每30秒续租并GET当前Session，收到终态立即取消；控制面失联时最多运行至最后确认expires_at（任一端最后确认之后最长120秒）。实际端侧断开时序待core接入与云端全链路验收，后端本身不能直接切断P2P。
- 设备注销与恢复登记沿既有事务关闭全部未完成会话，旧token401，新token也不能恢复旧会话。账号logout保持原合同，仅撤销账号token；退出/切换账号必须同时停止本地媒体并显式撤销媒体会话或设备。
- 核心接入必须按角色读取各自generation，以递增代数续租；同一请求超时重放同代，不能盲目增长。快照校验账号来源、session_id、双方设备/公钥和media grant，忽略较旧revision，终态优先取消。
- `Chenova-Oreach/engine/core/src/control_plane/reference.rs:18`目前保存不可变expires_at，`:25`按它失效；需让同一媒体授权的当前期限可受可信新快照更新，并把更新落实到MediaManager租约，不能只更新HTTP状态。
- `Chenova-Oreach/engine/core/src/control_plane/established.rs:83`当前循环在引用/媒体租约任一失效时取消；接入新期限后仍保持退出、撤销与profile取消链。
- `Chenova-Oreach/engine/core/src/control_plane/material.rs:43`当前拒绝大于now+120的expires_at；媒体续期应按服务端时钟估计验证滚动租约和固定上限，协调材料另按coordination_expires_at及admission截止验证。
- `Chenova-Oreach/engine/core/src/control_plane/transport.rs:233`当前要求协调期间expires_at不变，应以固定coordination_expires_at验证候选交换；建议媒体建立成功后再开始续租。`:309`返回的媒体期限不能永久冻结为第一次快照值。
- `Chenova-Oreach/engine/core/src/control_plane/polling.rs:196`按state/expiry判断终态的逻辑需读取最新媒体快照，并持续消费有效租约期间的邮箱或GET。到期、重启或超过8小时必须新建请求、重新明确批准，不能重用admission/context。

上述路径仅只读检查，core/FFI修改仍由任务65/66负责。

## 数据库兼容

SQLite/D1新增0004_media_lease.sql，sessions追加4个可空截止字段和2个默认0的代数字段。仅为已有accepted行填入原expires_at作为coordination_expires_at；不改变旧expires_at、grant、材料、凭据、幂等记录或邮箱水位。已有accepted媒体无media_lease，续租409，正常结束或到期后重新申请；已有pending媒体经过显式批准后可进入新租约。原v2经0003的安全诊断默认仍保留。

Rust启动自动在事务中升级到user_version=4，旧程序按既有逻辑拒绝更高版本。CF迁移重建session_changed触发器，区分续租事件与候选事件。正式D1部署应按既有发布流程先暂停旧Worker写入、应用0004再切换新Worker，避免旧快照语义混用；本轮没有操作线上数据库。

## 测试源码与真实验证

新增 `cf-edge/scripts/media-lease-scenario.mjs` 由真实Rust HTTPS与真实workerd/D1共用，测试源码覆盖：

1. 明确媒体批准，未批准/第三设备/跨账号/账号token拒绝；非法grant、generation和未知字段拒绝。
2. 短准入仍有效时续租不改秘密或候选；原协调窗口结束后双方续租继续、单边续租不推动对端期限、候选发布停止。
3. 同代重试/并发只写一次，两端并发均保留代数；revision与邮箱事件数量一致，轮询资格随共同期限延长。
4. 任一端停止导致过期，过期不能恢复、重建须重新批准；固定最大期限截断；诊断权限不变。
5. 双端均可撤销、重复撤销、撤销与续租并发、close协调完成也撤销媒体；终态清理材料。
6. 对端凭据过期、设备恢复登记、设备注销后无法续租；旧token401、旧会话closed。
7. 新增两套v3→v4迁移测试，并适配既有v2升级测试，验证旧媒体不获自动续期、旧记录/权限/事件/材料/幂等保留及再次启动。

| 本机实际检查 | 结果与边界 |
|---|---|
| `python -B scripts/verify_openapi.py --sync`及最终只读检查 | 18路径、23操作；引用、权限约束、两端路由、派生JSON/Web UI合同一致。 |
| `python -B scripts/verify_server.py --static` | 35个源文件静态检查；空schema应用迁移DDL，78条Rust SQL仅EXPLAIN通过。 |
| CF迁移/SQL静态检查 | 空schema应用4版迁移DDL；55条含角色展开的SQL/guard EXPLAIN通过；36条CF源码/夹具绑定参数数量匹配。 |
| Python AST与SQL夹具 | 新增/修改文件解析通过；36处SQL调用静态检查，直接可计数参数匹配；没有执行应用场景或含数据的迁移用例。 |
| rustfmt 1.100.1 | 6个Rust改动文件解析与格式检查通过；未编译、未类型检查。 |
| `node --check` | 11个TS/MJS/config文件语法检查通过，未导入模块或执行Worker/测试。 |
| UTF-8、LF、BOM、尾随空白、SPDX、`git diff --check` | 29个Onexus改动文件通过。 |
| SHA256范围检查 | 10个workflow、manifest、lock、toolchain、wrangler配置与开工基线一致。 |

本机没有安装openapi-spec-validator/jsonschema；完整OpenAPI validator、AJV与Redocly校验留在既有云端任务。静态证据位于 `C:/Users/HEI/.fastctx/world/conversations/codex-92ce236f/scratch/`：baseline69.json、validation69.json、static69.py、sql_bindings69.py。

## 云端待执行与待验项

主代理整合当前工作区后，在真正GitHub托管runner使用现有锁定工具链执行。两套既有workflow无须修改即可纳入新增运行测试。

Rust（仓库根目录，Linux/Windows）：

```bash
python -m pip install -r tests/requirements.txt
npm --prefix cf-edge ci
npm --prefix cf-edge run contract:compile
python -B scripts/verify_openapi.py
python -B scripts/verify_server.py --static
cargo +1.100.1 fmt --all -- --check
cargo +1.100.1 test --locked --workspace
cargo +1.100.1 clippy --locked --workspace --all-targets
cargo +1.100.1 build --locked --release --workspace
CI=true python -B scripts/verify_server.py --runtime --binaries target/release
```

CF（先在仓库根目录执行合同检查，再进入cf-edge）：

```bash
python -B scripts/verify_openapi.py
python -m openapi_spec_validator openapi.yaml
cd cf-edge
npm ci
npm run contract:lint
npm run types
npm run contract:compile
npm run typecheck
npm run test:runtime
npm run build
```

待验：Rust类型/编译/Clippy、TS类型检查、完整OpenAPI schema与生成校验器；双backend真实HTTP共享续租场景、D1原子并发与触发器、v2/v3旧库升级；core更新媒体租约后跨120秒持续媒体、退出/撤销时实际断流、控制面断网时按已确认截止停输入/画面、8小时上限重建和诊断回归。当前短期夹具用例验证边界逻辑，云端真实长时媒体运行仍须单独取得证据。

## 改动文件清单

以下相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus`，全部为任务69相关合同、会话、迁移或验证入口：

- `cf-edge/migrations/0004_media_lease.sql`
- `cf-edge/scripts/media-lease-scenario.mjs`
- `cf-edge/scripts/smoke.mjs`
- `cf-edge/src/candidates.ts`
- `cf-edge/src/contract.json`
- `cf-edge/src/media-lease.ts`
- `cf-edge/src/router.ts`
- `cf-edge/src/session-store.ts`
- `cf-edge/src/sessions.ts`
- `cf-edge/src/types.ts`
- `cf-edge/test/lease-migration.spec.ts`
- `cf-edge/test/media-lease.spec.ts`
- `cf-edge/vitest.config.ts`
- `openapi.yaml`
- `scripts/verify_openapi.py`
- `scripts/verify_server.py`
- `server/migrations/0004_media_lease.sql`
- `server/src/api/media_lease.rs`
- `server/src/api/meta.rs`
- `server/src/api/mod.rs`
- `server/src/api/sessions.rs`
- `server/src/api/snapshot.rs`
- `server/src/store.rs`
- `tests/control_plane.py`
- `tests/grant_migration.py`
- `tests/lease_migration.py`
- `tests/media_lease_fixture.py`
- `webui/openapi.yaml`
- `webui/operations.js`
