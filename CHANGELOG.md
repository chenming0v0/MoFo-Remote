# 更新记录 / Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 格式，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### Added
- 项目立项：立意、README、PLAN（内部路线图）、本更新记录。
- 大仓库结构：三个子项目骨架
  - **Chenova-Oreach**（辰夕易达）：主应用，Compose Multiplatform UI + Rust 引擎（Moonlight/Sunshine 二改），目录 `app/src/{common,android,desktop}`、`engine/{ffi,client,host}`、`virtual-display`；
  - **Chenova-Onexus**（辰·枢纽）：Rust 后端 + 部署 TUI，目录 `server`、`tui`；
  - **Chenova-Ornova**（辰转星）：P2P 协议规范与实现，目录 `spec`、`impl`。
- 三个子项目均为独立仓库，以 git submodule 绑定至本仓库。
- AGPL-3.0 许可证全文。
- Tailscale 接入定案：tsnet 进程内嵌入（Oreach `engine/tunnel`），不装客户端、不占系统 VPN 槽。
- 公益后端架构定案：控制面 CF Workers + D1/KV（10 万次/天额度）与数据面打洞服务器物理分离。
- 用户账号体系定案：账号 API 全部跑在 cf-edge（Workers + D1/KV 免费存储），数据面零接触。
- 平台切分原则与技术栈定案（KMP + Compose Multiplatform + miuix；引擎唯一跨界层 UniFFI）。

### Notes
- 上游参考源码（Moonlight / Sunshine / miuix）存放于本地 `.temp/`，不入库。
