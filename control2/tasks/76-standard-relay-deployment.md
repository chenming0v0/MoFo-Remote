# 76：自建标准中继、注册表和部署入口

工作根C:/Users/HEI/Desktop/MoFo-Remote(2)，仅Chenova-Onexus子仓dev2。先完整读PLAN.md、control2/CLOUD-ONLY.md、DECISIONS.md、FEATURE-ACCEPTANCE.md、Onexus OpenAPI/server config/cli/dataplane、TUI/WebUI、当前CF/Rust CI和测试。先报告方案、核对现有逻辑及LF/diff，再实施。用户授权全部正常用且自主决定；不Git写入/推送、不联系/派遣代理、不动其他仓库/运行代理文件。

任务：当前capability relay=false、只有STUN，补齐PLAN要求自建默认开中继、CF分发明确无校验的中继注册表及部署TUI/WebUI。以成熟标准TURN实现/依赖为首选，禁止自创转发加密/密码协议，禁止自造裸UDP不鉴权代理。标准TURN或已成熟现成协议库选型须官方原始文档核对，记录精确版本/API/许可与原语全部交成熟库。本机只文件编辑/静态解析，不运行cargo/npm/服务/测试，不安装启动媒体或runner；测试均供真正GitHub云端执行。

独占范围：Chenova-Onexus全仓（69已完成b5cf51f并四套push/PR CI通过），以及control2/reports/76-standard-relay-deployment.md。不要修改Ornova/Oreach/root工作流、tasks/STATE/DECISIONS。重大选型在报告清晰列出理由与具体决策文本供主代理发Issue，尽量沿现有冻结HTTP/OpenAPI/HTTPS/账号/媒体续租语义。保持media_session与diagnostic_echo隔离、18路径23操作原功能/测试均不损坏。

实施要求：
1. 自建单二进制中继复用成熟标准库，现有公共CF只做信令不兜底媒体，保留标准STUN。完成真实鉴权/短时凭据或标准长期机制、分配寿命、各设备/账户配额、关闭撤销、loopback/私网目标防滥用和UDP真实限速；按当前实际部署处理，不空泛堆规则。
2. HTTP配置/凭据/注册表能力在openapi.yaml开放标准定义，并同步webui副本/CF/Rustshared契约。公众注册表明确“未校验”，不能因此赋予可信身份。客户端将来消费需的字段与实际TURN路径写进报告；不要假装Oreach已消费中继，媒体端接线独立交接。
3. TUI不是仅重命名旧CLI：提供可用初次部署引导、已有配置检测/安全重试、HTTPS证书生成/指纹展示、用户名密码输入（secret不进日志）、启动检查与默认中继实际配置。CF两段部署使用可审查wrangler命令/参数，未有实际账号授权环境时输出真实可执行配置，不凭空部署域名/泄漏secrets。
4. WebUI使用真实API/凭据、profile隔离/退出清理，显示与修改实际可支持内容。保留默认安全HTTPS。不要另写对接文档，OpenAPI为权威合同。
5. 增加云端标准客户端真实分配/权限/UDP转发/过期/撤销用例，保留现有双后端全部测试。加入源码/许可和资产声明；Cargo.lock如需更新只给精确manifest，主代理云端生成，不本机cargo。
6. 只报现实会影响使用的缺陷；不能将源码/静态检查当作运行完成。不得为了全绿删除门禁/跳过测试。提供实际云端命令、待验清单、精确改动文件及集成范围。缺工具/资源先完成独立可用代码，不停在纯建议。
