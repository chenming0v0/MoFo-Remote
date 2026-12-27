# MoFo-Remote 工作计划（内部）

> 对外只放 README；本文档是给开发者的路线图与模块拆分。

## 跨账号协助与会话线路交付计划

一次交付同时覆盖 Windows 和 Android 的发起端与被控端。A 和 B 使用同一主账号服务下各自的账号。线路可以属于 A，B 只需提供自己的账号和设备验证码。完成条件是双方在不同网络上可以传送画面和输入，直连失败可用 A 的中继，结束后旧会话失效。

| 工作项 | 依赖与验收 |
|---|---|
| 主账号和设备授权 | B 在已开启被控的设备上取得限时验证码并分享给 A。主服务将兑换与已登录的 A、B 的具体设备和本次媒体权限绑定。重复请求保持幂等，已消费或失效的验证码不能再创建会话。同账号设备沿用已登录身份。 |
| 信令和租约 | Rust Onexus 提供统一的 HTTP 契约。候选、媒体续租、撤销均依据本次会话参与者身份。两端应跨过初始 120 秒期限仍能操作，任何一端结束后均停止远控。 |
| 自建打洞和中继 | A 的服务单独授权本次线路，B 无需在该服务开户。分别验证直连、双方协调回退到自建 TURN 和线路不可用时的错误。每次换路都沿用原远控授权。 |
| Tailscale | 欲连接已登录的 Tailnet 设备时沿用 tsnet。临时协助线路在双方会话内交换短期传输身份，检查在 Windows 和 Android 上的 TCP、UDP、DERP 回退与实际媒体包大小。 |
| 会话回收 | B 的服务器档案、长期 TS 身份与临时线路分开。正常断开立即释放本地资源；进程中止后由对端和服务端按租约回收。重启后旧许可不可再用。 |
| 发布 | 更新根 `openapi.yaml` 和 README，核对客户端与 Rust 服务端对同一契约的处理。业务代码通过现有入口验证后，子仓 PR 合入 `dev`，随后在超仓 PR 中引用对应提交。 |

当前实现已完成两端的单次设备邀请、自建 STUN/TURN 回退、临时 Tailcat、双端续租与撤销。两套 Rust 服务和双 Oreach 引擎已验证直连、回退及过初始租约后的收发。跨网络 Windows／Android 首帧和系统输入属于实机验收，详细结果在根 README 的验证表中。

## 0. 仓库形态

本仓库通过 Git 子模块管理五个独立的 GitHub 仓库。

```
MoFo-Remote/                     # 大仓库
├── 立意.md                      # 不公开
├── README.md / PLAN.md          # 对外 / 对内
│
├── Chenova-Ornova/              # 辰转星：P2P 协议（纯 Rust，跨平台库）
│   ├── spec/                    #   协议文档：报文、握手、密钥分配、版本化
│   └── impl/                    #   Rust 实现（lib，供 Oreach / Onexus 链接）
│
├── Chenova-Onexus/              # 辰·枢纽：后端（统一 Rust 服务）
│   ├── server/                  #   一键全家桶：Rust 单二进制（账号+信令+打洞+中继+风控，VPS 单实例）
│   ├── webui/                   #   可选的管理 Web UI（Rust 内嵌提供服务）
│   └── tui/                     #   一键部署 TUI（针对全家桶：粘贴命令 → 两项凭证）
│
├── Chenova-Prototype/           # HTML 交互原型
│   ├── index.html               # 手机与桌面客户端评审入口
│   ├── installer/               # 下载中心、完整安装程序和简版向导
│   └── icons/                   # 服务器图标与预览页
│
├── Chenova-Installer/           # Windows 原生安装器（WiX Burn + WPF）
│   ├── action.yml               # 接收 Oreach 便携目录并生成安装程序
│   └── UI/                      # 原生安装界面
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

### M0 — 骨架（当前）
- [x] 立意、README、PLAN
- [x] 上游源码就位（.temp/，不入库）
- [x] 以 Git 子模块绑定 Oreach、Onexus、Ornova、Installer 和 Prototype 五个子项目
- [ ] Oreach/app Compose Multiplatform 工程初始化（common / android / desktop 三 target，接入 miuix）
- [ ] Oreach/engine Rust crate + UniFFI 骨架
- [ ] Ornova、Onexus Cargo workspace 初始化

### M1 — 通路（先让两台机器连上）
- [ ] 辰转星协议 v0（Ornova/spec）：信令注册、公网坐标交换、报文版本化
- [ ] STUN 探测 + UDP 打洞（Ornova/impl）：受限 NAT 直接判失败，不提供中继
- [ ] 端到端加密：密钥分配方案确定（长期限 + 会话级，可控指派）
- [ ] Tailscale 隧道（Oreach/engine/tunnel）：tsnet 进程内嵌入，不占系统 VPN 槽；登录（auth key / 交互式）→ 数秒接入，直接拨号对端 Tailnet IP
- [ ] all-in-one v0（Onexus/server，Rust）：单二进制账号+信令+打洞+中继+风控，VPS 一键部署；强制 HTTPS——TUI 自动签发（ACME 或自签名），输出「两项凭证」= URL + 证书指纹
- [ ] 管理后台 v0（Onexus/webui）：可选 Web UI；由 Rust 服务内嵌托管
- [ ] Oreach 内嵌简易后端：engine 内 mini 后端（复用 Ornova），无服务器局域网/直连

### M2 — 画面与控制（Oreach）
- [ ] host：Sunshine 采集编码链裁剪、与辰转星会话对接
- [ ] client：Moonlight 解码渲染链裁剪、输入注入
- [ ] 登录页 + 「高级」服务器配置档：默认公益服务器；可添加自有 HTTPS 服务器 + 其凭据；多配置档切换；凭据入 Keystore/DPAPI
- [ ] 单应用双角色：同一可执行文件按会话切换 控制端/被控端
- [ ] Windows ↔ Windows 打通

### M3 — 全平台与功能面
- [ ] Android 控制端 + 被控端（miuix UI）
- [ ] 手机作副屏（虚拟显示器扩展）
- [ ] 对齐商业同类产品功能清单，逐项缝合

### M4 — 生态（Onexus）
- [ ] tui：一键部署自建后端，输出两项凭证，默认开中继
- [ ] 中继注册表：Rust 提供只读目录（明确声明无校验）
- [ ] 风控全套上线（细节见源码）

## 3. 设计决定（已定）

- **UI 技术栈：Kotlin Multiplatform + Compose Multiplatform**，组件库 miuix（天然同时支持 Android 与 desktop JVM，Windows 壳走 JVM + 打包 JRE）；miuix 的用法、主题、组件直接对齐其 Compose API；
- **Tailscale 接入用 tsnet 级技术进程内嵌入**：不依赖系统 Tailscale 客户端、不占用 VPN 槽位；Rust 侧首选官方 tailscale-rs（预览版，跟踪其成熟度），回退 libtailscale（C 库 FFI）。隧道模块对双角色共用，经 ffi 暴露；
- **统一 Rust 后端**。官方实例与用户自建实例使用相同的 Onexus 代码。HTTP 提供账号、设备、信令及短期线路许可，UDP 服务负责 STUN 和 TURN。Docker 部署可选择 D1 持久化长期记录。
- **Workers 历史实现**保存在超仓与 Onexus 的远端 `bak` 分支。恢复匹配版本的命令见根 README。
- **强制 HTTPS**：客户端拒绝一切明文 `http://` 后端连接（公益与自建一视同仁）。证书两条路：有效 CA 证书（Let's Encrypt），或自签名 + **指纹钉扎**（TOFU）——TUI 部署时自动生成自签名证书，输出的「两项凭证」即 **服务器 URL + 证书指纹**，无域名的用户也能安全自建。客户端验证规则：CA 链有效 → 正常验证；自签名 → 比对钉扎指纹，不符即断连。指纹即真伪仲裁，用户只需 IP + 密码 + 指纹三项即可确认连到的是自己的服务器；
- **多服务器登录（客户端）**：登录页默认公益服务器；点「高级」可添加自有服务器——填 HTTPS URL + **该服务器上**的账号密码。多套服务器配置档并存，切换即换后端；凭据存系统安全存储（Android Keystore / Windows DPAPI），账号按服务器完全隔离；
- **首次连接（TOFU）与指纹轮换**：自签名服务器首次连接时弹指纹确认（用户对照 TUI 输出核对后信任）；服务器换证书（指纹变更）时，客户端要求重新确认指纹，防止静默替换；
- **客户端内嵌简易后端**：Oreach 引擎内带 mini 后端（复用辰转星协议实现），两台设备不依赖任何服务器也能直连（局域网/直连场景）；
- **管理 Web UI（可选）**：Rust 内嵌托管，使用实例的 HTTPS 地址访问；
- **账号与协助授权**由双方登录的主服务负责。官方与自建主服务均运行 Rust。同账号凭登录身份控制，跨账号凭对方账号和设备验证码建立本次协助；线路服务器只处理本次连接资源。长期 Tailnet 设备沿用其 TS 身份。
- **密钥与标准传输**：辰转星业务通道复用QUIC v1/TLS1.3（Quinn/rustls），设备长期身份采用Ed25519 PKCS#8、标准X.509链与证书验证；握手和会话密钥完全由TLS实现管理。服务器只分发公开身份材料；用户可导入自有身份。媒体端使用已授权会话绑定双方证书。
- **风控（暂定）**：基础防滥用——打洞请求限频、设备黑名单、配额；E2E 加密下后端看不到内容，风控只在资源与滥用层；
- **打洞失败不兜底**：公益后端只服务可打洞的网络；要中继请自建（自建后端默认开中继）。
- **公益后端永不收费、不承诺 SLA**。
- **不收捐赠、不接赞助、不接受收购、不接受外部 PR**。
- **平台**：仅 Windows + Android。iOS/macOS 不做。
- **上游一致性**：GPL 修改部分随 GPLv3；本项目自有部分 AGPL-3.0，README 已声明。

## 4. 当前待定

- tailscale-rs 对 `aarch64-linux-android` 目标的实际支持（M1 验证；不行则回退 libtailscale）；
- 日本 VPS 与域名资源已具备；部署凭据和实例接入在实现完成后按实际可用环境配置；
- 是否建 GitHub 组织（暂保持个人账号 chenming0v0）；
- 辰转星协议的报文格式与版本化（Ornova/spec 的第一份文档）。
