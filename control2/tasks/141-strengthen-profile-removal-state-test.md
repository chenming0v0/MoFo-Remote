# 任务141：补强profile移除失败测试状态前置与映射断言

## 背景与目标

review138指出 `AccountPasswordTest` 的timeout removeSelected用例确实触发了Engine logout timeout，凭据/配置清理断言有效；但 `controls` 与 `servers` map 在移除前为空，因此其“移除后无目标key”断言不验证非空状态移除。补强测试前置，使失败路径真的带着目标和其它profile的control/server snapshot。

## 工作根与范围

Oreach `dev2`。先读review138、task/report123/128/134、目标 `AccountPasswordTest.kt`、相邻ControlAccountTest fake和对应domain model。先记录方案与目标换行。仅改 `app/src/commonTest/**` 相关fake/fixture与 `AccountPasswordTest.kt`、task/report141；不得改commonMain（task140拥有）、平台/Engine/workflow/其他仓范围。不提交推送、不派生代理。

## 实施与验收

- 为测试预置有效 LocalDevice、control-plane的list/session/device成功response，先运行正常注册路径或按现有fixture API初始化，确保移除前 `controls[b.id]` 和 `servers[b.id]` 非空，同时 `controls[a.id]`/`servers[a.id]` 保留。
- 撤销阶段由真实AccountStore测试用Engine fake在 `control_plane/logout` 返回 `timeout`，保留已有密码/token/pin/paused设置。
- 移除后断言 b 的control/server/identity/profile与凭据不存在，a 的所有配置与快照逐项相同；检查失败notice/message。若fixture存在时序或状态归一，写出具体断言而不添加无意义测试。
- 不新增业务逻辑，不运行本机Gradle/Kotlin/Compose/Android/应用/媒体；只做静态测试结构和行尾核验。新SHA commonTest hosted待验。

## 执行状态

- 已完成：扩展 `AccountPasswordTest.Backend` fake，提供设备信息、注册、状态、设备列表和会话列表的成功回包；注册账户与登录 fixture 的账号 ID 一致。
- 已完成：新增正常登录/注册路径的 timeout 移除用例。移除前断言两个 map 都恰好含 A、B，且两份控制资料已注册、两份服务器快照均有设备；移除后断言只剩 A，并逐项比较 A 的控制资料、服务器快照、身份、profile 与凭据。
- 原有 timeout 用例保留，继续覆盖 pin 和暂停注册标记清理。
- 静态结构、UTF-8/LF、空白检查通过；未运行 Kotlin/commonTest 或任何平台/应用/媒体构建。新 SHA 的 GitHub-hosted commonTest 待验。
- 未修改 commonMain，未提交或推送。
