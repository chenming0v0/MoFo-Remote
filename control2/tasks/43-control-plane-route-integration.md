# 登录设备与实际线路闭环（待35/40/42接口交接后派发）

根C:/Users/HEI/Desktop/MoFo-Remote(2)。读PLAN、UI-REQUIREMENTS、FEATURE-ACCEPTANCE、IMPLEMENTATION-CONTRACT、正式Onexus/openapi.yaml和35/40/42报告。目标从真实账号登录走到设备登记、租约、选择设备和线路、批准会话、候选/证书交换、标准QUIC连接，TS线路调用真实隧道adapter。不得使用DemoEngine数据填真实App。

建议独占engine/core/backend.rs、coordination.rs、routes.rs、devices.rs及必要lib/FFI接线；具体在35完成后指定。KMP由40完成后交接，尽量后续独立任务接线，不能并发改。禁止本机编译/git写/子代理，shell fastctx on hei1491，exec首行 // @exec: {"max_output_tokens": 60000}。

现有真实缺口：backend::execute非2xx直接unavailable导致账号UI丢失401/429错误语义。按OpenAPI读取有界结构化error并映射稳定code，保留TLS pin/HTTPS/no redirect。标准注册challenge必须在本机核对origin/instance/account/device/key/期限后由Identity签名，再发送register，不可做任意签名oracle或将私钥给Kotlin/后端。Signature只是既有HTTPS内持钥证明，不自造密码握手。

设备凭据和账号凭据分开安全存储，按服务器隔离；周期心跳与候选TTL，设备列表来自真实后端。Host只在用户授权监听窗口在线接单，连接前显示发起者/权限；不自动批准未知设备远控。创建/批准/拒绝/关闭/候选代数/轮询游标按OpenAPI。一次context不能跨重试重建放行。失败/撤销/退出要停止重试并清状态。

连接线路独立选择：official/selfhost/ts/local，路由ID必须传到实际dial；控制面耗时标server，设备RTT标peer，时间戳+过期。连接中改选择只用于下次，不悄悄迁移。断网/取消/重新登录/多配置隔离用真实后端和两引擎云端验证。

后端两套已实现接口将在T6升级ornova/0.2和transport_identity，按实际正式OpenAPI；不要另写对接文档，Rust/Kotlin DTO/operation输入可以在源码和报告中说明。GitHub临时启动Rust后端+selfsigned pin+两个engine做完整注册→租约→会话→候选→mTLS→probe→关闭；同CF测试环境覆盖API语义，不能只做模拟状态机。真实媒体另接Sunshine/Moonlight，协调连接不冒充首帧。
