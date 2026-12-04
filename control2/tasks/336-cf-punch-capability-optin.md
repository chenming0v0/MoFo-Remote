# 336：增加默认关闭的真实 CF 打洞能力配置

辰林已授权继续实现和隔离temp工作树/子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)。先读CLOUD-ONLY、D022/D023、285/303/316报告、Onexus cf-edge/src/meta.ts/punch.ts/types.ts以及当前workerd用例。原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。Onexus当前dev e17a398c04ed538367dda65026a3f7c054254f2a，从此建立父仓.temp/agent-worktrees/onexus-336-punch-optin，分支codex/cf-punch-capability-optin。先写父仓control2/reports/336-cf-punch-capability-optin.md，记录基线/方案/实际调用/LF/diff/owner，再改。

已确认的真实阻断：CF meta.ts将features.punch硬编码false；Oreach生产candidates.rs只在真实capabilities.punch=true时才申请票据。303裸API签票→UDP已通过，但329完整客户端路径会被此门控正确跳过。不能让客户端测试重写capabilities、手工代Engine签票、mock响应或打开正式线上实例来绕过。

任务：直接实现可显式配置、默认关闭的真实服务能力开关（例如PUNCH_ENABLED="true"，名称按现有项目约定确定）。只有明确开启且同一issuePunchGrant实际消费的UDP验票端点和密钥配置均有效时，capabilities才返回punch:true；缺失/空/无效开关或缺端点/坏密钥仍false。复用当前解析规则，普通stun_endpoints与punch_endpoints继续分离，relay/media/E2E声明不变。不要泄露secret，不为每次capabilities做UDP联网探测。保持关闭默认；仓库默认部署配置和现有线上服务均关闭，不做deploy。

精确写集：Onexus cf-edge/src/{meta,punch,types}.ts、必要新增小型能力配置模块、cf-edge现有test目录的对应workerd用例、该配置相关README/部署说明和tests/cf-punch-udp.py中必要明确opt-in输入支持（先确认实际路径再写报告）。Rust server、票据格式/签名算法、schema/openapi默认返回、所有锁、Oreach、根preview和其他代理写集只读。303现有默认false断言继续通过，不将现有能力证据改为true。可新增opt-in针对性测试，不通过删测试获得成功。

覆盖默认/显式开启/无效开关/有效端点+密钥/缺端点/无效或短密钥/KV来源/普通STUN与验票端点不混用，检查错误配置不会导致整个capabilities500或意外开放。用真实现有workerd测试设施编写用例（只云端运行），本机只允许Python静态/文件/hash/内存mock，必须写临时脚本验证配置条件和默认部署未开放；不本机Node/TypeScript/编译/服务运行。

329正在Oreach隔离写客户端E2E，不可联系/打扰。你在报告交确切新开关与临时云端部署所需参数、文件/commit，主代理待双方完成后对齐固定SHA并运行。测试通过前生产features.punch继续关闭。本任务不声称公网NAT已验收。

不派生或联系任何代理，不推送/dispatch/deploy，不clean/reset--hard/rm-rf。专业中文注释，英文commit前缀中文专业标题和详细正文。限定路径commit --only，交干净工作树、完整报告、临时验证路径与待云端内容。
