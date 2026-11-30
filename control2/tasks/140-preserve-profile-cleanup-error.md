# 任务140：profile移除复合失败时保留本地清理诊断

## 背景

review138发现task134已确保remote `retire()`失败后继续本地key/config清理；但若remote撤销与某一项SecretStore.delete/save/select/pin本地清理同时失败，`notice = remoteFailure ?: cleanupFailure`只暴露远端错误码。消息虽说“清理未完整完成”，本地密码/token或profile配置仍可能残留且无对应稳定诊断。

## 工作根与独占范围

Oreach `dev2`。先读报告/task134/138、`AccountStore.removeSelected()`、`Notice`结构/UI展示规范，检查现有diff/行尾并记录方案。仅改 `app/src/commonMain/**` 中直接涉及复合notice的模型/AccountStore和相应commonTest、task/report140；不要修改其他模块、UI以外的无关文件、平台SecretStore、workflow、根仓或其他agent范围。不提交推送，不派生/联系代理。

## 实施方案（编辑前）

1. 在 `Notice` 中增加可选的结构化远端诊断码。复合失败以本地清理错误码作为主码，远端错误码单独存储并由现有 Notice 卡片显示；不加入异常原文或秘密。
2. 调整 `removeSelected()` 的提示状态优先级，分别明确本地失败、远端未确认与远端 pending；本地失败时保留清理错误 Notice，pending 文案明确本地清理未完成和远端撤销处理中。
3. 新增独立的 `AccountRemovalNoticeTest.kt`，对单个 password key 做故障注入，覆盖 remote timeout + 本地失败、本地单独失败、pending + 本地失败，并验证后续清理仍继续、稳定诊断码和准确提示。
4. 不改 `AccountPasswordTest.kt`、task141 夹具、平台 SecretStore 或其他并行工作范围；不运行项目构建/测试，仅做静态检查、轻量源级验证和行尾/diff 核对。

## 实施与验收

- 对远端revoke失败与本地cleanup失败同时发生，必须显式保留两项稳定错误码，或把本地cleanup失败码作为Notice code并将远端稳定码安全放进结构化details；禁止拼接原始exception/body/token/password。用户消息说明本地未完整清理与远端撤销未确认。
- 若只本地失败则使用本地cleanup错误；若仅远端失败且本地清理完成则继续使用远端错误。无失败/pending行为保持task134。
- 若远端 `retire()` 返回 pending 且本地清理失败，用户提示和结构化notice也必须同时说明“本地清理未完成”与“远端撤销处理中”；不得显示普通“已移除”或隐去 pending 状态。
- 为测试SecretStore提供单键故障注入，构造同时remote timeout + password/token delete failure，验证其它清理动作仍执行、错误notice可辨两类、account未谎称成功；另测只有本地失败。再为 pending + 本地失败构造fixture并确认消息两种状态都能看见。
- 只做静态 Kotlin源检查与不编译的轻量fixture分析；禁止本机Gradle/Kotlin/Compose/Android/应用/媒体/SecretStore真实加解密/Sunshine/Moonlight/driver。报告说明commonTest待新SHA hosted。

## 当前状态

- 已完成：`Notice.remoteCode` 保存结构化远端错误码；复合失败以本地清理错误码为主码，Notice 卡片分别显示本地与远端诊断码。`removeSelected()` 分开说明本地清理失败、远端撤销未确认和远端撤销处理中。
- 新增独立 `AccountRemovalNoticeTest.kt`，包含 remote timeout + password 删除失败、本地删除失败、pending + 本地删除失败三种场景，并检查故障后其他清理动作仍执行、持久配置/选择和内存状态不谎报成功。没有改 task141 负责的 `AccountPasswordTest.kt`。
- 静态验收：限定路径 `git diff --check`、UTF-8/LF/空白检查和通知状态分支/测试用例源级检查通过。
- 未执行 commonTest、Gradle/Kotlin/Compose 或任何平台、应用、媒体、真实 SecretStore 测试；待改动进入新 SHA 后由 GitHub-hosted workflow 验收。
- 未提交、未推送、未联系或派生代理。
