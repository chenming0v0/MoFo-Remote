# 更新记录 / Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 格式，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [0.5.1-m2] - 2026-11-30

### Fixed
- 配对码流程：客户端生成 4 位 PIN 并展示，宿主端输入该 PIN 批准；修复宿主端错误的 `pendingPairing/approvePairing` 调用。
- 串流启动失败时刷新配对码。

### Added
- 桌面 UI 点击级 E2E 8 项（四 Tab、添加服务器、登录成功/失败、线路选择、被控端开关、持久化），并设为 MSI 打包前置门禁。
- cf-edge 一键部署流水线（`deploy-cf-edge`，配置 CF secrets 后可创建 D1/KV、部署并冒烟）。

## [0.5.0-m2] - 2026-11-29

### Added
- 音频链路：`mofo-audio`（opusic-sys 多流解码 + cpal/WASAPI 播放），Moonlight 音频回调接入，串流默认带音频；无输出设备时仅解码统计。
- 云端音频诊断：音频 init 协商 48000Hz 2ch 成功（runner 无音源，音频包 0）；本地单测覆盖 Opus 编解码 roundtrip。
- 账号真实联调：`mofo-account` / `account-probe` 进入 onexus-smoke，覆盖注册/登录/设备绑定。

## [0.4.0-m2] - 2026-11-29

### Changed
- **宿主核心改为 Sunshine 源码二改构建**：固定上游 tag + 本仓库补丁（headless、无 Web 前端、Publisher=MoFo），MSI 内仅 `mofo-host-core.exe`，无官方整包/托盘/网页。
- UI 去演示化：设备来自引擎、服务器配置落盘、线路真实生成、未登录显示未登录；用户可见文案去除 Sunshine/Moonlight。

### Added
- 真实账号闭环：官方/自建后端登录与注册、账号持久化、后端切换、Tailscale auth key 登录、设备名同步、线路延迟实测。
- 后端云端冒烟：Onexus server（注册/候选/寻址/会话/账号/设备绑定）与 cf-edge（本地 Workers/D1/KV）全链路通过；客户端信令 TLS 钉扎通过。
- 源码宿主核心云端冒烟：配对 → launch → 首帧 1280×720（2.1s）。

## [0.3.1-m2] - 2026-11-29

### Fixed
- Sunshine 凭据/状态文件路径统一（`sunshine_state.json`），修复 Web UI 欢迎页循环与 `/api/pin` 不可用。
- 云端真机冒烟通过（GitHub Actions Windows runner）：Sunshine 启动 → 配对批准 → Desktop launch → Moonlight 首帧 1280×720 解码成功（24.3s）。

## [0.3.0-m2] - 2026-11-29

### Added
- **M2 Windows↔Windows 串流管线**：
  - 宿主：内置 Sunshine 便携版（官方 v2026.914.233613），宿主管家负责凭据、配置、启动/停止与配对码读取/批准。
  - 客户端：`mofo-pairing`（5 阶段配对 + TLS 钉扎）、`mofo-moonlight`（vendored moonlight-common-c + mbedTLS，GPLv3）、`mofo-video`（OpenH264 解码 → RGBA）、FFI 串流接口与帧回调。
  - UI：`StreamingScreen`（Canvas 渲染 + 键鼠回传）、连接页串流卡片、被控端 Sunshine 开关与 PIN 批准。
  - 打包：MSI 108.6MB，内置 Sunshine 与 `mofo_engine.dll`；Kotlin 绑定随桌面构建生成。
- 说明：音频未接；按用户要求未在本机做真机串流验证，留待云端/用户环境。

## [0.2.0-m1] - 2026-11-29

### Added
- **M1.5 里程碑**（Chenova-Oreach `v0.2.0-m1`）：
  - **Tailscale 真接入**：engine/tunnel 使用官方 `tailscale` 0.7.1，Device + auth key + tailnet UDP bind + 优雅 shutdown；Windows feature 构建进 dll。
  - **协议真实落地**：新增 `engine/session` —— 真实 UDP 上的 HELLO/KX/KX_CONFIRM 握手、ChaCha20-Poly1305 加密 DATA、心跳、丢包重传与指纹校验；集成测试含丢包恢复、篡改拒绝、心跳防风暴。
  - **FFI 全链路**：身份生成/导入、start_host、connect（局域网 beacon 优先、信令寻址兜底）、send/recv/disconnect、start_tailscale/connect_tailnet、自签证书指纹钉扎；信令 API 对齐 `openapi.yaml`。
  - **UU 式四 Tab 布局**：我的设备 / 远程协助 / 服务器 / 我的；账号显示优先级 官方 > 自建 > Tailscale，未登录态与密码掩码。
  - **线路选择**：公益 / 自建 / Tailscale / 局域网，磨砂渐变面板 + 延迟徽章；真实 Compose 与高保真原型同步。
  - **高保真原型**：Android + Windows 双端 16 张预览图（`Chenova-Oreach/design/prototype/`）。
- 父仓库 Release 聚合全部产物与原型包（v0.2.0-m1）。

## [0.1.0-m1] - 2026-11-29

### Added
- **M1 骨架里程碑交付**（tag `v0.1.0-m1`，四个仓库同步发布）：
  - **Chenova-Ornova**：辰转星协议 v0 七份规格文档 + `ornova` crate（报文编解码、Ed25519 身份、X25519→HKDF→ChaCha20-Poly1305 会话、四步握手状态机含 UDP 重传幂等、0x08/0x09 发现报文、`.ornkey`），32 项单元测试。
  - **Chenova-Onexus**：`api/openapi.yaml`（OpenAPI 3.1 单一事实源）、cf-edge（Workers + D1/KV + 票据 + 限频）、server（axum + UDP 打洞协调 + STUN + rustls 双路 HTTPS）、tui（自签证书 + 两项凭证）、webui 占位。
  - **Chenova-Oreach**：三模块 KMP 工程（shared/androidApp/desktopApp）与五页面 miuix UI、会话状态机、EngineBridge 空实现；engine workspace（UniFFI、tunnel、mini-backend、client/host 骨架）；APK/MSI/引擎 dll 三条 CI 产物线。
- 产物发布：三个子仓库 Release 附二进制/源码包与 SHA256SUMS；本地 `artifacts/` 归档 + 哈希复核脚本。

### Fixed（M1 审查修复）
- 信令契约收敛到 openapi.yaml（候选格式、session 字段、鉴权、TTL、限频、错误码）。
- 握手对 UDP 重传幂等（重复 HELLO/ACK/KX 不再报错）。
- BEACON 字段统一 `fingerprint`；engine 自持 tokio runtime。
- TUI 证书路径按配置目录解析；Release 流水线 tag 触发与资产命名修复。

### Added
- 项目立项：立意、README、PLAN（内部路线图）、本更新记录。
- 大仓库结构：三个子项目骨架
  - **Chenova-Oreach**（辰夕易达）：主应用，Compose Multiplatform UI + Rust 引擎（Moonlight/Sunshine 二改），目录 `app/src/{common,android,desktop}`、`engine/{ffi,client,host}`、`virtual-display`；
  - **Chenova-Onexus**（辰·枢纽）：Rust 后端 + 部署 TUI，目录 `server`、`tui`；
  - **Chenova-Ornova**（辰转星）：P2P 协议规范与实现，目录 `spec`、`impl`。
- 三个子项目均为独立仓库，以 git submodule 绑定至本仓库。
- AGPL-3.0 许可证全文。
- Tailscale 接入定案：tsnet 进程内嵌入（Oreach `engine/tunnel`），不装客户端、不占系统 VPN 槽。
- 公益后端架构定案：两套并行——cf-edge（TS，CF Workers + D1/KV）与 all-in-one（Rust 单二进制，VPS 全家桶）；用户二选一。
- 用户账号体系定案：自部署用户无需登录公益账号，整套数据自持；客户端引擎内嵌 mini 后端（无服务器直连）。
- 可选管理 Web UI 定案：all-in-one 内嵌伺服 / cf-edge 挂 Pages。
- 强制 HTTPS 定案：客户端拒绝明文；自签名 + 指纹钉扎兜底无域名自建；登录页「高级」添加自有服务器 + 其凭据，多配置档。
- 平台切分原则与技术栈定案（KMP + Compose Multiplatform + miuix；引擎唯一跨界层 UniFFI）。

### Notes
- 上游参考源码（Moonlight / Sunshine / miuix）存放于本地 `.temp/`，不入库。
