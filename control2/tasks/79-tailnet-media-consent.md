# 79：Tailnet正式媒体批准、租约与控制通道

先读PLAN.md、CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/58（rg找）、65、71、72及73、现有core/tailnet_reference、core/tunnel、routes、media_manager全部相关模块和media-transport TailnetBinding。工作根仅C:/Users/HEI/Desktop/MoFo-Remote(2)。用户授权实现；先方案、核对源码/CRLF/diff，再直接编辑。禁止Git写入/提交、联系或再派代理；本机禁止编译/运行应用网络媒体测试，全部运行只云端。本机仅编辑、静态解析/格式/hash。

目标：已有tsnet真实六通道5项含FIN通过，但transport_socket不等于媒体授权。实现只登录TS也能通过真实Tailnet身份、双方明确媒体同意、可撤销lease与真实offer/pair控制流完成正式媒体授权，给平台真实transport与lease。复用成熟WireGuard/tsnet保护，不自造加密/签名握手，不重新引入H1-H4/HKDF组合。应用批准与控制消息可复用标准HTTP/已有JSON模型，安全身份来自真实tsnet peer/netmap而非请求自报。

独占范围：Oreach engine/core/src/tailnet_reference.rs、tunnel.rs及其模块、routes.rs、lib.rs、media.rs、media_connection.rs、media_manager/**、新的tailnet_media/**；新core/tests/tailnet_media*与相关独立support；tests/media/transport **只新增TS媒体批准集成文件，不改现有quic/MTU**；control2/reports/79-tailnet-media-consent.md。不得改core/control_plane/**及其测试/ci（主代理整合72）、FFI（74/75）、app/desktop/android（74/75）、Ornova、media-client/transport实现、锁/manifest/workflow、脚本/原生来源（78）、virtual-display（77）。需要Cargo依赖/ci wiring给精确片段主代理处理。

实现要求：
1. TS登录后保持原diagnostic_echo/transport_socket行为；requested_grant=media_session时需要实际业务申请/确认，不因处于同tailnet自动授予桌面控制。请求、接受、拒绝、取消、过期、重复请求/旧会话隔离可用，公开JSON接口清晰且可供71后续接线；资料与来源不串official/self_hosted。
2. 只能绑定真实稳定peer ID、登录代次、local/peer地址和实际连接源。原始peer字段不得自己证明自己。随机会话ID使用标准随机库，不是新密码学。lease强关联role/session/generation/currentNode，退出、peer移除、取消/断线立即失效；合理双方确认/存活周期，终态不可复活。
3. 冻结media-v1模型/ABI及原QUIC批准API尽量兼容。可让manager内部control支持tsnet真实TCP流，保持唯一读者、offer严格session/peer/generation、配对PIN不泄露、取消可唤醒。媒体六路使用真实TailnetBinding和标准tsnet UDP/TCP；不能回退公网假装TS或以QUIC诊断包替代媒体。
4. 给平台可信Rust入口取得已批准Tailnet媒体owner、lease、binding/控制所有者，职责明确，不能让普通JSON创建SessionLease或注入指针。原QUIC take_media_transport保持兼容；新TS真实功能可由独立入口交付，报告逐项列出74/75下一轮接线需要。
5. 并发取消不被网络读/锁阻塞，stop/join有界且busy保留owner，SessionLease撤销后六通道停止；批准失败清理端口，重试不复用旧批准。
6. 增加真实云端两tsnet节点、实际testcontrol/FIN/双方申请批准/拒绝/撤销/退出/媒体offer控制字节用例；执行源供GitHub，禁止本机跑。不要mock成功或删除旧门禁。音视频呈现仍单独验收。
7. 写清重大架构决定和Issue文本供主代理发布，以及接口请求/响应/错误和固定实现版本，文档是内部设计报告；后端HTTP API仍以OpenAPI为权威，不另外替用户写对接文档。

完成后提交详细报告：实现、精确修改文件、源码静态验证、云端命令和待验、平台/共享UI接线步骤。不要仅建议或留下内部todo占位，交付范围内可编译实现；不越界改别的代理文件。
