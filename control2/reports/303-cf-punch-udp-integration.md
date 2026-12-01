# 303：真实 CF 签票到 Rust UDP 验票集成

## 实施前方案与边界

- 任务来源：`control2/tasks/303-cf-punch-udp-integration.md`；已完整读取任务、`CLOUD-ONLY.md`、`DECISIONS.md` D022/D023 以及下列现有源码。
- 父仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。
- Onexus 源仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus`，分支 `dev`，起始 HEAD：`76209326b6fea38a13630ea4af0454fd004111ef`。
- 独占工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/onexus-303-cf-punch`，分支 `codex/onexus-cf-punch-integration`，由上述 dev 创建。
- 起始检查：源仓工作区干净；`git diff --check` 无问题；`.gitattributes` 指定文本 LF，`core.autocrlf=false`，现有 CF、Python 与 workflow 文件索引和工作区均为 LF。新增文件写入 LF，提交前复核。
- 独占写集：新增 `tests/cf_punch_udp.py`、`tests/cf_punch_runtime.py`、`tests/cf_punch_checks.py`、`tests/CF_PUNCH_UDP.md`、`.github/workflows/cf-punch-udp-control2.yml`，以及父仓本报告。若拆分需要调整，先在本报告更新。

## 已核对的源码链

1. `cf-edge/src/index.ts` 强制 HTTPS 与配置 origin 一致；由 `router.ts` 进入真实 API。
2. `auth.ts`、`devices.ts` 处理账号注册/登录、Ed25519 设备挑战与注册；`sessions.ts` 经目标设备批准后写入 60 秒准入期限。
3. `punch.ts` 要求会话参与设备、accepted 状态和有效准入，再调用 `punch-ticket.ts`；票据期限取 30 秒窗口、会话与准入期限的最小值，公开端点受 576 字节 STUN 预算限制。
4. Rust `server/src/api/punch.rs` 为 503 stub；本集成不调用它签票。
5. `server/src/cli.rs` 启动独立 UDP listener；`server/src/punch/stun.rs` 解析含票 USERNAME；`ticket.rs` 验证原始 payload 的 HMAC、期限和配置公开端点；成功返回来源地址的 XOR-MAPPED-ADDRESS。
6. `tests/punch_runtime.py` 使用 Python 手工签票，仅能证明 Rust 单侧行为。本次新增链必须将同一次真实 CF HTTPS 响应中的 ticket 原样交给 Rust socket。
7. `cf-edge/src/meta.ts` 固定 `features.punch=false`；已有固定 Node/npm/Wrangler、Rust 版本及锁文件可由专用 GitHub-hosted workflow 复用。

## 实施与验证计划

- 新增 GitHub-hosted Linux 专用 workflow，使用已有锁文件及固定工具版本构建 Rust，执行新增集成，不改变现有测试。
- 云端脚本在临时目录生成隔离 Wrangler 配置与本地 D1，运行仓内真实 Worker；使用临时 HTTPS 证书、随机共享测试密钥以及独立 Rust UDP 服务，不接触正式部署配置。
- 全部账号、设备、会话批准、punch_grants 通过真实 CF HTTPS API；验证未批准拒绝、第三设备/其他会话不可见、真实票据错误端点拒绝、篡改与自然过期静默拒绝、合法请求恢复及能力保持关闭。
- STUN 使用随机 transaction、含票 USERNAME、四字节填充与 FINGERPRINT；严格核对响应类型、长度、cookie、transaction、XOR-MAPPED IPv4/端口及 UDP 来源端点。
- JSON 证据只含 run/attempt、checkout HEAD、事件源 SHA、源文件 hash、阶段状态和去敏摘要；不输出 token/password/ticket/secret，也不上传原始运行日志。
- 进程启动与等待均有界；异常也回收 Wrangler/workerd/Rust 进程组；失败向 job 传播。
- 本机仅纯 Python AST/文件/内存验证新校验逻辑与现实反例，以及 Git diff/写集/换行校验。Node/npm/Wrangler/Rust/服务与网络运行只能在云端。云端结果由主任务统一推送执行后补充。

## 当前状态

实现与本机允许的验证已完成，并以 `git commit --only` 限定上述 5 个文件提交。提交：`e7a51094abe737d8d552275451005fb45e7edf4f`，标题 `test: 补齐 CF 签票到 Rust UDP 的云端集成`；提交后隔离工作树干净，父提交仍为起始 dev HEAD `76209326b6fea38a13630ea4af0454fd004111ef`。

真实云端集成尚待主任务统一推送后运行；未产生真实 CF→UDP 通过结论。完整 Oreach/Ornova 客户端端到端验收仍属后续任务，`features.punch` 保持 false。本任务未派生/联系其他代理，未推送或 dispatch。本报告保留在父仓指定路径，供主任务收集。

## 已实现内容

全部源码位于独占工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/onexus-303-cf-punch`：

- `tests/cf_punch_udp.py`：真实 CF HTTPS 注册、Ed25519 设备挑战、三个设备与两个会话、目标设备批准、原票交给真实 UDP socket。包含未批准 409、非参与设备 404、跨会话 404、错误端点静默、篡改 MAC/设备字段静默、同票合法恢复、自然过期静默、新票恢复、第二监听成功对照、前后能力关闭，共 19 个证据阶段（含来源与清理）。
- `tests/cf_punch_runtime.py`：仅 GitHub-hosted Linux 入口；隔离的 Wrangler 本地配置/D1/.dev.vars、两个 Rust UDP 服务、HTTPS 证书校验、进程组回收与超时。安装版本必须与原 package-lock 一致；无 Python punch 签票逻辑。
- `tests/cf_punch_checks.py`：STUN USERNAME/padding/FINGERPRINT 构造；transaction、source endpoint、cookie、长度、XOR-MAPPED IPv4/端口检查；CF 响应与票据 claim 一致性；逐阶段去敏 JSON。
- `.github/workflows/cf-punch-udp-control2.yml`：独立 GitHub-hosted Ubuntu job，复用固定 Node/npm/Rust、npm ci 与 Cargo --locked，真实调用集成脚本，失败使 job 失败，always 上传已开始运行的去敏证据。不替代原 CF/Rust workflow。
- `tests/CF_PUNCH_UDP.md`：真实验收链、启动入口、来源与票据 hash 关联、清理边界和客户端尚待验收的说明。

公开身份拒绝使用第二个真实 Rust listener，随后将该测试 listener 的公开身份调整为票据授权身份，执行成功对照。没有改动生产配置；测试配置只生成在云端临时目录。票据过期使用真实时间等待，不修改 D1 里的期限。Python 的 Ed25519 签名仅用于真实设备注册。

失败日志仅包含阶段、异常类型和固定检查标识；不打印 HTTP 原文、bearer、口令、ticket、密钥。证据保存 run/attempt、checkout HEAD、事件/源 SHA、源码/二进制 hash、票据/HTTP 响应/UDP 数据报 hash 及回环 endpoint。Wrangler/workerd/Rust 原始输出不写入 artifact。

## 已执行的本机验证

验证脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-a7f371de/scratch/verify_303.py`。

结果：`C:/Users/HEI/.fastctx/world/conversations/codex-a7f371de/scratch/303-local-validation.json`，`validation=python_memory_and_files_only`，状态 passed。脚本 SHA-256：`e90fcba5e60f46af60db6ee1fe8407b1617a343181b3fc952aacba02616db52d`。

- 6 组既有公开 STUN 黄金字节向量逐字节一致，包括 576 字节边界、USERNAME padding 和 CRC FINGERPRINT。
- 40 个真实相关反例通过：错误 transaction、来源 IP/端口、响应 cookie/type/长度、错误映射 IP/端口、缺失/重复/截断 XOR 属性；过期/超限/越过准入期限、错误 grant/device/session/endpoints/claims；静默与成功回包误判；能力错误开启、把 punch 端点混入普通 STUN 等。
- 6 组进程控制内存验证：TERM 超时后 KILL、父进程先退出仍清理组、命令失败与超时均进入清理、单个回收失败不阻止其他回收、SIGTERM 对应中断不被启动重试吞掉。全部使用内存 Mock，没有启动或终止本机服务。
- 6 组文件/结构检查：去敏证据成功与失败落盘、3 个 Python 模块 AST/LF、workflow YAML/触发分支/hosted runner/真实入口/失败传播/固定 artifact 路径。临时内存证据明确标记 `unit_test_only`，不作为真实集成结果。
- Git diff 写集、空白与 LF 检查通过；仅新增上述 5 个 Onexus 文件。生产 API、协议、能力开关、锁文件、部署配置和既有测试文件均无改动。
- 通过 GitHub 只读源码核对固定版本 `wrangler@4.169.0` 的 `dev/args.ts` 与 `d1/migrations/apply.ts`：支持所用 local、HTTPS 证书、persist-to 参数，D1 在 CI/非交互环境跳过确认。来源：`https://github.com/cloudflare/workers-sdk/blob/wrangler%404.169.0/packages/wrangler/src/dev/args.ts` 与同版本 `packages/wrangler/src/d1/migrations/apply.ts`。

本机未运行 Node/npm/Wrangler/Rust、编译或真实 HTTP/UDP 服务。真实进程启动、设备注册、CF 签票与 Rust 验票的联动结果必须由下述云端 job 补齐。

## 云端交接入口

- 分支：`codex/onexus-cf-punch-integration`；提交 `e7a51094abe737d8d552275451005fb45e7edf4f` 可由主任务 cherry-pick 到 dev。
- workflow：`CF to Rust UDP control2`，文件 `.github/workflows/cf-punch-udp-control2.yml`。
- job：`cf-punch-udp`，`runs-on: ubuntu-24.04`；只接受 dev/main 或同仓 dev→main PR。
- 主任务合入 dev 并统一推送后自动运行；如需再次运行，可由主任务在 dev/main 手动触发。
- 命令：`timeout --signal=TERM --kill-after=40s 240s python -B tests/cf_punch_udp.py --binaries target/release --evidence artifacts/cf-punch-udp/evidence.json`。
- artifact：`onexus-cf-punch-udp-<run_id>-<run_attempt>`，仅包含 `evidence.json`。确认整体与 19 个阶段均为 passed，核对 checkout/source SHA，并将 `cf_grant` 的 ticket hash 与 `udp_valid`、`same_ticket_recovery`、`expired_rejected` 对应 hash 关联。
- 清理：三个受控进程组各最多 10 秒回收，外层预留 40 秒；场景截止 240 秒，job 截止 45 分钟。
