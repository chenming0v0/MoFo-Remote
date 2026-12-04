> 最新执行约束：先读 `control2/CLOUD-ONLY.md`，禁止本机安装/运行/调试任何媒体程序，包括将本机注册为CI runner。

# 49：Rust引擎控制面与真实线路闭环

根 C:/Users/HEI/Desktop/MoFo-Remote(2)。先读43-control-plane-route-integration.md、35/40/42/44报告、当前正式Onexus/openapi.yaml、engine全部控制面/mini/ffi调用。35/42/44已完成，主代理正在提交并云端编译。独立48只读审查，45媒体合同仅独占media-api/native/include。

用户已授权直接实现，先写具体方案到报告后动手。唯一写范围：Oreach engine/core/src/lib.rs、backend.rs、coordination.rs、devices.rs、routes.rs、control_plane/**、tunnel.rs；engine/core/Cargo.toml；engine/core/tests/control_plane*.rs、route*.rs；engine/ffi/tests/control_plane*.rs；engine/ci/control_plane*；Ornova不改、其他core文件不改、平台壳/UI/根Cargo/workflow不改。报告control2/reports/49-control-plane-core.md。不Git写、不本机编译、不派/联系代理，shell fastctx。

实现账号登录后设备登记（本机验证签名challenge的origin/instance/account/device/key/期限，签名仅用于注册，绝不返回私钥）、设备token隔离、租约与设备信令轮询、批准/拒绝、候选证书交换，调用35真实协调接口建立mTLS并probe，退出/撤销有界取消。注册签名可在core通过受控导出PKCS8临时调用ed25519-dalek成熟库，须Zeroizing且不给Kotlin任意签名接口；不得改Ornova密码层。云端临时Rust HTTPS后端+双Engine的端到端测试入口必须交付，不只mock。

按40报告routes/connect建议冻结JSON，已有connect{invite}继续可用，route_id为引擎实际存储的有期限选择，绑定目标/来源/权限，显式失效失败不暗中回退。服务器只提供控制面时标签direct-quic，不谎称relay。TS operation固定采用42的payload.op initialize/snapshot/login_interactive/login_auth_key/logout/ping/cancel/stop/network_update，状态来自真实Node，媒体socket留给后续media-transport消费。先集成真实身份/peer/测量，TS拨号要真正Node::dial；不满足媒体通路不宣称远控完成。TLS载荷与AUTHKEY不记日志。initialize库路径只能受信平台入口使用，不允许远端。当前平台包装将后续任务补入。

不能与现有诊断worker竞争DirectSession.recv；若routes建立诊断会话应沿session现有所有权入口，所需session局部装配在报告中给精确patch或待主代理顺序整合，禁止抢写。media lease/session manager由后续媒体集成任务消费，本任务公开已认证session的安全引用合同。

务实规则：真实权限/生命周期/多配置隔离必须考虑，少造框架。不把示例响应当成功；新的capability只在对应操作实际接通时开放。用临时静态脚本审查OpenAPI字段和业务调用；Rust编译和真实测试一律给GitHub运行。
