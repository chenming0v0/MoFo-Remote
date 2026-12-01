# 303：补齐真实 CF 签票到 Rust UDP 验票的云端集成

辰林授权继续工作、temp隔离worktree、子代理；先读本任务、control2/CLOUD-ONLY.md、DECISIONS.md D022/D023、Onexus当前源码和 tests/punch_runtime.py。父仓 C:/Users/HEI/Desktop/MoFo-Remote(2)。先写方案/源码链/HEAD/独占文件/CRLF检查到 control2/reports/303-cf-punch-udp-integration.md，再改。

从 Chenova-Onexus dev 创建 C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/onexus-303-cf-punch，分支 codex/onexus-cf-punch-integration。独占 Onexus 新增的跨实现云端集成脚本/夹具、必要 CF 测试和 .github/workflows 内仅本场景所需接线；生产API/punch协议、特性开关、依赖锁、部署配置只读。不要修改 Oreach/Ornova/root 源码或共享工作树。复用既有workflow或增专用workflow，真实使用 GitHub-hosted runner；主代理统一推送后运行。

真实缺口：CF已有签票测试，Rust UDP已有Python手工签票测试，但未有同一次真实CF HTTP签发结果交给Rust UDP验票的证据。Rust server/src/api/punch.rs 是503 stub，D022明确CF签票、Rust独立UDP服务；不要把Rust REST当签票实现，也不要伪造签票响应或启用features.punch。完整 Oreach/Ornova 客户端端到端验收仍属另一步，本任务必须诚实区分。

实现一个云端真正运行CF本地worker运行时（沿用固定Wrangler/Miniflare依赖，无真实部署）和Rust UDP验票服务器的可复现集成：真实注册两个设备与会话批准→调用CF punch_grants拿到ticket/endpoints→以标准含票USERNAME/padding/FINGERPRINT的STUN请求发往真实Rust UDP socket→核验transaction/XOR-MAPPED-ADDRESS/source endpoint。密钥仅用测试随机值或明确测试值，不打印bearer/password/ticket/secret。至少覆盖未批准拒绝、跨设备/会话或错误端点拒绝、过期/篡改票据静默拒绝、合法请求恢复，以及features.punch保持false。拒绝用独立Python签票绕过CF。若测试需要JSON证据，保存run/head/源SHA、逐阶段状态、去敏数据与hash；日志不泄漏凭据。

CI必须真实调用，失败必须使job失败，清理测试进程有界，不取消已有测试。为新增校验逻辑编写临时Python内存/文件验证与现实反例；本机禁止运行node/npm/wrangler/Rust/编译/服务/网络媒体，仅源码/Git/GitHub读取和纯Python文件/hash/内存。测试/构建由主代理云端执行，不伪称通过。只修现实问题，不碰能力启用、生产部署或购买云资源。

不能派生/联系其他子代理，不推送/dispatch，不git clean/reset --hard/rm -rf。限定文件git commit --only，专业中文正文英文前缀。交付源码路径、commit SHA、已验证内容和CI入口。任务不因权限或口令重复提问，先完成已授权的可实现部分。
