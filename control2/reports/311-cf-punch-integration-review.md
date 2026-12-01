# 311：CF 签票到 Rust UDP 集成独立审查与修复

## 实施前记录

- 已完整读取任务 311、任务 303、303 交付报告、CLOUD-ONLY.md 和 DECISIONS.md（含 D022/D023）。按任务 311 继续独立审查及必要修复，不派生或联系代理。
- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；Onexus 源仓：父仓下 `Chenova-Onexus`。源仓当前 dev HEAD 为 `76209326b6fea38a13630ea4af0454fd004111ef`，工作区干净。
- 审查基线及直接父提交：`e7a51094abe737d8d552275451005fb45e7edf4f`（303 交付）。新工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/onexus-311-punch-review`；分支：`codex/onexus-punch-integration-review`。已从指定提交创建，初始 HEAD 与基线相同、工作区干净。
- 初始 diff 为空，`git diff --check` 通过；303 五个文件索引与工作区均为 LF，`.gitattributes` 要求 LF，`core.autocrlf=false`。
- 允许写集：工作树内 `tests/cf_punch_udp.py`、`tests/cf_punch_runtime.py`、`tests/cf_punch_checks.py`、`tests/CF_PUNCH_UDP.md`、`.github/workflows/cf-punch-udp-control2.yml`，以及必要本场景 Python 测试。父仓仅更新本指定报告。
- 303 旧工作树只读；生产源码、能力开关、锁文件和部署配置只读。不得本机运行 Node/npm/Wrangler/Rust、服务、媒体或编译；不得伪造 GitHub 环境变量，不推送、不 dispatch，不 clean/reset/rm-rf。

## 源码初读与实施方案

已完整读取 303 新增五文件，并读取 `cf-edge/package.json`、`wrangler.jsonc`、`src/index.ts`、`auth.ts`、`meta.ts`、`server/src/cli.rs`。当前链路使用临时 Wrangler 配置与 D1、真实 CF HTTPS 注册/设备挑战/会话批准/签票、两个真实 Rust listener、原始 CF ticket 的 STUN 请求；共 19 个证据阶段。CF 对 HTTPS origin 有严格校验，能力值固定 false，Rust check/serve 会核验证书、配置与监听端口。

后续方案：

1. 独立逐项追踪 CF D1/KV/认证/设备签名/会话/票据到 Rust STUN 验票合同，并对照已有相关测试。
2. 只读获取锁定 Wrangler/Miniflare 版本的源码或发布包，核对实际 CLI 参数、路径解析、迁移与 HTTPS 启动行为；不执行这些依赖。
3. 对证实的现实阻断先编写临时纯 Python 文件/内存/mock 复现，再在独占文件内最小修复。验证错误确实能进入失败证据和 job，清理与超时有界，敏感数据不进入产物。
4. 保留全部 19 阶段及既有门槛，用同一临时验证脚本验证修复，并复查差异、LF、写集和工作树状态。
5. 仅以 `git commit --only` 提交必要文件，交付父提交、修复 SHA、完整实绩、云端命令与尚待真实云端运行的项目。

## 最终结论与交付

独立源码审查、固定发布包 CLI 合同核对和临时 Python 复现已完成。没有发现本写集内证据充分、现实会发生的编译前或运行时阻断。按任务书“无缺陷不强造修改”的要求，未修改 Onexus 文件，未生成修复提交。

- 基线／原计划修复父提交：`e7a51094abe737d8d552275451005fb45e7edf4f`。
- 修复 SHA：无（本次未发现需要修复的已证实缺陷）。
- 最终 HEAD：`e7a51094abe737d8d552275451005fb45e7edf4f`。
- 最终分支：`codex/onexus-punch-integration-review`。
- 最终工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/onexus-311-punch-review`；工作区干净，相对基线 diff 为空，五个场景文件仍为 LF。
- 持久交付文件：父仓 `control2/reports/311-cf-punch-integration-review.md`。临时 Python 脚本、结果与依赖文本在下述 scratch 路径。
- 303 旧工作树与 Onexus 主 checkout 最终仍干净；旧工作树 HEAD 仍为 303 交付提交。

## 独立源码／实际 CLI 合同核对

以下项目均直接阅读本次工作树源码；固定依赖结论来自锁文件对应 npm 发布包文本，不以 303 报告代替核对。

| 审查环节 | 核对结果与依据 |
| --- | --- |
| 云端入口与版本 | workflow 使用真正 `ubuntu-24.04`，保留 Node `24.22.3`、npm `11.19.1`、Rust `1.100.1`、`npm ci` 和 Cargo `--locked`；`Runtime.require_cloud` 同时要求 GitHub Actions、github-hosted 和 Linux。本机真实环境调用门禁确认拒绝，未改环境变量。 |
| Wrangler 命令 | `wrangler@4.169.0` 发布包的 dev 参数定义真实支持 `--local`、`--ip`、`--port`、`--local-protocol`、`--https-cert-path`、`--https-key-path`、`--persist-to`、`--log-level`。D1 apply 的位置参数为 database，支持 `--local` 与 `--persist-to`；非交互确认默认 fallback=true。生成命令中的每个相关参数、证书路径和 cwd 均经过 Python mock 捕获核对。 |
| D1 迁移与状态复用 | Wrangler 的迁移发现会解析绝对 `migrations_dir` 并按目录下 SQL 文件排序；apply 和 dev 使用同一 `database_id`，持久化路径都解析为指定 state 目录下的 `v3`。已在 Python SQLite 内存数据库实际执行全部四份迁移，确认本链路所需表、批准/准入字段及 STATE_CONFLICT 触发器。SQLite 内存验证不冒充 D1 运行结果。 |
| 密钥、KV 与隔离配置 | Wrangler 从指定 config 所在目录读取 `.dev.vars`。测试配置的 PUNCH 端点变量优先于 KV；`PUBLIC_CONFIG` 是可选绑定，`meta.ts` 在缺少 KV 时返回空普通 STUN 列表。测试场景不需要绑定生产 KV。密钥只写入临时 `.dev.vars`／Rust 私有配置，未作为命令参数传递。 |
| HTTPS origin 与证书 | `index.ts:12` 校验 HTTPS 及精确 origin。发布包从 `--local-protocol https` 向 dev.server/解析配置传递 HTTPS，代理在没有 routes/host 覆盖时保留原始 host/port；`PUBLIC_ORIGIN` 与 Python Api 的回环 origin 相同。Wrangler 实际读取自定义证书/私钥文件，Python 使用指定证书建立默认校验上下文。真实 TLS 握手仍需云端实测。 |
| 注册、鉴权与设备签名 | 路由要求账号 token 用于挑战／注册，设备 token 用于租约／会话／签票。`enroll` 的 device ID 上下文、challenge transcript、UTF-8 字节长度、64 位大端 expires 与 `cf-edge/src/crypto.ts` 一致。临时脚本独立重建 transcript，并用真实 Ed25519 公钥验证 `enroll` 产生的签名；错误 origin 确认被拒绝。仅设备注册执行 Python 签名。 |
| 会话批准与签票 | `sessions.ts` 创建 pending 会话，目标设备接受诊断 grant 后写入 120 秒会话／60 秒准入；`session-store.ts` 对非参与设备隐藏会话。`punch.ts` 在 pending 返回 409，跨设备／跨会话返回 404；有效票据取下一 30 秒边界与会话、准入期限最小值。现有脚本的请求次数低于本链路的注册／签票限频。 |
| CF 原票到 Rust | `issue` 使用真实 CF HTTP 返回的 ticket；`check_grant` 只解析、检查规范 payload 和 hash，不验签或签票。Rust `punch/ticket.rs` 对原始 payload 字节验证 HMAC，再检查到期和公开 endpoint。Python MAC/device 篡改保留原 MAC 或翻转 MAC 位，不重新签票。Rust REST punch stub 未被用于签票。 |
| Rust CLI 与监听 | `tui/src/main.rs` 有命令行参数时调用同一 Rust CLI；init 的 `--no-relay`、open 注册与 data-dir 参数均与源码一致。check/serve 读取三个 punch 配置字段，检查私钥权限与端口；UDP bind 完成后才启动 HTTPS 服务。第二监听只更换公开身份并重启，实际 UDP bind 不变，符合端口映射合同。 |
| STUN 与拒绝对照 | 构造 USERNAME、四字节 padding、FINGERPRINT 与既有六组黄金报文完全一致；校验 response 类型、长度、cookie、transaction、来源 endpoint、XOR-MAPPED IPv4/端口。临时脚本实际确认错误事务、错误来源、错误映射、截断、错误类型/cookie 均被拒绝；静默负例收到包会失败，合法请求超时也会失败。原票恢复、自然过期、新票恢复和第二 listener 正向对照仍保留。 |
| 进程启动与清理 | Python Popen 使用新 session，stdin/stdout/stderr 均为 DEVNULL。Wrangler wrapper 子进程和 Miniflare workerd 的实际 spawn 未 detached，因此继承受控进程组。临时 mock 复现了父进程先退出、TERM 等待超时、命令非零/90 秒超时、某一组清理异常、就绪前退出和 KeyboardInterrupt，确认组 KILL、后续组清理和失败传播符合源码逻辑。 |
| 超时、证据与 job | HTTP 默认 8 秒、就绪探测单次 0.5 秒／整体 60 秒、UDP 1 秒、命令 90 秒；场景外层 240 秒和 40 秒清理宽限，job 45 分钟。19 阶段名与源码调用逐一对应，只有全部 passed 才能 finish；异常内容仅记录类型或固定检查代码。workflow 无 continue-on-error／成功吞错，仅上传 evidence.json，失败不会被上传步骤改为成功。 |
| 能力开关与生产边界 | `cf-edge/src/meta.ts` 保持 punch=false、relay=false；场景前后均检查。生产源码、依赖锁、正式部署配置均没有本次修改。 |

重点源码参考均相对于 311 工作树：`tests/cf_punch_udp.py`、`tests/cf_punch_runtime.py`、`tests/cf_punch_checks.py`、`tests/CF_PUNCH_UDP.md`、`.github/workflows/cf-punch-udp-control2.yml`；CF 的 `src/index.ts`、`router.ts`、`auth.ts`、`crypto.ts`、`devices.ts`、`sessions.ts`、`session-store.ts`、`punch.ts`、`punch-ticket.ts`、`db.ts`、`types.ts`、`validation.ts`、`meta.ts` 及四份 migrations；Rust 的 `server/src/cli.rs`、`config.rs`、`tls.rs`、`api/mod.rs`、`punch/{mod,config,ticket,stun}.rs` 与 `tui/src/main.rs`。已有测试对照包含 `tests/punch_runtime.py`、`tests/fixtures/punch.json`、`cf-edge/test/{punch.spec,helpers,setup}.ts`、`cf-edge/vitest.config.ts` 及既有 CF workflow。

## 固定依赖来源与完整性

依赖文本目录：`C:/Users/HEI/.fastctx/world/conversations/codex-4b7de2aa/scratch/locked-dependencies`。仅通过 Python 只读下载发布包并提取文本，没有执行包中的 JS、二进制或安装脚本。

| 发布包 | 来源 | 核验 |
| --- | --- | --- |
| Wrangler 4.169.0 | https://registry.npmjs.org/wrangler/-/wrangler-4.169.0.tgz | SHA-512 与 package-lock.integrity 完全一致；归档 SHA-256 `9dd01f3629d7c5411d6fde09ddcc524e262d0d22064a5073f56e42aee562bd79` |
| Miniflare 5.20261127.0-beta | https://registry.npmjs.org/miniflare/-/miniflare-5.20261127.0-beta.tgz | SHA-512 与 package-lock.integrity 完全一致；归档 SHA-256 `341891d77e3a08813bfe0e34ee435d9af89b64485f208625ecb8a66d7d1a6987` |

发布包关键定位：Wrangler `wrangler-dist/cli.js` 的 dev 参数 79297、79390、79405；D1 apply 121324、executeLocally 120231、迁移路径解析 121095；`.dev.vars` 72721；D1 ID 映射 72831；dev 的 `state/v3` 73526；证书读取 97447；CLI→dev 配置 223031；代理 origin 217481。Wrangler `bin/wrangler.js:41` 与 Miniflare `dist/src/index.js:42562` 为实际子进程 spawn 位置。两者 engine 均支持所固定的 Node 版本。

## 已执行的临时 Python 复现与结果

- 脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-4b7de2aa/scratch/verify_311.py`。
- 脚本 SHA-256：`f853068bb637a3076f9b0628b2a7b748ac9016e87a25395bf319725fe0b759d2`。
- 结果：`C:/Users/HEI/.fastctx/world/conversations/codex-4b7de2aa/scratch/311-local-validation.json`。
- 执行命令：`python -B C:/Users/HEI/.fastctx/world/conversations/codex-4b7de2aa/scratch/verify_311.py`。
- 实绩：20 个 unittest case 全部通过，0 failures、0 errors；JSON 明确记录 `validation=python_files_memory_mock_only`、`cloud_run=false`。

20 个 case 包括：7 个配置／依赖／D1／设备／workflow 合同验证，5 个报文／ticket claim／HTTP/UDP 路径验证，8 个启动／超时／清理／证据验证。其中逐字节比对六组既有黄金 STUN 报文，并验证七类损坏响应被拒绝。敏感异常使用口令/token/ticket/secret 标记做落盘泄漏反例；19 阶段不齐时 finish 确认拒绝。

整个 unittest 运行期间，最外层将 `subprocess.Popen` 和 `socket.socket` 替换为直接失败的保护 mock；各测试仅在局部替换为内存行为，防止误启动进程或建立 socket。配置生成方法测试使用隔离对象及 mock，不调用 Runtime 初始化入口、不伪造 GitHub 环境。D1 SQL 只运行于 SQLite `:memory:`；没有 Python punch 签票函数。测试产生的全部伪证据标记为 unit_test_only，未作为集成证据交付。

另已完成三个 Python 模块 AST 检查、workflow YAML 解析、git diff/写集与 LF 复核。未在本机运行服务、Rust/Node/Wrangler、编译或媒体；未派生／联系代理，未推送或 dispatch。

## 云端交接与剩余实测

主任务可继续整合 303 提交 `e7a51094abe737d8d552275451005fb45e7edf4f`；311 无补丁需要 cherry-pick。主任务统一推送 dev/main 后，运行 workflow `CF to Rust UDP control2` 的 `cf-punch-udp` job。该 workflow 保留完整依赖安装和 Rust 构建步骤，随后执行：

```bash
timeout --signal=TERM --kill-after=40s 240s \
  python -B tests/cf_punch_udp.py --binaries target/release \
  --evidence artifacts/cf-punch-udp/evidence.json
```

artifact：`onexus-cf-punch-udp-<run_id>-<run_attempt>`。验收时要求 job 成功、整体及全部 19 阶段 passed，核对 `checkout_head`／`source_sha`／源文件和二进制 hash，并关联 `cf_grant` 与 `udp_valid`、`same_ticket_recovery`、`expired_rejected` 的原票 hash。

本次尚无真实云端运行结果。首轮云端仍需补齐 Rust 编译、Wrangler/workerd HTTPS/D1 启动、真实账号/设备注册、CF 签票、UDP 收发与自然过期的联动证据。本文的静态合同和内存/mock 验证不能据此宣称真实 CF→Rust UDP 已通过。Oreach/Ornova 携票客户端、QUIC/TLS 与媒体端到端仍属后续验收，`features.punch` 继续保持 false。
