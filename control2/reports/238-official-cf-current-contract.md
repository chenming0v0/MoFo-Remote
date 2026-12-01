# 238：官方 Cloudflare 当前契约部署与生产验收

日期：2026-12-01。结果：完成。

官方控制面 `https://p2p.chenl.ing` 已部署当前云端交付的 Worker，线上公开 OpenAPI 与 Onexus 当前 `dev` 一致。当前提交的 GitHub-hosted 真实注册、登录、双设备签名注册、在线租约、诊断会话批准与关闭全部通过。生产能力继续 `punch=false`、`relay=false`。

## 生产部署

- Worker：`onexus-control2`。
- 旧活动版本：`e95fd06f`；部署前完整源码复制并规范化 CRLF 后 SHA256=`fc522ea40a0e99f0e65cf4dc7a14d584acf40b4bb964299c6be992746cf6d86c`，与203报告一致。
- 新生产版本：`bcac0323-9e73-4a5b-95e1-e3a2ddb626fa`。
- Dashboard 部署时间：`2026-12-01 11:44:06 UTC`；当前版本承接100%流量。
- 部署方式：已登录 Chrome 的 Cloudflare Dashboard 可见代码编辑器，粘贴经验证的单文件云端 bundle。粘贴后先完整复制回读、校验，再点击部署；部署后重新加载编辑器，完整回读再次匹配。
- 活动 Worker 规范化 LF 后338971字节，SHA256=`d4eb5fe2730bcef4244e6342c806026aeb93041f056fffd2f2d34d03f26b827d`。
- 公开 OpenAPI 148206字节，SHA256=`377a3e6872f52613d9c62360b5385e77c37eb86977daf03cde6201c3a0f747d3`。云端真实 HTTP 验证状态200、YAML MIME、与当前仓库契约逐字节相同。

## 交付来源与同 SHA 证据

仓库：`chenming0v0/Chenova-Onexus`。

| 用途 | 提交 | run / attempt | 结果 |
|---|---|---|---|
| 部署时已验收的 push 来源 | `9c4bc8d992998c99af17c0fcadffca99b9d02c54` | [46631856218](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46631856218) / 1 | CF control2 success |
| 当前 dev 的 push 来源 | `76209326b6fea38a13630ea4af0454fd004111ef` | [46639632249](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46639632249) / 1 | CF control2 success |
| 当前 dev 的生产验收 | `76209326b6fea38a13630ea4af0454fd004111ef` | [46639632324](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46639632324) / 1 | Official CF smoke control2 success |

- 初始 artifact：`Chenova-Onexus-cf-control2`，ID `15480030449`，481952字节。BUILD-INFO 的 commit/run/attempt 匹配，37项 SHA256SUMS 全部通过。
- 当前 artifact：同名，ID `15484277367`，482078字节。BUILD-INFO 匹配当前 SHA/run/attempt，37项 SHA256SUMS 全部通过。
- 两个 artifact 的 `worker/index.js` 与 `openapi.yaml` 分别逐字节相同；新增提交只完善官方 smoke。因此已部署内容同时精确匹配当前 SHA 的成功 CF 构建包，无需重复生产部署。
- 初始 bundle 源映射内22份运行源文件与 Git 一致；对应源码包29份源码/契约/迁移/配置文件与 Git 一致。生成的公开 OpenAPI 单独核对原始字节。
- CF gate 的正式契约、类型检查、真实 workerd/D1 runtime tests、响应 schema、交付包构建及上传全部通过。
- BUILD-INFO 中 `production_deployed:false` 是原有构建属性：该 workflow 只构建。实际生产部署证据由本报告的 Dashboard 版本、源码回读及真实官方 smoke 构成。

## 数据与配置核对

生产旧源码 `2b8d611bac80c590c90d42daa99cae37128341c6` 到本次部署的四份 D1 migrations 和 wrangler 绑定无变化。新增 punch 路由使用现有会话、限流和公开配置，无新表、无 KV 写入迁移需求。本轮没有执行任何数据库迁移或删除操作。

部署前后 Dashboard 核验：

- `PUBLIC_ORIGIN=https://p2p.chenl.ing`。
- `REGISTRATION_MODE=open`、`DEPLOYMENT_MODE=public`。
- D1 `DB` → `onexus-control2`，ID `6bed0f61-56ac-4044-b591-a7c0a13a082e`。
- KV `PUBLIC_CONFIG` → `onexus-control2-public`，ID `6a4718860a534e02b20017cb28fe3b4d`。
- 兼容日期保持 `2026-11-30`；未新增 punch 密钥或端点配置。
- scrypt 成本保持 `N=32768,r=8,p=3,maxmem=64MiB`，真实生产注册登录成功，无套餐升级。
- 现有账号、`openaikey` 服务和无关资源保持；用户已删除的 `work` Worker 未恢复。

### Cron 交接差异及修复

本轮现场页面显示“未配置 cron 触发器”，与203报告不一致。通过 Dashboard 添加每5分钟触发器后，页面底部仍出现“未保存的更改”；本轮继续点击整页“保存”，待保存完成后刷新页面，确认触发器仍在。Worker 部署后再打开已保存条目的编辑对话框，分钟值为5，Cron表达式明确为 `*/5 * * * *`，随后取消关闭只读核验对话框。

确认持久化配置是一条五分钟 Cron；不将表单暂存行当作线上保存成功。历史缺失原因无法仅凭本轮页面确定。现有 scheduled handler 只回收过期会话、事件、凭据和限流等短效记录，保留账号。

## 官方真实 smoke

- 工作流原本无 inputs、无 workflow_dispatch，只在 `dev` 的指定文件 push 时执行。既有 runs 都是旧 SHA，因此未用旧 run 的 rerun 代替当前提交验收。
- 唯一源码变更：`Chenova-Onexus/cf-edge/scripts/official-smoke.mjs`，增加 `features.punch=false`、`features.relay=false` 断言及已逐字节匹配的 OpenAPI SHA256 输出。
- 提交 `76209326b6fea38a13630ea4af0454fd004111ef`，标题 `test: 验证官方控制面能力与契约指纹`，已推送 `dev`；Onexus工作树干净。
- 云端 job `142615083505`，官方步骤于 `2026-12-01T11:46:37Z` 开始，`11:46:43Z` 成功；run于 `11:46:49Z` 完成。
- health、capabilities、OpenAPI、真实账号注册与登录、Ed25519双设备挑战签名注册、设备在线租约、会话创建/批准/关闭均通过，响应 schema 检查保留。
- 日志记录了上述公开契约哈希和 `punch=false；relay=false`，最终成功消息明确输出完整链路通过。
- 测试凭据仅由现有脚本在云端进程中随机生成，不写报告和制品。脚本撤销两台测试设备并注销账号token，日志无清理失败。服务无删除账号API，本轮留下一个随机测试账号，未为此删除数据库记录。

## 文件和范围

持久任务：`control2/tasks/238-official-cf-current-contract.md` 已追加具体实施方案及现场Cron差异。结构化证据：`control2/reports/238-official-cf-current-contract.json`。

本机只做源码/文档编辑、Python文件/归档/hash检查、Git/GitHub编排和可见浏览器操作。没有在本机执行 npm、workerd、构建或官方 smoke。没有创建API key、使用额外OAuth、发Issue评论、跨聊天消息、合并main或发布Release。

本任务无剩余阻塞。主流程后续同步主仓submodule/Oreach后端固定提交时，应使用新Onexus提交 `76209326b6fea38a13630ea4af0454fd004111ef`；本任务没有修改其他仓库指针。
