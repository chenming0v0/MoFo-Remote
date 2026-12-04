# 任务134：移除服务器失败时清除本地密码与凭据

## 背景

review128确认 `AccountStore.removeSelected()` 先 await `retire(profile)`，若本机 Engine 撤销/关闭失败便提前退出，profile 密码、token 和配置仍保留；用户已要求 profile 移除清掉对应密码。修复本地清理 fail-safe，并保留远端/本机撤销失败的明确诊断。

## 范围与先读

Oreach `dev2`：读 task/report123、128、`AccountStore.kt` 的 `removeSelected/retire/logout`、`AccountLogoutTest`/`AccountPasswordTest`/`ControlAccountTest` 与相关 control client。先查看实际逻辑和行尾，任务内记录方案。

仅修改 `app/src/commonMain/kotlin/.../domain/AccountStore.kt`、相关 `app/src/commonTest/**`、任务及报告134。不得修改UI、平台SecretStore、API/FFI/Engine/workflow、根预览或其他仓；不提交推送/不派生代理。

## 实施方案（编辑前）

1. 在 `removeSelected()` 中单独记录 `retire(profile)` 的 `Notice` 和 pending 结果；普通撤销失败不再提前退出，取消仍延续现有 logout 的语义：在 `NonCancellable` 区域完成本地清理后再传播取消。
2. 无论撤销结果如何，都在不可取消清理区清除目标 profile 的 token/password/expiry/loginTime 与暂停注册标记；若它是置顶身份则清除置顶；保存剩余 profile 和新的选中项。
3. 统一更新 `AccountState`，移除目标 profile 对应的身份、令牌状态、控制/服务器快照和暂停注册状态，保留其余 profile；撤销失败时保留 `noticeFor(error)` 的稳定错误码，并用 `message` 明确提示本地已移除、远端撤销未确认。
4. 在 `AccountPasswordTest` 增加 `retire` 返回稳定 `timeout` 错误码的用例，覆盖目标 profile 四类密钥及暂停标记清除、profile/身份移除、错误提示、其他 profile 的配置与凭据保留；沿用现有成功移除测试。
5. 静态核对限定文件 diff、UTF-8/LF 和行尾；不运行本机 Gradle/Kotlin/Compose/应用或设备、媒体工具。

## 要求

- 无论 `retire(profile)` 成功或抛错，必须尽力清除对应 profile password/token/expiry/loginTime、本地身份和注册控制信息及配置；保留其它 profile 的 token/password/身份。
- 不要吞掉本机 revoke 失败：完成本地安全清理后在 state.notice/message 记录原始稳定错误代码并说明远端撤销未确认。取消行为遵循现有 logout 的 `NonCancellable` 清理约定，避免页面退出打断本地清除。
- 加失败路径回归：retire失败后对应 secrets 与 profile 已清除、notice报告失败、其他profile仍完整；正常路径原测试保持。
- 仅静态检查与允许的轻量 Python逻辑复现；禁止本机 Gradle/Kotlin/Compose/应用/Android/媒体/Sunshine/Moonlight/driver。commonTest必须等GitHub-hosted新SHA跑。

## 当前状态

- 已完成：`AccountStore.removeSelected()` 失败清理与目标 profile 隔离；`AccountPasswordTest` 新增 `timeout` 撤销失败回归；任务报告已更新。
- 静态检查：限定路径 `git diff --check`、UTF-8/LF/空白、清理字段和回归断言结构检查通过。
- 未执行 commonTest 或平台构建。代码进入 Oreach `dev2` 新 SHA 后，依照任务123报告所列 `shared-ui-control2.yml` hosted job 验收。
- 按要求未提交或推送；本机未运行任何被禁止的项目、媒体或设备工具。
