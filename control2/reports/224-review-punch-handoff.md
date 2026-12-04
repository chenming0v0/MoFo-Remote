**224：punch 交接实现只读复审报告**

审查日期：2026-12-01。结论：`75c99317a4edb23f6d7acc40925dc180fa262dc2` 尚不能作为完成的 punch 交付。确认 8 项实际交付问题，其中 4 项 P1、4 项 P2；包括 Rust/CF 两侧的 CI 门禁阻塞、正常多端点配置导致探测丢包，以及现有客户端与验票端点不兼容。

审查基线为 `Chenova-Onexus` 提交 `75c9931`。审查时 HEAD 为 `17ec396`；后续提交只修改任务明确排除的 `tui/src/cloudflare.rs` 和 `cf-edge/DEPLOYMENT.md`。本次提交涉及的 20 个文件均已用 Git 对象与工作树字节比较，全部一致、没有 CR 字节。任务书、CLOUD-ONLY.md、D022/D023、180/181 任务书及 HANDOFF-20261201.md 已全文读取。

本次只运行 Python 文件/字节/JSON/内存 SQLite 夹具和两个仓库静态检查。没有本机编译、Node/Worker/Rust 应用执行、UDP 监听、提交推送、Actions 触发或其他代理调用；产品源码未修改。以下 HTTP/UDP 行为中，标为“模型复现”的结果来自明确映射到源码的 Python 逻辑，并非声称已执行产品服务。

**复现材料与执行结果**

- 临时脚本：[reproduce.py](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/punch-224/reproduce.py>)。
- 完整结果：[results.json](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/punch-224/results.json>)。
- 执行输出：[fixture-output.txt](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/punch-224/fixture-output.txt>)。
- 源码摘要：[source-hashes.json](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/punch-224/source-hashes.json>)；提交一致性：[baseline-integrity.json](<C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/punch-224/baseline-integrity.json>)。

脚本只使用仓库公开测试夹具中的固定测试密钥与合成数据，不读取部署 secret。重跑命令如下：

```bash
on hei1491 <<'RUN'
PYTHONUTF8=1 python -B 'C:/Users/HEI/.fastctx/world/conversations/codex-9b855ec0/scratch/punch-224/reproduce.py'
RUN
```

| 检查 | 实际结果 |
|---|---|
| 临时 Python 夹具 | 退出 0；完成 HMAC/票据/STUN 字节、清理 SQL、路由集合及配置/调用静态核验 |
| `python -B scripts/verify_openapi.py` | 退出 0；22 路径、28 操作及派生文件同步检查通过 |
| `python -B scripts/verify_server.py --static` | 退出 1；第 35 行 `AssertionError: 27 操作与共享 OpenAPI 不一致` |
| Rust/CF 运行测试与构建 | 本次不执行；下面结合已提交的 CI 配置说明确定的门禁影响 |

**1. [P1] 新增第 28 条路由后，Rust 静态检查和运行覆盖检查仍按 27 条验收**

定位：[server/src/api/mod.rs:70](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/api/mod.rs:70>) 新增路由；[scripts/verify_server.py:30](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/scripts/verify_server.py:30>) 第 34 行仍排除 `issue_punch_grant`、第 35 行比较 27 条；[tests/control_plane.py:107](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/tests/control_plane.py:107>) 第 108 行仍断言全部 OpenAPI 操作数为 27。

触发与影响：每次执行 Rust 工作流都会检查这组路由。新增后真实路由有 28 条，静态期望集合只有 27 条，因此 Linux/Windows 两个 build job 都会在编译测试之前停止。即使只修静态计数，后续真实 HTTPS 覆盖检查仍会因契约已有 28 条而失败，且现有用例没有请求 punch 占位端点。

复现：直接执行仓库 `verify_server.py --static` 得到上述断言错误。夹具提取相同路由正则与排除表，差集精确为 `POST /v0/sessions/{session_id}/punch_grants → issue_punch_grant`；另核对运行检查读取全部 28 条操作。CI 调用位置为 [.github/workflows/rust-control2.yml:89](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/.github/workflows/rust-control2.yml:89>)，第 92 行执行静态检查，第 95 行才开始 cargo test，第 101 行执行 HTTPS/UDP 验证。

最小修复：同步静态路由集合和运行覆盖计数，并在已有控制面场景中验证 Rust punch 路由返回约定的 `503 PUNCH_UNAVAILABLE`，使第 28 条路由有真实覆盖。

**2. [P1] PunchGrant 示例票据只有 26 字符，违反自身 Schema 并阻塞 CF lint 门禁**

定位：[openapi.yaml:3836](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml:3836>) 规定 `ticket.minLength: 32`；[openapi.yaml:3855](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml:3855>) 新增示例 `p1.eyJ2IjoxfQ.c2lnbmF0dXJl` 只有 26 字符。

触发与影响：CF 工作流 [cf-control2.yml:57](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/.github/workflows/cf-control2.yml:57>) 第 61 行执行 `npm run contract:lint`；[redocly.yaml:9](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/redocly.yaml:9>) 将 `no-invalid-schema-examples` 设为 error。因此这不是纯文案问题，会阻塞后续类型检查、测试和打包。

复现：Python 从正式 YAML 读取 schema 与 example，计算 `len(ticket)=26 < minLength=32`。仓库 `verify_openapi.py` 不校验示例，所以它通过不能消除此错误。此处为 Schema 约束及 CI 配置的静态确认，未本机运行 Redocly。

最小修复：替换为满足正式字段约束的测试票据示例，优先使用公开测试密钥生成的完整票据，并按既有流程同步派生文件。

**3. [P1] 正常双端点票据已超过 576 字节，服务端会在验签前丢弃**

定位：[cf-edge/src/punch.ts:29](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/punch.ts:29>) 将全部端点写入票据，第 39 行允许最多 4 个端点；[server/src/punch/mod.rs:18](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/mod.rs:18>) 固定 `MAX_PACKET=576`，第 50–51 行超长直接返回；[server/src/punch/mod.rs:97](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/mod.rs:97>) 接收缓冲区只有 577 字节。

触发与影响：配置两个通常长度的 IPv4 端点用于冗余，即可签发 HTTP 200 票据，但它无法通过自己的 UDP 服务。问题不依赖极限长度；单个 64 字符合法 DNS 名也会触发。

复现：使用真实长度的 32 字符 session_id、两个 64 字符 device_id、43 字符 probe 公钥，按固定键排序 JSON、HMAC-SHA256、无填充 base64url 与 STUN USERNAME 的四字节对齐生成完整数据报；未添加额外属性。

| 配置 | payload 字节 | ticket 字节 | STUN 数据报字节 | 576 字节门槛 |
|---|---:|---:|---:|---|
| 1 个 IPv4，3478 | 328 | 485 | 512 | 通过 |
| 1 个 `stun.example.invalid` | 336 | 495 | 520 | 通过 |
| 2 个 IPv4，3478 | 382 | 557 | 584 | 丢弃 |
| 3 个 IPv4，3478 | 436 | 629 | 656 | 丢弃 |
| 4 个 IPv4，3478 | 490 | 701 | 728 | 丢弃 |
| 1 个 64 字符 DNS 名 | 380 | 554 | 580 | 丢弃 |

仓库 `JS_TICKET` 的 HMAC 与规范化 payload 在夹具中逐字节复算一致；它只覆盖单端点 512 字节成功情形，未揭示多端点问题。直接调用验票函数也不会触发 UDP 包长门槛。

最小修复：保持任务要求的 576 字节上限，在签发前按完整 STUN 编码预算选择可容纳的端点子集，保证票内 `eps` 与响应 `udp_endpoints` 一致；无法容纳时返回明确的不可用错误。增加双端点和长 DNS 的跨层用例，防止签出无法使用的票据。

**4. [P1] capabilities 把验票端点公布为普通 STUN，现有 Oreach 发出的无票请求全部被丢弃**

定位：[cf-edge/src/meta.ts:15](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/meta.ts:15>) 读取 punch 端点，第 21 行直接放入 `stun_endpoints`；现有消费者为 [Chenova-Oreach/engine/core/src/control_plane/candidates.rs:22](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/candidates.rs:22>)，第 40–41 行调用 `ornova::stun::discover`；该函数使用 [Chenova-Ornova/impl/src/stun.rs:40](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova/impl/src/stun.rs:40>) 的普通 Binding Request 编码。新服务器 [server/src/punch/mod.rs:57](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/mod.rs:57>) 则要求 USERNAME 必须存在。

触发与影响：配置 `PUNCH_UDP_ENDPOINTS` 后，现有客户端会访问这些验票端点，却没有申请 `punch_grants` 或附加票据的调用；其候选发现请求被静默丢弃，无法从这些端点获得公网映射地址。`PUNCH_UDP_ENDPOINTS` 还会优先覆盖原 KV 普通 STUN 列表，因此已有依赖公网候选的跨 NAT 连接路径会退化。局域网 host 候选仍可能成功，不应因此认定这条公网打洞链路可用。

复现：夹具按当前 Ornova 编码重建仅含 FINGERPRINT 的 28 字节 Binding Request，按新 Rust STUN 解析逻辑得到 `username=None`，必然在 `request.username?` 退出。现有 `gather` 的参数也没有 session_id 或票据，真实调用见 [transport.rs:265](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/src/control_plane/transport.rs:265>)。

最小修复：保持 `stun_endpoints` 指向可接受普通探测的服务，验票服务通过 PunchGrant 使用；接入客户端的批准会话签票请求和携票 STUN 探测后，再公布完整 punch 能力。云端验收需覆盖当前产品客户端取得真实公网候选的路径。

**5. [P2] 准入清理将过期时间置 NULL 后，签票逻辑重新放开已过期准入**

定位：[cf-edge/src/punch.ts:24](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/punch.ts:24>) 第 27 行 `current.admission_expires_at ?? current.expires_at`；现有 [cf-edge/src/maintenance.ts:12](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/maintenance.ts:12>) 会清除过期准入的 `admission_secret/context_id/admission_expires_at`，但不结束仍有效的 accepted 会话。

触发与影响：准入 60 秒到期后，定时维护清除字段；此时诊断会话可以仍处于 120 秒有效期，媒体会话还可续租更长。清理前签票返回 410，清理后反而回到 200，违反 D023 和正式契约“不得超过原准入期限”的限制。已过期准入可继续领取探测票据；这不等于获得媒体权限，但确实绕过了此次票据的签发期限。

复现：在内存 SQLite 中执行源码里的原始清理 SQL。合成 accepted 会话 `now=1796126470`、`admission_expires_at=1796126460`、`expires_at=1796126520`：清理前模型返回 410；清理后 admission 为 NULL，模型返回 200、`expires_at=1796126490`、新票有效 20 秒。生产维护配置每 5 分钟运行，持续续租媒体会话会自然遇到这条路径。

最小修复：签发必须明确要求当前准入存在且 `admission_expires_at > now`，不以会话到期时间补替已清理的准入期限。补一个“过期→维护清理→再次申请”的用例。

**6. [P2] 仅配置有效密钥、没有任何端点时仍签发成功和空端点数组**

定位：[cf-edge/src/punch.ts:19](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/punch.ts:19>) 取端点后只验证密钥，第 29–31 行直接签发；[cf-edge/src/punch.ts:52](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/punch.ts:52>) 无配置时返回 `[]`；[openapi.yaml:3843](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml:3843>) 明确 `udp_endpoints.minItems=1`。

触发与影响：部署时先配密钥、未配置端点，或 KV 公开端点暂时不可用，已批准设备仍会得到 HTTP 200 和 `udp_endpoints:[]`。响应违反自身 Schema，而且没有可联系的打洞服务，预期的 `503 PUNCH_UNAVAILABLE` 没有发生。能力查询却报告 false，形成同一配置下互相矛盾的状态。

复现：夹具核对 `issuePunchGrant` 内没有端点非空检查，以有效合成密钥为 `eps:[]` 生成并验证 HMAC；响应端点数为 0，小于契约要求 1，UDP 端点 `.any()` 匹配也必为 false。现有测试只覆盖“端点和密钥都缺失”及“有端点无密钥”，见 [punch.spec.ts:45](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/test/punch.spec.ts:45>)。

最小修复：在签名前拒绝空端点列表，返回 `503 PUNCH_UNAVAILABLE`；补“有效密钥但无端点”与 KV 无端点的测试，并使用既有响应 Schema 校验 helper。

**7. [P2] 用本地 socket 地址比较公开端点，合法 DNS/私网绑定/端口映射部署无法验票**

定位：[server/src/punch/ticket.rs:73](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/ticket.rs:73>) 第 76–77 行比较 `endpoint.port == local.port()` 和 DNS 字符串/本地 IP 字符串；`local` 来自 [server/src/punch/mod.rs:94](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/punch/mod.rs:94>) 的 `socket.local_addr()`。契约 [openapi.yaml:3105](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml:3105>) 允许运营方配置 DNS 名或 IP。

触发与影响：绑定具体网卡 IP、但对外发布 DNS 名；或云主机绑定私网 IP、发布公网 IP；或容器/路由器将公开 UDP 443 映射到内部 3478，都会在 HMAC 正确、票据有效的情况下拒绝探测。当前通配地址只按端口匹配的分支能避开前两种情况，无法处理端口映射。

复现：对相同合法签名 payload 镜像执行原始比较条件：公开 `203.0.113.10:3478` 与同一本地字面地址匹配；DNS 名即使由客户端解析到同一 IP，服务端仍只做字符串比较而失败；公开 IP 对 `10.0.0.5:3478` 失败；公开端口 443 对 `0.0.0.0:3478` 失败；同端口通配绑定成功。以上结果记录于 `endpoint_matching`，未做 DNS 查询或网络探测。

最小修复：将监听地址与服务声明的公开端点分开配置，按明确配置的公开端点集合验证 `eps`；不要从 `local_addr()` 推导公网身份。覆盖具体 IP 绑定加 DNS 公布及端口映射场景。

**8. [P2] 默认 TURN 与 punch 示例监听冲突时，部署检查通过且服务仍宣称 punch 已启用**

定位：[server/src/cli.rs:270](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/cli.rs:270>) 在后台任务中才绑定 punch，失败只记日志；[server/src/cli.rs:306](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/cli.rs:306>) 按配置字段输出“已启用”；[server/src/cli.rs:365](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/cli.rs:365>) 部署检查的 TURN socket 在 if 块结束时释放，然后第 370 行才检查 punch，因此没有检查两者同时占用。

触发与影响：既有 [server/src/relay/config.rs:18](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/relay/config.rs:18>) 默认开启 TURN 并绑定 `0.0.0.0:3478`，而任务 181 推荐的 `PUNCH_BIND` 示例也是此地址。配置校验未拒绝冲突；启动时 TURN 先占用 UDP 3478，punch 的 bind 失败，但 HTTPS 服务继续启动并显示 punch 已启用。操作者按示例配置 all-in-one 后得不到验票服务。

复现：夹具从源码核对默认监听值、校验分支、启动先后及错误吞掉路径；手工静态追踪 `check()` 的 Rust 变量作用域确认两个检查 socket 不同时存活。这是源码确认的端口占用冲突，没有在本机创建 socket。

最小修复：校验 punch 与已开启 TURN 的监听冲突，给出可用的独立监听配置；在报告启动成功前等待 punch 绑定完成并传播启动错误。部署检查应同时持有需要共存的监听 socket。

**其他已核实的交接项**

`Config` 的现有直接初始化点 [server/src/cli.rs:197](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/cli.rs:197>) 已在第 218–219 行补齐两个字段；仓内其余调用走加载或 clone，未发现缺字段初始化问题。新增 punch 所用 `base64/hmac/sha2/serde/serde_json/tokio/log` 在 server、workspace manifests 和 Cargo.lock 中均已有对应依赖。`cf-edge/src/openapi.ts` 内嵌字符串与正式 YAML 一致，CI 也会在构建前重新生成。Rust HTTP 端点返回 503、`features.punch=false` 符合任务 181 的阶段性要求，本身不列为缺陷。

Rust 工作流会通过 `cargo test --locked --workspace` 纳入 `server/src/punch/tests.rs`；CF 的 `test/**/*.spec.ts` glob 会纳入 `punch.spec.ts`。现有测试有单端点成功、MAC 篡改、过期、错误端点、缺 USERNAME、超长及限频用例，但缺少上述正常双端点、当前客户端携票联通、维护清理后签发和密钥单独存在的跨层场景。修复后应在 GitHub-hosted 运行既有 CI 及这些定向用例。

本次交付为报告与临时夹具。建议先修复两处 CI 门禁，再处理签发/数据面/客户端的互通问题；当前源码的已知问题尚未修复。
