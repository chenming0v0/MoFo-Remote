# 180：cf-edge 实现 punch_grants（CF 引导 + 自建打洞）

## 背景

辰林要求把「CF 只做两边引导、真实打洞由自建服务器执行」落到代码里。该拓扑早已记录在
`PLAN.md` 第 2 节「公益后端控制面/数据面分离」，并在本轮固化为 `control2/DECISIONS.md` D022。

现状核实（勿重复调查）：

- `Chenova-Onexus/openapi.yaml` 共 27 个操作，**全部** `x-implementation-status: implemented`。
- `Chenova-Onexus/cf-edge` 已实现全部 27 个操作；`src/router.ts` 与契约逐条一致。
- `punch_grants` 只存在于 `control2/contracts/openapi.planned.yaml`，标 `x-release-phase: optional`，
  正式契约里被 `Chenova-Onexus/scripts/verify_openapi.py` 显式排除：
  `assert not any(part in path for part in ("/password","/admin/","/punch_grants","/relay_allocations"))`，
  并且 `assert len(operations) == 27`。
- `cf-edge/src/meta.ts` 硬编码 `features.punch=false`。
- `cf-edge/src/relay.ts` 的 `relayConfig()` 返回 `enabled:false, urls:[]`，`relayCredentials()` 恒 422
  `RELAY_UNAVAILABLE` —— 这是刻意保持的「CF 不承载 UDP」。
- `Chenova-Ornova/spec/v0.2.md` 的现行打洞是标准 STUN Binding Indication + QUIC/TLS 认证；
  `v0.md` 那套「共享 secret + PROBE/PROBE_ACK MAC」属于 v0，已被 v0.2 取代。
  因此票据**不承载加密材料**，只是一个短效授权令牌。

## 目标

把可选的打洞票据链路做通，且全程不让 CF 接触任何 UDP：

1. `POST /v0/sessions/{session_id}/punch_grants` 由 cf-edge 实现，返回短效 `PunchGrant`。
2. 票据里带自建打洞服务的 `udp_endpoints`，端侧拿票后自己去打洞。
3. 未配置打洞服务或签名密钥时，诚实返回 `503 PUNCH_UNAVAILABLE`，`features.punch` 保持 `false`。
4. 正式契约、派生文件、路由、能力声明四处同步，CI 全绿。

## 票据格式（本次定稿，写入 spec 注释）

```
ticket = "p1." + b64url(canonical_payload) + "." + b64url(hmac_sha256(secret, "onexus/punch/v1\0" || canonical_payload))
payload = { "v":1, "sid":<session_id>, "dev":<本设备 device_id>, "peer":<对端 device_id>,
            "probe":<本设备提交的 Ed25519 探测公钥>, "exp":<unix 秒>, "eps":[{"host","port","transport":"udp"}, ...] }
```

- `canonical_payload` 用现有 `crypto.ts` 的 `canonical()` 序列化（键排序，无空格）。
- 签名密钥来自环境变量 `PUNCH_TICKET_SECRET`（base64url，解码后至少 32 字节）。打洞服务持有同一密钥离线验票。
- `exp = min(bucket, session.expires_at, admission_expires_at)`，其中
  `bucket = (floor(now/30)+1)*30`。同 30 秒窗口内同输入重试产生完全相同的票据，天然幂等，
  不需要新增表或 `idempotency` 行。
- `relay_allowed` 恒为 `false`，且是 `const`。
- 票据里不得出现账号、密码、会话密钥或任何长期私钥。

此格式属于「授权令牌」，只用标准 HMAC-SHA256，不引入新的加密协议。需要在
`control2/DECISIONS.md` 追加一条 D023 记录该格式与理由。

## 端点来源

按顺序取第一个可用来源：

1. 环境变量 `PUNCH_UDP_ENDPOINTS`（JSON 字符串数组，元素形状同 `UdpEndpoint`，最多 4 个）。
2. KV `PUBLIC_CONFIG` 的 `public.stun_endpoints`（`meta.ts` 已读取并校验）。

两者都为空 → `503 PUNCH_UNAVAILABLE`。

## 改动清单

### 1. `Chenova-Onexus/openapi.yaml`

- 新增 `/v0/sessions/{session_id}/punch_grants` 的 `post`，从
  `control2/contracts/openapi.planned.yaml` 第 1043 行起整段迁移，但要改：
  - `x-implementation-status: implemented`
  - `x-release-phase: optional`（保留）
  - `x-implementations: [cf_edge]`（Rust 端本轮只做 503 占位，不宣称实现）
  - `description` 补一句：票据仅为 HMAC 授权令牌，不含加密材料；打洞本身走 ornova/0.2 标准 STUN + QUIC/TLS。
- 新增 `components.schemas.PunchGrantRequest`、`PunchGrant`（同样从 planned 迁移）。
- 保留 `PunchGrant.udp_endpoints` 的 `minItems:1 / maxItems:4`，`relay_allowed` 为 `const: false`。

### 2. `Chenova-Onexus/scripts/verify_openapi.py`

- 从排除列表移除 `/punch_grants`（`/password`、`/admin/`、`/relay_allocations` 继续排除）。
- `assert len(operations) == 27` 改为 `28`。
- 新增 `verify_punch(spec)`：断言票据 30 秒、`relay_allowed` 为 `const:false`、
  `udp_endpoints` 上下界、请求体只有 `probe_public_key` 且 `additionalProperties:false`。
- 用 `--sync` 重新生成 `cf-edge/src/contract.json`、`webui/operations.js`、`webui/openapi.yaml`。

### 3. `Chenova-Onexus/cf-edge/src/punch.ts`（新文件）

```ts
export async function issuePunchGrant(c: Context, id: string): Promise<Response>
```

- `body<PunchGrantRequest>(c.request, "PunchGrantRequest")`
- `rate(c, \`punch:${c.principal!.device_id}\`, 6, 60)`
- `session(c,id)` → `writable(c,s)` → 必须是 `accepted`，否则 409 `STATE_CONFLICT`
- 对端取 `initiator_id === self ? target_id : initiator_id`
- 端点、密钥缺失 → 503 `PUNCH_UNAVAILABLE`
- 返回 `{session_id, device_id, ticket, expires_at, udp_endpoints, relay_allowed:false}`

### 4. `Chenova-Onexus/cf-edge/src/router.ts`

- 加一行 `POST /v0/sessions/{session_id}/punch_grants`，`roles:["device"]`。

### 5. `Chenova-Onexus/cf-edge/src/types.ts`

- `Bindings` 增加 `PUNCH_UDP_ENDPOINTS?: string; PUNCH_TICKET_SECRET?: string;`

### 6. `Chenova-Onexus/cf-edge/src/meta.ts`

- `features.punch` 改为「端点非空 且 密钥已配置」的真假值，其余字段不动。

### 7. `Chenova-Onexus/cf-edge/test/punch.spec.ts`（新文件）

至少覆盖：

1. 未配置 → 503 `PUNCH_UNAVAILABLE`，`capabilities.features.punch === false`
2. 配置端点但无密钥 → 同样 503
3. 已配置 + 会话 `pending` → 409
4. 已配置 + 已 `accept` → 200，字段齐全，`relay_allowed === false`，`expires_at - now <= 30`
5. 同窗口重复请求 → 票据逐字节相同
6. 30 秒窗口推进后（mock `Date.now` 或直接构造 `Context.now`）→ 票据不同
7. 非会话参与设备 → 404
8. 篡改票据任意一段 → 验签失败（测试里用同一 secret 复算 HMAC 验证）

### 8. `Chenova-Onexus/server/src/api/`

- 加 `punch.rs`：路由存在但返回 `503 PUNCH_UNAVAILABLE`，`meta.rs` 的 `features.punch` 保持 `false`。
  目的只是保持「路由集合与 cf-edge 一致」的运维直觉，不宣称实现。

## 约束

- 只改上述文件；不要碰 `Chenova-Oreach/app/**`（三个 UI 子代理正在写）。
- 不要在此仓库跑 Gradle / Rust 集成测试 / 任何 Sunshine/Moonlight 媒体运行。
- cf-edge 的 `npm run test:runtime` 与 `python scripts/verify_openapi.py` 可以本地跑。
- 源文件保持 LF，改完用 `python -c` 检查没有 `\r`。
- 不要新建子代理。
- 务实优先：只处理现实会发生的错误路径，不写防御性冗余。
- 提交信息用英文前缀 + 中文正文。

## 验收

- `python Chenova-Onexus/scripts/verify_openapi.py` 通过（28 操作）
- `cd Chenova-Onexus/cf-edge && npm run typecheck && npm run test:runtime` 全绿
- `git diff` 中 `contract.json`、`webui/*` 均为脚本生成，无手改
