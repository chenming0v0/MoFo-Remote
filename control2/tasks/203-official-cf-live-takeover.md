# 任务203：接续官方 Cloudflare 服务的真实部署与账号验收

日期：2026-11-30。辰林已明确授权全部继续、自主完成 p2p.chenl.ing 官方部署，不要重新等待“动手”。此前代理因模型配额中断，本任务接续181。

## 已核对事实
- 唯一工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，四仓 dev2→main2，禁止 main/dev、默认分支或另一组目录。
- Worker `onexus-control2`、D1 `6bed0f61-56ac-4044-b591-a7c0a13a082e`、KV `6a4718860a534e02b20017cb28fe3b4d` 已写入仓库配置。2026-11-30公开HTTPS `/v0/health` 与 `/v0/capabilities` 均200，public/open/cf_edge；还不能据此宣称注册登录成功。
- CF workflow `46367453862` 在 Onexus `e8508839cf6f876c88f96dcba31c5fba45f91a5a` 成功；Dashboard 编辑器活动版本前缀 `e95fd06f`，worker.js 有 node:* 编辑器诊断；不得直接用诊断数量推断运行失败。
- 旧 CF 代理已因错误关闭，主代理的 Chrome 仅做了读取，后续浏览器由本代理独占。用户主动删除的是 `work`，不得当故障或恢复它。保留 `openaikey` 和无关服务。

## 独占范围
允许编辑 `Chenova-Onexus/cf-edge/**`、一个新的 `.github/workflows/official-smoke-control2.yml`、本任务与 `control2/reports/203-official-cf-live-takeover.md`；保留 Cargo.toml/Cargo.lock/scripts/verify_server.py 等其他修改。本轮不提交/推送，完成后由父代理按文件整合，避免与task196的Git操作相撞。重要线上配置决定评论 Onexus Issue #1，原授权允许发布此项目进展。

## 接管执行方案与进度（2026-11-30）

### 执行方案
1. 先只读核实 GitHub 成功 CF run `46367453862` 的 commit SHA、attempt、artifact 清单与 bundle SHA-256；从该 run 取证，不做本机构建。
2. 在独立 Chrome 标签查看 Cloudflare 当前账号、`chenl.ing` zone、`p2p.chenl.ing` 绑定、`onexus-control2` 活动版本/兼容配置、专用 D1/KV、migration 状态、cron 和套餐限制；所有已有服务保留，`openaikey` 不触碰。
3. 以 Dashboard 可见状态和公开 HTTP 响应交叉核对线上部署；确认远端 `/openapi.yaml` 与仓库契约一致，scrypt CPU/注册登录使用专用随机账号做单次闭环，凭据只留在 GitHub run 进程内且不输出。
4. 仅修复确有影响官方端点的配置/源码问题，并先把证据、方案追加到本任务；提交一个可由 `dev2` 触发的 GitHub-hosted smoke workflow，运行正式契约下的健康、注册、登录、设备与会话最小闭环。
5. 本轮不提交/推送。所有本地验证限于静态检查、纯 Python、Git 与 GitHub 编排；所有项目构建/运行留在 GitHub-hosted。最终报告写明真实运行证据、SHA/run/attempt/hash、修改文件及父代理后续整合动作。

### 已完成核实
- `https://p2p.chenl.ing/v0/health`、`/v0/capabilities`、`/openapi.yaml` 于 2026-11-30 均返回 HTTP 200；OpenAPI MIME 为 `application/yaml; charset=utf-8`。响应头含 `Cache-Control: no-store`、`X-Content-Type-Options: nosniff`。
- Onexus `dev2` CF run `46367453862` 显示成功；同 commit 的 Rust run `46367453834` 失败，不能把 CF CI 成功等同于真实 CF 密码/账号验收。
- Onexus 有其他任务的未提交 Cargo 与脚本改动；Oreach 工作树存在大量并行未提交修改。本任务保持限定文件写入，不接触这些内容。
- 旧 Dashboard 标签显示为 `onexus-control2/production`，但已被另一个浏览器会话占用；待本代理独立标签重试。Chrome 本身已登录 Cloudflare；没有读取 Cookie、令牌或任何 secret 值。

## 要做的工作
1. 全读181任务、PLAN、CLOUD-ONLY、DECISIONS、现有CF源码/配置/部署说明、smoke与shared-scenario、官方OpenAPI和CF workflow。检查diff/CRLF，在本文件记录具体方案后修改代码。
2. 按 codex-browser 技能使用已登录Chrome；重新获取当前运行时文档并正确建立自己的会话与标签。不要读Cookie/令牌/隐藏状态，不创建持久API凭据。主代理不再使用浏览器。所有交互基于可见AX/DOM，不调用隐藏接口绕过Dashboard。
3. 核实域名、自有专用D1/KV binding、4次migration、nodejs兼容配置、现有套餐、cron和部署bundle来源。优先保留已工作的服务；不可擅自购买/启用付费套餐，不触碰无关服务。
4. 核对公开 `/openapi.yaml` 的HTTPS、状态、MIME与仓库契约hash。根据Dashboard与已成功CF run下载的bundle/hash确认当前部署来源；修复时只用hosted产生且校验通过的artifact，不本机构建。
5. 编写可从dev2触发的GitHub-hosted官方实例smoke，沿用正式契约、现有scrypt参数和完整共享账号/设备/会话最小闭环；账号凭据在run内随机生成，不写日志、artifact、仓库。测试对固定官方origin执行，保留脱敏结果/run/SHA。本机只静态/纯Python/Git/GitHub编排，禁止Node/CF服务/应用/媒体运行。向父代理报告待提交workflow后，不能自己占用index提交。
6. 真实注册登录请求如果触发CF CPU/内存/套餐限制，留明确脱敏HTTP/控制台证据，禁止降低密码哈希或伪造成功，继续推进可完成项。请求超时不等于没写入，不盲目重试创建账号。不要靠创建大量账号反复测。
7. 记录哪些操作已完成、准确SHA/run/attempt/hash/URL及剩余步骤；不要向辰林提问，不调用下级代理、不向其他代理发消息。

## 执行结果（2026-11-30）

- 完成可见 Cloudflare Dashboard 核验：官方生产 Worker `onexus-control2`、域名 `p2p.chenl.ing`、官方 origin/open registration、独立 D1/KV、四次 migration、免费计划及当前部署版本均已确认。未碰 `openaikey`，未恢复用户主动删除的 `work`。
- 修复唯一确认的部署配置缺口：原 Worker 没有 Cron，现已从 Dashboard 添加 `*/5 * * * *`；免费计划有5个配额，目前使用1个，没有升级套餐。
- 当前活动版 `e95fd06f` 是 Dashboard 手动部署。Dashboard 可见源码复制后规范化 CRLF→LF 得325,487字节、SHA-256 `fc522ea40a0e99f0e65cf4dc7a14d584acf40b4bb964299c6be992746cf6d86c`，与 GitHub-hosted 包内 `worker/index.js` 完全一致。CI BUILD-INFO 仍标记 `production_deployed=false`，所以没有把手动部署误报成 CI 自动部署。
- 新官方 smoke workflow 与脚本已创建，触发范围只限 Onexus `dev2`，包含契约校验、随机临时账号、登录、签名设备和会话完整最小闭环。仓库默认分支是 `main`，本轮禁止提交/推送；文件留在本地等待父代理整合，真实 scrypt/账号 hosted smoke 尚未运行。
- CI run `46403347523` attempt 1、SHA `2b8d611bac80c590c90d42daa99cae37128341c6` 全绿；包内36项 SHA256 通过。公开三个端点通过 curl/浏览器标识复核均为200，OpenAPI hash `2b3b2ad115fb29c3461b00d3c775b2df6471d01c07ab6e5c0a61d2db00232deb` 与仓库逐字节一致。`Python-urllib/3.12` 默认标识收到 CF 1010；产品、Node、Ktor、OkHttp 和 Java HTTP 标识均为200，未修改安全策略。
- 修改文件：`Chenova-Onexus/.github/workflows/official-smoke-control2.yml`、`Chenova-Onexus/cf-edge/scripts/official-smoke.mjs`、本任务、报告。无提交、无推送、无本机项目构建。

报告：`control2/reports/203-official-cf-live-takeover.md`。父代理整合两个新文件并推送 Onexus `dev2` 后，GitHub push workflow 会启动真实 smoke；记录 run 与脱敏结果。若 CF 免费 CPU 限制阻止 scrypt 注册/登录，保留证据，不降低哈希参数、不盲目重复创建账号。

务实原则：只修现实可复现、实质影响官方客户端使用的问题，不增加理论性阻断。
