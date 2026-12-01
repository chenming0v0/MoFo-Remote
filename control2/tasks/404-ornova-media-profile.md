# 404：Ornova媒体ALPN协商profile实现（N0）

用户已授权持续实现、temp工作树和子代理。394已最终交付、父集成已全文复审572行合同并关闭owner。父集成接受QUIC显式ALPN profile及Tailnet独立46981方案，默认Legacy；公共Rust合同403由父集成本地处理，你只做独立Ornova N0，不依赖尚未完成的CONTRACT_SHA。不要派发395–397。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)，N=R/Chenova-Ornova，O=R/Chenova-Oreach，原型P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读R/control2/CLOUD-ONLY.md、design/stream-change-v2.md第3.2节、reports/394-stream-change-concrete-contract.md、N实际tls/connect/listener/session/media/relay调用与现有测试/CI；先在R/control2/reports/404-ornova-media-profile.md写方案、owner、基线、写集及LF，再改代码。固定基线1c2c613f3a61eea277e22368598407875ee8a011；独占树R/.temp/agent-worktrees/ornova-404-media-profile，分支codex/ornova-media-profile。

目标：新增公开MediaControlProfile::{Legacy,StreamV2}，默认Legacy。显式StreamV2媒体调用才提供ALPN列表[oreach-media-control/2,既有PROTOCOL]，从真实TLS handshake_data取已协商ALPN，经Established→SessionParts→DirectSession完整保存，只读media_control_profile()返回。旧API保留Legacy默认，不做全局开关；enrollment、diagnostic_echo、授权grant/invite字节/审批/心跳/取消不变。不能拿邀请字段或配置请求直接当协商结果。

写集仅N：impl/src/transport/{tls,connect,listener,session,media,mod}.rs，impl/src/transport/relay/session.rs，新impl/src/transport/media_profile.rs，impl/src/lib.rs导出；必要impl/tests/media_profile.rs和与本次明确相关的已有transport/relay测试辅助。确需其它实现文件先给报告精确理由及delta，不改Oreach/Onexus/公共锁/父仓代码/工作流。按现有API签名追加profile版本：DirectListener::{bind_with_grant_profile,from_socket_trusted_profile}、DirectSession::{connect_with_grant_profile_cancellable,connect_candidates_with_grant_profile_cancellable}、RelayAllocation::{connect_with_profile,accept_with_profile}，旧函数委托Legacy。如真实源码方法名/参数不同，保持已有公开API编译兼容并在报告给精确新调用签名。

核四向协商Legacy→Legacy、Legacy→V2、V2→Legacy、V2→V2；manual、协调的候选同socket路径、ticketed/punch复用、relay都必须传递真实选中profile。非media grant不能启用Oreach媒体协议，未知/未协商ALPN不能伪装V2。Oreach未来opt-in路径由父集成/395改，本任务只提供API并详细列调用delta。不要擅自修改诊断行为或增加生产profile默认值。

必须编写临时Python源码约束模型与回归脚本复现旧调用→新协商/传递；编写有意义的真实Rust TLS/QUIC协商集成回归供云端执行，尽量复用已有证书/session fixture，不仅测试枚举或字符串。覆盖四向和实际getter、取消/拒绝不创建Session，旧API兼容。务实原则：只报实际影响，不做理论边角防御。

CLOUD-ONLY：本机仅Git/GitHub读取、Python文件/hash/静态/mock，临时放自己的fastctx scratch；禁止Cargo/rustfmt/编译/网络服务/应用/浏览器/媒体。不得push/dispatch/cancel；不得派生或联系代理；不得clean/reset--hard/rm-rf。精确git add/commit --only，专业英文前缀中文标题正文/注释。父仓只指定报告不提交。交完整SHA/文件/真实API与调用示例/测试入口/静态结果及云端待验。压缩后重读。
