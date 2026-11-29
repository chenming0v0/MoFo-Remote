# 全产品功能验收清单

对照PLAN和用户“全部正常使用”要求。仅真实证据能升级状态，诊断、编译、模拟UI各自只证明对应部分。当前没有最终Release。

| 功能 | 当前证据 | 剩余动作 |
|---|---|---|
| 分支隔离与回退 | 四仓快照已推、main2保护、草稿PR | 最终dev2→main2、审核SHA发布 |
| 标准QUIC/TLS1.3 | Ornova f1ba4df三平台CI全绿 | 最终main2重验与依赖SHA冻结 |
| OpenAPI、CF/Rust控制面 | 8629e79两套全部CI通过，明确media_session grant | 69续期合同、部署实测 |
| 注册→审批→候选→安全连接 | 46247520464两HTTPS、两真实Engine诊断闭环通过 | 65媒体授权控制帧新测试待云端 |
| 局域网/手动邀请与TOFU | 标准传输与诊断测试通过 | 平台媒体入口与真实两机体验 |
| STUN/受限NAT | 同socket标准实现、失败明确返回 | 可控公网NAT实测 |
| 内置TS登录/六通道 | 官方tsnet云端构建；46253245668 Tailnet 5项含FIN全过 | TS独立媒体批准及长期租约 |
| QUIC六通道 | 同run 7项全过，撤销/冲突/MTU/回压/会话隔离 | 上层媒体四方向验收 |
| 默认深色、四导航、磨砂渐变 | 共享61 UI源码与76状态测试通过 | 70真实双视口视觉交互；两平台显示 |
| 账号优先级与线路/延迟 | 61接真实DTO/route_id与登录隔离 | 71媒体grant选线和平台配置 |
| Windows host/client | Sunshine受控子进程、Moonlight公共客户端/FFmpeg/SDL源码已提交 | 68原生构建；66正式窗口；真实画面/音频/输入 |
| Android client | Moonlight/MediaCodec/Surface源码 | 67系统权限/入口；68NDK；云端AVD/arm64 |
| Android host | Sunshine协议核心移植与MediaProjection/编码/输入适配源码 | 67/68装配构建、系统授权与媒体；API34+当前仅观看 |
| 媒体授权/生命周期 | 65源码已提交94520f7；一次批准、唯一读者、撤销/到期 | 云端运行及66/67实际平台stop/join |
| 长期远控 | 现授权120秒，到期关闭 | 69明确续期合同及端侧消费 |
| Windows↔Windows、Windows↔Android、Android↔Android | 尚无四方向真实媒体证据 | 各方向30秒首帧/画面/声音/输入/重连/1%丢包 |
| 高保真共源原型 | Wasm能编译；旧17项3过14败，64已按trace修复 | 70适配61后双尺寸完整重验与截图 |
| Windows安装包 | WiX长许可路径已修并通过该阶段；新LGHT0311代码页失败 | 等66交回后修安装器description并云端验收 |
| Android发行包 | 旧签名流水线已有；最新媒体Java接线触发Kotlin失败 | 67修复、16KB/API24/37、原生库完整打包 |
| 手机副屏 | PLAN路线尚未实现 | 虚拟显示驱动/签名与真实扩展屏云端验证 |
| 自建中继与注册表 | 当前capability=false | 成熟标准中继、独立授权配额、默认启用与注册表 |
| TUI/WebUI部署 | 服务/CLI/WebUI可构建，两后端合同通过 | 真实安装、证书/管理与CF部署；资源接口尚未接入 |
| Release与四组归档 | 13workflow固定门禁、18资产角色与50回归 | 补媒体/原型/TS/驱动角色；全绿main2发布和二次hash |

所有应用、网络和媒体运行只GitHub云端。原始ZIP、日志、源码、许可证与run/attempt均保留。下载后也不在用户电脑启动APK/EXE。
