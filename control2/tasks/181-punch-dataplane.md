# 181：自建打洞数据面（UDP 服务）

## 背景

`control2/DECISIONS.md` D022/D023 已定案：CF 只做 HTTPS 引导，真实打洞由自建 UDP 服务完成。
cf-edge 侧已完成并全绿（28 操作、票格式 `p1.<payload>.<mac>`）。本任务是数据面。

## 票据格式（已定稿，勿改）

```text
ticket   = "p1." + b64url(payload_json) + "." + b64url(HMAC-SHA256(secret, "onexus/punch/v1\0" + payload_json))
payload  = {"v":1,"sid":"<32hex>","dev":"<64hex>","peer":"<64hex>","probe":"<b64url 32B>","exp":<unix>,"eps":[{"host","port","transport":"udp"}]}
```

`payload_json` 是键排序、无空格的 JSON。`secret` 即 cf-edge 的 `PUNCH_TICKET_SECRET`（base64url，≥32 字节）。
`canonical()` 的排序规则是 `key.localeCompare`（JS 默认字符串比较），Rust 侧必须按字节/UTF-16 序小心对齐——
建议只在 ASCII 键上排序，键集合固定为 `v,sid,dev,peer,probe,exp,eps`，用固定顺序拼 JSON 即可稳定一致。

## 需求

在 `Chenova-Onexus/server` 内新增打洞 UDP 服务，与 HTTP 控制面共存于同一进程（默认关闭，配置开启）：

1. 环境变量 `PUNCH_BIND`（如 `0.0.0.0:3478`）与 `PUNCH_TICKET_SECRET` 同时存在才启动。
2. 收 RFC 8489 STUN Binding Request（type=0x0001）：
   - 优先读 `USERNAME` 属性承载票据；缺票据 → `401 Unauthorized` 等价的无响应丢弃，计入限频。
   - 验 HMAC、`v==1`、`exp>now`、`eps` 与本地 `(host,port)` 一致、`sid/dev/peer` 非空。
   - 验签失败、过期、端点不匹配一律**静默丢弃**，不回错误，避免被当作反射放大面。
3. 验签通过 → 回 Binding Success Response（0x0101），带 `XOR-MAPPED-ADDRESS`，按 RFC 5389 计算。
   不实现分配、不转发媒体——这是探测端点，不是 TURN。
4. 限频：每源 IP 每秒最多 20 个包，超限静默丢弃；单包最大 576 字节，超出丢弃。
5. `503` 语义在 HTTP 侧不动（`api/punch.rs` 占位返回 `PUNCH_UNAVAILABLE`，`features.punch` 保持 false，
   因为 HTTP 侧不处理 UDP；DB 与 HTTP 响应都不受影响）。
6. 日志不得输出票据原文或 secret，只记 `sid` 与判定结果。

## 文件

- 新增 `server/src/punch/mod.rs`、`server/src/punch/ticket.rs`、`server/src/punch/stun.rs`
- 新增 `server/src/api/punch.rs`（HTTP 占位，返回 503 `PUNCH_UNAVAILABLE`）
- 在 `server/src/api/mod.rs` 注册路由，保持 28 操作与 cf-edge 一致
- `server/src/config.rs` 增加两个可选字段
- `server/src/lib.rs` / `main.rs` 按配置启动 UDP 任务
- 测试：`server/src/punch/tests.rs` 或 `server/tests/punch_udp.rs`，覆盖
  1) 合法票 → 200 OK 且 XOR-MAPPED-ADDRESS 正确
  2) 篡改 MAC → 无响应
  3) 过期 → 无响应
  4) 端点不匹配 → 无响应
  5) 无 USERNAME → 无响应
  6) 超过 576 字节 → 无响应
  7) 限频触发后静默丢弃

## 约束

- 只读校验、不跑 Gradle、不跑任何 Sunshine/Moonlight/媒体测试。
- 不新建子代理。
- 不改 `Chenova-Oreach/app/**`。
- 文件 LF。
- 务实：只处理现实会发生的错误路径。
