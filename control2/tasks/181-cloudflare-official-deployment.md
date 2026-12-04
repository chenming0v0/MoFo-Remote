# 任务181：部署 p2p.chenl.ing 官方 CF 控制面

辰林已明确授权：Chrome 中 Cloudflare 已登录，把官方后端部署至自有域名 p2p.chenl.ing，可全自动操作，不再询问。请接手并尽量完成实际部署、公开 OpenAPI 与真实健康/注册/登录验收。主代理正在推进 Ornova CI；CF 的 TypeScript/workerd 路线独立推进。

## 工作范围与既有状态
- 唯一根 C:/Users/HEI/Desktop/MoFo-Remote(2)，目标仓 Chenova-Onexus，分支 dev2。只可编辑 cf-edge/**、专用新部署 workflow，以及本任务/报告。保留 Cargo.toml、server/** 等其他代理修改。不要改 main/dev/main2，未经核对不要全仓 staging。
- 先读 PLAN.md、control2/DECISIONS.md、control2/CLOUD-ONLY.md、cf-edge/DEPLOYMENT.md、wrangler.jsonc、package.json、src/**、migrations/**、openapi.yaml 及 .github/workflows 的 CF 检查逻辑。动代码前先将具体方案写回本文件，检查现有源码与 CRLF/diff。
- wrangler.jsonc env.control2 当前 worker 名 onexus-control2、PUBLIC_ORIGIN 占位、D1/KV全零。用户截图已有 openaikey Worker；必须保留它和所有现有 DNS/服务。新建独立控制面资源，域名 p2p.chenl.ing。
- 禁止本机 npm/cargo/Gradle 构建、workerd、应用、Sunshine/Moonlight、媒体或设备运行；本机只源码/静态/纯Python/GitHub编排。所有构建与真实服务测试在 GitHub-hosted 或 Cloudflare 部署环境。不可 rm -rf。不得读写/打印用户现有 secret 值、浏览器 Cookie、账号令牌；需要随机临时测试凭据时不得写日志/artifacts。

## 实施方案（开始代码编辑前锁定）

1. 保持 Cloudflare Worker 仅承载控制面账号、设备与信令，不实现 UDP/TURN/媒体转发；沿用当前正式 OpenAPI `/v0`、D1 migrations 0001–0004 和现有 scrypt `N=32768,r=8,p=3`，不新增密码学或放宽哈希参数。
2. 官方部署启用公开注册 `REGISTRATION_MODE=open`，因现有官方客户端必须能自行创建账号、不能依靠人工邀请码。复用现有 D1 IP 窗口：注册每 IP 5 次/小时、登录每 IP 60 次/分钟及每 IP+用户名 10 次/分钟；记录此决定并在 Issue #1 说明。
3. 将专用 Worker 命名为 `onexus-control2`，生产 origin 固定 `https://p2p.chenl.ing`，`DEPLOYMENT_MODE=public`，CORS 默认仅同 origin；不接触或覆盖 `openaikey` Worker、现有服务和无关 DNS。创建新专用 D1/KV 后才写入其资源 ID，所有四个 migration 在远端应用后再绑定服务。
4. 先通过 dev2 上的 GitHub-hosted `CF control2` workflow，生成和记录同 SHA 的已测试单文件 Worker bundle、源码包与 SHA-256。部署只能从该成功 run 下载并核对的 artifact 使用 Cloudflare 可见 Dashboard/Code editor，不用本机构建、任意 API/token/cookie 或额外 OAuth 授权。
5. 仅在确认同 SHA artifact 和 CF 账号/zone/既有资源后创建独立资源、部署 Worker、配置 `p2p.chenl.ing` HTTPS custom domain；UI 不可安全部署或套餐限制超出时停止线上变更并记录明确阻因。检查部署后 health/capabilities/OpenAPI、公开 TLS 与云端 scrypt CPU/注册/登录，不因 workerd CI 通过宣称 CF 实测通过。
6. 已核对现存源码：路由提供 `/v0/health`、`/v0/capabilities`、账号注册/登录、设备与会话信令；匿名路由有 D1 持久 IP rate-limit；密码原语固定于 `src/crypto.ts`。worker 的 public-origin 校验要求精确 HTTPS origin。源码、migrations 与 workflow 采用的 CRLF/LF 和当前工作树差异，将在任何源码修改前检查；部署所需改动限定在 `cf-edge/**`、独立新 workflow、本任务和报告。
7. 现有 worker 尚未公开契约文件。新增 `GET /openapi.yaml`，CI 的 `contract:compile` 从仓库唯一 `openapi.yaml` 生成只读静态字符串，运行时返回 `application/yaml`；云端测试核对状态、MIME、版本和路径，杜绝人工维护副本。

## 浏览器工作
使用 codex-browser 技能 C:/Users/HEI/.codex/skills/codex-browser/SKILL.md，优先原生 Browser Use；Chrome 已选会话 ☁️ 配置辰林官方后端。主代理不再操作浏览器，浏览器由你独占。已有 CF 用户标签页位于 Secrets Store，只用于已登录状态；不要读具体 secret。按 openTabs 返回的真实标签对象 claim 或创建独立临时标签，不猜 ID。主代理 REPL 的变量不保证可用，按技能合法 bootstrap，完整读浏览器 documentation。无 CF connector 可用。所有交互基于可见 AX/DOM；不要用任意 HTTP/cookie/隐藏 token 绕过 UI。

## 完成要求
1. 核对 CF 当前账户、chenl.ing zone、Workers/D1/KV、预算/套餐；配置独立 worker、D1 schema 0001-0004、公开 KV配置。域名使用 p2p.chenl.ing。不得擅自购买或开付费套餐；现有套餐能力不足时记录实际服务错误并推进可完成部分。
2. 按正式 OpenAPI/现有认证原语部署，不重造密码学，不降低 scrypt 成本。确认免费/现有套餐真实注册登录 CPU 可用性；workerd 测试通过不能替代 CF 实测。官方首次注册策略由你决定并记录 Issue/MD，要满足客户端真实使用，不能留 closed 造成没有登录入口。
3. 构建应通过 GitHub-hosted CI 生成可核查同 SHA bundle/源码 artifact；从该 artifact 部署，保留 run/attempt/hash。可通过 Dashboard code editor或上传支持的产物部署，无需读取或创建持久 API token。若选择 Git集成/其他方式，要遵守现有授权和最小范围。
4. 域名 TLS/health/meta/OpenAPI、真实临时注册登录、设备/会话最小合同用例和安全脱敏；CF只做账号/设备/信令，不宣称有原始 UDP/TURN。stun/relay 没有已验真实 VPS 时保持真实空配置。
5. 重要决定评论 Chenova-Onexus Issue #1 并记录 MD；可在独占范围提交推送 dev2，commit英文前缀+中文简洁标题/详细body。记录精确 files/SHA/run/URL及真实未完成事项。不要为未做的动作标成功。
6. 完成报告 control2/reports/181-cloudflare-official-deployment.md；不要派下级代理、不发消息打扰其他代理。务实，只修现实可复现问题，不制造理论性阻断。
