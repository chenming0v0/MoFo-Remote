# 用户纠正：复用成熟安全协议，设计最小迁移

根目录C:/Users/HEI/Desktop/MoFo-Remote(2)。用户刚明确：不自研密码学，应该在别人的协议上添加我们的功能，不应该整套重构。当前Ornova自己写了H1-H4签名transcript/HKDF/AEAD/replay，虽然用了成熟库，组合仍自定义，必须替换。只读规划本轮，输出control2/reports/19-standard-transport.md及control2/tasks/35-standard-transport-implement.md建议任务书，禁止改业务源码/git/本地编译/子代理。所有shell fastctx on hei1491，functions.exec首行 // @exec: {"max_output_tokens": 60000}。

先读Ornova spec/v0.md与impl、Oreach引擎公开API、PLAN和D008。优先评估成熟quinn+rustls TLS1.3 QUIC（现成握手、key schedule、AEAD、replay、拥塞/可靠stream），或确有更匹配的成熟标准实现。不要改成另一套自定义Noise组合只是换名字。现成协议连接建立后的业务消息仍可定义邀请/设备授权/注册/寻址/能力，不自行定义密码派生或握手flight。

研究具体可落地版本/API：Quinn Endpoint能否接收现有UDP socket，STUN/打洞后交给QUIC；Windows/Android rustls-ring编译；如何用标准X.509证书链、双方设备证书/受信公钥/邀请指纹实现TOFU与身份绑定（不能引入accept-all verifier或把证书pin误当名称验证）；长期身份PKCS8兼容；邀请一次性和有效期放在TLS后的业务认证，防重放由成熟传输负责但业务一次消费仍需实现；连接取消与direct listen public API能否保持最小兼容。尽量避免新自定义证书验证，使用明确的自签名受信anchor和唯一设备DNS/SAN或现成原始公钥标准支持，详细核实。

Sunshine/Moonlight的GameStream协议和媒体可保留原有加密/握手，外层网络路径只做隧道；不要为远控媒体重写编码和输入协议。给出协议库迁移、引擎兼容、OpenAPI公钥/挑战哪些保持、需要增补哪些字段、旧草稿文档如何标记替换。明确取消哪些自有crypto/handshake/replay模块，测试改为标准传输真实双端与业务授权场景。

第一轮云端已证实Ornova serde1.0.219 vs engine1.0.229冲突，重构统一serde1.0.229/json1.0.154。临时旧协议review21的探测ACK问题需按新传输握手处理，别修一套马上删除的H1-H4。任务要有文件范围、确定API、依赖版本与官方来源、最小云端测试。不问用户，自主做最合理决定但报告证据。不讨论泛化密码理论，务实。
