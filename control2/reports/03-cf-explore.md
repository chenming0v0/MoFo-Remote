# 03：Onexus cf-edge 只读探索报告

日期：2026-11-29。实验版本：`v0.1.0-control2.1`。工作目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

本报告是后续实现建议；当前 cf-edge 尚无业务代码。本轮仅写本报告，执行了文件读取、Git 状态读取、官方资料和 npm 元数据查询、Python 静态核对；没有编译、部署、创建云资源或调用子代理。

## 1. 结论与首版边界

首版可做成 **HTTPS 账号与设备 API + D1 权威状态 + 有界信令收件箱 + 独立 UDP 协调服务接口**。推荐先验收同一账号的两台设备：注册登录、绑定设备、发现设备、发起连接、被控端批准、交换候选地址、退出与撤销。API 返回“已批准/已交换信令”，真实直连和加密握手由 Ornova/Oreach 的云端联调另行验收。

- D1 保存账号、凭据摘要、设备归属、在线租约、连接和信令；KV 仅保存低频且允许短暂陈旧的公开配置/公告。撤销状态、一次性票据、当前信令不得依赖 KV。
- 首版采用有界 HTTP 轮询；它适用于预览验证，不适合把 5 秒轮询常开在大量设备上。下一阶段若需要及时推送，可另立 Durable Objects + WebSocket 方案，普通 Worker 内存 Map 不能承担跨实例消息投递。
- 公益部署固定 `relay=false`，只返回直连候选和短效打洞授权；UDP 服务也必须独立禁止中继。没有打洞服务配置时明确返回 `PUNCH_UNAVAILABLE`，不能把接口返回 200 当作打洞成功。
- 安全密码哈希与 Workers Free 每次 10 ms CPU 的预算存在实际冲突风险。建议账号部署使用运营方承担成本的 Workers Paid，并在云端测量；“用户免费”与“基础设施一定只用免费额度”是两个决定。若坚持 Free，密码注册上线必须等待真实 CPU 验收，不能降低哈希成本绕过。
- 依照最新 D003，**`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml` 是 CF 与 Rust 唯一 HTTP 契约**。本文用于选择实现方案，后续不再另写一套长期维护的手写接口文档。
- 首版不包括 Sunshine/Moonlight 媒体桥接、Android 采集、画面/输入链路、Tailscale 集成、社区中继目录或完整后台。它们分别属于 M2–M4/其他方向，不能从 API 测试通过推导已完成。

## 2. 当前源码事实与依据

| 已读对象（绝对路径） | 当前事实及影响 |
|---|---|
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/PLAN.md`，18–22、72–81、104–116 行 | CF 是 TypeScript 控制面；独立 Rust 服务承担 UDP；公益不提供中继；密钥只分发公钥材料；M0/M1 优先。47 行“Onexus 纯 Rust”与详细 CF 方案冲突，应以明确的双实现划分为准。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/TODO.md` | `dev2 → main2`，首版预览，应用及引擎编译在 GitHub Actions。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/DECISIONS.md`，D001、D003 | 隔离实验目录；云端编译；新增决定要求两端共享 `openapi.yaml`，CI lint 与运行时响应校验。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/RELEASE-CHECKLIST.md` | Onexus 交付包含 CF 可部署包和 OpenAPI；需保存真实构建记录、提交与校验和。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/README.md`，11–27、39–41 行 | Workers+D1/KV、独立账号与信令，UDP 另行部署；公益无中继。README 的“CF 日本”和“10 万次/天足够”不能充当实际地域或容量保证。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/.gitkeep` | 该目录唯一文件。没有 package.json、锁文件、Worker 入口、数据库迁移、OpenAPI、测试或 Wrangler 配置。不存在可直接运行的账号 API。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/CHANGELOG.md` | 明确尚未开始编码。`server/`、`tui/` 也只是目录，不能假定 Rust 服务能接收票据。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/README.md`，20–22 行 | 协议及密钥分配待定，目前没有可引用的已实现握手格式。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/README.md` | 客户端仍为骨架；既定服务器档案必须按 HTTPS origin 隔离账号及凭据。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/.github/workflows/control2.yml` | 当前是工作区/分支检查，不是 cf-edge 类型检查和运行测试；Onexus 还需专属工作流。 |

Git 读取时 Onexus 在 `dev2`，业务文件无 tracked diff，`.gitattributes` 为既有未跟踪文件。最初任务文件为 CRLF，后续读取时主代理已统一部分文档为 LF，并追加 D002/D003；本轮没有进行行尾修改。工作区有其他并行工作产生的改动，应由主代理管理，不能把它们记作本报告的修改。

本方向无需读取 `.temp/miuix`、`.temp/moonlight-embedded`、`.temp/Sunshine`：这些上游不提供本次账号/信令 Worker 的可复用实现；媒体与 UI 的具体 API 留给对应方向。

## 3. 已核实的平台事实及设计影响

### 3.1 配额与一致性

官方当前列出 Workers Free 每天 100,000 请求、每次 10 ms CPU、每 isolate 128 MB。等待 D1/网络的时间不等于 CPU 时间。超额可由平台返回非 JSON 错误，客户端不能无条件按业务 JSON 解码。依据：[Workers limits](https://developers.cloudflare.com/workers/platform/limits/)。

D1 Free 每天 5,000,000 行读取、100,000 行写入；索引维护也增加写入计量。Free 单库上限 500 MB。它们与 Worker 请求配额是不同预算，不能互换。依据：[D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)、[D1 limits](https://developers.cloudflare.com/d1/platform/limits/)。

KV Free 每天 100,000 次读取、1,000 次写入；每个 key 写入最多每秒一次。跨位置可见性可能延迟 60 秒以上，连相同位置的立即可见也不应作为正确性前提。因此设备心跳、撤销、并发 refresh、offer/answer 均不放 KV。依据：[KV pricing](https://developers.cloudflare.com/kv/platform/pricing/)、[KV limits](https://developers.cloudflare.com/kv/platform/limits/)、[KV consistency](https://developers.cloudflare.com/kv/concepts/how-kv-works/)。

D1 `batch()` 可原子执行准备好的 SQL；某条 SQL 出错会回滚整个 batch。**条件 UPDATE 影响零行不是 SQL 错误**，不能想当然地让其后的 INSERT 回滚。首版直接使用 `env.DB.prepare(...).bind(...)` 与 `env.DB.batch(...)`，不启用读副本；默认查询落在 primary。以后引入 Sessions API 时，鉴权从 `withSession("first-primary")` 开始，并在写语句中重新约束归属/状态。依据：[D1 Database API](https://developers.cloudflare.com/d1/worker-api/d1-database/)、[D1 read replication](https://developers.cloudflare.com/d1/best-practices/read-replication/)。

### 3.2 UDP 与地理位置

首版依照既定架构使用 Workers HTTPS + 独立 VPS UDP。`CF-Connecting-IP` 仅反映 HTTP 请求来源，不是客户端用于打洞的 UDP 映射，也没有 UDP 源端口。必须让客户端用将用于直连的 UDP socket 探测，由 UDP 服务器实际观察地址。

不要把旧计划的“Workers 永远无法处理 UDP”扩写为未来平台的绝对结论：当前常规文档仍主要描述出站 TCP，但新 Cloudflare CLI 配置参考已经出现 raw socket/UDP trigger 类型，产品可用条件不能由一个配置类型推断。本次不引入尚未核实套餐/入口的替代架构，公益免费 Workers HTTP 项目也不能因此当作 STUN/UDP 服务使用。依据：[TCP sockets](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/)、[Cloudflare CLI configuration](https://developers.cloudflare.com/cf/projects/cloudflare-config/)。

Worker 在边缘运行，D1 存储地点与 VPS 位置是不同设置；“日本部署”应描述已落实的 UDP 服务位置，不应承诺每个账号 API 都固定在日本执行。

### 3.3 限频

Workers Rate Limiting binding 可调用 `env.AUTH_LIMITER.limit({key})`；其计数在各 Cloudflare location 分别近似执行，不是跨地域严格全局限额。可用于降低密码接口和异常信令流量；一次性邀请码、设备数量、会话事件数量必须由 D1 条件 SQL/唯一约束严格保证。建议起始限额：注册每 IP 每分钟 2 次；登录每 IP 每分钟 20 次、每用户名每分钟 5 次；设备 poll/信令合计每设备每分钟 60 次；创建连接每设备每分钟 6 次。密码接口在 KDF 之前限频，账号维度严格计数如有需要再落 D1；这些参数须由预览流量修正。依据：[Rate Limiting API](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)。

## 4. 可落地工具链与工程接口

以下为 2026-11-29 通过 npm 官方 registry 与 Node 官方发布索引实际读到的版本。选择精确版本并提交 package-lock.json；这里没有执行安装或兼容性测试。

| 项目 | 建议锁定 | 已核实约束/作用 |
|---|---|---|
| Node.js | `24.22.3`，npm `11.19.1` | Node 24 LTS；官方 release 日期 2026-11-10。满足 Wrangler/Vitest 要求。 |
| Wrangler | `4.169.0` | `engines.node >=22.12.0`；2026-11-27 发布。 |
| TypeScript | `7.0.2` | `tsc --noEmit`；锁定后在云端验收。 |
| Vitest | `5.1.2` | Node `^22.12.0 || ^24.0.0 || >=26.0.0`。 |
| `@cloudflare/vitest-plugin` | `1.10.0` | peer Vitest `^4.1.0 || ^5.0.0`，与上行匹配；不再使用旧 pool 配置教程。 |
| Worker 类型 | `wrangler types` 生成；必要时 `@cloudflare/workers-types@5.20261127.1` | 固定 runtime/compatibility date 与绑定来源，避免手写不匹配的 Env。 |
| `jose` | `6.2.18` | 仅打洞票据的标准 JWS；账号 token 使用不透明随机值，不需要 JWT。 |
| `@redocly/cli` | `2.84.0` | 统一 OpenAPI lint；其 Node/npm 要求与上表兼容。 |
| `ajv` / `ajv-formats` | `8.20.0` / `3.0.1` | 在测试里验证 OpenAPI 3.1 schema 的请求/响应；处理 `$ref` 后使用 AJV 2020。 |

版本证据：[Node release index](https://nodejs.org/dist/index.json)、[Wrangler 元数据](https://registry.npmjs.org/wrangler/4.169.0)、[TypeScript 元数据](https://registry.npmjs.org/typescript/7.0.2)、[Vitest 元数据](https://registry.npmjs.org/vitest/5.1.2)、[Cloudflare test plugin 元数据](https://registry.npmjs.org/@cloudflare%2Fvitest-plugin/1.10.0)、[jose 元数据](https://registry.npmjs.org/jose/6.2.18)、[Redocly 元数据](https://registry.npmjs.org/@redocly%2Fcli/2.84.0)、[AJV 元数据](https://registry.npmjs.org/ajv/8.20.0)、[ajv-formats 元数据](https://registry.npmjs.org/ajv-formats/3.0.1)。

Wrangler 与测试插件当前传递依赖均包含 `miniflare@5.20261127.0-beta`；即使顶层包稳定，也要用锁文件固定这套组合，以云端测试确认可用，不另手动升级 Miniflare。

建议原生 module Worker `export default { fetch, scheduled }`，小型路由模块即可，不必为二十个接口引入 ORM/大型框架。D1 用绑定和 prepared statements；KV 绑定名 `PUBLIC_CONFIG`；只为实际用到的标准库启用对应兼容功能。`compatibility_date` 固定为 `2026-11-27`。按当前官方说明，2026-08-04 之后 Node compatibility 已随日期启用，无需照搬旧示例的冗余 flags；由 `wrangler types` 和 workerd 测试验证。依据：[compatibility flags](https://developers.cloudflare.com/workers/configuration/compatibility-flags/)。

测试使用 `cloudflareTest()`（从 `@cloudflare/vitest-plugin` 根导出）；在 Node 配置阶段 `readD1Migrations()`，在 Worker 测试 setup 调 `applyD1Migrations()`；从 `cloudflare:workers` 读取 `env` 和 `exports.default.fetch()`。这些测试运行在 GitHub runner 上的 workerd，不在用户本机运行。依据：[first test](https://developers.cloudflare.com/workers/testing/vitest-integration/write-your-first-test/)、[configuration](https://developers.cloudflare.com/workers/testing/vitest-integration/configuration/)、[test APIs](https://developers.cloudflare.com/workers/testing/vitest-integration/test-apis/)。

## 5. 账号、鉴权与设备身份

### 5.1 首版账户模型

采用用户名/密码，先以邀请码限制公共预览注册，`registration_mode=invite` 写入服务能力。用户名限定 ASCII 小写字母、数字、下划线，3–32 字符并做唯一约束；显示名单独保存。密码按 UTF-8 原样处理，不 trim、不静默截断；建议长度 12–128 字符并限制总请求体。邮箱验证、第三方登录和密码找回后置；客户端需按能力展示入口。

密码建议 `node:crypto.scrypt`，16 字节随机 salt，32 字节派生值，参数 `N=32768, r=8, p=3, maxmem=64*1024*1024`；数据库保存算法、参数、salt、派生值。该组合约 32 MiB 工作内存，避免选择需要约 128 MiB 的组合顶满 isolate；同一 isolate 并发派生仍需云端验证。比较使用 `timingSafeEqual`；不存在的账号使用同成本的固定 dummy 记录计算，返回统一 `INVALID_CREDENTIALS`。

上述参数来自 OWASP 可选配置，Workers 支持 `node:crypto.scrypt`，当前文档明确 `argon2` 尚不支持。原生 API 可用不代表其 CPU 开销符合 Free。云端真实 Worker 测试注册/登录的 CPU、并发和 1102 错误，若 Free 不达标则采用 Paid 或重新设计无密码认证；不可将密码直接 SHA-256 或压低 KDF 参数作为修复。依据：[Workers crypto](https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/)、[OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#scrypt)。

### 5.2 凭据分开

- **账号会话 token**：`a1_` + 32 字节随机 base64url，24 小时绝对有效期；D1 仅保存 SHA-256 摘要、用户、到期/撤销时间。用于设备列表、注册/撤销设备、修改密码。首版不做 refresh 流程，避免同时维护轮换与恢复协议；到期需再次登录。
- **设备 token**：`d1_` + 独立 32 字节随机值，注册设备时只返回一次，最长 30 天；摘要绑定唯一 device_id、user_id。它只允许本设备心跳、读自己的信令、发起/响应连接。过期需要账号登录重新签发；后续可增加明确轮换端点。
- token 永不进 URL/query、日志或 KV。随机 token 可以 SHA-256 存储，因为其随机熵与人类密码不同。应用凭据继续按服务 origin 放入 Keystore/DPAPI。
- 账号退出只撤销当前账号会话，设备可继续待机；“撤销设备”立即禁止该设备 token 并结束它未完成的连接。修改密码撤销该账号全部账号会话、设备 token 和待决连接，客户端重新登录/注册凭据。
- 所有对象访问同时约束 owner、device、会话参与者和有效状态；知道设备 ID、连接 UUID 或 cursor 不等于有权限。非本账号对象统一 404；未授权/过期凭据 401；认证存在但角色不允许 403。
- 首版同账号两台设备连接；跨账号设备码/PIN 必须另有分享授权与尝试限额，暂不开放全局设备搜索。被控端仍需本地确认，账号登录不直接授予远程输入权限。

### 5.3 密钥与加密边界

设备本地产生 Ed25519 身份密钥，注册只上传 `identity_key={alg:"Ed25519", public_key:<32字节base64url>}`；服务计算 SHA-256 指纹。注册可携带一次签名证明持有私钥，签名输入与编码由 Ornova 规范统一。设备 token 已承担 API 身份，首版不自创每个 HTTP 请求都签名的另一套协议。

公钥更新不得通过普通 PATCH 静默覆盖；首版按撤销旧设备、注册新设备处理。客户端按 `(HTTPS origin, device_id)` 保存并确认指纹，新指纹必须重新确认。会话临时 X25519 公钥、签名 transcript 与最终 AEAD 参数应由 Ornova 统一定稿；CF 只验证 schema/参与者并转发这些公钥材料，不接收长期私钥、会话密钥或媒体明文。

只从服务器取到一个公钥还不足以证明端到端身份；首次需要用户核对指纹或已有可信配对。若该握手尚未完成，能力字段 `e2ee_handshake=false`，不能把 HTTPS API 成功标成“端到端加密隧道已建立”。

## 6. 建议统一 OpenAPI v1 契约

以下全部为待实现路径。最终结构集中到 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml`，建议 `openapi: 3.1.0`，`info.version: 0.1.0-control2.1`。CF/Rust 共用接口路径、错误码、schema、测试向量；不同部署能力由 `/v1/meta` 返回。未来接口应另列设计草案，不能被实现覆盖率测试算作已交付。

通用格式：UUID 字符串 ID；时间为 Unix 秒整数（字段名 `*_at`）；二进制 base64url 无填充；分页 cursor 为十进制字符串，避免跨语言整数损失。业务错误 `{"error":{"code":"...","message":"...","request_id":"..."}}`。受保护响应 `Cache-Control: no-store`；只接受 HTTPS，明文不重定向携带口令的请求。浏览器来源用明确 allowlist；原生客户端无 Origin 正常鉴权；首版 bearer 放 Authorization，不使用跨站 cookie。

身份列 A=账号 token，D=设备 token，P=公开。正常请求 JSON；请求体按实际读取字节限 16 KiB，候选集合最多 8 项，信令材料分项限长，禁止任意大 blob。

| 方法 / 路径 | 身份与请求 | 成功结果与必要语义 |
|---|---|---|
| `GET /healthz` | P | 200 `{status:"ok",version}`，仅进程存活。 |
| `GET /readyz` | P | D1 `SELECT 1` 成功才 200；否则 503。不要每秒公网探测。 |
| `GET /v1/meta` | P | `api_version,server_id,mode,registration_mode,capabilities,limits,server_time`。公共部署 `relay=false` 硬编码；`punch` 取决于 UDP 配置。 |
| `POST /v1/auth/register` | P；`username,password,invite_code` | 201 `{user:{id,username}}`；邀请码消费与用户插入同 batch，不能重复消费。注册不隐式返回设备凭据。 |
| `POST /v1/auth/login` | P；`username,password` | 200 `{access_token,token_type:"Bearer",expires_at,user}`；wrong user/password 都 401。 |
| `POST /v1/auth/logout` | A | 204；撤销当前账号会话，后续同 token 401。 |
| `GET /v1/me` | A | 200 `{id,username,created_at}`。 |
| `POST /v1/auth/password` | A；`current_password,new_password` | 204；校验旧密码、更新 KDF、撤销全部凭据/待决连接，提交后客户端重新登录。 |
| `POST /v1/devices` | A；`client_registration_id,name,platform,identity_key,capabilities` | 201 `{device,device_token,expires_at}`；device_id 服务端生成、owner 从 token 推导。最多 10 台活跃设备。 |
| `GET /v1/devices?cursor=&limit=` | A | 200 `{items,next_cursor}`；仅本账号。返回名称、公钥指纹、租约状态，不返回任意 UDP 坐标。limit 默认/上限 50。 |
| `PATCH /v1/devices/{id}` | A；`name` | 200 device；仅改名称，不改 owner、公钥或被控端本地许可。 |
| `DELETE /v1/devices/{id}` | A | 204；D1 标记撤销、失效凭据与待决连接；同 owner 重复撤销仍 204。 |
| `POST /v1/devices/{id}/poll` | D；`cursor,limit,availability` | 200 `{events,next_cursor,presence_expires_at,poll_after_ms}`；{id} 必须等于 token 的设备。按节流规则更新租约，按接收方读取事件。 |
| `POST /v1/connections` | D；`client_request_id,target_device_id,protocol_version,offer` | 201 `{connection_id,state:"offered",expires_at}`；源设备取 token；目标同账号、在线、可被控，原子创建连接和目标 inbox offer。 |
| `GET /v1/connections?cursor=&limit=` | D | 200 `{items,next_cursor}`；仅本设备参与的未过期连接，支持重启和旧 inbox cursor 恢复，不能查询他人连接。 |
| `GET /v1/connections/{id}` | D；仅两端 | 200 `{state,offer,answer,expires_at,version}`；用于重启恢复/事件过期后的状态校准。 |
| `POST /v1/connections/{id}/answer` | D；目标设备；`client_request_id,expected_version,decision,answer?` | 200 当前连接；`decision=accept/reject`，CAS `offered → accepted/rejected`，并写源设备事件。 |
| `POST /v1/connections/{id}/candidates` | D；参与者；`client_request_id,expected_version,candidates` | 202 `{event_id,version}`；只对 accepted 且未过期连接追加；总数和事件数受限。 |
| `POST /v1/connections/{id}/cancel` | D；参与者；`client_request_id,expected_version` | 200 `{state:"cancelled",version}`；关闭并通知对端，同请求重试不再新增事件。 |
| `POST /v1/connections/{id}/outcome` | D；参与者；`client_request_id,result,reason?` | 202；只记录 `client_reported` 的 `direct_connected/direct_failed`，不能当作服务端证明完成媒体链。 |
| `POST /v1/connections/{id}/punch-tickets` | D；已批准连接的参与者；`probe_key` 为本次临时 Ed25519 公钥 | 200 `{ticket,expires_at,udp_servers}`；未配置 503 `PUNCH_UNAVAILABLE`；禁止 relay 权限。 |

### 6.1 关键 schema

`offer/answer` 包含 `protocol_version`、身份公钥指纹、`ephemeral_key`、协议签名材料和 `candidates`。每个候选为 `{kind:"host"|"srflx",transport:"udp",address,port,observed_at,expires_at}`，端口 1–65535，address 为明确 IP 字面量；首版不接受要 Worker 主动请求的 URL 或 DNS 回调。`host` 是客户端候选；`srflx` 由 STUN/自有 UDP 探测取得，Worker 不把自报地址称作“已验证公网地址”。若需要已验证标识，必须附 UDP 服务签名证明，不能相信客户端自填布尔值。

API 层先支持规范锁定后的 `protocol_version=1`，未知版本拒绝 422 `UNSUPPORTED_PROTOCOL`。若 Ornova 尚未定稿，先只上线账号/设备 API，不使用任意字符串占位并宣称握手已兼容。

`meta.capabilities` 建议至少为 `{accounts:true,devices:true,signaling:"poll-v1",punch:<实际值>,relay:false,e2ee_handshake:<实际值>,media:false}`。`mode="public-edge"` 下配置/请求中的 relay=true 不得改变返回值；UI 使用这些字段决定可用入口。

错误码至少覆盖：400 `INVALID_REQUEST`、401 `UNAUTHENTICATED/INVALID_CREDENTIALS`、403 `FORBIDDEN`、404 `NOT_FOUND`、409 `USERNAME_TAKEN/STATE_CONFLICT/IDEMPOTENCY_CONFLICT/DEVICE_OFFLINE`、410 `CONNECTION_EXPIRED/CURSOR_EXPIRED`、413 `PAYLOAD_TOO_LARGE`、422 `UNSUPPORTED_PROTOCOL/RELAY_UNAVAILABLE`、429 `RATE_LIMITED/QUOTA_EXCEEDED`（Retry-After）、503 `STORE_UNAVAILABLE/PUNCH_UNAVAILABLE`。平台 1027/1102 等异常由客户端统一展示服务不可用并指数退避。

### 6.2 幂等与凭据回包丢失

连接创建、answer、candidates、cancel 以 `(发送设备,操作,client_request_id)` 唯一，保存 request body 摘要和原结果；相同键相同内容返回原结果，不重复投递；不同内容 409。保存至少覆盖连接有效期及短重试窗口（建议 24 小时）。认证、当前设备撤销检查必须在重放幂等结果之前执行。

设备注册会返回只能显示一次的 token，数据库只存摘要，因此不能假装在重试时重新返回同一个明文。相同 `client_registration_id` 和相同公钥/归属时，在账号鉴权下签发新 token 并撤销旧 token；客户端同一注册请求不并行重试。不同公钥重用注册 ID 返回 409。已被主动撤销的设备记录不能通过此重试恢复，需新 registration ID 并重新确认。这样丢包恢复不需要把 token 明文写库。

## 7. 数据表、状态机与并发处理

建议一个 D1 库，使用 `migrations/0001_initial.sql`。以下不是已存在 schema，而是第二轮实现边界。

| 表 | 核心字段/约束 |
|---|---|
| `users` | `id PK, username UNIQUE, password_hash, password_salt, password_params, created_at, disabled_at`。 |
| `invites` | `code_hash PK, expires_at, consumed_by UNIQUE, consumed_at`；注册事务中 CAS 消费并写用户。 |
| `account_sessions` | `token_hash PK,user_id FK,created_at,expires_at,revoked_at`；user_id 索引用于撤销。 |
| `devices` | `id PK,user_id FK,registration_id,name,platform,identity_key,fingerprint,capabilities_json,created_at,revoked_at`；`UNIQUE(user_id,registration_id)`；活跃设备上限在 SQL 内判断。 |
| `device_credentials` | `token_hash PK,device_id FK,expires_at,revoked_at`；不保存可恢复明文。 |
| `device_presence` | `device_id PK,last_seen_at,lease_expires_at,availability`；过期判断用时间表达式，不靠定时器保证安全。 |
| `connections` | `id PK,owner_id,source_device_id,target_device_id,state,version,offer_json,answer_json,created_at,expires_at`；两端 ID 不可相同；state 为 offered/accepted/rejected/cancelled/expired。 |
| `connection_events` | `id INTEGER PRIMARY KEY AUTOINCREMENT,connection_id,sender_device_id,recipient_device_id,kind,payload_json,created_at,expires_at`；索引 `(recipient_device_id,id)`，清理索引 `expires_at`。 |
| `request_dedup` | `device_id,operation,request_id,body_hash,response_json,expires_at`；联合主键；response 不含明文 token。 |
| `auth_attempts`（按需） | 短期 username/IP 摘要计数；仅密码操作使用；禁止每个 poll 都更新全局限频表。 |

账号/设备撤销写入 D1 后，后续鉴权重新查询 primary，不能缓存 allow 结论。auth 查询 JOIN 用户有效状态、凭据、设备撤销状态；变更 SQL 自身还需校验 owner/参与者/有效期，避免先查权限后无条件 UPDATE。

接受/取消/撤销可能并发。使用 `WHERE state='offered' AND version=? AND expires_at>?` 等条件 UPDATE；事件插入必须带同一事务成功标识，例如数据库唯一 operation ID，或以 `INSERT ... SELECT` 约束本次版本/操作并确保失败会中止整个 batch。不得出现“更新零行但仍向对端发送 accepted”。实现后用并发请求重现来验收，不仅靠代码审阅。

邀请码消费同理：在 batch 内先以条件 UPDATE 写入本次唯一 user_id，并让后续 INSERT 仅在消费成功时执行；若 INSERT 用户失败，batch 必须整体回滚，邀请码不能永久被吞。用户不存在于更新时要正确设计外键顺序或延迟约束，不能直接抄一个顺序冲突的事务。

poll 为至少一次交付：按 `recipient_device_id`、`id > cursor`、未过期查询，limit 最大 50；next_cursor 只能到本次返回的最后一条，不能提前越过尚未返回的事件。客户端持久化处理进度并按事件 ID 去重，读取不删除事件。保留 24 小时；在 device_presence 附加 `pruned_through_event_id`，清理时以实际删除的最大 ID 更新。cursor 早于此边界返回 `CURSOR_EXPIRED` 和 `restart_cursor=pruned_through_event_id`；客户端从边界恢复投递并读取活跃连接列表/详情，按 connection_id 和 version 合并，不能跳到当前最大 ID 而漏掉刚来的 offer。首次启动省略 cursor 时同样从保留边界开始。游标只决定位置，绝不替代 recipient 鉴权。

首版 offer 有效 120 秒，accept 后连接协商窗口最长 120 秒；在请求/查询时即时判断失效，清理 job 只回收空间。每条连接限制双方各 8 次候选事件、每次最多 8 个候选、每设备最多 3 条待决连接。信令终态与 UDP 隧道生命周期分开：清理信令记录不意味着远端媒体自然断开；设备撤销对已建立直连的即时切断需客户端控制通道支持，首版对未完成连接和后续 API 请求保证撤销生效。

定时清理按索引每批至多 200 行，分次处理过期 account_sessions、events、dedup、invites；需要同时核算删除与索引写入。禁止每次 API 请求全表清理。

## 8. 轮询与容量的可执行方案

首版默认：被控设备可接入时每 30 秒 poll；每次可同时领取事件和刷新租约，避免另发 heartbeat。`last_seen_at` 至少间隔 30 秒才写，租约 90 秒。客户端发起/处理连接期间每 2 秒 poll，最多持续 120 秒；后台/不可接入设备停止轮询或退避，presence 自然过期。失败按 2、4、8、16、30 秒退避并加随机抖动，尊重 Retry-After。

这是一个明确的预览取舍：空闲被控端收到请求最坏约等一个 30 秒 poll 周期。若产品要求秒级唤醒/接入，应升级推送架构；不能一边保留低频轮询、一边承诺“一秒连接”。

每日请求量下界公式：`在线设备数 × 86400 / 空闲轮询间隔秒`。例如：

| 情形 | 每日空闲请求量 | 结论 |
|---|---:|---|
| 10 台、5 秒 | 172,800 | 已超过 Workers Free，尚未计算登录/连接。 |
| 20 台、30 秒 | 57,600 | 留有有限请求余量；若每次写一行租约，D1 至少同等数量写行，另计索引和清理。 |
| 30 台、30 秒 | 86,400 | 请求与 D1 写额度均接近上限；不能当成稳妥的免费生产容量。 |
| 100 台、30 秒 | 288,000 | 必须改容量方案或套餐。 |

避免在租约时间字段上建立会被每次心跳更新的多余索引；设备列表先按 owner 缩小到最多 10 台再 JOIN presence。读取鉴权和事件查询都用索引，记录 D1 `rows_read/rows_written` 统计。初期邀请预览可把目标控制在最多 20 台同时待机，并留出密码、重试、清理预算；这是容量目标，不是已经实测的 SLA。

## 9. 独立 UDP 服务与公益无中继

### 9.1 建议票据边界

只有 accepted 且未过期连接可以领票。Worker 使用 `jose` 签发 Ed25519 JWS，密钥存在 Worker secret；Rust 协调服务只持验证公钥。票据约束：固定算法 EdDSA、`iss=server_id`、`aud=ornova-punch-v1`、`sid`、`role=initiator/responder`、不可反推账号的短期 participant ID、`jti`、`iat`、`exp=min(iat+60,connection.expires_at)`、`relay=false`。用 `kid` 支持有重叠窗口的轮换，不能靠 KV 实时撤销；有限 60 秒票据窗口应写入语义。

Rust 服务验证 issuer/audience/过期/角色，维护仅在该进程短时存在的 `(sid,role,jti)` 状态；同一票据允许同一协商重复发包以容忍 UDP 丢包。建议 ticket 请求另带本次临时 Ed25519 探测公钥，签入 `probe_key`；UDP cookie 应答对 `(sid,jti,cookie)` 做私钥签名，由 Rust 验签后绑定该参与者，避免把可窃取的票据本身当作设备持钥证明。签名输入按 Ornova 规范统一编码，不能自行拼接含歧义字符串；不复用 X25519 密钥签名。账号口令、账号 bearer、设备 bearer 不进入 UDP 数据面。

若 UDP 服务需要返回公网候选给客户端，它应从**实际收到的 UDP 包**取源地址并经过返回地址 cookie 校验；先完成来源可达性验证再向另一端发送有限探测包，限制响应体和速率，避免成为对任意地址的反射服务。客户端不能仅凭 HTTPS 上传任意 IP 就让服务器发 UDP。

Worker 无需主动向用户提供的地址发请求，也不保存整个媒体转发通道。没有 VPS 配置或运行证据时，`punch=false`；Ticket API 不可伪造成功。

故障独立性需准确表述：CF 不可用时，UDP 服务仍可验证未过期的既发票据，已建立的直连也不需持续调用 CF；新账号会话、新信令及新票据会受阻。PLAN 中“CF 挂了打洞服务器还能独立跑”不能理解为全部账号连接仍可新建。无服务器局域网/PIN 直连另走客户端 mini 后端，不把账号鉴权降级为匿名放行。

### 9.2 双层禁止中继

CF 的 `mode=public-edge` 固定 `relay=false`、`relay_endpoints=[]`，拒绝 relay 候选和 relay 权限票据；`/relay`、`/turn`、`/proxy` 路径不存在，任意 WebSocket Upgrade 不能得到媒体转发通道。信令 payload 采用封闭 schema、次数与字节上限，不开放任意消息隧道。

配套 Rust 公益进程也设置 `allow_relay=false`，收到 TURN Allocate/自有 relay 请求立即拒绝，UDP 仅用于有限探测/协调。自建 all-in-one 可在自己的服务档案返回 relay=true，客户端不能自动回退到社区陌生中继；更换服务档案需重新使用该 origin 的身份。

“无公益中继”不等于 Tailscale 一定直连：Tailnet 可能使用其独立的中继路径，客户端应从实际传输层区分 direct/第三方 relay，不把这种流量记作公益 CF 中继。该路径的实现和验收属于 tunnel 方向。

## 10. 文件边界与实施顺序

下列均是建议新增路径，本轮未创建。CF 实现者只负责 cf-edge 内；共享契约和工作流由主代理/指定所有者合入，避免与 Rust、UI 实现者同时维护同一文件。

| 建议绝对路径 | 职责 |
|---|---|
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml` | 唯一 HTTP 契约；两端共同评审，由单一所有者落盘。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/package.json`、`package-lock.json`、`tsconfig.json` | 精确依赖、typecheck/test/contract/build 脚本。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/wrangler.jsonc` | `DB`、`PUBLIC_CONFIG`、限频绑定和独立 `control2` 环境；compatibility date。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/index.ts`、`router.ts` | Worker 入口、HTTP 分派、错误处理和 CORS；不堆账号/SQL 逻辑。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/auth/password.ts`、`tokens.ts`、`routes.ts` | KDF、随机 token、注册登录退出和鉴权。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/devices/routes.ts`、`repository.ts` | 归属、设备凭据、presence 与撤销。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/signaling/routes.ts`、`repository.ts` | 连接状态、CAS、收件箱、幂等和候选限制。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/punch/tickets.ts` | JWS 与公益无中继断言；无 UDP/媒体实现。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/maintenance.ts`、`db.ts` | 有界清理和 D1 prepared statement 公共接口。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/migrations/0001_initial.sql` | D1 schema 和必要索引。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/test/`、`vitest.config.ts` | workerd+D1 测试、OpenAPI schema 验证和两端共用 fixture 读取。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/scripts/smoke.mjs` | GitHub runner 对真实 staging HTTPS 的黑盒用例；不依赖本机编译。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/.github/workflows/cf-edge-control2.yml` | 分支策略、检查、部署验收、CF 包与构建记录。 |
| `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/.gitignore` | `.dev.vars*`、`.env*`、`.wrangler/`、`node_modules/`、`dist/`；示例 env 文件不含真实凭据。 |

推荐实施顺序：先锁 OpenAPI 的账号/设备路径与状态 → 云端初始化/迁移/密码 CPU spike → 账号与设备撤销 → inbox/幂等/并发状态机 → UDP 票据和 Rust 交叉验签 → staging 双设备验收 → 打包。纯控制面通过后再接媒体链，不能把媒体占位加进 capabilities 当作完成。

## 11. 云端首版验收命令与通过标准

以下命令是**第二轮代码和工作流完成后在 GitHub Actions Linux runner 执行的验收清单**，本轮没有执行。当前目录只有 .gitkeep，因此不能原样宣称已通过。

### 11.1 无生产凭据检查 job

工作流 checkout Onexus `dev2`/待合并提交，Node 固定 `24.22.3`；working-directory 为 `cf-edge`。实现以下 package scripts：`typecheck=tsc --noEmit`、`test:runtime=vitest run`、`contract:lint=redocly lint ../openapi.yaml`、`test:contract=vitest run test/contract.spec.ts`。避免在 test:runtime 与 test:contract 重复执行同一套文件，可由 Vitest include/exclude 分项目。

```bash
npm ci
npx --no-install wrangler types --env control2
npm run typecheck
npm run contract:lint
npm run test:runtime
npm run test:contract
npx --no-install wrangler deploy --env control2 --dry-run --outdir dist
```

Vitest setup 用真实 migrations 初始化 workerd 模拟 D1。`--dry-run` 仅证明包可产生；它不证明 Cloudflare 的配额、实际多地区状态或 UDP 可达。

### 11.2 staging 部署与黑盒 job

环境使用独立 Worker 名、D1 ID、KV namespace，例如 `onexus-control2-staging`；所有 bindings 在 `env.control2` 明确列出，不能继承错生产资源。必备 GitHub environment secrets 为 `CLOUDFLARE_ACCOUNT_ID`、`CLOUDFLARE_API_TOKEN`（仅当前测试资源所需权限）；Worker 的 `PUNCH_SIGNING_KEY` 和注册邀请码通过 secret/受控初始化单独放入，不写进制品。

在主代理提供真实资源 ID/secret 并安排部署后运行：

```bash
npx --no-install wrangler d1 migrations apply DB --env control2 --remote
npx --no-install wrangler deploy --env control2
npx --no-install wrangler d1 migrations list DB --env control2 --remote
node scripts/smoke.mjs --base-url "$CF_CONTROL2_BASE_URL" --scenario account-device-signal
node scripts/smoke.mjs --base-url "$CF_CONTROL2_BASE_URL" --scenario revoke-idempotency
node scripts/smoke.mjs --base-url "$CF_CONTROL2_BASE_URL" --scenario no-relay
```

`CF_CONTROL2_BASE_URL` 为公开 HTTPS staging 地址；smoke 账号使用随机后缀，邀请码从环境读取，日志只写 case ID/状态/耗时，不打印 token。脚本采用 `try/finally` 撤销测试设备与会话；账号/事件的残留由专属测试库清理任务按 run ID 处理，不能扫生产库。

SQL 迁移命令依据：[Wrangler D1 commands](https://developers.cloudflare.com/workers/wrangler/commands/d1/)。需要保存迁移列表、GitHub run URL、HEAD SHA、Node/npm 与依赖版本、Cloudflare deployment version、用例报告。没有 Cloudflare secrets 时，检查 job 可以完成，但交付状态必须写“可部署包，staging 未验收”，不能让条件跳过的 job 显示成部署通过。

### 11.3 必须覆盖的实际用例

| 用例 | 操作与验收 |
|---|---|
| 账号闭环 | 一次邀请码创建 U1；重复并发使用邀请码最多成功一次；错误密码/不存在用户同 401；登录→me→退出→原 token 401。 |
| 凭据隔离 | A1 注册 D1/D2；D1 token 不能列全账号设备、修改 D2 或读取 D2 inbox；U2 猜测 D1/连接 ID 返回 404；账号 token 不能冒充某台设备回答请求。 |
| 注册丢包恢复 | 相同 registration ID 再申请得到新设备 token、旧 token 失效，设备数不增长；不同 key 冲突。 |
| presence | 固定时间测试 90 秒租约；过期设备列表离线，不能新发起连接；2 秒密集 poll 不每次写租约。 |
| 信令闭环 | D1 发起→D2 poll 得到一次逻辑 offer→D2 accept→D1 收到 answer；两个真实进程获取对方候选；state=accepted 不被写为 media-connected。 |
| 重试与并发 | 同 request ID 并发发送只创建一条连接/事件；不同 body 409；同时 accept/cancel 只有合法终态，失败操作不产生成功事件。 |
| 游标恢复 | limit=1 连续读不漏项；重读可重复但按 ID 去重；cursor 只前进到已返回事件；过期 cursor 明确 410。 |
| 撤销 | 撤销设备/修改密码完成后，以旧凭据从两个不同地区 runner 再访问均失败；等待中的连接失效；不靠 KV 的旧 allow 缓存。 |
| schema/资源限制 | 非法 JSON、超 16 KiB、过多候选、未知版本、发送者伪造、跨会话消息、过期 offer 均按契约失败且不写入消息。 |
| 无公益中继 | meta relay=false；relay 候选 422；/relay、/turn 不存在；WebSocket Upgrade 不成立；无 UDP 服务时 punch=false 且领票 503。 |
| 真实密码 CPU | staging 注册/登录含错误密码，顺序 50 次并进行低并发 2/4 次测试；记录 Workers CPU p50/p95/max、1102 与内存错误；不能用 GitHub runner 的 wall time 代替 Cloudflare CPU。测试流量先服从限频配置。 |
| 数据库异常 | 在隔离测试中模拟 D1 失败：返回 503，不退化成匿名鉴权/允许访问，不虚报消息已经送达。 |
| OpenAPI 一致性 | 两端实际每个首版 operation/status/错误响应通过同一 schema；覆盖 required、enum、额外字段与 security；未来接口不混入完成统计。 |

D1/本地 workerd 不会自动复现 KV 跨地区陈旧，方案已不依赖 KV 的即时一致性。部署跨区验收可用两个自有不同区域 runner；若只有一个区域，应如实记录这一验证缺口，而不是声称已测试全球。

### 11.4 UDP 与媒体验收分层

GitHub Actions 内由 Rust 方向编译启动协调服务，运行 CF 签票 → Rust 验票的共享固定向量，涵盖过期、错误 audience、错误 key、篡改、relay=true 的拒绝，以及票据对应探测公钥持有证明失败时的拒绝。再用两个 UDP 测试客户端与测试 VPS 验证实际观察地址、cookie、双方候选一致、有限重试、超时结束且无 relay。具体 Cargo 包名由 Rust 方向工程定稿后加入工作流，不能编造当前不存在的 target。

两个 GitHub runner 位于可直连云网络的成功，不证明家庭/移动运营商 NAT 可打穿；公网 UDP 通路最终还需真实两端网络测试。通过这一层可以宣布“协调与直连握手通路通过”；只有接上采集、编码、解码、渲染、输入并实测后才可宣布远程控制完成。

### 11.5 CF 可部署包

Onexus Release 包内应包含 Worker 构建产物、`wrangler.jsonc` 部署模板、迁移、精确锁文件、共享 `openapi.yaml`、部署说明、许可证/NOTICE、`BUILD-INFO.json`、`SHA256SUMS`。模板中资源 ID 使用显式待填项；不得包含账号口令、邀请明文、设备 token、Worker 签名私钥或 `.dev.vars`。云端生成校验和，主代理按发布清单下载至 `C:/Users/HEI/Desktop/MoFo-Remote(2)/artifacts/Chenova-Onexus/v0.1.0-control2.1/` 验证。

## 12. 需要主代理锁定的决定与真实风险

1. **先决定密码部署预算。** 官方支持 scrypt 与 Free CPU 可承受它不是同一事实。建议采用 Paid 的账号控制面并保持用户免费；若必须 Free，先做云端 spike，失败时重新定认证方式，不先上线弱哈希。
2. **锁定 OpenAPI 和同账号首版范围。** D003 已要求唯一契约；本报告提出的接口需要与 Rust/协议方向共同对齐字段、错误和公钥编码，之后才并行写端点。否则 Kotlin/Rust/TS 会各自形成不兼容协议。
3. **锁定轮询体验与容量。** 30 秒待机轮询能支撑小规模预览，却达不到一秒发现；即时大规模信令需要推送方案或额外预算。
4. **落实独立 UDP 服务。** 当前没有实现、域名、端口或部署证据；缺失时只能交付账号/信令控制面。不能用 HTTP IP 顶替 UDP 映射，也不能借自建服务默认中继配置悄悄给公益开 relay。
5. **保证并发状态与撤销。** D1 batch 的零行更新不自动失败，JWT 无状态放行/KV 缓存也不满足即时撤销；必须写有约束的 SQL 并复现并发。
6. **真实标记加密/媒体进度。** 公钥交换、票据签名、HTTPS 分别证明不同事情；当前还没有 Ornova 完整握手与媒体实现。capabilities 和发布说明必须与实际测试一致。

推荐首个可交付结果是“CF 可部署包 + OpenAPI v1 子集 + 云端账号/设备/信令/撤销/无中继报告”。UDP 票据交叉验签和两端连接作为下一道 M1 验收，M2 画面与控制另行实现。
