# 238：将官方 CF 控制面同步到已验收的当前契约

完整读取本任务、control2/CLOUD-ONLY.md、tasks/181-cloudflare-official-deployment.md、reports/203-official-cf-live-takeover.md。用户已授权继续完成全部工作，181记录的 p2p.chenl.ing 部署授权继续有效，无需重复询问。压缩后重读本任务；不得开或联系子代理。

## 目标与证据

工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，Onexus仓 Chenova-Onexus。dev HEAD=9c4bc8d992998c99af17c0fcadffca99b9d02c54，CF control2 run46631863583与46631856218已成功；Rust run46631863509/46631856110也成功。官方smoke上一轮因线上仍为旧OpenAPI失败。原服务Worker onexus-control2，域名p2p.chenl.ing，D1 onexus-control2、KV onexus-control2-public；PUBLIC_ORIGIN、REGISTRATION_MODE=open、DEPLOYMENT_MODE=public与5分钟Cron已配置。保留openaikey和现有账号数据。不得恢复用户主动删除的work Worker。

## 执行范围

1. 核对push来源的同SHA成功CF run/attempt，精确下载 Chenova-Onexus-cf-control2（不要大包），验证其BUILD-INFO、SHA256SUMS、worker/index.js、公开openapi与本地git一致。核对相对当前线上版本的D1/KV迁移需求；不能盲目迁移或删除数据。先将具体实施方案追加本文件。
2. 根据可用工具优先级与codex-browser技能，使用已登录Chrome Cloudflare可见Dashboard核对活动Worker、绑定、版本，然后把已验证云端单文件bundle部署到这个既有Worker。沿181授权，只可用可见UI，不读取Cookie、浏览器配置、令牌，不创建持久API key，不额外OAuth，不本机npm/workerd构建、不启动服务。工具没登录时按文档request takeover再请用户登录，不能绕过。使用技能时先告知用户。无需发布Release或合main。
3. 不降低scrypt成本、不启用付费套餐。功能punch仍按代码capabilities=false，不能为测试开未实现客户端功能。保留环境绑定与Cron。部署后核对活动源码/公开OpenAPI hash并记录版本ID。
4. 使用仓库已有 .github/workflows/official-smoke-control2.yml（先读inputs）对dev当前SHA发起云端真实注册/登录/设备/会话验收，跟进完成。随机测试凭据由现有云端脚本管理，不能写凭据到报告或日志，不本机跑官方smoke。若CI失败只改明确授权独占范围cf-edge相关部署/契约文件，主代理目前不改Onexus；任何生产数据风险则先报告具体阻因。
5. 最终写 control2/reports/238-official-cf-current-contract.md，记录精确repo/SHA/run/attempt、artifact及worker/openapi hash、生产版本、线上检查与smoke实际结果、剩余问题。只本机源码/静态/Python文件/hash/GitHub与浏览器UI编排；所有shell使用fastctx on hei1491，临时产物放FASTCTX_SCRATCH。不要发Issue评论或跨聊天消息。

务实原则：只修真实影响本轮验收的问题，不扩展无证据的防御。不能将CI workerd成功当生产成功，不能用旧run代替当前SHA。

## 本轮具体实施方案（2026-12-01）

1. 已锁定 push run `46631856218` attempt 1，SHA `9c4bc8d992998c99af17c0fcadffca99b9d02c54`，状态 success。精确下载 artifact `15480030449`（Chenova-Onexus-cf-control2，481952字节）；BUILD-INFO 匹配，37项 SHA256SUMS 通过。Worker SHA256=`d4eb5fe2730bcef4244e6342c806026aeb93041f056fffd2f2d34d03f26b827d`，OpenAPI SHA256=`377a3e6872f52613d9c62360b5385e77c37eb86977daf03cde6201c3a0f747d3`，契约及四个 migration 与 git HEAD 一致。
2. 与生产旧来源 `2b8d611` 比较，migrations 和 wrangler 绑定无差异；新 punch 实现只读现有会话/公开配置并使用现有限流表，没有新表或 KV 写入要求。因此不执行迁移，不改绑定、密钥、账号数据、Cron 或套餐。先用可见 Dashboard 核对现有版本与设置，再粘贴已验证 bundle，部署并从编辑器复制回读核验哈希。
3. 现有 official-smoke workflow 无 inputs、无 workflow_dispatch，只接受相关文件 push；现有 run 均为旧 SHA，不能拿 rerun 冒充当前 SHA。部署后仅在 `cf-edge/scripts/official-smoke.mjs` 增加官方能力 `punch=false/relay=false` 断言和公开 OpenAPI SHA256 输出，提交推送 dev 触发当前 SHA 的真实 smoke 与 CF gate。若新 CF bundle 字节与已部署包相同，记录同一内容的双 SHA 来源证据，无须重复生产部署。
4. 本机检查限于 Python 文件/hash/归档、Git diff（已确认 smoke 源文件为 LF）、GitHub 编排与浏览器。生产注册/登录/设备/会话只在云端 smoke 跑一轮；CI失败按具体日志处理，不输出测试凭据。
5. Dashboard 现场核对：当前版本 e95fd06f，100%流量；三个公开变量、D1/KV绑定正确，兼容日期2026-11-30。触发器页实际显示“未配置 cron 触发器”，与203报告不一致；按既定配置恢复单条五分钟Cron，并在保存和Worker部署后各核验一次。无需修改数据库或购买套餐。

## 完成记录

生产版本 `bcac0323-9e73-4a5b-95e1-e3a2ddb626fa` 已于2026-12-01 11:44:06 UTC部署，100%流量，重载后的完整源码哈希与交付包一致。Cron经整页保存、刷新和部署后复核，表达式为 `*/5 * * * *`。Onexus当前dev=`76209326b6fea38a13630ea4af0454fd004111ef`；同SHA push CF run `46639632249` attempt1成功，bundle与已部署内容逐字节一致；官方真实smoke run `46639632324` attempt1成功。完整结果见 `control2/reports/238-official-cf-current-contract.md` 与同名JSON；本任务无剩余阻塞。
