# 61：共享界面接入真实控制面、选线和内置TS

根C:/Users/HEI/Desktop/MoFo-Remote(2)，实现Chenova-Oreach，只dev2。先读CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/49-control-plane-core.md、50-peer-trust-ui.md、42-tailscale（用rg查真实文件）以及实际core/lib.rs、routes.rs、control_plane/**、tunnel.rs。先在control2/reports/61-ui-real-control-plane.md写方案，检查CRLF。

## 目标
现有共源miuix UI已有深色卡片、渐变、四导航、账号优先级与本地TOFU，但ConnectionStore/AccountStore尚需对接49真实control_plane/routes/tailscale。把用户可操作流程接通到真实接口，不用假数据冒充正式功能。媒体manager58尚在实现，不碰或假定它已可用；先接控制面，媒体正式入口后续装配。

## 独占范围
Chenova-Oreach/app/src/commonMain/**、commonTest/**，必要app/build.gradle.kts（不得更换版本）。根只写上述61报告。不要改design-preview，root/平台入口/Manifest/engine/native等归其他任务。

## 行为
- 账号登录保留官方CF、自建URL/证书TOFU；登录后实际注册当前设备，拉取真实设备列表/会话，退出撤销本profile注册与会话。官方>自建>TS身份默认优先级、用户可选置顶；密码不回显持久化，令牌按profile安全存储。
- 用户点击设备/输入ID后调用真实routes返回的30s不透明route_id；UI展示来源、可用性及真实延迟状态/测量目标，不拼自己的route_id或拿协调服务器HTTP延迟代替设备RTT。明确选线后按该route_id connect，不静默改线路。过期需刷新。
- 增加真正待审批会话面板，accept/reject/close依当前身份profile和session_id；监听设备、授权和撤销状态能解释给用户。
- TS用内置tailscale initialize/snapshot/login_interactive/login_auth_key/logout/ping，不外跳安装客户端；登录URL可用平台回调打开或显示可复制链接，需真实name和login状态。平台可信配置主代理接线，未装配显示具体错误，不伪造可用/昵称。
- 成功transport_ready不显示成画面Streaming；保留诊断路径、证书换钥阻断/用户确认、近期/收藏、未登录空态、主题持久化、四导航、Win侧栏/手机底栏。深色默认和用户提供UI要求不变。
- 编写有意义的共享测试覆盖真实JSON合同、账号隔离/退出、路线过期/来源错误、媒体未ready、TS登录状态、审批绑定。使用EnginePort fixtures可验UI逻辑，但不声称端到端运行。测试只云端执行。
- 按实际core字段完成实现；若要core新增字段，报告精确差异，不能编造成功数据。单文件不过分膨胀，尽量模块化。

## 限制
严禁本机应用编译、运行、媒体测试或安装Sunshine/Moonlight，禁止本机runner。允许编辑/静态解析/Python文件检查。所有shell fastctx on hei1491，不Git写入/不推送、不联系或再派代理。务实审查真实问题。最终报告全路径、接口、验证和待接线内容，主代理收到并close后整合。
