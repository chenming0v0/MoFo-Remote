# 任务140：profile移除复合失败诊断修复报告

## 结果

`AccountStore.removeSelected()` 现在会在本地清理失败时保留本地错误码作为 `Notice.code`。若远端撤销也失败，`Notice.remoteCode` 会结构化保存远端稳定错误码；通用 Notice 卡片分别显示本地和远端诊断码。实现只传递由 `noticeFor()` 映射得到的稳定码，不拼接异常原文、响应内容、token 或密码。

状态消息区分以下结果：

- 本地清理失败 + 远端撤销失败：明确本地清理未完成、远端撤销未确认。
- 仅本地清理失败：保留本地错误码，不声称凭据和配置已全部移除。
- 本地清理失败 + 远端 pending：明确本地清理未完成、远端撤销仍在处理中。
- 远端撤销失败但本地清理完成：保留远端 Notice，说明本地配置和密钥已清理、远端结果未确认。
- pending 且本地清理完成：保留原 pending 状态。

## 回归覆盖

新增 `Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountRemovalNoticeTest.kt`，通过测试专用 SecretStore 对 profile password key 注入 `io` 删除失败，并检查 token、expiry、login time、注册暂停标记、置顶身份、profile 列表和 selected 写入仍继续处理。三项用例分别覆盖远端 `timeout` 与本地失败、本地单独失败、远端 pending 与本地失败；同时检查主/远端诊断码、准确消息、密码未被误报为已清除及内存 profile 状态。

为避免和 task141 交叉，测试放入新文件，没有修改 task141 所负责的 `AccountPasswordTest.kt` 或测试夹具。

## 验收状态

- 限定 commonMain 文件 `git diff --check`：通过。
- 相关源文件和新增测试/任务文件：UTF-8、LF、无 BOM、无行尾空格、以 LF 结尾。
- 轻量源级检查：确认 `Notice.remoteCode` 默认可空、UI 显示第二个诊断码、复合失败优先保留本地错误码、pending 分支先于通用清理失败分支，且三个回归用例及单键故障注入存在：通过。
- 未运行 Kotlin/commonTest、Gradle、Compose、Android、应用或媒体工具，未调用真实 SecretStore。新的 commonTest 仍需在包含本次修改的新 SHA 的 GitHub-hosted workflow 上验收。
- 未提交、未推送、未联系或派生代理。
