# 229：修复 punch 接手复审与真实 CI 失败

目标仓 C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Onexus，当前 dev=17ec396，已推远端。任务224已完成、报告由主代理全文审阅。用户授权完成交接工作，允许本任务修改并提交；不推送、不调用子代理。

先读 control2/reports/224-review-punch-handoff.md、CLOUD-ONLY.md、D022/D023、原180/181任务，写实施计划再编辑。只改 Onexus punch/相关 CF meta/契约派生、配置启动/相关测试与校验脚本，和 control2/reports/229-fix-punch-handoff.md。不得改 Oreach/Ornova/其他活动任务范围。

真实云端证据：CF run46620362585 因 PunchGrant 示例只有26字符、schema至少32而 lint失败；Rust run46620362542 Linux/Windows 均因 verify_server.py仍按27条排除punch而失败。完整日志在 C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/onexus-46620362585-failed.log 和 onexus-46620362542-failed.log。官方smoke46620362734失败于生产OpenAPI仍旧版本，部署由主代理后续处理，不降低字节一致门槛。

修复报告1/2/3/5/6/7/8，并处理4的向后兼容部分：
- 静态与runtime操作集合同步28，HTTP占位503有真实覆盖，保留原27操作全部测试。
- 示例按公开测试密钥和真实字段生成符合schema的完整票据，按脚本同步所有派生文件/内嵌OpenAPI。
- 保持576字节数据报预算，签发前按真实STUN USERNAME/FINGERPRINT及padding预算选取能容纳的端点子集；票中eps和响应一致，无端点可用则503。不要缩减安全字段或签名。
- 签发必须有有效admission_expires_at，不以会话租约替代已清理准入。补过期→maintenance→重签负例。
- 密钥有效但端点空必须503；密钥格式和能力配置语义一致。
- 监听与公开身份分开，配置明确的公开端点集合供验票，兼容DNS、私网监听及端口映射。写清环境变量/配置及部署示例，不读真实secret。
- TURN/punch监听冲突校验，启动前完成bind并传播错误；部署check同时持有所需socket，不谎报启用。
- 保留原PUBLIC_CONFIG中的普通STUN列表供现有Oreach无票discover；不要把PUNCH_UDP_ENDPOINTS混入公开stun_endpoints，也不要在缺客户端携票链路时宣布features.punch=true。客户端完整接入由后续专门任务负责，报告明确接入契约。

必须编写定向测试与临时Python复现，验证配置/跨层字节预算和回归，云端运行CF/Rust测试。严格禁止本机cargo/gradle/cmake/ninja/javac/adb/npm/runtime/监听服务，只有Python静态、文件hash和内存fixture。改前后核对LF/diff。源注释中文，遵循务实原则，只修已证实实际问题。完成后提交dev（英文前缀+中文标题和详细正文），报告SHA、完整改动路径、验证结果和具体待云端项。不推送，主代理统一推送并更新后端pin。
