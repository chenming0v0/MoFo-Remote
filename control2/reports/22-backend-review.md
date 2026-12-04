# 22 — Chenova-Onexus 独立后端审查

审查日期：2026-11-29。源码基线：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus`，分支 `dev2`，提交 `a8ac7a2e0b4fa505109e585b85b9499e83432ed1`。结论：**本轮发布验收不通过：2 项 P1、3 项 P2；CF 云端测试通过，Rust 因依赖冲突尚未进入编译。**

完整读取任务书 22、实施报告 16/17/34、根 PLAN、control2/DECISIONS 与 control2/IMPLEMENTATION-CONTRACT。沿实际请求与部署调用链审查 `cf-edge` 全部业务模块和迁移、`server` 全部模块和迁移、`tui`、Web UI、2996 行正式 OpenAPI、两条工作流及其契约/部署验证脚本。以 D008/D010 的标准 QUIC/TLS 1.3、X.509 设备根→叶证书和默认验证器路线为准，业务 Ed25519 公钥登记可保留；收尾时已核对 19 报告的后端衔接要求和 35 执行范围。

所有 shell 经 fastctx `on hei1491`。源码工作区审查前后均为干净的 dev2；本轮只写自己的 scratch 与本报告，无 Git 写操作、子代理、本地 cargo/rustc/npm 构建或本地 workerd。Node 临时脚本直接解释下载的云端 JavaScript 制品，并以内存 SQLite 适配其 D1 batch 调用；这是业务逻辑复现，真实 Workers/D1 运行结论取自 GitHub Actions。

**云端证据与版本对应**

| 运行 | 事件与源码 | 真实结果 |
|---|---|---|
| [最新 CF 46226148288](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46226148288) | PR head 为 a8ac7a2；checkout 为 PR 合并预览 `2837667bda249b6d0f9f61d4d9d675d72039fd61` | 契约、类型、4 文件/14 测试、Wrangler dry-run 和打包成功；交付包 artifact `15295763910` |
| [最新 Rust 46226148170](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46226148170) | PR head 为 a8ac7a2 | lockfile job 依赖解析失败，exit 101；build job 跳过 |
| [提交 CF 46225377563](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46225377563) | push a8ac7a2；BUILD-INFO 同提交 | 14 测试成功；JUnit tests=14/failures=0/errors=0；交付包 artifact `15295184439` |
| [提交 Rust 46225377572](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46225377572) | push a8ac7a2 | 同一 serde_derive 依赖冲突 |

最新 CF 包与 push 包的 `worker/index.js` 逐字节一致；因此下述制品业务复现也对应最新成功运行的代码。最新包 BUILD-INFO 中的合并预览 SHA 与 run API 的 head SHA 含义不同，已核对 checkout 日志，不能将它误报为源码错配。

**1. [P1] Rust 精确依赖互相冲突，两平台无法构建**

- 位置：[Cargo.toml:14](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/Cargo.toml:14>) 固定 axum 0.8.9；[Cargo.toml:28](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/Cargo.toml:28>) 固定 serde 1.0.219 并启用 derive；[rust-control2.yml:36](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/.github/workflows/rust-control2.yml:36>) 的 lockfile 是 build 前置任务。
- 触发：当前提交正常运行 Rust workflow，无需特殊配置或输入。
- 证据：[最新失败日志第 11 行](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/rust-latest-failed.log:11) 明确记录 `axum 0.8.9 → serde_core ^1.0.221 → serde_derive =1.0.221`，与已选 `serde 1.0.219 → serde_derive =1.0.219` 冲突；第 26 行 exit 101。[静态复现脚本](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/review-static.py) 读取实际 manifest 与日志，断言版本链及失败文本。
- 影响：没有这次实现的 Linux/Windows 可执行包，Rust HTTPS、证书、UDP 和运行时契约测试均未执行。关闭 Axum JSON/form/query feature 没有消除这条依赖链。
- 最小修复：按 D010 将 Onexus 与迁移后的 Ornova revision 统一到 serde 1.0.229 / serde_json 1.0.154，再在云端生成并回填 Cargo.lock。Onexus 仍固定旧 Ornova revision，因此两处依赖必须一起更新。修复后跑两个平台矩阵，不能以静态 SQL 通过替代。

**2. [P1] CF 持续创建量可超过固定清理量，过期记录无界积压**

- 位置：[maintenance.ts:11](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/maintenance.ts:11>) 每次只删除 200 条终态会话；第 13 行同样只删除 200 条幂等记录等；[wrangler.jsonc:33](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/wrangler.jsonc:33>) 每 5 分钟运行一次；[sessions.ts:20](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/sessions.ts:20>) 只限制仍有效的 pending 数量，没有保留记录总量约束。
- 触发：一个获准账号登记 7 台设备，6 个源各每 6 秒创建一次并立即关闭，目标按规则续租/重新监听。每源每分钟 10 次创建、20 次业务请求，pending 随关闭归零；均满足现有限额。该模式也可由多个普通账号的合计流量形成。
- 证据：[cf-capacity.mjs](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/cf-capacity.mjs) 使用云端 bundle，初始化合法凭据后经真实 fetch/鉴权/限频/业务代码完成 3660 个请求，所有请求返回 200/201；按实际 300 秒间隔调用 scheduled。模拟 600/900/1200/1500/1800 秒时，超过 300 秒终态保留期却尚存的会话分别为 100/200/300/400/500 条。结果见 [cf-capacity.json](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/cf-capacity.json)。[sql-boundaries.py](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/sql-boundaries.py) 直接提取源码 INSERT/关闭/删除 SQL，独立得到相同增长序列。
- 影响：清理能力为 40 会话/分钟，而当前允许这一个账号生成 60 会话/分钟，另有每次创建/关闭各写一条幂等记录。持续运行会增长 D1 存储与扫描/删除成本，最终耗尽实例配额；逻辑 TTL 隐藏响应不能回收这些行。
- 最小修复：创建事务中先回收本设备/账号已过保留期的记录，并对保留会话、幂等记录施加总量上限；cron 按有界预算分批继续清理并能续跑积压。仅把单次 LIMIT 提高为另一个常数，仍无法随账号数量扩大而保证有界。将本复现纳入云端 D1 验证。

**3. [P2] CF 下载包缺少摘要清单所列文件，完整性校验必然失败**

- 位置：[package.py:18](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/scripts/package.py:18>) 原样复制 Web UI，包含 `.gitkeep`；[package.py:39](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/scripts/package.py:39>) 将其纳入 SHA256SUMS；[cf-control2.yml:81](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/.github/workflows/cf-control2.yml:81>) 直接上传目录，实际 artifact 排除了隐藏文件。
- 触发：下载任一成功运行的 CF 交付包，执行 `sha256sum --check SHA256SUMS`。
- 证据：push 包和最新 PR 包均有 20 条摘要，但 `webui/.gitkeep` 缺失；其余 19 个文件摘要全匹配。实际校验退出码 1，输出 `webui/.gitkeep: FAILED open or read`。最新包核验见 [latest-artifact-check.json](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/latest-artifact-check.json)，清单见 [SHA256SUMS:10](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/cf-latest-artifact/SHA256SUMS:10)。
- 影响：按照交付要求核对包时被判为残缺，阻断可信交付验收；Worker 主文件本身完整。
- 最小修复：打包复制时排除 `.gitkeep` 再生成摘要。更稳妥的分发方式是先生成完整 zip/tar，再上传单一归档；增加下载后清单核验，确保上传筛选不会改变包内容。

**4. [P2] CF 在幂等键仍有效时把已清理会话重试返回为 404**

- 位置：[session-store.ts:39](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/session-store.ts:39>) 的 restore 直接调用 session；[session-store.ts:17](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/src/session-store.ts:17>) 在记录已不可见/被清理时抛 NOT_FOUND。契约 [openapi.yaml:1025](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml:1025>) 要求有效幂等键对应的已过期会话仍返回 410；Rust [sessions.rs:32](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/server/src/api/sessions.rs:32>) 在创建重试路径已有 404→410 映射。
- 触发：成功创建并批准会话，网络恢复后使用原 key/body 重试创建；会话已过期超过保留期，但尚未达到幂等键的 600 秒期限。
- 证据：[cf-reproduce.mjs](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/cf-reproduce.mjs) 通过真实注册、登录、Ed25519 登记和会话 API 建立状态；推进至批准后 121 秒重试得到 410 SESSION_EXPIRED；再推进 300 秒并执行 scheduled，断言 session=0、该有效幂等记录=1，同一创建重试得到 404 NOT_FOUND。结果见 [cf-reproduce.json](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/cf-reproduce.json)。
- 影响：同一重试在生命周期不同阶段改变了契约错误语义，两后端对创建重试表现不一致，客户端不能统一按 SESSION_EXPIRED 清理协调状态。
- 最小修复：仅在已通过主体/正文校验、命中有效幂等记录的 restore 分支，将被引用会话的 404 转为 410 SESSION_EXPIRED；普通 GET 及无关主体仍返回 404。为 create、accept/reject/close 的保留期边界补共享用例，避免入口预读绕过此处理。

**5. [P2] Rust CI 没有执行已经提供的同一份共享契约场景**

- 位置：[rust-control2.yml:86](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/.github/workflows/rust-control2.yml:86>) 只调用 verify_server；[verify_server.py:68](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/scripts/verify_server.py:68>) 只执行 Python control_plane/security/udp/certificate；共享场景在 [shared-scenario.mjs:6](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/scripts/shared-scenario.mjs:6>)，仅 [shared-contract.spec.ts:6](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/cf-edge/test/shared-contract.spec.ts:6>) 自动调用。
- 触发：即使修好第 1 项并跑通当前 Rust workflow，这份共享场景仍不会执行。
- 证据：[review-static.py](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/review-static.py) 检查实际 workflow→verify_server 调用路径；没有 shared-scenario/smoke 入口。CF JUnit 确认执行了共享测试，Rust 实现报告第 89 行也仅说明各自用例/响应 schema 对齐。实际差异之一：CF 同代同正文候选立即重试返回 200；Rust auth.rs:223 在业务幂等判断前限频，返回 429，Python 用例 control_plane.py:62 通过 clear_rates 避开了这一差异。
- 影响：D006“两个后端运行同一组正/负用例”的验收条件未落实；两套独立测试同时通过也发现不了这种差异。当前候选重试差异因契约同时规定 2 秒限频，列作需明确的语义，不另定安全缺陷。
- 最小修复：把 sharedScenario 接到 Rust CI 的隔离 HTTPS 实例，复用部署生成的可信 CA/证书配置，固定 Node 并执行相同响应 schema 校验；通过适配层复用已有场景，避免复制第三份。将第 4 项及候选重试/退避规则放入同一场景。

**已核验的边界与证据**

| 边界 | 检查与结果 |
|---|---|
| 路由与契约 | 独立脚本扫描 CF 路由表、Rust OPERATIONS 和正式 YAML，17 路径/21 个 method+path+operationId 完全一致，CF role 与 security 声明一致。verify_openapi.py 通过，contract.json/operations.js/Web UI YAML 同步。 |
| Rust 静态结构 | verify_server.py --static 通过：21 操作、72 条 SQL EXPLAIN、27 个源码/验证文件；额外核对 49 个实现/页面文件无 CRLF。没有将此结果等同编译通过。 |
| 账号与 token | 账号/设备 token 独立随机值、只存摘要；CF 每个受保护 batch 重新鉴权，Rust 在单连接事务中鉴权；logout 仅撤销账号凭据。CF 云端覆盖密码统一错误、scope、退出与 TTL。 |
| Ed25519 登记 | 挑战绑定账号/实例/origin/设备公钥/期限，一次消费；恢复替换旧凭据、清租约、关闭未完成会话，归属 tombstone 不跨账号。CF 云端使用真实签名；scratch 再走实际 bundle 登记，逐字节复算契约 signing_input 示例。 |
| 参与者与撤销 | 会话只对两端设备开放，账号和同账号第三设备不能读；target 才可 accept/reject。CF 云端已覆盖跨账号/第三设备与撤销，scratch 再验证 403/404 和终态不含 admission/candidate_sets。 |
| SQL 原子性 | CF 条件断言 RAISE(ABORT) 与实际 revision 触发通知；SQLite 复现证明失败批次 session/event 同回滚，云端验证邀请码及 accept/reject 竞争。Rust 单连接、数据库进程锁、业务保存点；复现业务回滚而限频保留。 |
| 候选、TTL、邮箱 | 最多 8 候选/IP 字面量/单调代数；pending 60 秒、accepted 120 秒、admission 60 秒、候选最多 60 秒；到期读取实时过滤。128 邮箱上限、HMAC 主体/端点游标、缺口 410，CF 云端通过；持续存储容量问题见第 2 项。 |
| 请求约束与秘密 | 16 KiB 实际读取、重复键/未知字段/媒体类型校验；401/429 响应头；服务代码没有输出密码/token/设备私钥的日志语句。Web UI textContent/createElement、内存凭据、epoch 防服务器切换旧响应、pagehide 清理；不使用 localStorage/sessionStorage/innerHTML。 |
| TLS、pin 与部署 CLI | 源码路径使用 rustls 直接 TLS、SAN/有效期/链与私钥匹配检查，输出叶证书 DER SHA-256，Windows/Unix 有私有目录处理；部署输出不含邀请明文。浏览器使用浏览器信任链，页面没有伪装成能自行做 pin。Rust 实际部署/TLS 测试被第 1 项阻塞。 |
| pin 用例含义 | tests/harness.py:119–123 的错误 pin 断连发生在 Python 测试客户端，证明测试客户端发送业务前检查 pin；不能作为 Oreach 的 pin 实现已经验收的证据。 |
| 公益无中继 | CF 正式路由没有 relay/punch 分配、任意 payload 或 URL 转发；capabilities relay/punch/e2ee_handshake/media=false。Rust coordinator 独立分支不读取账号数据库，只调用 Ornova STUN Binding，1200 字节、3 倍响应上限及 IP/全局限频。 |
| 交付与许可来源 | CF 19 个实存文件摘要通过，48 个源码归档条目与当前源码逐字节相符；LICENSE 为完整 AGPLv3，NOTICE 指明标准运行 API和构建工具。Rust 打包脚本包含 manifest 许可清单、依赖原文、cargo vendor、相对配置与 offline metadata 检查，但尚无本提交制品可验收。包清单问题见第 3 项。 |

**与 quinn/rustls 标准认证的对接结论**

Onexus 当前没有实现 H1–H4、数据面 HKDF、AEAD/nonce/replay 状态机；Rust 对 Ornova 的调用只涉及 STUN。设备登记使用标准 Ed25519 验签验证业务公钥持有，保留这层账号→设备→公钥关系是可行的。

[identity-bridge.py](C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch/identity-bridge.py) 使用现有 cryptography 库在内存生成带 CA/KeyCertSign 约束的 Ed25519 设备根，以及使用独立密钥、带双向认证 EKU 和派生设备名 SAN 的叶证书。核验根公钥等于登记值、device_id 不变、根与叶签名有效、根 DER 不超过 2048 字节、PKCS#8 往返一致；私钥未写出内存。该结果确认 D010 所需身份材料可衔接，quinn/rustls 默认验证器与双端握手仍须由迁移任务在云端验收。

具体衔接按 [D010](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/DECISIONS.md:45>) 和 [19 报告](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/19-standard-transport.md:61>)：端侧核对设备根证书 SPKI 等于可信 SessionPeer.identity_key，再将该根交给 rustls 默认验证器完成独立叶证书的双向认证，并调用库提供的名称检查接口核对派生 SAN。device_id 始终由长期根公钥派生，叶密钥轮换不会换设备身份；无需自写验证器。TLS 建立后，在加密通道内按 session/context/双方已认证身份/批准权限/期限原子消费业务准入，再开放业务。admission_secret 只作短时业务授权，Onexus 只收公开身份材料。

当前 [PublishCandidatesRequest](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml:2298>) 和 [CandidateSet](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml:2270>) 尚无 transport_identity，且禁止未知字段。因此登记系统可保留，但 a8ac7a2 的协调 API 尚不能直接携带迁移后的公开根证书。后续后端任务应按 [19 报告第 156 行](<C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/19-standard-transport.md:156>) 增补 profile/root_certificate_der/root_certificate_sha256/server_name，由设备 token 限定只能发布自身材料，与 candidate_generation 原子保存；同步 CF/Rust 严格校验、快照、派生契约与共享场景。既有注册 challenge 和签名原文无需更改。

[openapi.yaml:1717](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml:1717>) 仍把 ObjectId 与旧 Ornova UDP 头绑定，[openapi.yaml:2225](<C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus/openapi.yaml:2225>) 仍用 X25519/双方签名描述准入。后端迁移时应同步改成应用会话 ID 与 TLS 后业务授权语义，wire_version 更新为 ornova/0.2，候选 transport 保持 udp。以上是 D010 已安排的后续对接工作，不计入本次五项缺陷；当前提交不能作为迁移已完成的验收证据。


**复现入口与交付状态**

所有临时脚本与结果位于 `C:/Users/HEI/.fastctx/world/conversations/codex-14438124/scratch`：

| 脚本/结果 | 用途 |
|---|---|
| review-static.py / review-static.json | 两套路由与 security 扫描、实际 CI 失败核对、包摘要/对应源码、共享场景接入扫描、Rust 限频 SQL |
| cf-reproduce.mjs / cf-reproduce.json | 云端 bundle 的真实登记/权限/候选/TTL/幂等清理边界 |
| sql-boundaries.py / sql-boundaries.json | 源码 SQL 的事务回滚、邮箱有界与持续积压 |
| cf-capacity.mjs / cf-capacity.json | 实际 bundle 的 3660 次受限请求及 cron 积压复现 |
| identity-bridge.py / identity-bridge.json | 登记签名示例、Ed25519 设备根/独立叶证书、派生 SAN 与 PKCS#8 身份材料一致性 |
| rust-latest-failed.log / rust-latest-status.json | 最新 Rust 真实失败与跳过阶段 |
| cf-latest-success.log / latest-artifact-check.json | 最新 CF 日志、合并预览来源与包校验 |
| cf-junit/runtime.xml | push 运行的真实 14 项 JUnit 报告 |

发布前至少修复两项 P1，并完成制品清单与两后端契约一致性修复、取得 Rust 两平台实际运行及打包结果。CF 现有 14 项云端测试通过和源码权限检查可保留为已验证证据；本轮审查没有修改实现。
