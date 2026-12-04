# 336：默认关闭的 CF 打洞能力配置

## 实施前基线、方案与归属

- 任务：`control2/tasks/336-cf-punch-capability-optin.md`，已完整读取；遵守 `CLOUD-ONLY.md`、D022/D023，并已读报告 285、303 与 316 的全部云端证据。
- Owner：本会话独占任务 336；不派生或联系代理。329 的 Oreach 工作由其原 owner 继续处理。
- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。父仓已有其他任务修改，原样保留；本任务只写本报告。
- Onexus 源仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus`，`dev` / HEAD 均为 `e17a398c04ed538367dda65026a3f7c054254f2a`，源仓干净。
- 指定工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/onexus-336-punch-optin`；分支 `codex/cf-punch-capability-optin`，已从上述精确 SHA 新建，开工时干净。
- 行尾与差异：目标既有文件索引/工作区均为 LF；`.gitattributes` 为 `text=auto eol=lf`，`core.autocrlf=false`；开工 `git diff --check` 通过，diff 为空。新增文件使用 UTF-8/LF。

已核对实际调用：`cf-edge/src/index.ts` → `router.ts` → `meta.capabilities`；签票入口为 `punch.issuePunchGrant`，在设备/会话/批准/准入期限校验后解析验票端点、解码密钥，再调用未改动的 `punch-ticket.issueTicket`。现有端点优先非空 `PUNCH_UDP_ENDPOINTS` JSON，未提供或空字符串才读取 KV `public.punch_endpoints`；普通 `public.stun_endpoints` 独立。密钥复用 `crypto.decode` 的规范 base64url 校验，至少 32 字节。票据预算及签名算法继续由原签票实现处理。

实际 Python 集成入口是 `tests/cf_punch_udp.py`（下划线，并非任务书中的连字符），它通过 `tests/cf_punch_runtime.py` 创建隔离配置、D1、真实 workerd/HTTPS 与 Rust UDP。现有 workflow `.github/workflows/cf-punch-udp-control2.yml` 不传 opt-in，前后均严格断言 `punch=false`。316 对该基线的云端证据为 19 阶段通过、生产能力关闭，保留原证据。

精确 Onexus 写集（以下八个文件，实施前确认）：

1. `cf-edge/src/meta.ts`
2. `cf-edge/src/punch.ts`
3. `cf-edge/src/types.ts`
4. 新增小型共用配置模块 `cf-edge/src/punch-config.ts`
5. 新增现有 workerd 测试目录用例 `cf-edge/test/punch-capabilities.spec.ts`
6. `cf-edge/DEPLOYMENT.md`
7. `tests/cf_punch_udp.py`
8. `tests/CF_PUNCH_UDP.md`

实施方案：

1. 提取现有端点/密钥解析为共用模块；`issuePunchGrant` 使用该模块，保持原签票 API 语义。新增 `PUNCH_ENABLED?: string`，仅精确字符串 `"true"` 开启能力声明，并须同时有有效验票端点和密钥。配置无效或 KV 读取失败时能力为 false，不把配置异常传播为 capabilities 500；不做 UDP 探测。
2. 普通 STUN 列表继续原逻辑，relay/media/E2E 等声明保持原值。仓库部署 vars 不增加开启项，默认部署及正式线上实例继续关闭。
3. 使用现有 workerd/D1/响应 schema 测试入口覆盖默认、显式开启、无效开关、缺失/无效端点、短/非规范密钥、真实 KV 来源与普通 STUN 隔离，并核对同一配置能由真实签票入口消费。原 `punch.spec.ts` 和跨语言票据向量保持原样。
4. 在 `tests/cf_punch_udp.py` 增加显式 `--enable-punch` 输入，仅对隔离 Wrangler 的 `dev` 命令注入真实 `--var PUNCH_ENABLED:true`；默认调用与现有 false 断言保留。默认和 opt-in 使用分开的证据文件，不重写 HTTP 响应，不手工代客户端签票。
5. 本机只用临时 Python 脚本执行静态/文件/hash/内存验证，检查配置条件、实际 CLI 输入、默认部署关闭、精确写集和 LF。Node/TypeScript/workerd/编译/服务及 UDP 运行全部待真正云端；不推送、dispatch 或 deploy。
6. 完成后仅 `git commit --only` 提交上述实际修改路径，记录提交、文件 hash、临时验证路径和云端执行入口，交干净隔离工作树。

## 执行与交付记录

实现、本机允许的验证及限定路径提交均已完成。真实 TypeScript/workerd/HTTPS/UDP 回归留待主代理在 GitHub-hosted 环境执行。

### 最终行为与实际调用

- `Bindings.PUNCH_ENABLED?: string` 为新开关；只有精确 `"true"` 才继续检查配置。默认、空字符串、`false`、大小写/空格/数字形式均关闭。
- `meta.capabilities` 调用 `punch-config.punchEnabled`；开启条件为共用 `punchConfiguration` 成功且验票端点非空。配置异常返回 false，其他能力和普通 STUN 仍按原逻辑响应；不输出 secret，不执行 UDP 或 HTTP 探测。
- `issuePunchGrant` 调用同一个 `punchConfiguration`，再进入原 `issueTicket`。旧 `punchEndpoints`、`punchSecret`、`isEndpoints` 的函数体与基线逐字一致；授权、批准、准入、30 秒窗口、签名算法及报文预算处理保持原逻辑。开关控制能力声明，原独立签票 API 保留，303 在默认 false 下仍能验签票链路。
- 新增 `cf-edge/test/punch-capabilities.spec.ts`，42 个参数展开后的 workerd 用例，使用真实 Worker 路由、D1 和 KV；覆盖默认/显式/无效开关、32/48 字节有效密钥、缺失/短/非规范密钥、端点 JSON/契约错误、环境端点优先级、KV 回退及损坏 JSON、普通 STUN 隔离、实际签票端点与 HMAC 验证、移除密钥后能力关闭且签票 503。用例每次清理 KV 与速率限制，不改全局默认测试配置。
- `tests/cf_punch_udp.py --enable-punch` 通过 `PunchOptInRuntime.start` 仅向原隔离 Wrangler `dev --local` 命令追加 `--var PUNCH_ENABLED:true`；未传参数仍使用原 Runtime 和严格 false 断言。D1 迁移/Rust 命令、账号设备注册、真实签票、UDP 拒绝/恢复/自然过期及清理逻辑保留。证据新增 `runtime_start.punch_opt_in`，前后能力记录读取真实响应；没有响应改写或手工 punch 签票。
- 固定版本 Wrangler CLI 静态源码确认 `var` 是需要参数的 string array：`https://github.com/cloudflare/workers-sdk/blob/wrangler%404.169.0/packages/wrangler/src/dev/args.ts`。只读下载副本为 `C:/Users/HEI/.fastctx/world/conversations/codex-5541fb48/scratch/wrangler-4.169.0-dev-args.ts`。

### 本机验证与文件审查

临时脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-5541fb48/scratch/verify_336.py`。

实际调用：`python -B C:/Users/HEI/.fastctx/world/conversations/codex-5541fb48/scratch/verify_336.py`，退出码 0；结果 `C:/Users/HEI/.fastctx/world/conversations/codex-5541fb48/scratch/336-local-validation.json`，`validation=python_static_and_memory_only`，140 项检查通过。脚本 SHA-256 为 `afbc3b5a6abfbbbfe06ec0d3da012ce763d1a881ea4eb9780a5134c33f0be317`。

验证内容：

- 静态对照基线确认共用解析函数体不变、签票链仅替换共用解析调用、meta 仅替换 punch 布尔值；普通 STUN 和全部其他能力声明一致。
- Python 内存合同模型读取既有 `UdpEndpoint` schema，验证精确 opt-in、有效配置、无效端点/密钥、环境优先、KV 回退、普通 STUN 不作为验票回退及配置变化。
- Python AST 提取纯检查函数和 CLI 选择逻辑，仅用内存对象验证默认 false、显式 true、错误响应拒绝且不改写、`--enable-punch` 默认关闭、参数只注入 Wrangler dev。没有执行 Runtime、主程序、服务、真实网络或云端 guard 绕过。
- 对照原 Python AST，签票/UDP/越权/自然过期/恢复场景除显式能力参数与输入记录外完全一致。
- 13 个关键保护文件与基线逐字节相同，包括两个锁、正式 OpenAPI、contract.json、Wrangler 默认配置、原 punch/workerd 票据用例、签名代码、原 runtime/checks 和两个 workflow。316 原云端证据和两个能力阶段仍为 false。
- 最终 diff 严格为上述八个 Onexus 文件，所有文件及报告为 LF，`git diff --check` 通过。没有扩大写集或删除既有测试。

以上为 Python 静态/内存验证结果；42 个 workerd 用例尚未执行，不能据此记录为云端通过。未运行本机 Node、TypeScript、Rust、编译或服务；未推送、dispatch、deploy，未联系或派生代理。

### 临时云端实例所需参数

| 输入 | 所需值与来源 |
|---|---|
| Onexus source | 本报告最终提交 SHA，主代理先与 329 的客户端提交固定对齐。 |
| `PUNCH_ENABLED` | Worker 字符串 binding 精确 `"true"`；仅本次隔离实例设置。 |
| `PUNCH_UDP_ENDPOINTS` | JSON 数组，例如 `[{"host":"<验票服务可达地址>","port":3478,"transport":"udp"}]`；地址须为客户端实际可达的 UDP 验票服务。 |
| KV 备选 | 未设置/空字符串环境端点时，在独立 `PUBLIC_CONFIG` 的 `public` JSON 中提供 `punch_endpoints`；普通 `stun_endpoints` 单独配置。 |
| `PUNCH_TICKET_SECRET` | 独立随机、规范无填充 base64url、解码至少 32 字节；经 Worker secret 注入，与该 UDP 服务的 `punch_ticket_secret` 相同。报告和证据不记录值。 |
| Rust 验票配置 | 按已有设施设置 `punch_bind`、`punch_public_endpoints` 和共享 `punch_ticket_secret`；端点与 CF 配置一致。Rust 源码不改。 |
| Worker 基础配置 | 独立 D1 应用现有全部迁移；正确 HTTPS `PUBLIC_ORIGIN`、测试注册模式与 `nodejs_compat`。303 驱动自动创建这些临时配置，使用回环 HTTPS/UDP；329 由主代理按实际跨进程/网络拓扑填写可达地址。 |

关闭方式为移除 `PUNCH_ENABLED` 或设为 `"false"`。仓库 `wrangler.jsonc` 保持原字节，根及 control2 vars 均未启用；本任务未更改线上资源。正式生产开启仍待客户端云端验收。

### 待云端运行与证据

1. 按现有 `.github/workflows/cf-control2.yml` 的固定 Node/npm/锁文件准备依赖；在 `cf-edge` 运行 `npm run types`、`npm run contract:compile`、`npm run typecheck`，随后运行下方针对性 workerd 回归。既有完整 `npm run test:runtime` 也会自动收集新文件。

   ```bash
   npm run test:runtime -- test/punch-capabilities.spec.ts test/punch.spec.ts test/punch-ticket.spec.ts
   ```

2. 原 `.github/workflows/cf-punch-udp-control2.yml` 默认命令继续运行并保留关闭态的 19 阶段证据；主代理在同一固定 Onexus 源码额外运行 opt-in 场景，分别保存证据：

   ```bash
   timeout --signal=TERM --kill-after=40s 240s \
     python -B tests/cf_punch_udp.py --binaries target/release \
     --evidence artifacts/cf-punch-udp/evidence.json

   timeout --signal=TERM --kill-after=40s 240s \
     python -B tests/cf_punch_udp.py --binaries target/release \
     --enable-punch --evidence artifacts/cf-punch-udp-optin/evidence.json
   ```

3. 对齐 329 固定客户端 SHA 后，客户端须读取该真实 Worker 的 capabilities，再由 Engine 自行申请票据并进入同 socket UDP 路径；不得重写 capabilities、mock HTTP 或由测试代 Engine 签票。验收记录真实 run/attempt/source SHA 和各阶段；本任务不声称公网 NAT 已验收。

### 提交与工作树

- Onexus 提交：`d24b234171f96fb97e935e433c4d5211ea949728`，标题 `feat: 增加默认关闭的 CF 打洞能力开关`。
- 分支：`codex/cf-punch-capability-optin`；父提交：`e17a398c04ed538367dda65026a3f7c054254f2a`。
- 提交命令使用 `git commit --only --file <临时提交说明> -- <上述八个精确路径>`；提交前暂存路径及全部文件 hash 与验证结果一致。
- 提交后 `git status --porcelain` 为空；提交路径正好为上述八个文件，`git diff HEAD^ HEAD --check` 通过；提交 blob SHA-256 与已验证文件一致。
- 隔离工作树保留于任务指定路径，供主代理按固定 SHA 集成。父仓仅本报告为本任务交付写入，其他并行修改原样保留。

提交文件 SHA-256：

| 文件 | SHA-256 |
|---|---|
| `cf-edge/DEPLOYMENT.md` | `28e2404a612be308b6c0d0a209f714e23d53850cc283514eac27fb62793362d9` |
| `cf-edge/src/meta.ts` | `24523d6df07a7ef2c4ef1dc76aa50980eee272bb0f98a9adfc33cecf0f87251e` |
| `cf-edge/src/punch-config.ts` | `c7b5709b91f8d81625e417a16bcaed6616a0857fa2a28cc5e4789c918979c3d4` |
| `cf-edge/src/punch.ts` | `8e668c1c88c6f06704d6c943338e56320f39aaf10bfceea2d37b4297b9c44335` |
| `cf-edge/src/types.ts` | `2193c880eec2cca56d7060c4ea511661414aaf22f16e5bf3f6b9be38a8272a35` |
| `cf-edge/test/punch-capabilities.spec.ts` | `cbad391e6147aa96f4c12275633ca8381c11eee0492edbb462ad219f2611a1dc` |
| `tests/CF_PUNCH_UDP.md` | `32b42948130c70649b14c79f754fbe08911b4eafe2a0a29f9c8efc06d7fe4b3e` |
| `tests/cf_punch_udp.py` | `641a36b63c6d23ee263afc8840ec04c4f5b0876bbf5daf2e2681a2b30546cb04` |
