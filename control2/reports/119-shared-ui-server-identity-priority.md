# 119：共享 UI 服务器线路与登录身份优先级

## 执行结果

核对并补齐 Oreach `dev2` 共享界面。Android、Windows 与根目录 Web 预览继续复用 `app/src/commonMain` 的同一套页面和状态；本次没有新增身份/线路存储，没有修改平台实现、Engine、FFI、API、媒体或预览仓库文件。

服务器页现在通过同一个 `RouteCard` 展示与“远程协助”相同的线路选择界面。列表仍由 `ConnectionStore` 对真实引擎 route discovery 的结果驱动；未登录、未注册、未发现、过期及不可达路径按现有原因展示。只有真实可用路径可选，连接仍把已选 opaque route ID 传给引擎；活动会话中的改选只影响下次连接。服务器/设备延迟继续使用实际 `LatencySample`，未测量显示“待测速”，失败显示“不可达”。没有展示演示毫秒数。

## 身份状态转换

| 当前有效身份 | “我的”自动展示 | 手动置顶 | 单来源注销/失效 |
|---|---|---|---|
| 无有效身份 | 未登录 | 无可置顶项 | 继续显示未登录 |
| 官方、自建、Tailscale 都有效 | 官方；同来源按最近成功登录 | 展示所选有效身份 | 只清除对应来源并回到剩余来源优先级 |
| 无官方但有自建和 Tailscale | 最近成功登录的自建身份 | 展示所选有效身份 | 保留其他服务器 profile 与 Tailscale 状态 |
| 只有 Tailscale 有效 | 实际 Tailscale 身份名 | 展示 Tailscale 身份 | Tailscale 失效后清除其置顶并自动回退 |
| 置顶身份过期或退出 | 自动优先级中的下一有效身份；无其他项则未登录 | 失效置顶自动清除，不在重新登录后暗中恢复 | 其他来源登录不受影响 |

账号展示与连接线路选择相互独立。profile 令牌沿用安全 `SecretStore` 的 `profile-<id>` key；登录密码只在一次登录请求期间存在，身份 UI 不显示密码、token、TUI 私钥或邀请码。

## 源码改动

| 文件 | 内容 |
|---|---|
| `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/App.kt` | 在服务器页复用现有 `RouteCard`，保持线路状态、选线操作和远程协助页一致 |
| `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/IdentitySelectionTest.kt` | 新增 `AccountState.displayIdentity` 综合回归：未登录、三来源优先级、有效手动覆盖、置顶过期回退 |
| `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/LatencyTest.kt` | 增加无测量样本必须显示“待测速”且不出现 `0 ms` 的断言 |

沿用已有测试覆盖：固定四导航（`PreferencesAndLibraryTest.navigationHasTheRequiredOrder`）、默认深色、同来源最近登录、无效身份过滤、手动置顶生命周期、profile token/设备隔离、单 profile 注销保留其他账号、真实 route discovery 与选线拨号、过期/不可用线路阻断、切换目标/会话清除旧 RTT。没有重复实现已有覆盖。

## 检查结果与云端待验

- 限定路径 `git diff --check` 通过。
- 3 个 Kotlin 改动文件 UTF-8、LF、无 BOM、无 CR、无行尾空格并有末尾换行；静态结构检查确认同一 `RouteCard` 用于服务器与协助页，以及新增身份/延迟断言存在。
- 按任务要求，没有运行本机 Gradle、Kotlin/Compose、浏览器、应用、Android、媒体、Sunshine/Moonlight、模拟器或驱动；commonTest 与双平台编译尚未执行。
- Oreach hosted 测试入口为 `gh workflow run shared-ui-control2.yml --ref dev2`，它执行 `:app:desktopTest`。需要在包含本次改动的同一源码 SHA 上，由集成方运行共享 UI CI，并让 Android、Windows 与 Web 预览的既有云端构建/截图门禁验证。
- 根仓 `design-preview/build.gradle.kts` 直接编译全部 Oreach `commonMain`，当前 `design-preview/shared-ui-contract.json` 中 `App.kt` 的摘要未包含本次服务器页入口。因此预览 owner 必须在下一次预览云构建前同步该源码合同；本任务按独占边界未修改根仓预览文件。
- 任务工作树中已有多项其他代理改动，本轮仅编辑上述三个 Oreach commonMain/commonTest 文件和 119 任务/报告；未提交、未推送、未发 Issue，也未联系他人。
