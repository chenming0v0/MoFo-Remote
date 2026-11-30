# 任务134：移除服务器失败时清除本地密码与凭据

## 结果

`AccountStore.removeSelected()` 现在会在 `retire(profile)` 成功、失败或被取消后继续执行本地清理。撤销异常映射为现有稳定 `Notice`，不会因撤销失败跳过本地 profile 删除；失败时状态消息明确说明远端撤销未确认，并保留错误码与对应的固定中文说明。

本地清理运行在 `NonCancellable` 区域。目标 profile 的 token、password、expiry、loginTime 和暂停注册标记逐项尝试删除；置顶身份、剩余 profile 配置和选中项也分别尝试持久化。随后一次性从 `AccountState` 移除目标 profile 的身份、凭据标记、暂停状态、控制状态和服务器快照，并清理其置顶状态。若取消发生，清理完成后仍传播原取消；其他 profile 的数据继续保留。

## 回归用例

`AccountPasswordTest.failedRetireStillRemovesOnlyTheSelectedProfileAndKeepsStableNotice` 模拟 Engine 的 `retire` 返回稳定 `timeout` 错误，检查目标 profile 的五项本地密钥、置顶身份和配置均被清除，账号身份及注册状态从界面状态移除，notice 保留 `timeout` 及固定消息；同时验证另一个 profile 的 token、password、expiry、loginTime、身份、配置与服务器快照仍然保留。原有成功移除用例保持不变。

## 静态验证

- 限定源码与测试路径的 `git diff --check` 通过。
- 相关文件为 UTF-8、无 BOM、LF 行尾、无行尾空白并以 LF 结尾。
- 轻量 Python 静态契约检查确认 `NonCancellable` 清理边界、各 profile 密钥、state 隔离、错误码提示、置顶清理和失败路径断言均存在。
- 未运行 commonTest、Gradle/Kotlin/Compose、应用、Android、媒体、Sunshine、Moonlight 或驱动；因此该用例仍待包含本次改动的新 SHA 在 GitHub-hosted `Shared UI control2` workflow 上执行。
- 未提交或推送。其他工作树改动保持原状。
