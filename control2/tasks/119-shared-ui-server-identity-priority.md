# 任务 119：共享 UI 服务器线路与登录身份优先级

## 目标

接手并核对 UU 远控式导航与共享 UI：默认深色；设备/远程协助/服务器/我的四个主入口语义清楚；服务器页能管理自建服务器并选择官方、自建、Tailscale 线路，显示可用延迟/不可用状态；无任何登录时“我的”显示未登录。账号展示默认优先级是官方账号 > 用户服务器账号 > Tailscale 名称，用户可以自选展示来源。Android 与 Windows 继续共用 `app/src/commonMain`，不得做成两套视觉。

## 工作根与先读

`C:/Users/HEI/Desktop/MoFo-Remote(2)`，Oreach `dev2`。先读 `control2/UI-REQUIREMENTS.md`、`control2/DECISIONS.md`、`control2/IMPLEMENTATION-CONTRACT.md`、当前 `app/src/commonMain/**` 与 `commonTest/**`、最近共享 UI/Tailscale 任务报告以及 `git status`。确认 root preview 从哪些 commonMain 源码取样。先按 AGENTS 约束在本任务记录方案并核对当前代码逻辑；检查目标文件是否有 CRLF，保留已有换行风格。

## 独占写入范围

- `Chenova-Oreach/app/src/commonMain/**`
- `Chenova-Oreach/app/src/commonTest/**`
- 本任务和 `control2/reports/119-shared-ui-server-identity-priority.md`

不得修改 Android/Windows 平台实现、FFI、Engine、API/OpenAPI、media workflows、根仓 design-preview、其它子仓或他人文件；不提交/推送，不派生代理，不询问用户。

## 实施与验收

1. 先对照当前 UI 状态模型和 EnginePort 调用确认哪些能力已实际接线；列出差距后只实现缺失部分，不重复造一套新的身份/线路存储。
2. 线路来源采用现有后端、用户自建配置和 Tailscale 状态；延迟必须来自现有真实测量结果，未测量显示“未测量”，不得伪造毫秒数。未登录/未配置状态要明确；登录切换不得串用不同服务器 token。
3. “我的”默认身份优先级按官方 > 用户服务器 > TS；设置中可显式选择展示来源，注销某一来源时不能清除其他来源的登录状态。密码只经现有安全存储读取；界面默认遮蔽秘密并提供明确显示控制，不写入日志、测试快照或普通偏好。
4. 对四导航、默认未登录、三种来源优先级、手动偏好覆盖、注销隔离和延迟未测量状态补充有意义的 commonTest。不要为了测试改弱既有场景。视觉沿用已选深色磨砂/渐变卡片语言与 Miuix/UU 信息层次，不新增不必要依赖，不把大量逻辑堆进单文件。
5. 只运行契约允许的静态 Kotlin 源检查及不涉及平台构建的轻量验证；本机禁止 Gradle、Kotlin/Compose 构建、浏览器、应用、Android、媒体、Sunshine/Moonlight、模拟器或驱动。所有实际编译与双平台预览在 GitHub-hosted workflow 完成。
6. 最终报告列出精确文件、身份状态转换表、测试/静态结果和 hosted 重验命令；若发现需要改变既定协议/API或安全策略的重大决定，先记录在 Markdown 并给主代理具体 Issue 草案，不自行改动跨仓合同。

## 实施方案（119，2026-11-29）

1. 保留现有 `AccountStore`、`ProfileRepository`、`IdentitySelection`、`RouteSelection`、`LatencySample` 和 `EnginePort` 作为唯一状态/能力入口；先核对页面是否消费这些状态，禁止新增第二套身份、线路或凭据存储。
2. 以 `AccountState.displayIdentity` 的真实身份集合实现“我的”展示：官方 > 自建 > Tailscale，同来源按最近成功登录；手动置顶只接受仍有效的身份，退出/失效后清除置顶并回到自动选择；各 profile token 继续使用隔离 key，密码不进入 UI 状态、普通偏好、日志或测试快照。
3. 以 `ConnectionStore` 的真实 `discoverRoutes` 响应为线路来源；线路卡只展示已有后端/引擎/tsnet 能力，未测量显示“待测速”，失败显示“不可达”，不补演示毫秒数。选择线路必须沿现有 `connect` payload 进入引擎；会话期间选择只影响下一次连接。
4. 只补共用 `commonMain` 的实际缺口和 `commonTest` 的状态回归：四导航语义、无登录、三来源优先级、手动覆盖与注销隔离、延迟状态、按目标设备隔离旧 RTT，以及服务器 profile 的凭据隔离。优先小模块化改动，不改平台实现、API、FFI、引擎、预览或媒体工作流。
5. 只做静态 Kotlin/文本检查、换行检查和可独立运行的轻量逻辑复现；不在本机运行 Gradle、Kotlin/Compose、浏览器、应用、Android、媒体、Sunshine/Moonlight、模拟器或驱动。编译与双端行为留给 hosted CI。

### 状态核对结论

- 已接线并保留：固定四导航和深色默认、服务器多 profile、凭据按 `profile-<id>` 隔离、真实后端登录/验证、官方 > 自建 > Tailscale 及置顶身份、逐 profile 注销、真实引擎 `routes` 查询和选线拨号、服务器/设备区分的延迟及过期清理。
- 本次确认的实际缺口：线路选择卡目前只在“远程协助”页出现，服务器页没有同一可点击线路入口；既有 commonTest 缺少从 `AccountState.displayIdentity` 验证三来源优先级/手动覆盖的集成断言，以及无延迟样本时明确显示待测速的断言。
- 修改限定为在服务器页复用同一个 `RouteCard`，并补上述状态测试。根仓 `design-preview/build.gradle.kts` 将生产 `app/src/commonMain/kotlin` 作为源码目录，`shared-ui-contract.json` 记录源码摘要；本任务不得改根预览，后续预览 CI 前须由其 owner 同步合同。
- 执行结果与云端待验：见 `control2/reports/119-shared-ui-server-identity-priority.md`。

## 务实原则

只修现实使用中会出现的状态错误、身份错显、线路不可用和测试回归；不增加脱离当前后端能力的假登录、假延迟或空壳按钮。
