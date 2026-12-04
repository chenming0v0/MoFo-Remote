# 对照组决定记录

## D001：工作隔离和发布（2026-11-29）
- 原分支隔离规则已由 D024 取代：当前四仓使用 dev → main，原对照组分支保留为 poor-dev / poor-main。对照组文件、标签和 Release 继续保留。
- 初始快照标签 snapshot-control2-20261129；初始未提交的 .gitignore/scripts 内容保留。
- 所有应用编译、Rust 编译、打包和需编译的测试放到 GitHub Actions。允许本地 Python 做静态验证、产物校验与任务编排。
- 对照首版标识 v0.1.0-control2.1，以 prerelease 发布，避免替换另一组稳定版或 latest。
- artifacts/ 忽略入库；分别交付 Chenova-Oreach-app、Chenova-Oreach-exe、Chenova-Onexus、Chenova-Ornova；需要额外平台时单列。
- M0/M1 是首版关键路径，M2-M4 未实现部分必须明确记录，不能用占位成功伪装完成。

## 待探索后锁定
协议二进制格式、握手与原语；局域网发现；服务接口契约；依赖版本和云端编译矩阵。

## D002：许可边界
自有代码采用 AGPL-3.0；GPLv3 上游和修改部分继续 GPLv3，组合遵守网络源码提供条款。crate manifest、源码 SPDX、分发 NOTICE/许可证与源码归档必须一致。原文：https://www.gnu.org/licenses/gpl-3.0.en.html#section13 。此前 README 中“将上游 GPL 部分改为 AGPL”的说法已纠正。

## D003：后端接口以 OpenAPI 为单一契约
用户要求 cf-edge 与 Rust 后端共享开放格式 `Chenova-Onexus/openapi.yaml`；不重复维护手写对接文档。先独立规划，再锁定实现所需路径和数据类型，以 CI lint 和运行时响应校验防止漂移。规划中的未来路径不得伪装成已实现。

## D004：协议与安全原语锁定
- UDP 线协议为 ornova/0.1，40 字节 ORNV 报头，最大数据报 1200 字节；控制面 HTTPS JSON 与 RFC 8489 STUN Binding 分开编码。
- 设备长期 Ed25519；每会话临时 X25519；HKDF-SHA256、ChaCha20-Poly1305；双方身份、版本、套件和会话标识纳入签名 transcript，双向独立 key/nonce 与重放窗口。
- 先采用手动邀请 URI / 文件发现，邀请携带短期 admission secret 与对端身份公钥，必须由用户主动交换；后续 mDNS 仅提供未信任候选。不是靠 IP 直接信任设备。
- 可控导入采用 Ed25519 PKCS#8 PEM/DER；导出身份材料只走本地平台安全存储；服务器只收公钥。后端证书 pin 与设备公钥信任分别保存。
- 详细报文以 Ornova/spec/v0.md 为准，采用探索报告 05 的明确字段与时序，不能自行再造另一套。

## D005：首版实现与工具链
- 首次交付完成 M0 工程和可运行 M1 连接预览，必须提供真正握手、加密消息往返、断开和错误处理。M2-M4 媒体与驱动按路线继续列明，禁止把诊断连接宣称为远程桌面。
- Rust 三仓统一 1.100.1、UniFFI 0.33.0；原生库固定 oreach_engine，Android arm64 和 Windows x64。
- 官方 tailscale-rs 当前不支持 Android；不将其列为手机首版已实现能力。进程内 tsnet 仍为后续目标，不改用系统 VPN 冒充。
- 所有实际编译和需编译测试在 GitHub Actions；本机只编排、静态分析、下载和文件校验。

## D006：OpenAPI 首版契约与后端功能一致性
采用07规划：OpenAPI3.1.0、/v0、snake_case、公钥派生device_id、账号/设备分离Bearer token、注册签名challenge、同账号双设备授权、有限mailbox、session批准后交换候选。首版目标为基础与信令21个操作（27草案操作中先排除改密、管理员、punch授权和relay）。实际发布文件只保留通过测试的操作；两个后端运行同一组正/负用例。将注册密码操作和完整管理/relay留在规划草案，不作已实现宣告。密钥握手以Ornova协议为准，OpenAPI只管协调和公钥。

## D007：用户追加最终功能验收与高保真原型
用户明确全部能正常使用才算完成。M0/M1诊断预览仅中间交付，最终需按PLAN完成实际媒体与控制闭环及各项功能验收，不能自行将最终目标降为诊断版。另安排Windows和Android高保真Web预览，优先miuix Compose Wasm且直接复用app/commonMain代码与主题保持一致；原型演示数据标记为演示，不冒充真实远控。

## D008：用户纠正：不自研密码协议，复用成熟传输安全协议
用户明确我们在别人的协议上增加新功能，不应整套重构。此前D004中的自定义H1-H4、transcript、HKDF和AEAD组合被撤销作为发布路线；现稿保留为待替换历史，禁止发布自制安全协议。辰转星只负责业务控制、发现、授权、寻址、连接编排。安全握手、派生、nonce/replay/congestion优先直接复用成熟TLS1.3/QUIC实现，专项代理评估后提交可执行迁移方案。STUN复用标准，Sunshine/Moonlight媒体协议复用上游，不重新造整套。31修复任务中自制握手扩展暂不执行，待标准协议替换任务覆盖。

## D009：用户指定共享界面、线路与账号显示
采用UI-REQUIREMENTS.md：默认深色、miuix卡片/渐变/磨砂、我的设备/远程协助/服务器/我的四导航。线路选择独立于账号展示，按真实登录来源和RTT呈现；身份自动优先官方>自建>TS，可手动指定。原型与两端共享源码，保留未登录和真实能力状态。

## D010：标准传输实施定案
采纳19报告与35任务：Quinn0.11.12/rustls0.23.46的QUIC v1/TLS1.3，标准X.509设备根与叶、默认验证器完成mTLS，TLS后执行一次业务邀请授权。不保留H1–H4/自有HKDF/AEAD/replay回退。统一serde1.0.229/json1.0.154，协议标识ornova/0.2，邀请v1；先协议+引擎，再后端公开证书字段和共享界面配对存储。独占范围见35-execution-scope.md。

## D011：上游媒体接入与单应用入口
采用36报告：Windows被控端随应用分发固定Sunshine源码构建的内部子进程，由Rust管理生命周期与私有配置；用户使用一个Oreach入口。双平台控制端复用同一moonlight-common-c，GameStream配对、媒体、输入与加密沿用上游。Android被控端移植Sunshine服务核心至MediaProjection/MediaCodec/Accessibility平台实现。固定SHA、GPL来源、源码提供与依赖许可按36报告执行。先冻结media-v1合同，再并行角色实现和云端构建；四方向真实画面与输入验收完成后才能发布最终版。

## 用户最新限制：媒体仅云端运行
用户明确禁止在当前设备安装、运行或调试Moonlight/Sunshine，详情CLOUD-ONLY.md。本轮只读进程名快照未发现sunshine/moonlight/oreach进程；未杀其他组或用户进程。活动任务书已追加此限制，未来任务同样必须携带。本机不能作为自托管runner。

## D012：媒体双方续租与独立协调期限
正常远控需要超过初始120秒；新批准media_session每端独立经标准HTTP PUT续租，单端120秒、建议30秒一次，有效期取双方较早值，单次明确批准最多8小时。代数同值重试幂等；关闭、过期、设备撤销不可恢复。协调期限固定批准后120秒，admission仍60秒，不因持续播放重发秘密或打开候选窗口。旧accepted媒体不自动升级为可续租。端侧只有核对当前Session身份/用途/代数后才更新授权期限；主动停止立即本地取消并撤销服务端租约。定义只写OpenAPI，双后端共享场景验证。来源：任务69/报告69，端侧任务72。


## D013：媒体包长使用标准QUIC路径MTU发现
采用任务73：Quinn现有PMTU机制，初始/最小1200、IPv6上限1452，保留黑洞回退；发送查询真实路径容量，禁止自造分片。固定上游实测验收包含ENet默认900及1400/576配置、最高Opus音频包1320。媒体装配在有界探测后容量不足明确返回mtu_unsupported，不宣称可播放。证据：Ornova a4d54b7三平台云端通过，Oreach真实上游包长测量与四项PMTU回归纳入发布门禁。


## D014：自建标准TURN与公开注册表
采纳76：固定webrtc-rs turn/stun/webrtc-util 0.17.3，所有TURN鉴权/nonce/状态机由上游处理。新自建实例默认TURN UDP IPv4；凭据仅绑定明确批准的media_session，实际分配受双方媒体租约、账号/设备状态、配额和主动撤销约束。CF只承担控制与未校验注册表。OpenAPI新增4操作，原23操作合同保持；端侧TURN路径须另外接入并云端验收。

## D015：Tailnet双方媒体批准
采纳79：实际tsnet源地址与netmap stable peer绑定，两端明确批准media_session；10秒保活、40秒双向期限及8小时上限，可撤销一次性Rust owner携带真实lease/binding。媒体协议复用Sunshine/Moonlight，安全传输依赖现有WireGuard/tsnet；不得将同Tailnet身份自动视为媒体授权。平台与共享UI需消费新异步批准入口，10项真实云端用例门禁独立保留。

## D016：云端临时音频环境评估
81使用官方VB-CABLE Pack46和固定NAudio进行独立GitHub托管VM临时回录评估，验证官方签名与真实端点/nonce音调。驱动不纳入产品，不修改信任根或安全设置。持续CI使用须落实其许可，初次评估不扩展为无限部署；安装弹框/重启按真实结果失败，不当成功。产品声音仍需Sunshine/Moonlight完整链路验证。

## D017：GitHub托管Windows回录探针的麦克风隐私策略（已废弃）
记录在 issue #7。run 46285424185 证明在 `windows-2022` 上临时设置 `LetAppsAccessMicrophone_ForceAllowUnsigned=1` 后，VB-CABLE Capture 端点的 `IAudioClient::Initialize` 仍返回 `E_ACCESSDENIED`。微软桌面应用隐私策略文档标注适用于 Windows 11 24H2 及更新版本；当前 `windows-2022` runner 为 Windows Server 2022，因此该策略不适合作为此环境的修复。实现已移除此注册表写入，issue #7 关闭并由 D018 取代。依据：[Microsoft 桌面应用隐私策略](https://learn.microsoft.com/en-us/windows/client-management/manage-desktop-app-privacy-access)。

## D018：Windows音频验收复用产品WASAPI输出回环
记录在 issue #8。Sunshine Windows host 在 `engine/host/windows/src/audio.rs` 以 `AUDCLNT_STREAMFLAGS_LOOPBACK` 初始化默认 Render 端点。云端验收因此在 `CABLE Input` 播放nonce音调，并使用同一Render端点的 `WasapiLoopbackCapture` 回录；它验证与产品一致的系统输出采集API和真实PCM样本，不依赖VB-CABLE Capture端点或麦克风隐私授权。原双声道频率、幅度、纯度、时长、静音间隔和nonce分析门槛保持不变。云端真实回录通过前不宣称音频环境验收成功。

## D019：按 profile 加密留存并默认遮蔽账号密码
用户最新明确要求“我的”显示当前展示来源的用户名和密码，覆盖 Oreach Issue #4 早先“只用于单次登录、不持久化”的规则。官方与每个自建 profile 的密码仅在 `/v0/auth/login` 响应、Bearer 类型、过期时间和账号身份全部校验成功后，按 `profile-<id>-password` 写入现有加密 `SecretStore`；不写 profile JSON、普通设置、共享账号状态或诊断输出。Android 沿用 Android Keystore AES-GCM，Windows 沿用当前用户 DPAPI，不增加算法或平台存储实现。Tailscale 仅展示实际身份名，不读取服务器密码。密码仅在用户主动点击后读取，“我的”默认遮蔽；隐藏、离开页面、展示身份切换、登录/注销/移除或信任变更时清除页面内存中的显示值。注销、移除 profile、修改服务器地址或证书/指纹时清理对应 profile 的密码与令牌，不影响其它 profile。决议同步到 Oreach Issue #4。

## D020：官方控制面域名与独立部署边界
记录于 Chenova-Onexus Issue #1。官方账号/设备/信令控制面部署在 `https://p2p.chenl.ing`，OpenAPI `/v0` 为客户端唯一接口契约；Android 与 Windows 正式包在没有用户自定义 `OREACH_OFFICIAL_ORIGIN` 时默认使用该 HTTPS origin，自建 origin 仍可覆盖。配置官方地址不创建账号、不自动登录；无已验证会话时“我的”继续显示未登录。CF Worker 只承担 HTTPS 控制面，不承载原始 UDP、TURN 或 Sunshine/Moonlight 音视频。现有 `openaikey` 服务保持独立；辰林说明 Cloudflare 中名为 `work` 的 Worker 由其本人删除，这一账户变更与本次 `p2p.chenl.ing` 官方控制面部署无关。首次注册策略、CF真实部署与套餐容量以专用部署任务的实际核验为准；未实测前不宣称官方账号链路已上线。

## D021：采用已通过全平台门禁的 Ornova 依赖提交
Ornova `dev2` 固定到 `b48125bf327183d352675bf034823ddd6eb9312f`；GitHub-hosted runs `46384486049`、`46384477850` attempt 1 的 Linux、Windows、Android arm64、真实 TURN relay、锁文件和最终 gate 全部成功。Onexus 与 Oreach 使用完整不可变 SHA，后续 Cargo.lock 仅接受对应 GitHub-hosted lock-refresh artifact 审核后回填。来源更新及 CF 官方健康/能力/OpenAPI 实测进度记于 Chenova-Onexus Issue #1；固定来源集成报告见 `control2/reports/178-onexus-ornova-pin.md` 与 `179-oreach-ornova-pin.md`。

## D022：控制面引导与数据面打洞分离
辰林确认采用「CF 只做引导、自建服务器执行真实打洞」的拓扑。该拓扑与 PLAN 第 2 节既有结论及 D014、D020 一致，本条将其固化为不可回退的实现边界：

1. cf-edge（官方 `https://p2p.chenl.ing`）只承担 HTTPS 控制面：账号、设备、会话批准、候选交换（`/v0/sessions/{session_id}/candidates`）与 punch 票据签发（`/v0/sessions/{session_id}/punch_grants`）。它不接收、不转发任何 UDP，也不代理 STUN、TURN 或媒体流量。
2. 真实打洞由独立自建 UDP 服务完成。端侧取得 `PunchGrant` 后直接向其中的 `udp_endpoints` 执行 Ornova UDP 探测与打洞；票据 30 秒有效、`relay_allowed` 恒为 false，且只授权本设备、本会话与指定 probe 公钥。
3. 能力声明必须与实现一致。cf-edge 在 `/v0/capabilities` 上保持 `features.punch=false`、`features.relay=false`，官方部署当前 `stun_endpoints=[]`；配置普通 STUN 时仍可返回独立的普通端点列表。`/v0/sessions/{session_id}/relay_allocations` 返回 422 `RELAY_UNAVAILABLE`。任务229已实现并验证 HTTP `punch_grants` 签票及自建 UDP 验票；Oreach/Ornova 携票客户端接入并通过验收前，完整打洞能力保持关闭。
4. 自建 all-in-one（Rust 单二进制）在同一进程内同时提供控制面、打洞与可选标准 TURN 中继（D014），对外仍只暴露与 cf-edge 对齐的 OpenAPI。
5. 打洞失败不自动降级到中继；需要中继的用户使用自建后端，自建后端默认开启中继。
6. 本条不新增 HTTP 端点。`openapi.planned.yaml` 已声明原始 UDP、STUN 报文、打洞、握手、媒体与 relay 转发不属于 HTTP OpenAPI，此处只固定职责划分。

来源：辰林 2026-12-01 确认。

## D023：punch 票据格式 v1
cf-edge 的 `issue_punch_grant` 只签发短效授权令牌，不承载任何加密材料；客户端在同一 UDP socket 向验票服务发送含票据 USERNAME、padding、FINGERPRINT 的标准 STUN Binding Request，校验响应后进入既有 Ornova QUIC/TLS 流程。客户端接入仍待完成。格式固定为：

```text
ticket = "p1." + b64url(canonical_payload) + "." + b64url(HMAC-SHA256(secret, "onexus/punch/v1\0" + canonical_payload))
payload = {"v":1,"sid","dev","peer","probe","exp","eps"}
```

`canonical_payload` 为键排序、无空格的 JSON 文本，签名输入取其 UTF-8 字节。`secret` 来自 `PUNCH_TICKET_SECRET`（base64url，解码后至少 32 字节），由 cf-edge 与自建打洞服务共享；打洞服务离线验票，CF 不接收也不转发任何 UDP。`exp` 取 `min(下一个 30 秒窗口边界, session.expires_at, admission_expires_at)`，同一窗口内相同 `probe_public_key` 的重试产生逐字节相同的票据，因此无需幂等表。`relay_allowed` 恒为 `false`。

打洞服务端点来自 `PUNCH_UDP_ENDPOINTS`（JSON 数组）或独立 KV `public.punch_endpoints`；`public.stun_endpoints` 仅供普通 STUN 发现，不能作为验票服务回退。无可用验票端点或密钥缺失时返回 `503 PUNCH_UNAVAILABLE`，`features.punch` 保持 `false`。此配置按任务229的实现及云端验证更新。该格式只使用标准 HMAC-SHA256，属于授权令牌而非新的加密协议。

## D024：四仓分支改名与恢复点（2026-12-01）

辰林已授权四仓以当前实现继续开发、提交、推送和组织子代理。我们的 dev2 / main2 已改名为 dev / main；原对照组 dev / main 保留为 poor-dev / poor-main，不删除或覆盖其提交、标签、Release 和历史 PR。main 是四仓默认分支，继续只通过同仓 dev → main PR 合并。

本轮 GitHub API 已逐仓复核 main 保护：strict、必需 branch-policy、enforce_admins=true，禁止 force push 和删除。四仓 archive-poor-dev-20261201 / archive-poor-main-20261201 保留；snapshot-pre-moonlight-decoder-20261201 已全部推送，包含接手前未提交工作快照。

Onexus punch WIP 保存为 75c9931，主仓 D022/D023 和任务 180/181 保存为 7269405。Oreach 未提交 UI 原样保留，后续修改须先完成原型对照并基于现有实现补齐。所有编译、应用运行、媒体和设备验收仍严格遵守 CLOUD-ONLY.md。

## D025：高保真原型与上游视频解码（2026-12-01）

辰林指定 C:/Users/HEI/Desktop/MoFo-Remote(3) 为 UI 高保真基准，目标为逐页、逐状态、逐交互完整还原。现有 UI 已有大量实现，先以任务 227 建立差异清单，再补缺口；原型演示数据须接到实际应用状态，真实功能与云端视觉证据分别核验。

Android / Windows 视频解码直接移植固定 Moonlight 上游源码，原文件逐字节保留，仅编写必要接口适配；冻结媒体 sink ABI 和 engine/media-client 不变，不保留自研 SPS/VUI 修改、解码状态机或人为 120fps 上限。120fps 能力必须以真实解码与呈现证据判断。任务 225/226 分别负责两端，构建和媒体运行仅 GitHub-hosted。

每个子代理先读取持久化任务书，任务、范围、源码参考、验证要求与报告路径写入 control2/tasks/；上下文压缩后重读，不以聊天里的临时命令替代任务书。
