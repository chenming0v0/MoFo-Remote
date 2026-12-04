# 05 — Ornova 协议只读探索报告

日期：2026-11-29。工作根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。

本报告提出待主代理锁定的 v0 实现契约；以下新增文件、接口、测试名均是实施建议。当前没有协议实现或通过构建的产物。本轮完整读取任务书与计划，检查本组骨架、上游相关源码及官方协议/依赖资料，仅写本报告；未执行本地编译、Git 写操作或代理调用。

## 1. 结论与当前事实

建议首版使用 **HTTPS JSON 控制面 + RFC 8489 Binding 子集 + 有界 UDP 打洞 + 双方签名的临时密钥握手 + ChaCha20Poly1305 诊断数据通道**。固定 wire version 为 `(0,1)`，发布版本 `v0.1.0-control2.1` 与线协议版本分开管理。长期 Ed25519 密钥标识设备，每次连接重新生成 X25519 密钥，服务端只参与协调。

首先完成手动邀请驱动的局域网/公网直连、身份绑定、加密 echo；随后接上注册、在线寻址及真实 STUN/打洞。mDNS、媒体传输、可靠流、多路复用、中继和 Tailscale 接入分别交付。现有空骨架不足以把 M1—M4 当作一个短周期完整交付项。

| 已核查对象 | 当前事实与证据 |
|---|---|
| 总体阶段 | [PLAN.md](C:/Users/HEI/Desktop/MoFo-Remote(2)/PLAN.md:63) 列出 M0 骨架和 M1 通路；第 83 行起才是画面/控制。 |
| 实验约束 | [TODO.md](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/TODO.md:3)、[DECISIONS.md](C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/DECISIONS.md:6) 要求 dev2/main2、云端编译、实验预发布及如实标识未实现能力。 |
| Ornova | [README.md](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/README.md:10) 声明 spec/impl；实查两个目录均空，没有 Cargo.toml、源码或测试。 |
| Onexus | [README.md](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/README.md:10) 声明 CF 与 Rust 两套后端；实际为目录骨架，server 为空。 |
| Oreach | [README.md](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/README.md:36) 明示尚未编码；app/engine 当前仅有占位文件。 |
| 行尾 | [Ornova/.gitattributes](C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/.gitattributes:1) 规定文本 LF；若干已读文件物理上仍为 CRLF。本轮不重写它们，新报告使用 UTF-8/LF。 |
| 上游媒体协议 | [Moonlight main.c](C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/src/main.c:146) 调用 LiStartConnection；[client.c](C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/moonlight-embedded/libgamestream/client.c:744) 单独请求 HTTPS launch/resume，并在第 767 行读取 RTSP URL。 |
| Sunshine 接口 | [nvhttp.h](C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/src/nvhttp.h:38) 使用 GameStream 版本与独立 HTTP/HTTPS 端口；[rtsp.h](C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/src/rtsp.h:27) 有独立 RTSP 监听与 AES-GCM 帧；[stream.h](C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/src/stream.h:20) 有控制端口。 |

**工程含义：** Ornova UDP 握手成功只证明本协议通路成立。现有 Moonlight/Sunshine 使用多种连接、配对和媒体格式；单个 UDP socket 或加密 echo 不会自动接通它们。M2 必须实现适配层，明确 TCP/UDP 端口承载、会话凭据、采集、解码和输入授权。

## 2. 首版交付切片与成功定义

1. **M1a：协议最小通路。** 两个真实进程通过单次手动邀请，在 LAN 或可直达公网 UDP 上完成身份认证、握手、加密 ping/echo、重放拒绝及显式关闭。设备公钥可导入，设备身份私钥可从 PKCS#8 导入。UI 显示“诊断通道已连接”。
2. **M1b：注册与打洞。** 实现同一 HTTPS 契约的一个真实后端、注册所有权证明、设备租约、会话邀请/接受、坐标交换、同 socket STUN 和双向探测；无法建立通路时返回具体阶段错误。CF 与 all-in-one 用同一协议向量做契约测试，不能用模拟成功代替其中一套。
3. **后续：** mDNS 发现、Tailscale adapter、自建中继、持续在线通知与媒体链分别声明 capability。当前不得发布 `media=true`、`relay=true`、`tailscale=true` 等占位能力。若仅完成 M1a，版本说明必须直接写“手动直连诊断预览”。

首版 v0 的 `Connected` 定义：本地身份策略通过、双方签名验证成功、双方持有同一个临时共享密钥的确认已完成，并收到经过认证的对端报文。STUN 成功、PROBE_ACK、HTTP 200 都不足以进入此状态。

## 3. v0 通用编码与 UDP 报文

### 3.1 编码基础

- 线协议名 `ornova/0.1`；首版仅支持版本二元组 `(0,1)`，唯一套件 `0x0001 = X25519 + Ed25519 + HKDF-SHA256 + ChaCha20Poly1305`。
- 整数用网络字节序；`u8/u16/u32/u64` 为无符号整数。固定数组无长度前缀；变长字节串 `bstr = u16长度 || 字节`，文本为严格 UTF-8 的 bstr。
- JSON 中原始二进制用 RFC 4648 base64url 无 padding；ID/指纹展示用小写十六进制。解析时不允许重复 JSON 键、无效长度或溢出；签名输入使用下述二进制编码，不能依赖 JSON 字段顺序。
- `device_id = SHA256("ornova/device/v0\0" || ed25519_public_key[32])`，保存完整 32 字节；展示短 ID 不能作为认证输入。
- `session_id[16]`、`context_id[16]`、挑战/随机数均由系统 CSPRNG 生成。session_id 每次连接尝试重新分配；拒绝全零 ID。会话 ID 不充当秘密。
- UDP 总长上限 1200 字节，首版不分片、不压缩、不拼接多个包。截断、尾随字节、长度不符直接丢弃。网络适配层若检测到更小的实际 MTU，返回 DatagramTooLarge 并重建/调整策略。

### 3.2 固定 40 字节头

| 偏移 | 字节数 | 字段 | 规则 |
|---:|---:|---|---|
| 0 | 4 | magic | ASCII `ORNV`，与 STUN 分流 |
| 4 | 1 | major | 0 |
| 5 | 1 | minor | 1 |
| 6 | 1 | kind | 见下表 |
| 7 | 1 | flags | bit0=AEAD；其余必须为 0 |
| 8 | 2 | header_len | 固定 40 |
| 10 | 2 | payload_len | 头后全部字节数，包括 MAC/签名/AEAD tag |
| 12 | 4 | reserved | 固定 0 |
| 16 | 16 | session_id | 握手到关闭保持一致 |
| 32 | 8 | packet_no | 明文阶段固定 0；加密方向独立计数 |

加密包将完整 40 字节头作为 AAD，tag 16 字节附在密文后。故最大加密明文是 `1200 - 40 - 16 = 1144` 字节。

| kind | 名称 | 保护与内容 |
|---|---|---|
| 0x01 / 0x02 | PROBE / PROBE_ACK | admission HMAC；不建立加密会话 |
| 0x10 / 0x11 | CLIENT_HELLO / SERVER_HELLO | Ed25519 签名及 admission HMAC |
| 0x12 / 0x13 | CLIENT_FINISH / SERVER_FINISH | AEAD；各自方向 packet_no=0 |
| 0x20 | DATA | AEAD；payload 为应用数据报；首版应用仅诊断 echo |
| 0x21 / 0x22 | PING / PONG | AEAD；明文 `nonce[16]`，PONG 原样回显 |
| 0x23 | CLOSE | AEAD；明文 `reason:u16` |

DATA/PING/PONG/CLOSE 共享该发送方向的序号生成器，从 1 开始，不能按消息类型各起一个计数器。新会话才允许重置。未知加密 kind 必须先验证认证标签再报告 UnsupportedMessage；未经认证的错误包不能导致已建立会话关闭。

## 4. HTTPS 注册、寻址与会话协调接口

### 4.1 两种部署复用的控制契约

建议 `/v0` 路由；响应错误为 `{ "code": "...", "request_id": "...", "retry_after_ms": 0 }`，不得附令牌/私钥。所有改变状态的请求携带随机 `request_id[16]`（base64url）实现幂等，缓存结果至少 120 秒；相同 ID 的不同正文返回 Conflict。

| API | 必须字段/输出 | 行为 |
|---|---|---|
| GET `/v0/meta` | server_instance_id、wire_versions、suites、stun_endpoints、capabilities | 实例 ID 为持久化随机 16 字节；STUN 默认 UDP 3478，客户端使用实际配置。只宣告实际实现能力。 |
| POST `/v0/device-challenges` | Bearer 账号会话；输入 device_id、公钥；输出 challenge_id、nonce、expires_at、account_subject | 挑战 60 秒有效、单次消费，绑定当前账号与公钥。账号密码登录由 Onexus 负责。 |
| POST `/v0/devices` | challenge_id、Ed25519 public_key、proof、display_name | 验证公钥派生 ID、账号和 challenge 后创建/恢复同一设备；初始租约 90 秒。display_name 不参与身份。 |
| PUT `/v0/devices/{id}/lease` | Bearer；当前 device binding；候选地址 | 设备每 30 秒续租；TTL 90 秒。只允许拥有该设备的当前设备会话操作。 |
| GET `/v0/devices/{id}` | 公钥、online、候选版本、capabilities | 仅同账号授权设备或具备定向邀请能力的请求者可查；离线不返回旧地址供直接连接。 |
| POST `/v0/sessions` | target_device_id、initiator_public_key、offered/required_features | 产生 session_id/context_id、60 秒待接受记录；仅通知被控端，尚不下发可用 admission_secret。 |
| POST `/v0/sessions/{sid}/accept` | 被控端绑定；接受的 initiator_device_id、grant | 被控端本地授权后，向两端发相同 32 字节 admission_secret、双方身份材料、候选地址；grant 首版只为诊断，握手准入期从接受起算 60 秒。 |
| GET `/v0/sessions/{sid}` | 当前会话快照、状态、候选代数、准入有效期 | 仅允许该会话双方设备读取；过期/消费后不再下发 admission_secret，用于事件游标过期后的恢复。 |
| PUT `/v0/sessions/{sid}/candidates` | candidate_generation、候选列表 | 更新当前会话、当前设备坐标，代数单调递增；两端拉取不能用旧代数覆盖新代数。 |
| GET `/v0/events?cursor=...` | 定向事件、递增游标、有效期 | 首版仅在用户开启“等待连接”的有界时段轮询；每 2 秒一次、默认窗口 120 秒。游标过期要求重新获取会话快照。 |
| POST `/v0/sessions/{sid}/close` | reason | 幂等关闭；失败不妨碍本地销毁会话密钥。 |

JSON 会话输入中的 session_id 必须等于 UDP 头的 session_id。API 创建时由服务端 CSPRNG 分配；手动直连由控制端分配，监听端将其关联到单次 context_id。建议 JSON 请求上限 16 KiB、单设备候选不超过 8 个、display_name 上限 128 UTF-8 字节。

注册签名输入固定为：

```text
"ornova/register/v0\0"
|| server_instance_id[16]
|| bstr(normalized_https_origin)
|| bstr(account_subject)
|| challenge_id[16] || nonce[32] || expires_at:u64
|| device_id[32] || ed25519_public_key[32]
```

origin 规范为小写 scheme/host、去掉默认 443 端口，不带路径；API 基础路径由配置单独保存。expires_at 为 Unix 秒，由服务端验证实际有效期；客户端不把系统时钟用作本地重传计时。challenge 必须存储并绑定服务端当前账号，不能仅信任客户端传来的 account_subject。

注册成功后签发的设备访问令牌需绑定 `(account_subject, device_id)`；普通账号登录令牌不能直接冒充同账号下其他设备进行 accept/候选发布。设备删除/撤销必须使该绑定失效。上述 proof 证明持有私钥，设备配对信任仍由端点单独管理。

### 4.2 实时存储与数据面分工

CF 保存注册和寻址控制记录；Rust UDP 服务处理 STUN Binding，两端使用同一 socket 发对端探测。CF 可发送协调信息，但普通 HTTP Worker 不是 UDP 监听器。若部署外部 Rust STUN，该服务只需地址探测和限流，不持有账号密码。

即时会话、单次 challenge、accept、邀请消费不能用 KV 的最终一致性作唯一仲裁。[Cloudflare KV 官方说明](https://developers.cloudflare.com/kv/concepts/how-kv-works/) 明确跨节点更新可延迟 60 秒以上。首版建议由 CF 方向实现 D1 条件更新及主库一致读写，或 Durable Object 单点会话仲裁；all-in-one 用同等条件更新的单实例存储。KV 只放不要求即时可见的配置/注册表缓存。两端每 2 秒持续轮询一天即 86,400 次请求，故首版必须限制等待时段；持续在线通知留给后续推送方案。

## 5. RFC 8489 STUN 子集与 UDP 打洞

### 5.1 STUN 可实现的最低范围

按 [RFC 8489 §5、§6.2.1、§14.2、§14.7](https://www.rfc-editor.org/rfc/rfc8489.html) 实现匿名 Binding over UDP 子集：

- 请求 type `0x0001`，成功响应 `0x0101`，错误响应 `0x0111`；固定头 20 字节，magic cookie `0x2112A442`，随机 96 位 transaction_id。
- length 不含 20 字节头；属性 TLV 值长度不含补齐，属性整体按 4 字节对齐。检查截断、length 与实际长度、cookie、响应事务 ID、源服务器 IP/端口和响应类型。
- 解析 XOR-MAPPED-ADDRESS `0x0020`：IPv4 value 长 8、IPv6 长 20；端口 XOR `0x2112`；IPv4 地址 XOR cookie，IPv6 地址 XOR `cookie || transaction_id`，均按网络字节序。
- 同一请求重发保持原 transaction_id 与报文字节；并发新事务使用不同 ID。重复属性按 RFC 处理第一个实例，其长度非法就拒绝消息，不挑后面的重复值补救；未知可忽略属性跳过，未知必须理解属性按标准失败，服务端请求处理返回 420/UNKNOWN-ATTRIBUTES。
- 生成 FINGERPRINT `0x8028`，接收端允许其缺省；存在则验证它是最后一个属性，CRC32 覆盖其前面的字节，header length 已包含 fingerprint 属性，再 XOR `0x5354554e`。它是校验值，不是身份认证。
- 首版不实现 TURN、STUN 长期凭据和完整 ICE。收到要求认证/重定向的服务端响应，给出明确 UnsupportedStunAuth/UnsupportedStunRedirect，使用配置中的其他服务器；不自动跟随任意地址。
- STUN endpoint 每个 IP family 最多同时探测两个已配置服务，使用会话实际持有的 socket；不能另建临时 socket 测地址后关闭。
- Rust STUN 服务设置每来源 IP 令牌桶与实例总速率上限；建议初值 10 请求/秒、突发 20，可配置。畸形包静默丢弃，响应只返回必要地址/校验属性，不提供任意目标转发；真实部署按带宽调整总限额。

**重试必须区分协议计时与产品时限：** RFC 默认初始 RTO 500ms、Rc=7、Rm=16，对应发送时刻 `0, 0.5, 1.5, 3.5, 7.5, 15.5, 31.5 秒`，最终 39.5 秒超时。产品可设置前台地址收集预算 8 秒并主动取消剩余事务，返回 DiscoveryDeadline；这种取消不能写成“RFC 默认 8 秒”或“网络不支持穿透”。库默认提供完整 RFC 调度并允许上层取消；已知 RTT 缓存与 Karn 规则按 RFC 实现。

### 5.2 候选地址与打洞

候选结构：`{kind: host|srflx, family: 4|6, ip, port, generation}`。数据面二进制表示按 `kind:u8 || family:u8 || port:u16 || ip[4或16]`；跨公网首版不交换 IPv6 link-local 地址，因为它需要本机接口 scope。地址不作为身份凭据。

1. 每个启用的地址族绑定并持续持有 UDP socket，收集可用 host 地址与 srflx；Windows/Android 双栈差异由网络 adapter 处理，核心不假定一个 IPv6 socket 能覆盖全部平台。
2. 等双方授权、拿到有效 context 和候选后，两端同时发 PROBE。最多 8 个候选、每个 socket 最多 4 个活跃目的地址，优先可用 LAN/IPv6，再尝试 srflx。
3. PROBE body 为 `context_id[16] || sender_device_id[32] || target_device_id[32] || probe_nonce[16] || mac[32]`。PROBE_ACK 交换 sender/target，原样返回 nonce；两种消息同长。
4. `mac = HMAC-SHA256(admission_secret, "ornova/probe/v0\0" || header || body_without_mac)`。header 已含最终 payload_len。接收方检查 context、目标设备、期限与 MAC；应答必须发回实际 recv_from 来源。
5. 每个候选发送间隔 `250, 500, 1000, 2000ms` 后保持 2 秒间隔，总打洞预算 10 秒；同 socket 全部候选合计上限 10 包/秒，计时加入不超过 10% 抖动。调度器先限流再发，避免多候选突发。
6. ACK 只有匹配本地未过期 nonce 才使该地址进入 Reachable；允许经合法探测确认的实际源地址成为 peer-reflexive 候选。此时仍须完成下面的签名握手。
7. 控制端固定为握手 initiator，被控端为 responder。控制端选择一个已验证路径开始 HELLO；备用路径如需新握手，重新分配 session_id 和临时密钥，并通过控制面创建新尝试/手动重新邀请。不得对多个路径同时建立不同 transcript 却复用同一会话状态。
8. 最终签名与 FINISH 完成后固定来源 tuple；v0 不做静默地址迁移。切 Wi-Fi/蜂窝或 socket 丢失时关闭旧连接、重新收集地址并发起新会话。

匿名 STUN 只返回“服务器看到的地址”。只测一个或两个地址不能可靠判定 NAT 类型；端点相关映射、运营商过滤、防火墙都会造成直连失败。预算内无认证握手结果时返回 PunchTimeout 或 HandshakeTimeout，不根据一次 STUN 结果宣称对称 NAT。公益路径返回失败；自建中继若尚未实现，也必须明确 RelayUnavailable。

## 6. 会话握手与密钥派生

此节是自有实验协议的可编码建议，尚无实现互操作或独立协议审查结果；发布应保持 control2 预览标识。使用标准原语并不等于组合协议已经完成安全验证。

### 6.1 授权上下文

每个连接预先具备 `context_id、expires_at、admission_secret[32]、responder公钥、被授权的会话能力`。服务端协调模式由被控端 accept 后分发；手动邀请模式由被控端本地创建并保存在监听端。secret 只用于限制握手/探测入口，服务端可能知道它，**不得把它当会话加密密钥或唯一设备认证**。

已配对设备必须从本地信任绑定取公钥，不能以寻址响应覆盖。首次手动邀请从用户可信途径获得 responder 公钥；邀请签发时明确授权单次诊断连接，被控端仅在持有邀请者完成签名握手后记录其身份。若已有指定控制端绑定，则还须匹配该绑定。真实输入控制权限需后续独立本地授权，不因成功配对自动授予。

### 6.2 四个握手报文

所有 domain 字符串均为 ASCII、以单个零字节结尾。H1/H2 的 header_len=40，packet_no=0，flags=0，payload_len 提前按包括 signature/MAC 的最终长度填写。

**H1 CLIENT_HELLO：**

```text
U1 = context_id[16]
  || initiator_ed25519_public[32] || responder_ed25519_public[32]
  || initiator_random[32] || initiator_x25519_public[32]
  || version_count:u8 || (major:u8 || minor:u8)*version_count
  || suite_count:u8 || suite:u16*suite_count
  || offered_features:u32 || required_features:u32
sig1 = Ed25519.Sign(initiator_identity,
                   "ornova/h1/v0\0" || header1 || U1)
mac1 = HMAC-SHA256(admission_secret,
                  "ornova/h1-admit/v0\0" || header1 || U1 || sig1)
body1 = U1 || sig1[64] || mac1[32]
H1 = header1 || body1
```

列表各 1—8 项、不得重复；首版只列 `(0,1)` 和 `0x0001`。features 的 bit0 为诊断数据报；v0 supported=required=1。接收端先校验长度/context/MAC，再验设备绑定及 sig1；验证通过才分配昂贵握手状态。

**H2 SERVER_HELLO：**

```text
U2 = SHA256(H1)[32]
  || responder_random[32] || responder_x25519_public[32]
  || selected_major:u8 || selected_minor:u8 || selected_suite:u16
  || granted_features:u32
sig2 = Ed25519.Sign(responder_identity,
                   "ornova/h2/v0\0" || H1 || header2 || U2)
mac2 = HMAC-SHA256(admission_secret,
                  "ornova/h2-admit/v0\0" || header2 || U2 || sig2)
body2 = U2 || sig2[64] || mac2[32]
H2 = header2 || body2
T = SHA256("ornova/transcript/v0\0" || H1 || H2)
```

控制端验证 H1 hash、mac2、签名、公钥绑定、版本/套件确实出自原始列表，以及 required_features 全部被授予、granted_features 不超出 offered_features。被控端同样仅选择本地支持的协议和授权能力。双方身份、公钥、随机数、会话 ID、版本列表与选择由 transcript 一起绑定，服务端不能悄悄替换为其他套件。

**密钥派生：**

```text
Z   = X25519(local_ephemeral_secret, peer_ephemeral_public)
PRK = HKDF-Extract-SHA256(salt=T, IKM=Z)
k_i2r = HKDF-Expand(PRK, "ornova/key/i2r/v0\0" || T, 32)
k_r2i = HKDF-Expand(PRK, "ornova/key/r2i/v0\0" || T, 32)
n_i2r = HKDF-Expand(PRK, "ornova/nonce/i2r/v0\0" || T, 4)
n_r2i = HKDF-Expand(PRK, "ornova/nonce/r2i/v0\0" || T, 4)
nonce = direction_nonce_prefix[4] || packet_no:u64
```

Z 必须拒绝全零输出；用 `SharedSecret::was_contributory()` 常量时间检查。Ed25519 用 `verify_strict`，不用 legacy_compatibility。X25519 的临时秘密只供本次握手，协商后尽快清除，关闭时清除 Z、派生密钥和未用秘密。算法依据：[RFC 7748](https://www.rfc-editor.org/rfc/rfc7748.html)、[RFC 8032](https://www.rfc-editor.org/rfc/rfc8032.html)、[RFC 5869](https://www.rfc-editor.org/rfc/rfc5869.html)。

**H3 CLIENT_FINISH：** initiator 用 k_i2r、packet_no=0、flags=1 加密明文 T，header 作 AAD。responder 解密并比对 T 后确认控制端确实持有临时共享密钥。

**H4 SERVER_FINISH：** responder 用 k_r2i、packet_no=0、flags=1 加密明文 T。initiator 验证后进入 Established。responder 验证 H3 并产生 H4 后可进入 Established；若 H4 丢失，必须对重发的完全相同 H3 重发缓存 H4。双方在确认前禁止交付 DATA 给应用。

### 6.3 认证重试、序号和生命周期

- 每个握手 flight 首次发送后在 `0.5、1.5、3.5、7.5 秒`重发，等待 10 秒仍未推进则失败；整个握手最多 20 秒。用户接受流程先于这个计时窗口，避免把人工确认时间混入网络超时。
- 缓存 H1/H2/H3/H4 的最终报文字节；重复输入只能触发同一缓存响应。相同 session_id 出现不同 H1/H2 时拒绝，不重新生成临时密钥、不重置计数器。H4 产生后缓存至少保留 60 秒；已消费 context 的墓碑保留到原有效期结束，即便会话提前关闭或缓存淘汰，也不得凭旧 H1 建立新会话。
- H3/H4 重发发送原密文，不能用同一 nonce 重新加密另一份明文。DATA 若需重新发送，使用新 packet_no；应用级重复由应用消息 ID 处理。nonce 唯一性依据 [RFC 8439](https://www.rfc-editor.org/rfc/rfc8439.html)。
- 每个方向维护 64 包滑动重放窗口。验证 AEAD 成功后才能推进窗口；重复包不再次交付应用。FINISH 的缓存重发在握手状态机单独处理，不能被普通重复过滤造成握手死锁。
- 空闲 15 秒发 PING；60 秒未收到任何认证包则关闭。每会话最多 1 小时或每方向累计 2^32 个加密包，先到即停止发送并用新上下文/会话重新握手；此限制是 v0 工程策略，非 RFC 强制值。
- 解密失败、来源不符、未认证错误报文直接丢弃，不重置活动计时。有效 CLOSE 使用稳定 reason enum，关闭后不自动恢复旧会话。
- 首版 DATA 是有界不可靠数据报；无可靠流、拥塞控制或媒体 FEC。诊断流量限制为小包低频；后续视频承载需独立拥塞与 MTU 设计。

## 7. 版本协商与错误状态

控制面 `/v0/meta` 提供能力预检，真正接受的版本/套件必须在签名 H1/H2 中协商。当前只实现 `(0,1)`，所有其他版本都返回/记录 UnsupportedVersion；禁止在失败后自动尝试明文或另一个未授权服务器。后续不兼容布局升 major，兼容字段仅在定义扩展编码后升 minor，不能直接向 v0 固定结构末尾附字段。

状态建议：

```text
Idle → Registering/ImportingInvite → Resolving → AwaitingPeerAcceptance
     → Gathering → Probing → Handshaking → Established → Closed
```

手动 LAN 直连跳过注册；有效直接地址可跳过 STUN。应用显示阶段事件，不能将 AwaitingPeerAcceptance 或 Probing 标为连接成功。

稳定错误码至少包括：`AuthRequired`、`DeviceNotFound`、`PeerOffline`、`InviteExpired`、`PeerRejected`、`DiscoveryDeadline`、`StunTimeout`、`UnsupportedStunAuth`、`UnsupportedStunRedirect`、`PunchTimeout`、`UnsupportedVersion`、`UnsupportedSuite`、`MissingRequiredFeature`、`IdentityChanged`、`HandshakeTimeout`、`DatagramTooLarge`、`RelayUnavailable`、`SessionExpired`、`NetworkChanged`、`RateLimited`。对于认证失败可对本地日志细分，但不向公网反射内部栈、密钥或账号信息。

HTTPS 单请求超时 10 秒；网络失败与 5xx 对幂等请求最多重试两次，基准等待 0.5/1 秒加抖动；429 尊重 Retry-After，401/403/IdentityChanged 不自动重试。session invite 总等待 60 秒，超时需重新发起，不无限刷新过期邀请。

## 8. TOFU、导入密钥和本地存储

### 8.1 两种信任必须分开

1. **后端 TLS 信任。** 保存规范化 HTTPS origin、server_instance_id 和自签名叶证书 DER 的 SHA-256 指纹。首次用户核对部署端指纹；后续变更阻断并重新确认。使用正常 CA 时做标准证书/主机名/有效期验证；自签名模式精确比对预期指纹，同时验证证书签名、主机名/IP SAN、有效期等，不使用全局 accept-all verifier。已配置 pin 的档案换成 CA 证书也不能无提示绕过该 pin。
2. **对端设备信任。** 保存本地 pairing_binding_id → `(scope, peer_device_id, raw Ed25519 public_key, trust_source, accepted_at)`。scope 为该后端实例或本地手动配对域。不能只用 IP、显示名或服务端账号作为设备身份。

device_id 由公钥派生，换钥也换 ID；因此还需要稳定的本地 pairing_binding_id 才能察觉“原来配对的设备被服务端返回成另一个新 ID”。已选设备的 ID/公钥变化直接 IdentityChanged，由用户显式重新配对。首版不做自动信任轮换；私钥丢失按新设备处理。

普通 TOFU 首次接受服务器提供的设备公钥，不能识别首次主动替换。首版首配优先从可信的手动邀请获取完整公钥/指纹；仅发现地址时展示“身份待确认”，用户核对指纹后落盘。已知绑定不得被 mDNS、目录刷新或网络切换覆盖。

### 8.2 可落地导入格式

- **身份私钥：** RFC 8410 的 Ed25519 PKCS#8 DER 或 PEM `BEGIN PRIVATE KEY`，OID `1.3.101.112`，algorithm parameters 缺省，私钥内含 32 字节种子；导入后重算公钥和 device_id，有附带公钥时必须一致。使用库的 DER/PEM parser，不自行切片 ASN.1。[RFC 8410](https://www.rfc-editor.org/rfc/rfc8410.html)
- **对端公钥：** SPKI DER 或 PEM `BEGIN PUBLIC KEY`，同一 OID，原始公钥 32 字节。邀请中也允许 `ed25519_public_key` 的 32 字节 base64url 表示；必须与 device_id 一致。
- v0 不接受任意“32/64 字节看起来像私钥”的文件、不把 X25519 私钥导入成 Ed25519、不把低熵 PIN 当共享密钥。Encrypted PKCS#8 若本期未实现解密，则返回 UnsupportedEncryptedKey，并在文件选择界面列明支持格式。
- 私钥导入接口仅在本地执行，结果交给 Android Keystore 保护的加密存储/Windows DPAPI；公有 API、邀请和日志都不传私钥。Ed25519 跨平台原始种子可由平台存储封装，不能假定 Android Keystore 能直接导入并执行所选 Ed25519 算法。
- 恢复同一身份应停用旧安装；克隆同一身份会产生重复在线设备、租约互相覆盖。普通新增设备应创建独立身份，通过配对建立信任。

## 9. 手动邀请与 mDNS 取舍

**首版采用手动邀请；mDNS 作为后续发现适配器。** 这能先验证真正的配对和加密通路，减少 Android 发现权限/后台行为、Windows 防火墙与多网卡实现对关键路径的影响。

手动邀请格式建议：`ornova://invite/v0#<base64url(UTF-8 JSON)>`，完整 URI 上限 4096 字节，文件可采用 `.ornova-invite`，UTF-8 JSON，字段：

```json
{
  "schema": "ornova.invite.v0",
  "mode": "direct",
  "context_id": "<16 bytes base64url>",
  "responder_device_id": "<32 bytes base64url>",
  "ed25519_public_key": "<32 bytes base64url>",
  "admission_secret": "<32 bytes base64url>",
  "expires_at": 0,
  "candidates": [{"kind": "host", "family": 4, "ip": "192.168.1.20", "port": 39000}],
  "versions": [[0, 1]],
  "suites": [1],
  "granted_features": 1
}
```

上面是字段示意，`expires_at=0` 和尖括号字符串不是有效邀请。实际生成时有效期默认 10 分钟；监听端验证 H3 并产生 H4 后原子消费 context，同时继续为该 session_id 重发缓存 H4。发起 H1 本身不消费，避免丢包或无效输入抢占；同 context 的并发 H3 只允许一个获胜，其余失败。邀请内容中有短期 admission bearer，需通过用户选定的可信渠道交给控制端，默认不记录完整 URI。监听端必须持有对应 context，不能仅相信文件自述的期限/授权。邀请文件不经过 Web 服务解析；URI fragment 便于客户端本地处理。

没有协调服务时，邀请中的 LAN 地址/开放公网 UDP 地址可直接使用；把 STUN 地址复制给对方不会自动让两个 NAT 同步打洞。跨 NAT 的首版体验应使用 M1b 双向协调。直连监听端在有效邀请期内响应 PROBE，从通过 HMAC 校验的首个探测中得到控制端创建的 session_id，再与后续 H1 关联，仍要做设备身份及 FINISH 校验。

mDNS 后续按 [RFC 6762](https://www.rfc-editor.org/rfc/rfc6762.html) / [RFC 6763](https://www.rfc-editor.org/rfc/rfc6763.html) 使用候选服务类型 `_ornova._udp.local.`（产品内部约定，未声称已登记）：PTR→SRV/TXT，IPv4 `224.0.0.251:5353`、IPv6 `[ff02::fb]:5353`；TXT 仅含版本、短期实例 ID、能力及公钥指纹提示，总长优先小于 200 字节，不广播账号、私钥或 admission_secret。

mDNS 只能生成待确认设备列表，选择后仍需一次性邀请/本地确认建立 admission context。不得根据 TXT 自动加入信任列表。Android 可由 [NsdManager](https://developer.android.com/reference/android/net/nsd/NsdManager) adapter 提供发现，Windows 用独立平台实现；Ornova 核心只接收候选。Sunshine 当前 [platform/common.h](C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/Sunshine/src/platform/common.h:1368) 广播 `_nvstream._tcp`，不能当作 Ornova 服务标识复用。

## 10. 已核验的依赖版本与 Rust 接口

下列具体版本于探索时通过 crates.io 官方版本 API 核验存在且 `yanked=false`，并检查了 docs.rs 对应版本接口。它们是固定的可实施基线，不代表各库的最新版本，也未经过本项目编译验证。应提交 Cargo.lock，并由云端解析/安全检查确认传递依赖。

| 依赖 | 建议固定版本/feature | 对应接口 |
|---|---|---|
| x25519-dalek | `=2.0.1`，保留默认 zeroize；不开 static_secrets/reusable_secrets | [EphemeralSecret::random_from_rng、diffie_hellman](https://docs.rs/x25519-dalek/2.0.1/x25519_dalek/struct.EphemeralSecret.html)，[SharedSecret::was_contributory](https://docs.rs/x25519-dalek/2.0.1/x25519_dalek/struct.SharedSecret.html) |
| ed25519-dalek | `=2.2.0`，rand_core、pkcs8、pem | [SigningKey::generate/from_pkcs8_pem](https://docs.rs/ed25519-dalek/2.2.0/ed25519_dalek/struct.SigningKey.html)、[VerifyingKey::verify_strict/from_public_key_pem](https://docs.rs/ed25519-dalek/2.2.0/ed25519_dalek/struct.VerifyingKey.html)；声明 MSRV 1.81 |
| rand_core | `=0.6.4`，getrandom | [OsRng](https://docs.rs/rand_core/0.6.4/rand_core/struct.OsRng.html)，与上述 dalek 版本 RNG trait 对齐 |
| hkdf | `=0.12.4` | [Hkdf::<Sha256>::new(Some(T), Z)、expand](https://docs.rs/hkdf/0.12.4/hkdf/) |
| sha2 | `=0.10.9` | [Sha256、Digest](https://docs.rs/sha2/0.10.9/sha2/) |
| hmac | `=0.12.1` | [Hmac::<Sha256>、Mac::verify_slice](https://docs.rs/hmac/0.12.1/hmac/) |
| chacha20poly1305 | `=0.10.1` | [ChaCha20Poly1305、KeyInit、AeadInPlace](https://docs.rs/chacha20poly1305/0.10.1/chacha20poly1305/)；nonce 为 12 字节、tag 为 16 字节 |
| zeroize | `=1.8.2` | [Zeroize、Zeroizing](https://docs.rs/zeroize/1.8.2/zeroize/)；秘密容器避免 Debug/日志输出 |

建议 core crate `ornova` 使用 edition 2021、rust-version 至少 1.81；云端先用固定 Rust 1.85.1 形成可复现起点。若新增依赖的实际 MSRV 更高，由负责 Rust 工程的代理在云端调整并记录，不能猜测已有构建通过。JSON/HTTP/Tokio 版本由对应后端/引擎方向统一；core 使用字节编解码与显式时钟事件，避免拖入平台 UI 和服务端框架。

建议公开接口（签名示意，参数所有权由实施时细化）：

```rust
pub struct Identity;                  // 不实现泄露私钥的 Debug
pub struct PeerBinding;
pub struct SessionConfig;
pub struct ProtocolMachine;
pub enum Event { /* 状态、发送数据报、需要持久化绑定、收到应用数据 */ }

impl Identity {
    pub fn generate() -> Result<Self, Error>;
    pub fn import_pkcs8_der(bytes: &[u8]) -> Result<Self, Error>;
    pub fn import_pkcs8_pem(text: &str) -> Result<Self, Error>;
    pub fn public_key(&self) -> [u8; 32];
    pub fn device_id(&self) -> [u8; 32];
}
impl ProtocolMachine {
    pub fn start(config: SessionConfig, now_ms: u64) -> Result<Self, Error>;
    pub fn on_datagram(&mut self, peer: std::net::SocketAddr,
                       packet: &[u8], now_ms: u64) -> Vec<Event>;
    pub fn on_tick(&mut self, now_ms: u64) -> Vec<Event>;
    pub fn send_datagram(&mut self, plaintext: &[u8]) -> Result<Vec<u8>, Error>;
    pub fn close(&mut self, reason: CloseReason) -> Vec<Event>;
}
```

上层注入单调时钟、持有 socket，执行限流后的 SendDatagram 事件。核心不自行重建 socket、不触碰 Keystore/DPAPI。公钥 pin 或接受新身份必须是明确配置/事件，禁止库内自行 TOFU 落盘。FFI 将状态和错误映射给 UI；协议 core 不直接依赖 UniFFI。

## 11. 建议文件边界

所有路径均为本组建议新增/实现位置，当前不存在的文件不要误报为已实现。

| 所属 | 绝对路径 | 职责 |
|---|---|---|
| Ornova 协议 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/spec/v0-wire.md` | 字节布局、大小限制、版本、消息 ID、错误码 |
| Ornova 协议 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/spec/v0-handshake.md` | 签名 transcript、KDF、nonce、重放、信任边界 |
| Ornova 协议 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/spec/v0-control.md` | HTTPS 注册/租约/事件/accept 的统一 JSON 契约 |
| Ornova 协议 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/spec/v0-discovery.md` | STUN、候选、打洞、邀请和未来 mDNS |
| Ornova 向量 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/spec/vectors/v0.json` | 固定测试身份、H1/H2/T/KDF/AEAD/错误输入，供跨仓消费 |
| Ornova 工程 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/Cargo.toml`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/Cargo.lock`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/Cargo.toml` | workspace + ornova library；版本/依赖由该仓实现者维护 |
| Ornova 核心 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/wire.rs`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/error.rs` | 编解码与稳定错误枚举 |
| Ornova 密码 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/identity.rs`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/crypto.rs`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/replay.rs` | 身份导入、签名/KDF/AEAD、序号窗口 |
| Ornova 状态 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/handshake.rs`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/session.rs` | 握手重传和会话生命周期 |
| Ornova 网络协议 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/stun.rs`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/punch.rs`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/invite.rs` | 原始协议和纯逻辑，不含平台服务发现 |
| Oreach 集成 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/ffi/`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/mini-backend/` | socket、平台密钥存储、UI 授权事件和手动直连监听；由引擎方向修改 |
| Onexus 集成 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/` | 鉴权、租约、统一 API、STUN 服务和限流；不复制握手实现 |
| Ornova 验收 | `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/tests/`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/examples/pair_smoke.rs`、`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/.github/workflows/protocol.yml` | 向量、进程间通路和云端平台验证 |

保持 wire、crypto、stun、handshake 分文件，避免把所有协议塞进 lib.rs。跨仓依赖锁 Ornova 的确切 commit/tag，不能依赖各 runner 恰好有同名兄弟目录。协议向量提交到 Ornova，CF 方向通过固定版本取得，不能自己定义另一套字节序/签名规则。

## 12. 首版云端验收命令与断言

以下是待实现后由 GitHub Actions 执行的验收入口，本轮未执行。测试文件名和 example 命令行参数需要按此契约创建后才能运行。Actions 的 working-directory 为 Ornova 子仓检出根目录；不把本机 `C:/Users/HEI/Desktop/...` 写死进 runner。

### 12.1 Linux / Windows 基础验证

Linux runner 和 windows-2022 各执行：

```bash
rustup toolchain install 1.85.1 --profile minimal --component rustfmt --component clippy
cargo +1.85.1 fmt --all --check
cargo +1.85.1 test --locked --workspace --all-targets
cargo +1.85.1 clippy --locked --workspace --all-targets -- -D warnings
cargo +1.85.1 run --locked -p ornova --example pair_smoke -- --case loopback-two-processes
```

首次生成 Cargo.lock 放在云端依赖准备步骤，提交后上述验收一律 `--locked`。loopback-two-processes 必须创建两个独立进程与两个真实 UDP socket；不能将同一对象 seal/open 自测称为联网成功。输出双方角色、握手阶段、认证后 echo 数量、退出状态；不输出私钥/admission_secret。

### 12.2 Android 与 Windows library 编译

Ubuntu 云端：

```bash
rustup target add --toolchain 1.85.1 aarch64-linux-android
cargo +1.85.1 check --locked -p ornova --lib --target aarch64-linux-android
cargo +1.85.1 build --locked -p ornova --lib --target aarch64-linux-android --release
```

Windows 云端：

```bash
rustup target add --toolchain 1.85.1 x86_64-pc-windows-msvc
cargo +1.85.1 test --locked -p ornova --target x86_64-pc-windows-msvc
cargo +1.85.1 build --locked -p ornova --lib --target x86_64-pc-windows-msvc --release
```

这些命令验收协议 rlib 的目标兼容性。Android JNI `.so`/APK 链接、Windows FFI DLL/EXE 分别由 Oreach 云端流水线完成；仅有 rlib 不应作为 APK/EXE 交付成功的依据。

### 12.3 必须覆盖的现实用例

| 建议测试文件 | 必须断言 |
|---|---|
| `impl/tests/vectors.rs` | RFC 7748/8032/5869/8439 固定向量；双方计算相同 T/密钥；不同方向的密钥不同；固定 v0 bytes 与独立参考计算一致。 |
| `impl/tests/wire.rs` | 40 字节头偏移、网络序、1200 边界、截断、长度溢出、未知版本、尾随字节；坏包不能 panic 或污染现有会话。 |
| `impl/tests/stun.rs` | 本地云端 fixture 返回 IPv4/IPv6 XOR 地址；事务/来源不符拒绝；padding/FINGERPRINT 正误；虚拟时钟核对 39.5 秒默认超时与 8 秒主动取消。 |
| `impl/tests/handshake.rs` | 身份替换、签名错误、零 X25519、篡改版本/required_features、H2/H4 丢失后缓存重发、重复 H1 不重置 nonce/密钥、邀请过期。 |
| `impl/tests/session.rs` | 双向加密成功；篡改 header/ciphertext/tag、重放、乱序、超窗、跨会话重放、计数上限、无认证包不保活。 |
| `impl/tests/identity.rs` | Ed25519 PKCS#8/SPKI 向量导入；错 OID、坏 PEM、公私钥不一致失败；相同恢复密钥生成同一 ID，身份变化阻断。 |
| `impl/tests/control_contract.rs` | 两后端同一 schema/向量；越权查设备、冒充 accept、重复 request_id、租约过期、重发 challenge、候选代数回退、邀请消费竞态。此项由后端集成测试调用真实接口。 |

网络可达性必须额外由云端 runner 上的受控环境完成，建议 example 提供这些场景入口：

```bash
cargo +1.85.1 run --locked -p ornova --example pair_smoke -- --case lan-direct
cargo +1.85.1 run --locked -p ornova --example pair_smoke -- --case packet-loss-reorder
cargo +1.85.1 run --locked -p ornova --example pair_smoke -- --case mapped-udp-traversal
cargo +1.85.1 run --locked -p ornova --example pair_smoke -- --case udp-blocked
```

mapped-udp-traversal 由 Linux runner 的网络 namespace/容器 fixture 建立两侧 NAT 与公网 STUN/协调节点；必须观察到双方实际 socket 来源及认证 echo。udp-blocked 则必须在预算内得到结构化失败，禁止假成功、无限重试或静默中继。受控 NAT 结果说明该测试拓扑可穿透；真实住宅/运营商 NAT 仍需两台异网设备从云端协调测试并记录网络条件。

## 13. 需要主代理优先锁定的现实问题

| 触发场景 | 实际后果 | 建议决定 |
|---|---|---|
| 不同实现自行选择 JSON 签名顺序或 Rust 序列化默认格式 | CF、Rust、Kotlin 字节不一致，无法互认 | 冻结固定头、二进制签名输入和公共 golden vectors。Kotlin 只经引擎调用。 |
| STUN 与会话使用不同 socket，或探测后释放 socket | 交换出去的公网端口不再有效 | socket 由 engine 贯穿整个会话持有；切网明确重建。 |
| 把 STUN 成功当穿透成功 | 受限 NAT/UDP 防火墙网络显示假连接 | 必须等待签名握手及认证 FINISH；失败按阶段返回。 |
| 在重传/重连时复用 nonce 或重置计数器 | ChaCha20Poly1305 机密性与认证失效 | 缓存握手密文；方向独立计数器；新尝试换临时密钥和 session_id。 |
| 目录返回新公钥后自动覆盖本地绑定 | 后端替换身份可冒充设备 | 稳定 pairing_binding_id + 完整公钥 pin，首次邀请核对，换钥显式重新配对。 |
| 用 KV 存瞬时邀请/坐标和单次消费 | 对端长时间读旧状态、多个节点重复接受 | D1 条件更新/一致读取或 DO 仲裁，KV 不承担即时状态正确性。 |
| mDNS/手机后台发现作为首版唯一入口 | 不同平台与路由器下无法发现、无替代通路 | 首版完整手动邀请入口；后续发现只补充候选。 |
| 把 echo 成功或 rlib 编译当完整远控 | 发布说明与 APK/EXE 的实际能力不符 | M1 诊断预览与 M2 媒体/输入验收分开记录。 |

主代理可以直接以本报告为基础，在决定记录中锁定 wire `(0,1)`、40 字节头、suite 1、手动邀请优先、PKCS#8/SPKI、四报文握手与 M1a/M1b 分段验收，然后按第 11 节划分协议/后端/引擎修改范围。后续独立审查应重点检查 transcript、FINISH 丢包恢复、nonce 生命周期和身份绑定，并用独立向量/进程间脚本复现；当前报告没有将这些建议冒充已实现或已通过的结果。
