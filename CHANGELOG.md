# 更新记录 / Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 格式，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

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
