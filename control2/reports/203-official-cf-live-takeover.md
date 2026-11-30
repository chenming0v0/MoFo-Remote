# 任务203报告：官方 Cloudflare 部署接管

日期：2026-11-30

## 当前结果

`https://p2p.chenl.ing` 的官方控制面仍在线，已补回仓库声明的 5 分钟清理 Cron。活动 Worker 的可见源码经规范化 CRLF 行尾后，与 GitHub-hosted 交付包内 `worker/index.js` 的完整 SHA-256 一致，确认生产代码内容来自已审核的 hosted 构建包。真实注册/登录与账号—设备—会话 smoke 已准备为专用 dev2 workflow，但本轮没有提交或推送，因而还没有生产账号链路的 hosted smoke 结果。

## Cloudflare 线上核验与修复

- 域名 `p2p.chenl.ing` 绑定生产 Worker `onexus-control2`；原有 `workers.dev` 地址仍保留。官方运行变量为 `PUBLIC_ORIGIN=https://p2p.chenl.ing`、`REGISTRATION_MODE=open`、`DEPLOYMENT_MODE=public`，CORS 默认为空；D1 `onexus-control2` 与 KV `onexus-control2-public` 是该 Worker 的独立绑定。
- D1 `6bed0f61-56ac-4044-b591-a7c0a13a082e` 已应用全部四条 migration：`0001_initial.sql`、`0002_transport_identity.sql`、`0003_session_grant.sql`、`0004_media_lease.sql`，Cloudflare 控制台显示时间为 2026-11-30 06:20:17；数据库当前有13张表、约193 kB。KV ID 为 `6a4718860a534e02b20017cb28fe3b4d`。
- Dashboard 原先显示该 Worker 没有 Cron，和仓库 `*/5 * * * *` 不一致。用 Cloudflare 可见 Dashboard 在免费计划余下名额中添加 `*/5 * * * *` 后，触发器列表已出现已启用 Cron 行。没有改动其他绑定或服务。
- Workers 套餐是免费计划：每天100,000请求、每个请求10 ms CPU、每账号最多5个 Cron。Worker 原有0个 Cron，因此现在用1个，不需要升级。免费计划 CPU 上限是注册/登录实测的关键条件，scrypt 继续固定 `N=32768,r=8,p=3,maxmem=64MiB`，没有降级算法或参数。
- 保留 Cloudflare 的 `openaikey`。辰林主动删除的 `work` Worker 没有被当作故障，也没有恢复。

## 部署来源与公开契约

- 最近一次本轮触发的 CF control2 hosted run：[46403347523](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46403347523)，branch `dev2`，commit `2b8d611bac80c590c90d42daa99cae37128341c6`，attempt 1；branch policy、契约检查、类型检查、workerd/D1 runtime tests、CF 包生成和上传均成功。
- 同 SHA 的 `BUILD-INFO.json` 标记 `production_deployed: false`。其 Worker bundle SHA-256 为 `fc522ea40a0e99f0e65cf4dc7a14d584acf40b4bb964299c6be992746cf6d86c`；包内36项校验全部通过。较早 CF run `46367453862` 的 worker bundle 是相同的字节和 SHA，尽管其 Build-Info commit 为 PR merge SHA `e59aff064214803a55a076e234436885d28529bf`。
- Dashboard 可见当前活动生产版本为手动部署 `e95fd06f`，100%流量；24小时视图约230次请求、错误率0，CPU中位数约0.88 ms（这是总体指标，不代表 scrypt 请求）。从可见代码编辑器复制的活动源码为334,263字节、8776个 CRLF；统一换行为LF后为325,487字节，SHA-256 与 hosted bundle 完全一致，即 `fc522e…d86c`。因此已验证活动 Worker 的源码内容与通过 hosted gate 的包相同；CI 本身没有部署线上版本。
- `GET /v0/health`、`GET /v0/capabilities`、`GET /openapi.yaml` 最近检查分别返回200，类型为JSON、JSON、`application/yaml; charset=utf-8`。仓库 `openapi.yaml`、run artifact 和线上响应的字节一致，SHA-256=`2b3b2ad115fb29c3461b00d3c775b2df6471d01c07ab6e5c0a61d2db00232deb`。响应有 `Cache-Control: no-store` 与 `X-Content-Type-Options: nosniff`。
- 客户端标识核验：相同 `/v0/health` 请求的 `Oreach-Control2/0.1.0`、`Chenova-Oreach/0.1.0-control2.1`、`node`、`undici`、`Java-http-client/21`、`Ktor client`、`okhttp/4.12.0` 和 curl UA 均为200；Python 默认 `Python-urllib/3.12` 返回 Cloudflare 1010，CF-Ray `a629719ff9372e23-LAX`。这是请求 UA 相关差异；专用 smoke 使用 Node 默认 UA，模拟产品标识的只读 HTTP probe 通过。没有修改 WAF/安全配置，也没有用浏览器 UA 掩盖该差异。
- Dashboard 编辑器的 `node:*` 静态诊断来自编辑器 TypeScript 配置；本地与线上 compatibility date 分别为 `2026-11-27`、`2026-11-30`。Cloudflare 官方 Node.js compatibility 文档说明 `2026-08-04` 及以后的兼容日期默认启用 Node.js compatibility。诊断本身不等于 Worker 运行失败，公开服务已有正常响应。

## 已准备的官方 hosted smoke

新增 `Chenova-Onexus/.github/workflows/official-smoke-control2.yml`，仅由 `dev2` 上与 workflow、smoke 脚本或正式契约相关的 push 自动触发；任务默认分支是 `main`，本 workflow 不提供 workflow_dispatch，避免要求把它加入或合并到被禁止触碰的默认分支。`Chenova-Onexus/cf-edge/scripts/official-smoke.mjs` 固定 origin 为 `https://p2p.chenl.ing`，预检 health、公开 capabilities 和 OpenAPI 字节，随后在单次 runner 进程中随机生成凭据，执行注册、登录、Ed25519 双设备挑战/签名注册、在线租约、诊断会话批准与关闭；HTTP 响应按仓库正式契约 schema 校验。

脚本不会输出账号、密码、token、签名或 admission secret；没有重试注册。关闭会话使用一个保存于本进程的幂等键，并在清理阶段沿用同一键。成功时撤销设备并注销账号 token。服务 API 没有删除账号操作，所以一次正式 smoke 会留下一个随机 `official_smoke_*` 测试账号；D1 定时清理会清理过期的会话/限流数据，不会删账号。不要无故重复运行。

由于本任务明确禁止提交/推送，新 workflow 尚未进入远端 `dev2`，因此当前不能从 GitHub-hosted 实际启动它。本轮未在本机运行 Node、Workers、应用、媒体或构建。

## 本地限定范围检查

- Python YAML 解析确认 workflow 仅指向 `dev2`、固定官方 origin、仓库身份守卫有效；两份新文件均为 LF，无 CRLF 混用。
- Python 纯文件校验确认 hosted artifact 的36项 SHA-256 全部匹配；官方 OpenAPI 的 artifact/repository/live bytes 相同。
- Onexus 工作树本轮新增的文件只有新 smoke workflow 和脚本；没有 staging、commit、push、修改其他代理文件或在本机执行构建。

## 父代理整合后的下一步

1. 只整合新 smoke workflow 和 `cf-edge/scripts/official-smoke.mjs` 到 Onexus `dev2`。push 会启动一次 GitHub-hosted 官方实例 smoke；记录实际 run、attempt、commit SHA 和脱敏结果。
2. 如果注册/登录出现 Cloudflare CPU/内存错误，保留 HTTP 状态、CF-Ray/request ID 与 Cloudflare invocation evidence。不要降 scrypt 成本、盲目重试注册或把 CI workerd 结果写成线上通过；本任务没有购买或启用付费计划。
3. Smoke 通过后用公开 health/capabilities/OpenAPI 再做一次只读复核，保留上述 bundle hash；随后由父流程决定下一阶段客户端联调。

## 父代理整合后的 hosted 验收

- Onexus `dev2` 提交 `afda9f479a5a59a5e5091a37aad00afd55dbdd30` 启动官方 smoke `46408647353`。health、capabilities 和公开 OpenAPI 检查通过，首次账号注册因生成的用户名长33字符（OpenAPI 上限32）返回 `400 INVALID_REQUEST`；注册失败，没有创建账号。
- 父代理将随机用户名缩短到32字符，推送修复提交 `b0b229f64d360caca8b4d9ba2a233d327985440a`。官方 smoke run `46409486492` attempt 1 全通过：health、capabilities、OpenAPI逐字节匹配、账号注册/登录、两台设备的Ed25519签名注册、在线租约、诊断会话批准/关闭。脚本没有输出凭据；清理设备并注销账号token。API不提供账号删除，因此留下一个随机 `official_smoke_*` 测试账号。
- 同 SHA 的 CF workflow runs `46409486486` 与 `46409494906` 全通过；Rust runs `46409486478` 与 `46409494908` 均完成成功。Linux job 的真实 HTTPS/UDP、WebUI、交互部署、隔离云网标准 TURN 客户端及包/源码产物上传全部通过；Windows job 的 build、真实 HTTPS/UDP、WebUI与包/源码产物通过，按条件跳过 Linux-only 的交互部署/TURN步骤。Actions 成功不等于生产日本 VPS TURN 已部署；当前没有可用 VPS 主机变量或部署 SSH 凭据。
- Cloudflare 官方依据：[Node.js crypto API](https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/)、[Workers Limits](https://developers.cloudflare.com/workers/platform/limits/)。部署与验收进度记录于 [Onexus Issue #1](https://github.com/chenming0v0/Chenova-Onexus/issues/1#issuecomment-7276704948)。
