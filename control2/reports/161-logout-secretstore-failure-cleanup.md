# 任务161：logout SecretStore 单键失败后的剩余密钥清理

复核日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓：`Chenova-Oreach` 的 `dev2`。

## 结果

`AccountStore.logout()` 仍先尝试远端撤销，并在 `NonCancellable` 区域完成本地清理和内存状态更新。token、password、expiry、login-time 按序逐项删除；单项 SecretStore 异常会记录稳定 `io` Notice 并继续后续密钥及置顶状态清理。异常密钥不会被当作已删除。

无论本地删除结果如何，当前 profile 身份都会转为 `SignedOut`，并从 `storedProfileIds`、`controls`、`servers` 和内存置顶状态移除；`passwordDisplayRevision` 递增。被置顶的身份同时清除 `identityMessage` 中的旧提示。若 password 删除失败，内存中的有效登录与密码读取入口会失效，而 SecretStore 中失败的 password 值仍保留。

本地存储异常使用稳定 `Notice.code=io`。远端撤销同时失败时，远端码写入 `Notice.remoteCode`，例如 `io` + `timeout`；用户消息明确说明本地凭据清理未完成及远端撤销未确认。异常原文和密钥值不会进入 Notice。

平台源码核对确认 Windows `DpapiSecretStore.delete()` 直接调用 `Files.deleteIfExists()`，文件系统异常会向上抛出；Android `KeystoreSecretStore.delete()` 经 `AtomicFile` 包装器处理异常。本次没有改动平台实现。

## 回归覆盖

`AccountLogoutTest.passwordDeleteFailureContinuesLogoutCleanupAndKeepsBothDiagnostics` 通过真实 `AccountStore` 登录流程先建立有效身份、controls、servers 和 pin。测试 fake 让 `control_plane/logout` 返回 `timeout`，并让 `MemorySecrets` 的 password key 删除抛出一次存储异常。

用例检查 token、password、expiry、login-time 和置顶 key 的调用顺序；失败密码仍存在，其余三项 profile 密钥及置顶 key 已继续清理；身份状态为 `SignedOut`、selected identity/username 无效、stored/controls/servers/pin UI 状态清除、revision 增加；密码读取返回 `Unavailable`。state 同时保留 `io` 与 `timeout`，提示本地清理未完整且远端撤销未确认。其他既有 logout 取消用例和 task123 增补的 profile 密码隔离断言均保留。

## 静态验证与待验收

- Oreach 分支为 `dev2`，HEAD 仍为 `7e098535ca24a7b35610494f42b936c0c611a193`。目标 Kotlin 文件只有未暂存差异，目标文件 staged diff 为空；未执行 staging、提交或推送。
- 限定两个 Kotlin 文件的 `git diff --check` 返回 0。
- Python 源码契约检查最终 19/19 项通过，另有单键失败状态回放通过。首次检查脚本的计数断言误写为 17；源码检查项已通过但该计数断言失败，修正计数后复跑 19 项全部通过。
- `AccountStore.kt`、`AccountLogoutTest.kt` 与本任务均通过 UTF-8、LF、无 BOM/CR、无行尾空白和末尾换行检查。最终 SHA-256：`AccountStore.kt` `ff342bd4704cdde2956eb570a999eeb477be23fc220e903859e0991483aaeb50`；`AccountLogoutTest.kt` `585670939e1a5333aab7e21770d4a220e238df2e00ef705ed75bca2d73bfdd10`。
- 没有运行 Gradle、Kotlin、commonTest、Rust、Cargo、应用或媒体。commonTest 和 `shared-ui-control2.yml` hosted job 必须等包含这些未提交改动的新 SHA；当前 HEAD 上没有本次改动的 hosted 结果。
- 本次只改 `AccountStore.kt`、`AccountLogoutTest.kt`、任务161和本报告；保留 Oreach 其他既有 dirty/staged 状态。未派生或联系代理。
