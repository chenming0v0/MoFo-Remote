# 59：双后端媒体授权

## 实施前方案

2026-11-29：完整读取任务59、CLOUD-ONLY、DECISIONS（含D008/D010/D011）、报告53与49，以及正式OpenAPI全部3051行和双后端会话、存储、迁移、邮箱、校验与测试入口。根仓与Onexus均为dev2；Onexus初始工作区干净，git diff --check通过，索引与工作树全部文本为LF，无CRLF转换需求。

现有逻辑：创建请求仅允许diagnostic_echo，两后端会话表均未保存grant，快照硬编码诊断；批准只校验目标设备与expected_revision；终态删除准入材料和候选，邮箱只带会话ID/revision。Rust以单连接事务串行执行，CF以D1 batch/guard及触发器实现原子变更。设备持钥签名、同账号/参与者限制与注册恢复/设备注销撤销均已有实现。

1. 以openapi.yaml定义SessionGrant枚举diagnostic_echo/media_session，创建显式必填、快照及邮箱事件一致返回。增加SessionAcceptRequest.expected_grant：省略仅按diagnostic_echo，媒体必须明确确认media_session；错误枚举400、与会话绑定值不符409。保持拒绝、关闭等请求无修改grant入口，21个操作及ornova/0.2不变。
2. Rust SQLite与CF D1各增加0003迁移：sessions与events新增非空grant列，安全默认diagnostic_echo；sessions枚举CHECK与不可变触发器防止中途提权，原会话/凭据/游标记录不清空。CF更新事件触发器，Rust事件从会话读取grant。
3. 创建时保存grant，快照/列表/邮箱均读存储值；批准确认grant后才生成准入材料。沿用真实签名登记、ACL、有效期、撤销和终态清理；不改变账号logout仅撤销账号令牌的原契约，设备注销继续撤销该设备会话。
4. 更新OpenAPI派生JSON/webui，补共享真实API媒体用例、数据库期限夹具与升级测试源；覆盖显式媒体批准、双方一致、诊断不可提权、非法grant、幂等重试、游标增量、拒绝/过期/关闭/设备注销/重新登记撤销。
5. 本机仅编辑、静态解析、合同与哈希检查；应用编译、数据库运行测试、真实HTTPS/workerd与媒体运行均留待真正GitHub Actions。最终补齐逐文件清单、云端命令与Oreach最小接线。

写入范围仅Chenova-Onexus相关源码/合同/测试/脚本与本报告；不改workflow、Cargo.lock、版本或依赖rev，不提交/推送，不联系或派代理。

## 实施结果

任务59的源码、OpenAPI、派生合同、迁移与云端测试入口已完成，Onexus共修改/新增24个文件。本机静态检查通过；本轮没有编译、应用测试或云端运行结果。所有变更留在dev2工作区，未提交/推送。最终是否通过验收，以主代理整合后真正GitHub Actions的输出为准。

### 接口与授权行为

| 接口/结构 | 改动与行为 |
|---|---|
| `POST /v0/sessions` / `SessionCreateRequest` | `requested_grant` 必填，使用统一 `SessionGrant` 枚举：`diagnostic_echo` / `media_session`；非法值、数组、null、缺失返回400。成功时把原值写入会话，pending不发候选或准入材料。 |
| `POST /v0/sessions/{session_id}/accept` / `SessionAcceptRequest` | 新增可选 `expected_grant`。旧调用省略时只按 `diagnostic_echo`；媒体必须传 `expected_grant=media_session`。确认值与会话不符返回409 `STATE_CONFLICT`，非法值400。仍只允许目标设备、同账号及参与者检查，并进行pending/revision CAS；全部核对成功后才创建准入材料。 |
| `GET /v0/sessions/{session_id}`、`GET /v0/sessions`、所有会话变更响应 | `requested_grant` 从数据库读取，创建、批准、拒绝、关闭、过期、撤销与幂等重放始终使用同一值。旧记录固定返回诊断。 |
| `GET /v0/mailbox` / `MailboxEvent` | 增加必填 `requested_grant`，事件产生时复制会话权限；原event_id、水位、revision和游标机制保持，分页及增量不会把媒体提示改成诊断。事件仍需通过session_id取得当前有效快照才能使用授权。 |
| reject / close / candidates | 不接受改写grant的字段，提交则400；终态清除准入、候选和候选中的公开证书，后续发布候选失败。 |
| 设备注销/重新登记 | 沿用真实设备签名、账号ACL与事务撤销：关闭未完成会话，保留绑定grant，移除连接材料，使旧设备token失效。 |
| 账号logout | 保持原21操作合同：只撤销当前账号token。Oreach的退出流程须按原设计同时撤销设备并取消本地会话；共享测试分别覆盖账号logout和设备注销。 |

ALPN/`WireVersion`保持`ornova/0.2`。协调120秒、准入60秒、pending60秒、终态保留300秒不变。媒体grant不自动把 `features.media` 设为true，不能用线路连通性或诊断批准启动媒体。

Rust批准与写入在现有单连接事务内完成；CF批准增加同一D1 batch内的grant guard。幂等键正文摘要包括grant确认字段，冲突正文409；返回前重建当前快照，关闭/过期/撤销后不重放旧材料。

### 数据库迁移

- `server/migrations/0003_session_grant.sql`：为sessions和events增加非空`requested_grant`，默认诊断，CHECK只接受两种枚举；sessions增加`session_grant_immutable`触发器，任何改值都ABORT `STATE_CONFLICT`；`user_version=3`。
- `cf-edge/migrations/0003_session_grant.sql`：相同列、默认值、CHECK和不可变触发器；重建`session_created`与`session_changed`，让每次真实事件写入都携带`NEW.requested_grant`。
- 0003不删除现有会话、候选、事件、凭据或幂等记录，也不重置游标水位。Rust启动按数据库版本自动在事务内升级；D1通过既有migration工具升级。新库依次应用0001–0003；v2直接升级0003。更早v1仍经过原0002对ornova/0.1旧协调态的清理策略，0002文件未改。
- 迁移期间应暂停旧Worker写入，先应用0003再启用新代码，避免仍硬编码诊断的旧Worker读取新媒体记录。Rust v3数据库会被旧版本程序拒绝，应按既有备份流程回滚整套版本。

### 完整改动路径

以下路径相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，全部属于任务59范围。

| 路径 | 修改内容 |
|---|---|
| `Chenova-Onexus/openapi.yaml` | 唯一正式合同；统一grant枚举、批准确认、邮箱权限、生命周期语义与媒体示例。 |
| `Chenova-Onexus/webui/openapi.yaml` | 从正式合同同步的Web UI副本。 |
| `Chenova-Onexus/cf-edge/src/contract.json` | 从正式合同派生的运行时schema投影。 |
| `Chenova-Onexus/server/migrations/0003_session_grant.sql` | SQLite v3增量迁移、默认诊断、枚举约束及不可变触发器。 |
| `Chenova-Onexus/server/src/store.rs` | 启动迁移至v3；邮箱事件从所属会话复制grant。 |
| `Chenova-Onexus/server/src/api/sessions.rs` | 创建持久化grant；媒体批准的显式确认与一致性检查。 |
| `Chenova-Onexus/server/src/api/snapshot.rs` | 会话和分页快照返回存储grant。 |
| `Chenova-Onexus/server/src/api/mailbox.rs` | 邮箱快照与游标增量返回事件grant。 |
| `Chenova-Onexus/cf-edge/migrations/0003_session_grant.sql` | D1增量迁移、不可变权限及事件触发器更新。 |
| `Chenova-Onexus/cf-edge/src/types.ts` | SessionGrant与SessionRow的必填存储字段。 |
| `Chenova-Onexus/cf-edge/src/sessions.ts` | D1创建绑定grant，批准事务校验expected_grant。 |
| `Chenova-Onexus/cf-edge/src/session-store.ts` | 所有会话快照读取存储grant。 |
| `Chenova-Onexus/cf-edge/src/mailbox.ts` | 查询及返回事件grant。 |
| `Chenova-Onexus/cf-edge/scripts/media-grant-scenario.mjs` | 双后端共用的真实HTTP媒体授权正反用例，使用真实Ed25519签名注册。 |
| `Chenova-Onexus/cf-edge/test/media-grant.spec.ts` | 在真实workerd/D1执行共享场景，提供限频、期限及材料清理断言。 |
| `Chenova-Onexus/cf-edge/test/grant-migration.spec.ts` | 独立D1库从前两版schema升级，检查旧记录、候选/证书、token、事件和幂等保留，检查数据库拒绝变更及非法权限。 |
| `Chenova-Onexus/cf-edge/vitest.config.ts` | 增加仅测试使用的GRANT_MIGRATION_DB绑定。 |
| `Chenova-Onexus/cf-edge/scripts/smoke.mjs` | 可选择共享媒体场景；真实HTTPS响应校验支持含查询串的分页/邮箱路径。 |
| `Chenova-Onexus/tests/shared_contract.py` | 可选择共享场景，媒体场景使用独立真实HTTPS实例和SQLite。 |
| `Chenova-Onexus/tests/media_grant_fixture.py` | 仅GitHub Actions调用的SQLite期限/限频夹具及终态材料清理断言。 |
| `Chenova-Onexus/tests/grant_migration.py` | 构造旧v2数据库，真实Rust服务自动升级并通过HTTPS校验旧诊断材料、候选、事件、幂等与再次启动。 |
| `Chenova-Onexus/tests/harness.py` | 可选before_start钩子，供旧数据库升级测试准备隔离实例。 |
| `Chenova-Onexus/scripts/verify_openapi.py` | 机器检查共享grant引用、显式创建、默认诊断批准、禁止后续改权限、双grant示例与原ALPN。 |
| `Chenova-Onexus/scripts/verify_server.py` | 静态schema版本更新至3；运行入口纳入迁移及媒体共享场景，全部通过后才写成功报告。 |
| `control2/reports/59-backend-media-grant.md` | 实施前方案及本最终报告。 |

`webui/operations.js`经同步后内容无差异，21个操作未变化。未修改workflow、Cargo.lock、Cargo.toml、版本或协议依赖rev；未写Oreach、Ornova或主代理的CI/安装器/共源原型范围。

### 本机实际静态验证

| 检查 | 实际结果 |
|---|---|
| `python -B scripts/verify_openapi.py --sync`，随后只读检查 | 17路径/21操作；引用、路由、grant约束和派生文件一致。 |
| `python -B scripts/verify_server.py --static` | 21操作、32源文件检查通过；在内存空schema上对74条Rust SQL执行EXPLAIN，不运行应用。 |
| CF迁移DDL及静态EXPLAIN | 在内存空schema解析3版迁移，对29条相关SQL作EXPLAIN，语句解析通过；没有执行媒体API或迁移行为用例。 |
| Python AST与SQL占位符 | 新增/修改Python文件解析通过；升级夹具9处可直接静态计数的SQL参数匹配。 |
| `rustfmt 1.100.1 --edition 2024 --config skip_children=true --check` | 4个修改Rust文件解析与格式检查通过，不是类型检查或编译。 |
| `node --check` | 2个MJS及7个修改/新增TS文件语法通过；没有执行导入模块、Worker、应用测试或TypeScript类型检查。 |
| UTF-8/LF/BOM/尾随空白/SPDX | 全部24个Onexus改动文件通过。 |
| `git diff --check` | 通过。 |
| SHA256范围检查 | 9个workflow/manifest/lock/toolchain受保护文件与开工基线完全一致。 |

静态证据：`C:/Users/HEI/.fastctx/world/conversations/codex-6a333c17/scratch/baseline59.json`、`validation59.json`。本机没有安装/启动媒体程序，没有应用编译或测试。静态SQL检查不作为SQLite/D1迁移行为验收结果。

### 云端待执行命令

先由主代理整合本工作区内容，再在真正GitHub托管runner执行。现有 `Rust control2` 与 `CF control2` workflow已经分别调用下面的运行入口；本任务没有修改workflow或对旧远端代码触发验收。

Rust Linux/Windows（Onexus仓库根目录，沿既有CI的Rust1.100.1、Node24.22.3、npm11.19.1环境）：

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

最后一条运行真实v2升级、原共享诊断场景、新媒体共享场景，以及原21操作/证书/ACL/限频/过期/UDP STUN用例；只有全部成功才产生`dist/verification.json`。GitHub环境自身提供`GITHUB_ACTIONS=true`；不得在本机伪造环境变量运行。

CF（Onexus仓库根目录）：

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

`npm run test:runtime`自动纳入新媒体共享用例与独立D1升级用例，并保留所有旧测试，JUnit写到`cf-edge/test-results/runtime.xml`。`npm run build`沿原脚本仅生成部署包dry-run。正式D1部署时由部署负责人暂停旧Worker写入，执行`npx --no-install wrangler d1 migrations apply DB --env control2 --remote`并启用对应新Worker；该远端数据库操作本轮未执行。

### 待云端验收项

1. Rust Linux/Windows类型检查、编译、Clippy与所有原测试；CF schema lint、生成校验器、TS类型检查、workerd运行和构建。
2. 媒体共享场景：真实Ed25519注册（包括坏签名拒绝）、同账号/第三设备ACL、未知/缺失grant、未批准材料隔离、目标显式批准、双方grant/准入/候选一致。
3. 诊断不能变媒体、旧客户端缺少expected_grant不能批媒体、revision冲突与失败后pending不变、幂等正文冲突及终态重试不恢复材料。
4. 混合grant列表分页、邮箱游标增量、批准/候选/关闭/拒绝/过期/注销提示中的grant一致。
5. 准入过期、会话过期、拒绝、关闭、设备重新登记和注销后的HTTP状态、旧token失效及数据库连接材料清理；账号logout原语义回归。
6. 旧v2 SQLite自动升级并再次启动；D1前两版迁移升级；旧会话、准入、候选/公开证书、事件编号、凭据、幂等保留，默认诊断及数据库不可变约束真实生效。
7. 主代理接入Oreach后，以双方真实mTLS与媒体通道验证批准grant一致、撤销传到媒体租约取消。实际画面、音频与输入仍属后续云端全链路验收。

### Oreach core最小接线（只读确认）

以下均未修改，路径相对 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src`：

- `control_plane/signaling.rs:34` 的create目前写死diagnostic_echo；增加由明确业务意图选择的grant。`:46` 的decide及其本地审批缓存需把已展示、用户确认的grant与session/revision/peer绑定，accept发送expected_grant；不得直接把远端字段当用户已确认。
- `routes.rs:215` 与 `control_plane/transport.rs:14` 的选线记录/Selection传递预期grant；每次快照与本地预期匹配。媒体路线从新建媒体申请开始，不能复用旧诊断ID、admission或认证引用。
- `control_plane/material.rs:25` 的validate和`:95` 的ApprovedContext装配传递/核对固定grant；继续核对双方公钥、证书与期限。`coordination.rs:17` 的ApprovedContext保存grant，`:40` 的granted_features使用该值。
- `coordination.rs:111` 的发起端改用Ornova显式 `connect_candidates_with_grant_cancellable` 并传相同Grant；目标端现有`:85` 的 `from_socket_trusted` 接收携带固定grant的Invitation。协议ALPN保持ornova/0.2。
- `control_plane/transport.rs:61` 与 `control_plane/reference.rs:41` 保存真实已认证grant；media_session成功后交给MediaSession/媒体管理器，不能继续把媒体连接送入当前`:93`的诊断serve读者。每个媒体消费者须核对权限与可撤销引用。
- 沿现有polling/profile取消、transport期限监视器和设备退出链，把拒绝/关闭/过期/设备撤销同步到MediaSession.cancel_handle及媒体租约。最长会话授权仍为当前120秒；现合同没有长期续期接口，不能自行延长。

本报告交付的是媒体授权控制面实现与待云端执行的验证源；全链路媒体完成状态仍待上述接线与云端运行证据。
