# MoFo-Remote 工作计划（内部）

> 对外只放 README；本文档是给开发者的路线图与模块拆分。

## 0. 仓库形态

本目录是**大仓库**，下辖三个子项目。三者均为**独立 GitHub 仓库**，以 **git submodule** 绑定到本仓库：

```
MoFo-Remote/                     # 大仓库
├── 立意.md                      # 不公开
├── README.md / PLAN.md          # 对外 / 对内
│
├── Chenova-Ornova/              # 辰转星：P2P 协议（纯 Rust，跨平台库）
│   ├── spec/                    #   协议文档：报文、握手、密钥分配、版本化
│   └── impl/                    #   Rust 实现（lib，供 Oreach / Onexus 链接）
│
├── Chenova-Onexus/              # 辰·枢纽：后端（两套并行实现，用户二选一）
│   ├── cf-edge/                 #   套件一·公益/分布式：TypeScript（CF Workers API + D1/KV，账号/信令/寻址）
│   ├── server/                  #   套件二·一键全家桶：Rust 单二进制（账号+信令+打洞+中继+风控，VPS 单实例）
│   ├── webui/                   #   可选的管理 Web UI（全家桶内嵌伺服；cf-edge 挂 Pages）
│   └── tui/                     #   一键部署 TUI（针对全家桶：粘贴命令 → 两项凭证）
│
└── Chenova-Oreach/              # 辰夕易达：主应用（KMP + Compose Multiplatform + Rust 引擎）
    ├── app/                     #   UI 与业务壳 —— Compose Multiplatform（miuix）
    │   └── src/
    │       ├── common/          #     一份代码：miuix UI、会话状态机、设备管理、协议调用
    │       ├── android/         #     Android 壳：权限、前台服务、系统输入桥
    │       └── desktop/         #     Windows 壳：JVM 入口、加载引擎 dll
    ├── engine/                  #   Rust 原生引擎（UniFFI → Kotlin 绑定 / JNI）
    │   ├── ffi/                 #     对 KMP 暴露的统一接口（唯一跨界层）
    │   ├── tunnel/              #     Tailscale 隧道：tsnet 进程内嵌入（双角色共用）
    │   ├── client/              #     控制端管线：Moonlight 二改（解码、渲染、输入回传）
    │   │   ├── windows/
    │   │   └── android/
    │   └── host/                #     被控端管线：Sunshine 二改（采集、编码、服务）
    │       ├── windows/
    │       └── android/
    └── virtual-display/         #   手机作副屏：虚拟显示器驱动（Windows 侧，M3）
```

### 平台切分原则

1. **能共享的全部进 `app/src/common`**：UI、状态机、连接流程、协议调用，一份代码；
2. **平台差异只允许出现在三处**：`app` 的 android/desktop 壳、`engine` 的 windows/android 子目录、（未来）系统驱动层；
3. **Rust 引擎是唯一碰流媒体与底层网络的地方**，KMP 一律经 `engine/ffi`（UniFFI 接口）调用，不直接接触 FFmpeg / NDK / Win32；
4. **Ornova / Onexus 纯 Rust**，不进 KMP；Ornova 编译目标覆盖 `x86_64-pc-windows-msvc` 与 `aarch64-linux-android`；
5. 新增平台（如果哪天有）= 新增一个 `engine/<模块>/<平台>` + 一个 `app/src/<平台>` 壳，common 不动。

依赖方向：`Oreach`（app → ffi → engine）与 `Onexus` 都依赖 `Ornova`；三者互不反向依赖。

## 1. 上游缝合策略

| 上游 | 拿什么 | 去哪个子项目 | 方式 |
|---|---|---|---|
| Moonlight (moonlight-embedded / moonlight-common-c) | 客户端流媒体、解码、输入回传 | Oreach/client | fork 后二改，保留 GPLv3 声明 |
| Sunshine | 被控端采集、编码、主机服务 | Oreach/host | fork 后二改，保留 GPLv3 声明 |
| miuix | 全部 UI（Compose Multiplatform 组件库） | Oreach/app | 依赖引入，保留声明 |
| Tailscale | 内网穿透路径 1：进程内 TS 隧道 | Oreach/engine/tunnel | tsnet 方式进程内嵌入（Rust 侧首选官方 tailscale-rs，回退 libtailscale FFI），BSD-3 声明保留 |

## 2. 里程碑

> **M1 交付状态（v0.1.0-m1，2026-11-29）**：协议 v0 规格+实现、密钥方案、cf-edge 公益后端 v0、all-in-one server v0、部署 TUI、mini 后端骨架、engine workspace 均已交付并通过三仓库 Release 发布；STUN 打洞的客户端采集/会话接线与 Tailscale 实际拨号属 M2 联调项。
>
> **M1.5 补强（v0.2.0-m1，2026-11-29）**：Tailscale 真接入（官方 crate，Windows）、真实 UDP 会话层（握手/加密/心跳/丢包恢复，集成测试通过）、FFI 全链路（含自签指纹钉扎）、UU 式四 Tab 布局与线路选择、双端高保真原型。流媒体（Moonlight/Sunshine）缝合仍属 M2。

### M0 — 骨架（当前）
- [x] 立意、README、PLAN
- [x] 上游源码就位（.temp/，不入库）
- [x] 三个子项目文件夹建立（Oreach / Onexus / Ornova）
- [x] 三个子仓库创建并绑定（GitHub 仓库 + git submodule）
- [x] Oreach/app Compose Multiplatform 工程初始化（shared / androidApp / desktopApp 三模块，接入 miuix）
- [x] Oreach/engine Rust crate + UniFFI 骨架
- [x] Ornova、Onexus Cargo workspace 初始化

### M1 — 通路（先让两台机器连上）
- [ ] 辰转星协议 v0（Ornova/spec）：信令注册、公网坐标交换、报文版本化
- [ ] STUN 探测 + UDP 打洞（Ornova/impl）：受限 NAT 直接判失败，不提供中继
- [ ] 端到端加密：密钥分配方案确定（长期限 + 会话级，可控指派）
- [ ] Tailscale 隧道（Oreach/engine/tunnel）：tsnet 进程内嵌入，不占系统 VPN 槽；登录（auth key / 交互式）→ 数秒接入，直接拨号对端 Tailnet IP
- [ ] 公益后端 v0（Onexus/cf-edge，TypeScript）：Workers 账号/信令/寻址 API + D1/KV，分布式部署
- [ ] all-in-one v0（Onexus/server，Rust）：单二进制账号+信令+打洞+中继+风控，VPS 一键部署；与 cf-edge 功能对齐（简单版）；强制 HTTPS——TUI 自动签发（ACME 或自签名），输出「两项凭证」= URL + 证书指纹
- [ ] 管理后台 v0（Onexus/webui）：可选 Web UI；all-in-one 内嵌伺服，cf-edge 挂 Pages
- [ ] Onexus/tui：自建部署支持两段式——CF edge（wrangler 引导）+ 打洞服务器（任意 VPS）
- [ ] Oreach 内嵌简易后端：engine 内 mini 后端（复用 Ornova），无服务器局域网/直连

### M2 — 画面与控制（Oreach）
> **M2 交付状态（v0.5.1-m2，2026-11-30）**：宿主核心为 **Sunshine 源码二改构建**（headless、无 Web 前端、无官方整包），Moonlight 客户端（common-c + 配对 + H.264/Opus 解码 + 输入）、Compose 串流窗口、真实账号/服务器/线路 UI、客户端生成 PIN/宿主批准的配对流程全部落地。云端冒烟通过（源码宿主首帧 2.1s；音频 init 48kHz 2ch；Onexus server/cf-edge/账号链路全通过）；UI 点击级 E2E 8 项进 CI。官方公益后端提供一键部署流水线，实际部署仍需 CF 授权；音频真实出声需真声卡。

- [x] host：Sunshine 采集编码链裁剪、与辰转星会话对接（内置 Sunshine 便携版 + 宿主管家）
- [x] client：Moonlight 解码渲染链裁剪、输入注入（common-c + OpenH264 + Compose）
- [x] 登录页 + 「高级」服务器配置档：默认公益服务器；可添加自有 HTTPS 服务器 + 其凭据；多配置档切换；凭据入 Keystore/DPAPI
- [x] 单应用双角色：同一可执行文件按会话切换 控制端/被控端
- [x] Windows ↔ Windows 打通（代码与打包完成；真机验证待环境）

### M3 — 全平台与功能面
- [ ] Android 控制端 + 被控端（miuix UI）
- [ ] 手机作副屏（虚拟显示器扩展）
- [ ] 对齐商业同类产品功能清单，逐项缝合

### M4 — 生态（Onexus）
- [ ] tui：一键部署自建后端，输出两项凭证，默认开中继
- [ ] 中继注册表：CF 静态托管分发（明确声明无校验）
- [ ] 风控全套上线（细节见源码）

## 3. 设计决定（已定）

- **UI 技术栈：Kotlin Multiplatform + Compose Multiplatform**，组件库 miuix（天然同时支持 Android 与 desktop JVM，Windows 壳走 JVM + 打包 JRE）；miuix 的用法、主题、组件直接对齐其 Compose API；
- **Tailscale 接入用 tsnet 级技术进程内嵌入**：不依赖系统 Tailscale 客户端、不占用 VPN 槽位；Rust 侧首选官方 tailscale-rs（预览版，跟踪其成熟度），回退 libtailscale（C 库 FFI）。隧道模块对双角色共用，经 ffi 暴露；
- **公益后端控制面/数据面分离**：控制面跑 CF Workers + D1/KV（免费额度 10 万次/天，足够信令注册、设备寻址、注册表分发），数据面是独立 Rust 打洞服务器。Workers 无法处理原始 UDP，打洞协调必须在数据面；两层物理分离，CF 挂了打洞服务器还能独立跑；
- **两套后端并行，用户二选一**：
  - **套件一·cf-edge（TypeScript）**：分布式铺在 CF 上——Workers API（账号、信令、寻址）+ D1/KV。我们的公益后端即此套，用户也可自部署；
  - **套件二·all-in-one（Rust 单二进制）**：任意 VPS 一键部署，账号 + 信令 + 打洞 + 中继 + 风控**整套都在用户自己的服务器上**。功能只做简单版（单实例、无分布式）。自部署用户**无需登录公益账号**，密钥自管，数据不过我们手；
- **强制 HTTPS**：客户端拒绝一切明文 `http://` 后端连接（公益与自建一视同仁）。证书两条路：有效 CA 证书（Let's Encrypt），或自签名 + **指纹钉扎**（TOFU）——TUI 部署时自动生成自签名证书，输出的「两项凭证」即 **服务器 URL + 证书指纹**，无域名的用户也能安全自建。客户端验证规则：CA 链有效 → 正常验证；自签名 → 比对钉扎指纹，不符即断连。指纹即真伪仲裁，用户只需 IP + 密码 + 指纹三项即可确认连到的是自己的服务器；
- **多服务器登录（客户端）**：登录页默认公益服务器；点「高级」可添加自有服务器——填 HTTPS URL + **该服务器上**的账号密码。多套服务器配置档并存，切换即换后端；凭据存系统安全存储（Android Keystore / Windows DPAPI），账号按服务器完全隔离；
- **首次连接（TOFU）与指纹轮换**：自签名服务器首次连接时弹指纹确认（用户对照 TUI 输出核对后信任）；服务器换证书（指纹变更）时，客户端要求重新确认指纹，防止静默替换；
- **客户端内嵌简易后端**：Oreach 引擎内带 mini 后端（复用辰转星协议实现），两台设备不依赖任何服务器也能直连（局域网/直连场景）；
- **管理 Web UI（可选）**：一套管理面板两处复用——all-in-one 内嵌伺服，cf-edge 挂 CF Pages。装不装随用户；
- **用户账号体系**：账号 API 完全跑在 cf-edge——Workers 提供 API，D1/KV 免费存储（注册 / 登录 / 设备绑定）；打洞数据面（Rust server）永不接触账号数据；设备直连仍保留 PIN 配对码兜底（Moonlight PIN 模式）；TS 路径复用 tailnet 身份；
- **密钥分配（暂定）**：会话密钥，服务器只分发公钥材料，后端见不到明文；「可控」指用户可自管/导入密钥；
- **风控（暂定）**：基础防滥用——打洞请求限频、设备黑名单、配额；E2E 加密下后端看不到内容，风控只在资源与滥用层；
- **打洞失败不兜底**：公益后端只服务可打洞的网络；要中继请自建（自建后端默认开中继）。
- **公益后端永不收费、不承诺 SLA**。
- **不收捐赠、不接赞助、不接受收购、不接受外部 PR**。
- **平台**：仅 Windows + Android。iOS/macOS 不做。
- **上游一致性**：GPL 修改部分随 GPLv3；本项目自有部分 AGPL-3.0，README 已声明。

## 4. 当前待定

- tailscale-rs 对 `aarch64-linux-android` 目标的实际支持（M1 验证；不行则回退 libtailscale）；
- 日本打洞服务器的资源落实（控制面已定 CF，数据面 VPS 待定）；
- 是否建 GitHub 组织（暂保持个人账号 chenming0v0）；
- 辰转星协议的报文格式与版本化（Ornova/spec 的第一份文档）。
