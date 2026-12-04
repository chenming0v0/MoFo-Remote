# 任务161：logout SecretStore 单键失败后的剩余密钥清理

## 背景与目标

任务158独立复审发现 `AccountStore.logout()` 在不可取消区调用 `repository.clearToken(profile)`；其内依次删除 token、password、expiry、login-time，一项IO失败会跳过剩余密钥、后续 `invalidate()` 与 `passwordDisplayRevision`，导致内存身份仍有效且可再次主动读取未删掉的密码。若 Engine远端撤销也失败，本地SecretStore异常会覆盖远端诊断。Windows `DpapiSecretStore.deleteIfExists()` 的真实文件系统异常可触发；当前 logout commonTest 的MemorySecrets没有删除失败注入。

## 工作区与独占范围

仅在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach` `dev2` 工作。先读 task/report 123/134/138/140/141/146/158、`app/src/commonMain/.../AccountStore.kt`、`ServerProfiles.kt`、`AccountState.kt`、`commonTest/.../AccountLogoutTest.kt` 与 `SecretStore` 平台实现。先确认当前 Oreach diff/staging、目标文件行尾，并在任务文件记录实施方案。

只允许修改：
- `app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt`
- `app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountLogoutTest.kt`
- 本任务与 `control2/reports/161-logout-secretstore-failure-cleanup.md`

不得改其他commonMain/commonTest、preview合同、平台实现、workflow、Rust/CF/媒体/来源锁、其他仓库或代理路径；不提交/推送，不派生/联系代理。

## 实施方案

### 编辑前锁定的实施方案

1. 保持 `logout()` 现有远端撤销尝试和取消后进入 `NonCancellable` 清理的顺序；在不可取消区按 token、password、expiry、login-time 顺序逐键删除，逐项捕获普通存储异常并继续后续删除，同时尽力清除失效置顶身份。
2. 无论删除结果如何，统一把目标身份置为 `SignedOut`、从内存 stored/controls/servers 与置顶状态中移除，并递增 `passwordDisplayRevision`；密码显示请求应因身份/revision 失效而返回 `Unavailable`。
3. 本地存储失败固定使用稳定 `io` 主错误码；远端撤销失败同时写入 `Notice.remoteCode`。消息按本地失败、远端失败和 pending 的实际组合描述，不暴露异常原文或密钥名，也不声称失败键已清除。
4. 在 `AccountLogoutTest` 增加真实 `AccountStore` 顺序 fixture：`MemorySecrets` 对 password key 单次抛出 `io`，确认后续 key/pin 清理继续、失败值仍存在、内存登录身份及 UI 快照失效、revision 改变、密码读取被拒绝；同一 fixture 注入 remote timeout 并断言 `io` 与 `timeout` 均可见。
5. 仅运行允许的静态文本/Python复现、目标 diff 与行尾检查；不运行本机 Gradle、Kotlin/commonTest、Rust/Cargo、应用或媒体，报告 hosted/commonTest 待新 SHA。

1. 保持 logout 现有“远端 revoke尝试→NonCancellable本地清理→UI状态终止/错误回报”的语义，核对当前不同请求/取消路径和notice code模型。
2. 对 logout 的token、password、expiry、login-time secret逐项尽力删除：单键失败不跳过后续删除；不能声称失败键已清除。无论单键删除是否失败，都应让当前身份/selected login状态在内存中失效、清除该profile在UI中的stored/controls/servers/提示态并递增passwordDisplayRevision，防止界面继续展示可读取密码。
3. 保留本地IO稳定诊断；若远端retire同时失败，`Notice.code`与`remoteCode`同时表达本地和远端失败，避免覆盖已有远端诊断。面向用户的提示须准确说明本地清理未完整，不谎称密码已清除。
4. 在 `AccountLogoutTest` 添加一个真实顺序fixture：Memory SecretStore使例如password key删除抛一次IO异常，断言其他key仍被尝试、内存身份不再是已登录、显示revision已改变、密码读取被拒绝、稳定本地错误与必要的远端错误都在state可见、失败键未被报告已删除；再覆盖 remote timeout + 单键清理故障诊断不丢失。
5. 不修改远端API或DPAPI实现，不以重试/吞错隐藏真实失败。仅静态检查允许：Python/文本逻辑复现、目标文件源码/行尾/diff检查。禁止本机Gradle/Kotlin/commonTest/Rust/Cargo/应用/媒体；commonTest与shared-ui hosted要等最终Oreach新SHA。

## 务实原则

只修复真实 DPAPI 文件删除会抛IO的路径；不新增无界重试或重构整个profile/credential体系。记录状态中保留准确失败键语义且不回显秘密。

## 最终交付

写 `control2/reports/161-logout-secretstore-failure-cleanup.md`，列删除顺序、状态转移、测试新增与静态验证真实输出、后续需要在新 SHA 运行的commonTest/hosted。保留该仓其他代理/staged差异；不提交推送。

## 执行状态

- 已完成：`logout()` 对 token、password、expiry、login-time 逐键尽力删除；单键异常不会短路后续清理。内存身份标记为 `SignedOut`，清除 stored/controls/servers/置顶提示并递增 `passwordDisplayRevision`。
- 已完成：本地存储失败保留稳定 `io` 主码；远端失败码同时保存于 `Notice.remoteCode`。新增单键失败 + remote timeout 回归，检查失败 password 仍在 fake store 且密码读取失效。
- 静态验证：限定 `git diff --check` 返回 0；修正计数断言后 Python 源码契约检查 19/19 通过，单键故障状态回放通过；UTF-8/LF/无 BOM/CR/行尾空白检查通过。首次脚本计数常量误写为17，修正后复跑通过，详见报告。
- Oreach 当前 HEAD `7e098535ca24a7b35610494f42b936c0c611a193` 未包含工作树改动；未运行本机 Gradle、Kotlin/commonTest、Rust/Cargo、应用或媒体。commonTest 与 `shared-ui-control2.yml` hosted 验收待新 SHA。
- 未修改其他文件，未 staging、提交、推送或联系代理。
