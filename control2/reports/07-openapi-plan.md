# 07 — Onexus OpenAPI 契约规划

日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

## 1. 结论与交付状态

建议两套后端统一采用 **OpenAPI 3.1.0、`/v0` 路径、snake_case JSON、HTTPS + 分角色 Bearer**。本次仅交付本内部规划及 [openapi.planned.yaml](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/contracts/openapi.planned.yaml)。草案包含 23 个路径、27 个操作、54 个命名 schema；全部操作标为 `x-implementation-status: planned`，顶层 `x-publishable: false`，不是已实现接口清单。

正式唯一 HTTP 契约的建议位置为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml`。主代理锁定后，按验收批次把操作和依赖 schema 迁入；本轮没有写入该文件。客户端接入细节、字段及错误语义放进 OpenAPI，本文只保留内部取舍、实施顺序及验收门槛，不成为第二份长期维护的对接文档。

读取时，`Chenova-Onexus/cf-edge/` 只有 `.gitkeep`，`server/` 没有源码，未发现本组已有 OpenAPI。当前证据不支持将任何业务能力标为已交付。本文按该事实提出未来契约。

## 2. 已读依据与分歧收敛

| 依据 | 与本规划有关的约束 |
|---|---|
| [任务书](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/07-openapi-plan.md:5) | 只写两个指定输出；OpenAPI 3.1；`/v0`；不能编译、调用代理、改源码或操作 Git。 |
| [总体计划](C:/Users/HEI/Desktop/MoFo-Remote(2)/PLAN.md:72) | M1 是账号、设备、信令、直连通路；媒体及完整生态在后续阶段。 |
| [设计决定](C:/Users/HEI/Desktop/MoFo-Remote(2)/PLAN.md:104) | CF 控制面与 UDP 数据面分离，自建账号隔离，强制 HTTPS，公益不提供 relay。 |
| [D003](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/DECISIONS.md:17) | CF/Rust 共享 `Chenova-Onexus/openapi.yaml`，用 CI 防漂移，未来路径不能当成已实现。 |
| [后端 README](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/README.md:10) | 两套实现、可选管理界面、URL + 证书指纹、自建 relay 差异。 |
| [CF 任务书](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/03-cf-explore.md:8)、[Rust 任务书](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/tasks/04-rust-explore.md:8) | 账号/归属/寻址与 Rust 服务端需共同落地。 |
| [CF 报告](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/03-cf-explore.md:85) | 分离账号与设备令牌、有界邮箱、D1 权威状态、不可只靠 KV 仲裁撤销。 |
| [协议报告](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/05-protocol-explore.md:34) | 公钥派生设备 ID、16 字节会话 ID、持钥证明、`ornova/0.1`、端点本地授权。 |

两份探索稿的 `/v1` 与 `/v0`、UUID 与公钥派生 ID、connections 与 sessions 不一致。本草案按本任务固定 `/v0`，采用 `sessions` 作为唯一会话资源，`mailbox` 作为短期通知收件箱；`health`/`capabilities` 对应健康和元数据，不保留第二套同义 `/meta`、`/events` 或 `/connections` 路由。

设备 ID 采用协议报告的 `SHA256("ornova/device/v0\0" || raw_ed25519_public_key)`，完整 32 字节小写十六进制；账号、实例、挑战、会话和上下文 ID 为非全零随机 16 字节小写十六进制。JSON `session_id` 解码后与 UDP 头的 16 字节一致。原始公钥/签名/随机数为无填充 base64url，时间统一 UTC Unix 秒；不把 API 路径版本、`info.version`、应用发布版本和 `ornova/0.1` 混为一个版本号。

## 3. 建议发布到 Chenova-Onexus/openapi.yaml 的范围

草案每个操作都有 `operationId`、`x-release-phase`、`x-implementations`、明确的 `security`、请求/成功响应/错误 schema 和示例。以下为发布批次，不是当前完成情况。

| 批次 | 路径及操作范围 | 发布前提 |
|---|---|---|
| 基础，共 14 个操作 | `GET /v0/health`、`GET /v0/capabilities`；`POST /v0/auth/{register,login,logout,password}`；`GET /v0/account`；`POST /v0/device_challenges`；`GET/POST /v0/devices`；`GET/PATCH/DELETE /v0/devices/{device_id}`；`PUT /v0/devices/{device_id}/lease` | CF/Rust 各自真实路由、账号鉴权、持钥证明、归属和撤销测试通过。若只能先完成 health/capabilities，则正式契约只发布这两个操作。 |
| 信令，共 8 个操作 | `GET /v0/mailbox`；`GET/POST /v0/sessions`；`GET /v0/sessions/{session_id}`；`POST .../accept`、`POST .../reject`、`PUT .../candidates`、`POST .../close` | 锁定协议身份/注册签名格式，批准与撤销原子性、超时/重试/游标恢复及双方真实互操作通过。 |
| 可选，共 5 个操作 | `POST .../punch_grants`、`POST .../relay_allocations`；`GET /v0/admin/status`、`PUT /v0/admin/accounts/{account_id}/state`、`PUT /v0/admin/relay` | 各功能有真实实现与部署支持矩阵；UDP 票据/relay 分配必须完成对应数据面验证，管理员端点须有独立鉴权和审计。 |

**首个有业务的公开契约建议以基础 14 项为目标**，信令整组验收后再加入。打洞许可、relay 与管理可独立后置；单纯有 HTTP 处理函数不满足发布门槛。两端共用的路径必须在两端分别验证，发布 CI 对每个目标实现报告覆盖；不能因 Rust 已实现而宣称 CF 同样可用。

正式文档只保留已验收操作：移除 planned 标记，改为 implemented，填写真实 `info.version` 和 HTTPS 服务示例，并仅保留可达 schema。迁入的定义以后只维护正式文件；内部剩余草案删去已迁入定义或以明确版本引用正式组件，避免继续维护两套同义字段。本轮不执行迁移。

已发布的可选 relay 操作可以处在同一份契约中，但 CF/public 必须提供经验证的拒绝分支：正确鉴权并检查会话可见性后返回 `422 RELAY_UNAVAILABLE`。`x-implementations: [rust_server]` 表示成功业务只由 Rust 支持。尚未发布的草案路径可不存在并返回普通 404，不能把 404 占位视为功能实现。管理功能未交付时 `features.admin=false` 且管理路径不发布。

`GET /v0/capabilities` 是**部署实时能力**，不是草案全文清单；示例默认全部 false、`wire_versions=[]`。注册模式单列 `open/invite/closed`，邀请码由部署工具预置/管理；未验收的握手不能设置 `e2ee_handshake=true`，媒体仍为 false。公益和任何 CF 实现的 relay 固定 false；自建 Rust 在实际完成 relay 后可默认启用，并允许管理员关闭。

## 4. 鉴权、身份与公钥边界

公开操作只有 health、capabilities、注册和登录；公开不等于不限频。账号 `a1_` 令牌用于账户、设备证明和归属管理，24 小时到期；设备 `d1_` 令牌绑定 `(account_id, device_id)`，最长 30 天，用于自己的租约、邮箱、发起/批准会话、候选发布。两类令牌均可读同账号设备列表/身份。管理员 `m1_` 是部署工具配置的独立高熵凭据，不通过公共登录或“首个注册用户自动变管理员”获得。

OpenAPI 的三个 `http/bearer` scheme 让生成客户端能分别配置认证；这些名称并不自动落实角色。运行时必须核验主体、有效期、撤销、账号状态和设备归属。账号 token 不能冒充某台设备 accept；同账号第三台设备不能读取两台设备之间的会话。非本账号/非参与者对象与不存在对象统一 404；已经认证但令牌类别不适用为 403；无效/过期/撤销令牌为 401，并有 `WWW-Authenticate`。

设备登记先申请 60 秒挑战，再提交 Ed25519 proof。挑战绑定账号、规范化 HTTPS origin、实例、公钥和 device_id；schema 中定义完整注册签名字节串并返回 `signing_input`。客户端核对绑定字段后签名，服务端只信自身保存的挑战。挑战消费、归属写入、token 替换须原子完成；每账号最多 3 个未消费挑战、10 台有效设备。

新登记返回 201；同账号同公钥恢复返回 200 并撤销旧设备令牌、租约与未完成会话。注册回包丢失后取新挑战重做证明，不假定能找回仅存摘要的 token；客户端串行注册。同一身份不跨账号转移，注销保存最小归属 tombstone；换公钥产生新 device_id，客户端重新确认绑定。

设备详情已经包含公钥与指纹，因此无需另造全局公钥目录或上传密钥接口。只传公钥和证明签名，不传身份私钥、X25519 私钥或数据通道 AEAD 会话密钥。临时 X25519 公钥与完整握手签名留在 Ornova UDP 握手中，HTTP 不增加一套任意信令 blob/密码学协商协议。

草案为兼容协议报告保留 `admission_secret`：它仅是批准后的 60 秒握手准入凭据，服务端可知，与访问 token/打洞 ticket 一样有时限；**不得用于派生 AEAD 会话密钥或替代设备签名**。如果主代理改变准入协议，应一起修改 Ornova 与该 schema，不能由两个后端各自发明格式。无私钥字段是 schema 约束，公钥还必须在运行时严格解码并校验实际字节长度/合法性。

TLS 先于全部 API 调用：CA 模式验证证书链、主机名和有效期；自签名模式核对 TUI 输出的叶证书 DER SHA-256 pin，验证主机名/IP SAN 与有效期等，pin 变化需要显式重新确认。配置过 pin 的客户端不能悄悄改用 CA 路径绕过旧 pin。`capabilities` 不能替自己的首次 TLS 信任背书。TLS 指纹、设备公钥指纹 `SHA256(raw public key)` 与带域分隔的 device_id 分别存储。

退出只撤销当前账号 token；改密/管理员暂停撤销该账号全部账号及设备 token、租约与未完成会话；恢复账号不会复活旧 token。设备注销立即阻止新的 HTTP 控制操作。已经签发的离线 UDP 票据最多仍有短 TTL，已建立的纯 P2P 通道是否终止由端侧执行，HTTP 删除不能承诺即时切断直连。

## 5. 寻址、邮箱和会话生命周期

设备列表/详情只返回身份、公钥及在线状态，没有 IP、port、候选地址；不存在按未知设备编号查私网坐标的接口。首版只连同账号设备，跨账号设备码/PIN/分享授权等另行规划。

租约每 30 秒更新，有效 90 秒。目标要收到申请，需显式开启最长 120 秒“等待连接”窗口；续租不自动延长该窗口。上线与用户是否允许连接是两回事，`accepting_sessions` 不能替代本地授权。发起端即使没有打开被控监听，成功申请也会获得独立的 120 秒 polling_until；批准后双方可延至协调窗口结束。拒绝/关闭/过期保留原截止时间，使发起端还能取到终态通知；截止后停止自动轮询。

状态机为 `pending → accepted/rejected/closed/expired`，`accepted → closed/expired`。pending 最长 60 秒；只有 target 绑定设备能 CAS 批准/拒绝，双方均可关闭。批准创建同一个 admission/context，协调窗口从接受起 120 秒；握手准入只保留 60 秒。响应 `accepted` 仅说明信令批准，未声称 NAT 打洞、E2EE 或媒体成功。首版 grant 只有 `diagnostic_echo`，不包含远程输入授权。

候选地址仅允许 accepted 双方发布与读取，每设备最多 8 个、每 2 秒最多一次。`candidate_generation` 以会话+本设备为范围严格递增；同代同正文可重试、同代异正文或较旧代数 409；每次全量替换本设备集合。候选只接受 IPv4/IPv6 字面量，端口 1–65535，禁止 URL、DNS 回调或 IPv6 scope ID；最长 60 秒且不超过会话剩余寿命。`srflx` 是客户端 STUN 自报，控制面不声称完成公网坐标验证。未批准/终态/过期候选都不能回包。

邮箱只存 `{event_id, session_id, session_revision, event_type, created_at, expires_at}`，不携带候选、准入秘密或任意 payload。读取不是消费，客户端按 revision 去重、用快照恢复；不另加 ack 接口。事件最多保留 300 秒、每设备 128 条，轮询最短 2 秒。超过事件保留期或溢出造成游标缺口返回 410；已有游标绑定设备，不能跨主体复用。

游标丢失恢复顺序：先读邮箱取得安全水位，再分页读取本设备当前/保留期终态 sessions，最后继续从该水位读取事件并按 revision 去重；这样快照期间的变化不会静默丢失。若恢复期间再过期，重新执行。列表使用 `(created_at, id)` keyset 分页，游标不透明且绑定主体/端点/筛选条件，300 秒过期；默认每页 20、最多 50，最后一页省略 `next_cursor`。邮箱空页保留有效 `next_cursor`。终态会话保留 300 秒，GET 可返回不含秘密的 expired 快照，purge 后 404；过期会话写入为 410。

会话创建、accept/reject/close、打洞票据及 relay 分配使用 `Idempotency-Key`，保留 600 秒，按主体+方法+路径分域。异正文复用键为 409；先做当前鉴权和归属验证，再检查重试。保存引用与摘要、重建当前安全快照，不能盲重放过去包含秘密的 HTTP body。已过期准入/票据不重新出现，也不借重试延长 TTL。候选 PUT 用 generation 自带幂等；租约、账号注册/登录、一次性持钥证明分别按其语义处理，避免“所有 POST 都能缓存 token”的错误抽象。

实际实现需用 D1 条件更新/事务或 Rust 单实例数据库事务保证批准、挑战消费、撤销、状态更新与事件投递的一致性；CF KV 不作为这些授权状态的唯一仲裁。OpenAPI 验证不会自动证明这些性质，必须加入有状态运行测试。

## 6. Relay 与管理员边界

`punch_grants` 为批准的参与者签发最长 30 秒的探测许可，绑定 session、device、临时探测公钥、UDP 服务和到期，不含 relay 权限；到期不超过 admission 剩余期。CF 必须配置真实独立 UDP 服务，否则 503 `PUNCH_UNAVAILABLE`。UDP 票据 wire 格式、签名和消费/防重放由 Ornova 一处定义，未定稿前保留草案。

`relay_allocations` 只在自建 Rust 实现并启用后成功。双方分别获取自己的端点与分配凭据，每设备每会话最多一个；最长 60 秒、有 byte_limit、不提供续期，适合本轮诊断通路。首轮不把它扩展为长时间视频 relay；后续媒体确有需要再定义刷新/统计等操作。关闭会话收回可在线撤销分配，离线票据最迟随 TTL 失效。

管理员只增加三个实际需要的入口：聚合运行状态、按已知账号 ID 暂停/恢复、Rust 自建 relay 开关。不开用户全库查询、任意 SQL、远程命令、日志下载、密钥导出或完整配置写入。管理员凭据轮换由部署工具处理；管理变更记录 actor、目标、原因、时间和 request_id，不记录凭据。CF/public 不允许借 admin relay 开关突破无中继政策。

UDP/STUN/打洞探测/双方加密握手/加密数据报/relay 转发不是 HTTP 路径；OpenAPI 只描述上述资源的申请与信令，不用虚构的 HTTP 200 表示 UDP 验证通过。

## 7. 错误、限频和大小限制

错误统一 `{"error":{"code":"...","message":"...","request_id":"..."}}`，可重试时增加 `retry_after_seconds`。请求跟踪头 `X-Request-Id` 与幂等键不同；业务分支使用 code，message 不含凭据、候选、堆栈或他人对象信息。全部响应 `Cache-Control: no-store`，身份凭据仅走 Authorization；浏览器 origin 使用显式 allowlist，不用跨站 cookie。

| HTTP | 必须区分的实际情况 |
|---|---|
| 400 / 413 / 415 | JSON/字段错误；正文超限；媒体类型或内容编码不支持。 |
| 401 / 403 / 404 | 未认证；角色/注册策略不允许；对象不存在或不可见。登录错密码与未知用户统一 INVALID_CREDENTIALS。 |
| 409 | 用户名重复、设备 ID 归属冲突、目标离线、状态或代数冲突、幂等键异正文。 |
| 410 | 本主体可见的挑战、会话、游标过期或等待轮询窗口结束。 |
| 422 | 不支持的协议、公益/CF 不提供 relay。 |
| 429 | 速率或资源配额超限，必须包含整数秒 Retry-After。 |
| 503 / default | 存储/打洞/已实现功能暂不可用；应用未预期错误。边缘平台自身错误可能没有 JSON 包装，客户端仍按 HTTP 状态处理。 |

请求体实际读取上限 **16 KiB**，不能只看 Content-Length；只接收 UTF-8 application/json，拒绝重复键、未知请求字段及压缩 Content-Encoding。display_name 最多 64 个字符且最多 128 UTF-8 字节；密码 12–128 个 Unicode 字符、不 trim、不截断；公钥/签名按解码字节验长。候选 8 个、页大小 50、设备 10 台、每设备 pending 会话 10 个、邮箱保留 128 条。对象 TTL 在能力响应 `limits` 内公开，固定生命周期用 const，动态资源上限可更严格；轮询间隔可增加。

草案 `x-rate-limits` 给出建议初值：注册每 IP 5/小时；登录每 IP+用户名 10/分钟并有 IP 总量 60/分钟；挑战/设备登记每账号 10/分钟；发起会话每设备 10/分钟；邮箱/候选各每设备 1/2 秒；租约 1/30 秒；打洞或 relay 申请各 6/分钟。普通受保护操作默认每主体 60/分钟，公开元数据每 IP 60/分钟；返回 429 后按 Retry-After 抖动退避。实现可调阈值，但错误与退避语义相同。CF 平台近似限流之外，设备/会话/挑战硬配额须由权威存储条件更新保障。

120 秒等待窗口最多约 60 次邮箱轮询；接口本身没有“永续在线通知”能力。客户端需要持续待机推送时应另立 WS/推送设计，不能把本稿短期 mailbox 长期开满。

## 8. 标准验证与 CI 落地建议

OpenAPI 3.1 的 schema、operation security、组件引用和 JSON Schema 方言以 [OpenAPI 3.1.0 官方规范](https://spec.openapis.org/oas/v3.1.0.html) 为准。使用常规命名 schema、对象/数组、有限 enum 和本地 `$ref`；IP 字面量采用 ipv4/ipv6 oneOf，不引入动态任意对象或复杂递归。OpenAPI 中的 `security` 表示认证要求，归属/状态与跨字段约束仍由运行时和用例验证。

建议 GitHub Actions 固定工具版本及依赖锁定后分层检查，以下命令是 CI 建议，不是本轮执行记录：

```sh
# 安装使用已提交锁文件，版本在实施时锁定；工具包不写入业务源码。
python -m openapi_spec_validator Chenova-Onexus/openapi.yaml
npm exec -- redocly lint Chenova-Onexus/openapi.yaml --extends recommended
```

[openapi-spec-validator 官方说明](https://openapi-spec-validator.readthedocs.io/en/latest/) 提供 OpenAPI 3.1 的 CLI 与 Python 校验；[Redocly lint 官方说明](https://redocly.com/docs/cli/commands/lint) 提供规则集与 schema/example 校验。未来 CI 应明确调用仓库锁定的 `@redocly/cli`，不要在每次运行临时安装漂移的 latest。启用或提升为 error 的规则包括结构合法、未解析引用、operationId 唯一、路径参数完整、media/schema 示例合法、认证声明和成功响应。

追加小型契约检查应针对本次实际约束：

1. 发布文件不存在 planned 操作/`.invalid` server，所有业务 path 为 `/v0`，JSON properties 为 snake_case；禁止导出未验收路径。
2. 每个正式 operationId 与 CF/Rust 路由清单及能力矩阵匹配；Rust-only 成功分支与 CF 的 422 拒绝分支分别覆盖。
3. 公开四类入口 `security: []`，其他操作有明确 scheme；账号 token 冒充设备、第三设备取会话、异账号读详情都被拒绝。
4. 验证请求/响应 schema、状态码、错误体、no-store、401 challenge、429 Retry-After、16 KiB 读取边界；确认 schema 未出现 private_key/session_key 或未知大 blob。
5. 从发布文件生成 TypeScript 客户端及实际选定的 Kotlin/Rust 客户端，云端做生成/编译 smoke；若所选生成器忽略 3.1 约束，固定经过验证的工具版本并保留服务端校验，不能宣称生成即安全。
6. 对两个真实 staging 后端运行相同有状态用例：注册登录→挑战证明→两设备登记/续租→请求→拒绝与重新申请→批准→候选交换→关闭/撤销；额外验证重复 accept、并发代数、回包丢失恢复、游标过期、改密后旧 token、管理员暂停/恢复以及公益 relay 拒绝。
7. 只有实际 UDP 服务与双方客户端验证成功，才能发布 punch/relay 或宣告握手能力；HTTP schema 合法只证明契约形状。

报告不要求本轮添加 workflow、脚本、锁文件或后端实现。正式 schema 所生成的参考页可按需发布，不能另手写第二套 API 对接文档。

## 9. 本轮静态检查与需主代理锁定的内容

已执行内存中的 Python 静态检查：YAML 重复键、UTF-8/LF、479 个本地引用、27 个唯一 operationId、路径参数/security/response 完整性、snake_case、106 个 schema/请求/响应示例及公钥派生 ID 一致性均通过。该检查是针对性一致性检查；当前 Python 环境未安装标准 OpenAPI validator，本轮没有声称标准 lint、客户端生成或服务端互操作已经通过。标准工具与运行验收留在上述云端 CI。

本轮只写指定 Markdown 与 YAML，未编译、未调用子代理、未修改后端或正式 openapi.yaml、未执行 Git 操作。初次 YAML 输出遇到 Windows 管道 CRLF，已将本次新建交付统一为 UTF-8/LF；没有改动其他已有文件。

主代理落地前需锁定的具体事项：

- 采用本稿 `/v0`、sessions/mailbox 命名、公钥派生 ID 和注册挑战签名编码，消除 CF/协议探索稿的冲突；签名规则必须在 Ornova 与两套后端用同一测试向量验收。
- 接受首版同账号、目标本地批准、diagnostic_echo 的范围，以及有界监听/邮箱；跨账号和持续推送另立需求。
- 决定首批发布基础接口还是连同信令，并按实际完成情况裁剪发布文件；账号密码哈希的 CF 云端资源验收依照 CF 报告完成，不能用弱哈希适配预算。
- 打洞票据和 relay wire 格式在对应协议完成后采用；`admission_secret` 只承担短期准入，不能被误用为端到端密钥。

现实重点是认证与设备归属、候选泄露、事务重试、轮询请求量及虚假能力宣告。这些都有明确接口和验收落点，不增加完整后台、泛化 ACL 或无实际需求的资源体系。
