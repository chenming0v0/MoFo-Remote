# 更新记录 / Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 格式，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [0.5-beta.3] - 2026-12-09

- Windows 新增系统托盘图标、恢复窗口和快捷菜单；关闭主窗口后继续后台运行，从托盘菜单退出才结束程序。
- Windows 与 Android 默认开启被控配置保护，白色盾牌内显示品牌图标，阻止修改应用配置并保留断开远控按钮。
- 两端设置可提前关闭保护，并保存本机选择；退出被控会话且资源释放完成后自动恢复正常界面。
- 修正 Windows 标题与托盘版本显示，Android 版本码提升至 19，发布 0.5 Beta 3。

## [0.5-beta.1] - 2026-12-08

- 统一简化版本命名为 0.5 Beta 1，Android 版本码提升至 17。
- Android 指针模式缩放时保持鼠标在手机屏幕上的位置，靠近可见区域边缘时带动画面平移。
- 放大后双指滑动仍可滚动；滚动开始后支持剩余一指续滑和另一指反复抬起、落下，切换触屏模式时恢复原始显示并关闭本地缩放。
- 包含 Android、Windows 弱网画面恢复与自适应视频保护更新。

## [0.2.0-control2.1-beta.3.14] - 2026-12-07

- 内嵌 Tailscale UDP 接收缓冲按需提升至 4 MiB，减少高码率关键帧突发期间的接收丢包，并记录视频 socket 的实际缓冲和溢出。
- Android 向月光传递实际解码器的参考帧失效恢复能力，保留双方协商和不支持设备的兼容路径。
- 视频包继续到达但完整帧停顿时限频请求关键帧；首帧之前及停帧期间接收统计持续更新。
- Android ARM64 版本码提升至 16，支持从 Beta 3.13 覆盖升级。

## [0.2.0-control2.1-beta.3.13] - 2026-12-07

- Android 远控键盘覆盖画面下方，输入法标签栏贴住系统键盘上沿；弹出、切换和收起键盘时，视频保持原有大小与位置。
- 指针模式下，打开键盘后仍可在上方桌面滑动鼠标；键盘面板空白区域拦截触摸，避免误操作远程桌面。
- Android ARM64 版本码提升至 15，支持从 Beta 3.12 覆盖升级。

## [0.2.0-control2.1-beta.3.12] - 2026-12-07

- Windows 控制端和 Android 指针模式在本地绘制光标，视频暂时停帧时仍可移动箭头。点击和拖拽使用箭尖对应的远端坐标。
- Windows 被控端支持在控制期间从视频里移除系统箭头，避免重影。切换到相对鼠标或结束控制时恢复视频光标。连接旧版 Windows 被控端时沿用视频光标。
- Android ARM64 版本码提升至 14，支持从 Beta 3.11 覆盖升级。

## [0.2.0-control2.1-beta.3.11] - 2026-12-06

- 设备详情和远控显示面板支持连接前调整帧率和码率。已发出启动请求时，支持实时调节的被控端也能在等待首帧期间降低码率。
- 播放中选择画质或松开码率滑块即可应用。双方支持实时调节时沿用当前流和输入通道，帧率调整通过会话内切换生效。
- 改善 Tailscale 高码率连接的首帧转发与接收缓冲，修正手机端画面居中、边缘平移和性能浮层布局。
- Android 版本码提升至 13，支持从 Beta 3.10 覆盖升级。

## [0.2.0-control2.1-beta.3] - 2026-12-05

### Fixed
- Windows 退出时自动回收远程会话，并在原生清理异常阻塞时结束进程。
- 修复旧媒体授权重复回收与同一授权重复启动的问题，重连前释放上一轮会话。
- 修正 Windows 采集进程的工作目录和媒体事件分页上限。媒体线路可以继续处理 RTSP 建流期间的 UDP 丢包和已结束的 TCP 连接。
- 启动时初始化已配置的 Tailscale，恢复已有登录状态和设备发现。TCP 结束时保留已连接对端的地址，避免重连误报来源不符。同一次授权内可以恢复瞬时媒体 TCP 建连错误。
- 远程协助由控制端发起，被控端核对请求方后接受一次。界面显示正在等待被控端接受或准备远程画面。

### Changed
- Android `versionCode` 提升到 4，可覆盖安装 Beta 2。

## [0.2.0-control2.1-beta.2] - 2026-12-05

### Changed
- 重新构建 Android 与 Windows 试用包；Android `versionCode` 提升到 3，版本名保持 `0.2.0-control2.1`。
- Oreach 子模块锁定 Beta 2 源码提交，包含 Windows 被控端自动选屏修复。

### Notes
- 超级屏仍为底层实验资产，本版本不提供会话切屏 UI。

## [0.2.0-control2.1-beta.1] - 2026-12-04

### Fixed
- Windows 被控端连接时自动共享主显示器；找不到主显示器时回退到第一块活动显示器，不再要求用户先选择显示器。
- 单显示器连接不再弹出无意义的共享显示器选择框。
- 补齐 Oreach 子模块更新，使发布源码与已验证的 `dev` 提交一致。

### Notes
- 超级屏底层实验资产仍保留在工程内，本轮 beta 不将其作为可用功能。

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
- 公益后端架构定案：两套并行——cf-edge（TS，CF Workers + D1/KV）与 all-in-one（Rust 单二进制，VPS 全家桶）；用户二选一。
- 用户账号体系定案：自部署用户无需登录公益账号，整套数据自持；客户端引擎内嵌 mini 后端（无服务器直连）。
- 可选管理 Web UI 定案：all-in-one 内嵌伺服 / cf-edge 挂 Pages。
- 强制 HTTPS 定案：客户端拒绝明文；自签名 + 指纹钉扎兜底无域名自建；登录页「高级」添加自有服务器 + 其凭据，多配置档。
- 平台切分原则与技术栈定案（KMP + Compose Multiplatform + miuix；引擎唯一跨界层 UniFFI）。

### Notes
- 上游参考源码（Moonlight / Sunshine / miuix）存放于本地 `.temp/`，不入库。
