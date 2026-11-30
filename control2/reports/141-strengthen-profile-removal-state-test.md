# 任务141：补强 profile 移除失败测试状态前置与映射断言

## 结果

`AccountPasswordTest` 新增了一条真实 `AccountStore` timeout 移除回归。测试通过有效 `LocalDevice` 和 `EnginePort` fake 走正常双 profile 登录、注册、状态读取、设备列表及会话列表流程，构造 A、B 两个 profile 各自非空的 `controls` 与 `servers` 状态。fake 的注册账户 ID 与登录响应一致，避免用错误状态伪造成功。

触发 B 的 `control_plane/logout` `timeout` 前，测试断言两个 map 的 key 都恰为 `{A, B}`，A、B 的 `ControlProfile.registered` 均为 true，两个 `ServerSnapshot` 均包含设备。移除后断言两个 map 只含 A，A 的完整控制资料和服务器快照与移除前相等，B 的 map 项、profile、身份及凭据消失；A 的 profile、身份、token、password、expiry、login time 和选中状态逐项保留。B 置顶状态与稳定 `timeout` notice/message 也有断言。

原有 `failedRetireStillRemovesOnlyTheSelectedProfileAndKeepsStableNotice` 保持不变，继续覆盖失败移除时的暂停注册标记清理与置顶身份回退。本次新增用例专门补上 review138 指出的非空控制/服务器 map 前置。

## 修改范围

- `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountPasswordTest.kt`
- `control2/tasks/141-strengthen-profile-removal-state-test.md`
- `control2/reports/141-strengthen-profile-removal-state-test.md`

没有修改 commonMain 或其他源码范围。

## 静态核验与状态

静态源码结构核验确认双 map 前置断言、注册与设备非空条件、timeout 触发和 A 快照相等断言均存在。`AccountPasswordTest.kt` 为 UTF-8、无 BOM、LF 行尾、无 CR；针对未跟踪测试文件的空白检查无错误。

按任务约束未运行 Gradle、Kotlin/commonTest、Compose、Android、应用或媒体相关命令；因此 Kotlin 编译与测试结果仍待包含本次变更的新 SHA 在 GitHub-hosted workflow 上验证。没有提交或推送，也没有联系代理。
