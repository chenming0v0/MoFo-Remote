# 任务 128：profile 密码加密保存与显示独立复审

## 目标

独立复审任务123。确认密码只在登录响应身份完整有效之后按profile存入既有加密SecretStore；官方/自建/Tailscale来源选择无串值；成功/失败/注销/移除/endpoint或信任变化行为正确；页面默认隐藏，显式Reveal后异步读取，hide/离页/身份代数变化及时清空，迟到读取不能复显；无明文进入日志、普通状态、profile JSON、DTO或测试artifact。

## 必读与工作根

`C:/Users/HEI/Desktop/MoFo-Remote(2)`，Oreach `dev2`。先读任务/报告123、D019、Oreach Issue #4、`AccountStore.kt`、`AccountState.kt`、`ServerProfiles.kt`、`AccountScreen.kt`、`MineScreen.kt`、`PasswordDisplayResult.kt`、`PasswordVisibilityState.kt`、`KeystoreSecretStore.kt`、`DpapiSecretStore.kt` 和全部新增/修改commonTest。检查当前SHA、完整差异与 hosted CI 状态。

## 独占写入范围

只写本任务、`control2/reports/128-review-secure-password-display.md` 和 `.local/control2-ci/review128/` 临时证据；不修改实现、Issue、DECISIONS、workflow或其它代理文件。不提交/推送、不联系/派生代理。

## 审查方法

- 静态追踪 `SecretStore` key 从profile保存到实际读取和清除的所有路径；检查地址变化、证书/指纹变化、删除、logout、登录失败、重复登录与其他profile是否隔离。
- 检查 reveal异步job取消、revision/identity匹配、失败状态、重新隐藏、Compose离页Dispose和String/Result `toString()` 脱敏；确认秘密只在用户显式请求期间进入可见Composable state。
- 独立列出成功/失败路径；使用纯Python源码文本/AST扫描、必要的临时静态fixture和test coverage清单复核，不能执行Gradle、Kotlin、Compose、应用、Android、媒体、DPAPI/Keystore或任何本机项目测试。
- 只报告现实可触发且有影响的问题，给文件行号、触发条件、最小修复。不把静态审查等同于commonTest通过，列出新SHA hosted `shared-ui-control2.yml` 条件。

## 独立复审状态（2026-11-29）

静态审查完成，发现 1 项 P2：`removeSelected()` 的本机 `retire(profile)` 若失败，会先于本地令牌/密码和 profile 清理中断；见 `control2/reports/128-review-secure-password-display.md`。其余身份隔离、加密 SecretStore、显示生命周期、D019/Issue 规则和测试覆盖静态核对见报告与 `.local/control2-ci/review128/`。当前成功 hosted run 绑定旧的 `7e098535…` SHA，不包含未提交的任务123工作树改动；commonTest 及新 SHA hosted 验收待修复并进入 `dev2` 后重跑。

本任务按范围只修改任务单、复审报告和 review128 证据；没有改实现、Issue、DECISIONS、workflow，也未提交/推送、联系/派生代理或执行本机应用/平台测试、SecretStore 实际解密。
