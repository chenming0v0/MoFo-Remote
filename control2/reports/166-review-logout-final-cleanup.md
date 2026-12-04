# 任务166：Oreach logout 最终清理只读独立审查

复审日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach 工作树：`Chenova-Oreach` 的 `dev2`。

## 结论

任务161针对“删除某个 SecretStore key 抛异常”的修复，在 commonMain 中正确继续尝试其余 key、使当前内存身份失效、递增 `passwordDisplayRevision`，并保留本地与远端稳定诊断。Python 回放覆盖了成功、每个删除位置抛错和两个取消时点；相关身份优先级、profile 密码隔离和默认隐藏分支也与现有 commonTest 一致。

发现 **1 项 P2：Android `KeystoreSecretStore.delete()` 可能静默漏报文件删除失败**。它把 `AtomicFile.delete()` 的返回（该 API 为 `Unit`）直接交给 `guarded`，而 Android framework 的实现忽略底层 `File.delete()` 布尔结果。若删除因文件系统状态失败并返回 `false`，`logout()` 会把它视作成功，未设置 `Notice(code="io")`，尽管加密密码文件仍在设备上。详见下文。

本次未运行 Kotlin/commonTest。GitHub 上最新已读的成功 `Shared UI control2` run 使用旧提交 `7e098535ca24a7b35610494f42b936c0c611a193`；当前复审的 task161 源码仍是未提交工作树差异，因此该 hosted 成功不验收这些改动。

## 编辑前状态与审查方案

- 根仓与 Oreach 当前分支均为 `dev2`；Oreach HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`。
- `AccountStore.kt`、`ServerProfiles.kt`、`AccountState.kt`、`AccountLogoutTest.kt` 有未暂存差异，目标路径 staged diff 为空。当前 Oreach 仓库还含许多其它任务的既有差异；审查没有改写或整理这些工作。
- 检查方案：逐段追踪 logout 的远端撤销、取消、逐键删除、pin 清理和内存状态分支；核对真实 Android/Windows SecretStore、密码展示与身份选择；用父仓 `.local/control2-ci/review166/logout_cleanup_replay.py` 回放成功、单键失败、取消和平台静默失败路径；不触碰产品源码。
- 相关源码、测试和平台文件均为 UTF-8、无 BOM、无 CRLF/裸 CR、以 LF 结尾。限定 commonMain/commonTest 路径的 `git diff --check` 退出码为 0。复审时 `AccountStore.kt` SHA-256 为 `ff342bd4704cdde2956eb570a999eeb477be23fc220e903859e0991483aaeb50`，`AccountLogoutTest.kt` 为 `585670939e1a5333aab7e21770d4a220e238df2e00ef705ed75bca2d73bfdd10`。

## 源码逐分支核查

`AccountStore.logout()` 先读取当前 profile 的 token 并调用 `retire(profile)`。只有远端撤销不是 pending 且 token 存在时才继续请求 `/v0/auth/logout`。普通异常会映射为稳定远端 Notice；取消会继续传播，但 `finally` 仍进入 `NonCancellable`。如果此前没有完成 `retire()`，该区域会再尝试一次。无论撤销成功、失败或 pending，都会继续本地清理。

本地删除按 `profile.tokenKey`、`profile.passwordKey`、`expiry-<id>`、`login-time-<id>` 顺序逐项尝试；每项异常单独捕获，后续删除不会短路。当前 profile 被 pin 时，随后单独尝试删除 `display-identity`。所有这些操作仍处于 `NonCancellable` 清理区域。异常 key 保留在 SecretStore 中，状态会记录稳定本地码 `io`；如果远端也失败，`Notice.code` 保留 `io`、`Notice.remoteCode` 保留远端码。提示会注明本地清理未完成，不会将失败 key 说成已删除。

清理后统一把目标身份标为 `SignedOut`，从 `storedProfileIds`、`controls`、`servers` 和内存 pin 中移除，并递增 `passwordDisplayRevision`。选中的服务器 profile 仍保留为当前配置，但 `selectedIdentity`、`displayIdentity` 和用户名不再视作已登录。`loadDisplayedPassword()` 在读取前检查 revision、身份 ID、有效期及同来源 profile；回调前再次检查身份和 revision。因此注销后的旧请求返回 `Unavailable`，不会重新显示旧密码。`act()` 的 `finally` 也会复位 `busy`。

取消分支与上述状态更新顺序吻合：取消发生在读 token 前时，`finally` 仍尝试撤销并执行本地清理；取消发生在撤销后等待 HTTP logout 时，则跳过已完成的二次撤销并执行本地清理。完成后取消继续传播。

密码和身份既有行为符合目标：密码 key 由 profile ID 派生；Mine 页初始隐藏，只响应用户点击后读取当前展示身份对应的 key；Tailscale 分支不读服务器密码。`PasswordVisibilityState.hide()` 清空结果，身份/revision 变化和离开页面会重置或取消读取。`IdentitySource` 与选择器保持官方 > 自建 > Tailscale、同来源最近登录优先，并允许有效手动 pin 覆盖。Windows 实际注入 DPAPI，`Files.deleteIfExists()` 的 I/O 异常会向上抛出，能进入 commonMain 的本地失败处理。

## P2：Android AtomicFile 删除失败不会进入本地失败分支

位置：

- `Chenova-Oreach/androidApp/src/main/kotlin/io/github/chenming0v0/oreach/android/security/KeystoreSecretStore.kt:66,75-80`
- `Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt:261-305`

Android 实现为 `guarded { fileFor(key).delete() }`。AOSP Android 13 的 `android.util.AtomicFile.delete()` 返回 `void`，内部调用 `mBaseName.delete()`、`.new.delete()`、`.bak.delete()`，不检查这些调用的布尔结果：[AOSP AtomicFile.java](https://raw.githubusercontent.com/aosp-mirror/platform_frameworks_base/android-13.0.0_r1/core/java/android/util/AtomicFile.java)。`guarded` 只能捕获实际抛出的异常，无法发现底层 `File.delete()` 返回 `false`。

因此，在文件系统拒绝删除或发生其它返回 `false` 的删除失败时，`logout()` 会继续失效内存身份并递增 revision，但 `localFailure` 仍为 `null`。密码密文可能留在 Keystore 管理的加密文件中，界面没有“本地凭据清理未完成”的诊断。Python 回放用这一真实 API 返回语义复现了“文件仍在、AccountStore 没收到异常”的路径。该 Android 框架行为来自静态源码核对；本机未运行 Android 或框架代码。

建议父代理后续让 Android SecretStore 将文件删除失败转换为可观察异常或状态，并添加针对 `delete() == false` 的平台侧验证。此复审受只读范围限制，没有修改平台或 commonMain 代码。

## Python 回放与回归核对

在父仓 `.local/control2-ci/review166/logout_cleanup_replay.py` 执行：

```text
PASS: successful logout key order and state invalidation
PASS: thrown single-key failure continues cleanup and preserves io/timeout
PASS: injected exception at each of 5 deletion positions still reaches every later key
PASS: cancellation is rethrown after non-cancellable local cleanup
PASS: cancellation after successful retire also completes local cleanup
REPRODUCED: Android AtomicFile false-return delete failure is invisible to logout
PASS: 15/15 Kotlin source/contract anchors matched; replay is a Python model, not commonTest
```

脚本 `ast.parse` 通过。回放只使用 key 是否存在的布尔模型，不输出或存放密码/令牌值。它验证实际源码锚点并模拟对应分支，不替代 Kotlin/commonTest。

现有 `AccountLogoutTest.passwordDeleteFailureContinuesLogoutCleanupAndKeepsBothDiagnostics` 会注入 password 删除异常，断言后续 key 与 pin 仍被尝试、失败密码仍存在、当前身份与密码显示入口失效，以及 `io`/`timeout` 同时保留。既有取消用例覆盖 token 读取前、logout 请求期间和远端晚到完成；`IdentitySelectionTest`、`AccountPasswordTest`、`PasswordVisibilityStateTest` 分别覆盖优先级、profile 隔离/显式读取和默认隐藏/隐藏后清值。以上 Kotlin 用例均未在本机执行。

## Hosted 与范围记录

GitHub `Shared UI control2` run [46294309334](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309334) 的 attempt 1、`shared-ui` job 成功，SHA 为 `7e098535ca24a7b35610494f42b936c0c611a193`。该 SHA 是当前 Oreach HEAD，但不含工作树里的 task161 改动；本复审没有 dispatch 新 run。待父代理集成并产生新 SHA 后，应在该 SHA 上重跑 `shared-ui-control2.yml`。

本次仅新增本报告和父仓 `.local/control2-ci/review166/logout_cleanup_replay.py`。没有修改 Oreach `app`/平台源码、preview、workflow 或其它 task/report；没有 staging、提交、推送、dispatch、运行 Gradle/Kotlin/Rust、应用或媒体，也没有联系或派生代理。
