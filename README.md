# MoFo-Remote

> 单应用、双角色（控制端 + 被控端）的开源远程控制软件。
> 基于成熟协议扩展设备发现、连接授权和线路管理，媒体链复用 Moonlight / Sunshine。
> **永久免费，永不商业化，永不接受收购。**

---

## 为什么做这个

因为市面上的远程软件，把一件本来极简单的事——「让一个人在一秒内连上自己的电脑」——做成了付费墙、会员等级、帧率阉割和故意卡顿。

因为运营商联手不给普通人公网 IP、不给 IPv6，把千家万户关在 NAT 后面，再把「穿透」变成一门生意。

垄断者制造了这个人造空缺，我们把它填上。

本项目以 **AGPL-3.0** 协议开源。它是慈善，不是生意：

- 提供公益后端（部署在日本）。它不保证 SLA，可能很卡，但**永远不会收费**；
- 不接受捐赠、不接受赞助、不接受任何形式的变现。作者不会从这里收到一分钱；
- 本项目永远不会被收购。

MoFo 这个名字的由来，懂的人自然懂——献给那些把「远程」做成生意的人。

> 对照组开发状态：`dev → main` 正在实现并验证下列目标。

## 项目组成

本仓库通过 Git 子模块管理五个独立的开源项目，均遵循 AGPL 承诺。

### Chenova-Oreach · 辰夕易达（主应用）
你直接使用的部分：**Windows exe 与 Android app 二合一**。单应用同时是控制端与被控端——缝合 Moonlight（客户端流媒体/解码/输入）与 Sunshine（主机采集/编码）二次修改，UI 全部使用 miuix 构建。支持 Windows ↔ Windows、Windows ↔ Android、Android ↔ Android，以及手机作副屏。

### Chenova-Onexus · 辰·枢纽（后端）
Rust 编写的协调后端，**自带一键部署 TUI**。负责信令注册、打洞判定，自建部署时默认开启中继。使用方式：装上软件 → 打开 TUI → 粘贴命令回车 → 复制两项凭证回填客户端，即可走你自己的服务器。

### Chenova-Ornova · 辰转星（协议）
`Oreach` 与 `Onexus` 共同依赖 `Ornova`。它基于标准 STUN、QUIC v1 / TLS 1.3 实现寻址、授权和加密业务通路，复用 Quinn / rustls，不自行设计密码握手。

### [Chenova-Installer](https://github.com/chenming0v0/Chenova-Installer) · Windows 原生安装器

使用 WiX Burn 和 .NET 8 WPF 将 Oreach 的 Windows 便携目录打包为安装程序，支持为当前用户或所有用户安装。客户端构建时调用固定版本的安装器，超仓的子模块指向同一版本。

### [Chenova-Prototype](https://github.com/chenming0v0/Chenova-Prototype) · HTML 交互原型

直接打开 `Chenova-Prototype/index.html` 即可离线评审手机和 Windows 界面。评审面板还提供下载中心、安装程序、简版向导和图标预览。已有超仓检出可单独拉取原型。

```sh
git submodule update --init -- Chenova-Prototype
```

需要查看客户端实际界面代码编译出的站点时，请使用 [Compose 共源预览](design-preview/README.md)。

## 云端测试和构建

在对应仓库选择 `dev`，进入一次运行后可从页面底部的 Artifacts 下载产物。测试和发行构建独立运行。向相应子仓库推送 `v*` 标签，会在该仓库生成发行文件。

| 仓库 | 01 · 自动化测试 | 02 · 构建产物 |
| --- | --- | --- |
| 总仓 | [工作区与双端界面](https://github.com/chenming0v0/MoFo-Remote/actions/workflows/ci.yml) | 手动选择快速预览 |
| 客户端 | [界面、引擎、串流和隧道](https://github.com/chenming0v0/Chenova-Oreach/actions/workflows/ci.yml) | [Android 签名包、Windows 便携包与安装器、截图包](https://github.com/chenming0v0/Chenova-Oreach/actions/workflows/build.yml) |
| 后端 | [服务端、部署和网络](https://github.com/chenming0v0/Chenova-Onexus/actions/workflows/ci.yml) | [Linux、Windows 和 Docker 离线镜像](https://github.com/chenming0v0/Chenova-Onexus/actions/workflows/build.yml) |
| 协议 | [协议互通与手动 TURN](https://github.com/chenming0v0/Chenova-Ornova/actions/workflows/ci.yml) | [三平台协议库、诊断工具和离线源码](https://github.com/chenming0v0/Chenova-Ornova/actions/workflows/build.yml) |
| 安装项目 | 手动生成安装器界面对照图 | [用已发布的便携包制作安装器](https://github.com/chenming0v0/Chenova-Installer/actions/workflows/build.yml) |

总仓只在 `dev` 的子模块指针、`.gitmodules` 或工作流变动时检出工作区。子仓在 `dev` 运行日常测试，合入 `main` 时只核对来源分支。手动选择[快速预览](design-preview/README.md)可直接下载站点。

对比 Android 界面时，在客户端构建中选择“截图包”或“全部”，下载 x86_64 调试 APK，按[本机 Docker 截图说明](scripts/android_screenshots/README.md)采集横竖屏原图。安装器截图在独立安装项目中手动生成。

## 远程协助架构

A 发起协助，B 提供被控设备。两人分别登录同一个主账号服务，只有 A 需要预先配置自建线路。主账号服务和线路服务器可以部署在不同机器上。

| 角色 | 职责 | 持有的状态 |
|---|---|---|
| 主账号服务（Onexus） | 验证账号和设备，定位 B，签发远控授权，通过设备邮箱交换连接资料，管理续租和撤销 | 账号、登记设备、参与设备及会话期限 |
| 两端 Oreach | B 在已开启被控的设备上显示设备验证码，A 输入对方账号和验证码。双方验证设备身份，建立媒体连接 | 各自的登录身份。本次会话独立持有线路地址、短期许可和连接实例 |
| A 的线路服务器 | 为本次协助提供公网地址探测；直连失败时按各端的临时许可转发加密流量 | A 的线路配置、当前会话的资源和使用限额 |
| Ornova | 在两端处理地址候选、设备公钥校验、QUIC/TLS 和传输授权 | 当前连接的对端身份和加密上下文 |

```mermaid
flowchart LR
    A[发起端 A] <-->|身份、授权、信令| C[主账号服务]
    B[被控端 B] <-->|身份、授权、信令| C
    A <-->|申请本次线路| R[A 的线路服务器]
    B <-->|临时许可、地址探测或中继| R
    A <-->|直连时的加密媒体和输入| B
```

同账号设备凭已登录身份控制。跨账号协助使用 **B 的账号和 B 当前设备的限时验证码**。主服务将授权固定到 A、B 两台设备以及本次会话。A 的线路只承担地址探测或加密中继，B 的远控端独立校验会话权限和对端公钥。Android 的录屏与输入使用设备已有的系统授权。

### 一次协助如何建立和结束

1. B 在已经开启被控的设备上点「生成本机协助验证码」，把自己的主账号名和十位验证码交给 A。验证码最多有效 120 秒，受本机监听窗口限制。重新生成会让上一枚失效。主服务在创建会话的同一事务中消费验证码，重试同一请求返回原会话。
2. A 选择 B 所在的主账号服务，再选择本次传输线路。两端登记的 Ed25519 公钥决定设备身份。B 还会检查这次兑换是否对应本机刚签发的邀请。流程沿用已有录屏、输入和媒体权限。
3. 选自建线路时，主服务把会话、A 的设备、B 的公钥、线路实例和截止时间签入许可。A 用自己在线路实例的设备令牌申请资源，主服务把本次临时线路信息转给 B。直连时双方使用 A 的 STUN 观察公网地址，交换候选并建立 Ornova QUIC/TLS。画面和输入随后直接在两端之间传输。
4. 直连失败时，任一端可通过主服务请求回退。两端共用新的握手上下文，各自用设备私钥签名不同的线路挑战并领取 TURN 凭据。线路只允许同次协助的两端分配相互转发。自建 TURN 需要公网 IPv4，以及映射到服务进程的 UDP 监听端口和分配端口范围。
5. 选「临时 Tailscale」时，两端使用独立的内存身份。B 只接受本次 A 的临时公钥，A 通过主服务取得 B 的 Tailcat 地址。Tailcat 经 DERP 建立初始通道，网络允许时升级为直连。至多 1232 字节的 QUIC 包走隧道 UDP，更大的包经同一隧道中的长度分帧 TCP 传递。原有长期 Tailnet 设备继续使用各自登录的 tsnet 身份。
6. 双方约每 20 秒向主服务续租。会话期限取双方已确认的较早期限，绝对上限 8 小时。正常断开时客户端关闭媒体和隧道，A 撤销自建线路。进程退出或设备失联时，最后确认的短期租约限制访问时间。B 的应用不保存 A 的服务器档案、线路令牌或临时 TS 身份，重启后再次协助需要新验证码。

### 可行条件与验证情况

主账号服务在建立会话和续租时都需要可达。A 的线路账号授权使用自己的带宽，B 的设备邀请授权本次控制。线路签名固定签发者与目标实例，B 通过设备公钥和主服务授权独立验证对端。两种权限有不同的签发方和有效期。

| 路径 | 已验证的行为 |
|---|---|
| 主账号与自建线路分开 | 两套 Rust HTTPS 实例、两个账号、只有 A 在线路实例登记。覆盖一次性兑换、重复请求、双方各领凭据、并发回退与撤销。 |
| 自建直连和 TURN 回退 | 两个 Windows Oreach 引擎建立跨账号 QUIC 连接。屏蔽直连候选并将测试 TURN 监听映射到回环后，引擎自动回退，在超过初始 120 秒租约后仍能双向传输。真实 TURN 客户端验证了 1452 字节边界和撤销断流。 |
| 临时 Tailscale | 本地独立 DERP/STUN 验证了双向传输、1232 字节分界及句柄释放。双引擎通过本地 DERP 建立媒体授权，结束后没有创建持久 TS 身份目录。本轮公共 DERP 连接超时。 |
| 硬件远控 | 上述集成验证使用测试媒体适配器。跨公网 Windows／Android 的真实首帧、系统输入与不同 NAT 下的连接成功率仍待实机测量。 |

接口、字段和限额见仓库根目录的 `openapi.yaml`。

### 后端版本与恢复

官方与自建账号服务均使用 Rust Onexus。原 Cloudflare Workers 版本及对应部署工具保存在 [Onexus 的 bak 分支](https://github.com/chenming0v0/Chenova-Onexus/tree/bak/cf-edge)。要恢复配套客户端、协议与接口契约，可以在另一台机器执行以下命令。

```sh
git clone --branch bak --recurse-submodules https://github.com/chenming0v0/MoFo-Remote.git MoFo-Remote-workers
```

Rust 支持本地 SQLite，也可按 Docker 部署配置使用 D1 保存长期数据。账号请求、设备心跳和会话协调由 Rust 进程处理。

## 功能目标

- Windows ↔ Windows、Windows ↔ Android、Android ↔ Android 远程控制；
- 将手机作为电脑的副屏；
- 目标：凡同类商业产品具备的能力，都在缝合与自研的路线上逐步补齐。

## 技术构成

- 流媒体与采集：基于 **Moonlight**（客户端）与 **Sunshine**（被控端）二次修改；
- 网络：**辰转星**负责设备发现、授权、STUN 与连接编排；安全传输复用 QUIC / TLS 1.3，媒体协议保留 Moonlight / Sunshine 上游实现；
- 自有设备可通过已登录的 Tailnet 或主服务直连。跨账号协助支持 A 的自建 STUN/TURN 和会话内的临时 Tailscale。公益主服务只提供直连协调。
- 后端：Rust 编写。自部署后端默认开启中继（公益后端不提供中继）。部署工具是一个 TUI：装上软件 → 粘贴命令 → 回车 → 复制两项凭证回填客户端，即可使用你自己的服务器；
- 社区中继注册表：Rust 后端通过只读 API 发布部署方配置的中继目录。**我们不做任何校验。** 你的数据会经过别人的服务器——即使加密，也无法防范魔改客户端。请只使用你完全信任的后端；
- UI：Kotlin 跨平台，**Compose Multiplatform** + 小米开源组件库 **miuix** 构建。

## 平台

- Windows（优先）
- Android
- iOS / macOS 不在计划内。

## 许可与致谢

我们保留全部上游出处与版权声明，向前人的工作致敬：

- [Moonlight](https://github.com/moonlight-stream) — GPLv3
- [Sunshine](https://github.com/LizardByte/Sunshine) — GPLv3
- [miuix](https://github.com/miuix-kotlin-multiplatform/miuix)

本项目自有代码以 AGPL-3.0 发布；上游 GPLv3 代码及其修改继续保留 GPLv3。依 GPLv3 / AGPLv3 第 13 条组合分发时，组合程序遵守 AGPLv3 的网络源码提供要求，并保留各部分原有许可与版权声明。

## 参与方式

- 欢迎任意 fork；
- 本项目**不接受外部 PR**。若你的改动确有价值，可以联系作者——作者是否回复，不作承诺。

## 立场

- 反对付费墙，反对帧率阉割，反对把基础设施垄断成生意；
- 反对运营商对公网 IP 与 IPv6 的垄断性收紧；
- 打不穿就自己造路。

**为人民服务。**
