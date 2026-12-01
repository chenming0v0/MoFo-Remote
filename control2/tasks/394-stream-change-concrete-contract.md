# 394：同批准流级切换的精确实施合同与可执行时序模型

用户授权继续完成真实Moonlight/原型功能并允许子代理。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读CLOUD-ONLY、350第5–8节、359/351/352/374/379报告、任务384和实际core/media-api/route/host/client逻辑。本任务是主集成下一批S1实现的具体设计输入，不修改生产源码，不重复350高层结论。先在R/control2/reports/394-stream-change-concrete-contract.md写方案/基线/写集。

固定源码56cbaae80a43895fd6259bc86fea5be226d44dd7，从Git对象只读或创建独立temp树R/.temp/agent-worktrees/oreach-394-stream-contract，分支codex/stream-change-contract。只写指定报告、R/control2/design/stream-change-v2.md（若父目录不存在可创建），与R/control2/tasks/395-stream-change-manager.md、396-stream-change-windows.md、397-stream-change-android.md三份后续任务草案。不得派发它们、不得联系任何代理、不得改其它文件/现有任务。临时模型在自己的scratch。

具体尚缺的问题：现manager request_stop会cancel run.signal/auth.guard/wire/route；worker.stop会close transport/platform hold/auth。Windows host disconnect直接PeerClosed；Android configure当前只允许首次RTSP、accepted不能再次重配。旧control message用untagged+deny_unknown解析，错误新消息会取消授权，所以必须找到真正可达且旧端安全的版本协商位置，不能假设旧端自动忽略字段。350只给prepare/ready/commit/result框架，本任务要落实到具体函数/签名/对象所有权。

交付可直接编码的设计：
1. 独立版本化local API action/query的完整JSON字段/回复示例；旧v1 Snapshot/Statistics和冻结C sink不加字段。MediaTarget、request_id、expected_stream_revision与authorization generation分离。peer feature发现/版本协商的真实路径、QUIC与Tailnet如何一致，对旧端显式Unsupported且不打断当前媒体；找不到现有安全接缝时精确列新最小协商消息与上游/Onexus/Ornova需变路径，不发不可解析试探。
2. manager具体字段、锁/worker任务和时序：stream取消源与auth取消源分离，旧callback的revision包装，ReleaseAll、停止client native/join、重新使用有效route/Surface/lease、host预期disconnect窗口、承诺/超时和停止优先。请核ClientBackend.stop是否保留route/lease，route本身是否可重用、QUIC读者/端口是否保持，不能仅凭trait猜测。
3. 实际参数回执来源：Windows360成功encoder session日志、Android374 RTSP/codec观察、客户端真实decoder输出尺寸、首新帧；各字段在哪生成/如何认证转发。请求/配置接受/实际输出/实测FPS层级分离，Applied最小严格条件。当前可缺项必须明确Pending或失败，不能用setup入参补回执。
4. 精确互斥文件表/小提交顺序、测试入口与核心负例：停止每阶段优先、旧revision/重复/跨session、先drain后失败、peer旧版/拒绝、不支持模式、超时、Surface/Capture撤销、tailnet断线、两次切换，默认30/8000及现有普通Stop回收不回归。三个任务草案明确依赖父集成固定合同SHA后才执行；平台不能改公共core/API。
5. 编写小型可执行Python状态时序模型（明确proposed model），用真实源码调用顺序绑定的场景表验证竞态/停止/回执门槛和不复活租约，不能把模型冒充Rust或媒体通过。不新增通用框架，不做几乎不发生的理论防御。

本机只源码/Git/Python文件静态mock，禁编译/Cargo/rustfmt/Java/Gradle/Node/FFmpeg/应用/浏览器/服务/媒体。不push/dispatch/cancel，不clean/reset--hard/rm-rf，不派生或联系代理。本轮不提交生产实现，只交具体设计/任务草案/模型结果及仍需主集成决定的精确技术选择，避免用户授权问题；父代理复审后实施。
