# 任务138：服务器 profile 移除失败清理独立复审

## 结论

task140 和 task141 已分别修复 task138 初审记录的复合失败诊断、pending 状态提示和空 map 测试前置缺口。当前源码将本地 cleanup 错误码与远端撤销错误码分别保存、展示；pending 与本地失败会同时出现在状态消息中；timeout fixture 在 A/B 两个 profile 的控制与服务器快照都非空时触发移除，并断言仅移除目标 B。此次限定范围内没有发现仍未修复的 P2/P3。

这些判断来自 Python 静态源码与 fixture 结构核验。commonTest 没有在本机执行，且当前 checkout HEAD 不包含 task140/141 的工作树改动；新 SHA 上的 GitHub-hosted `shared-ui-control2.yml` 验收仍待完成。

## 复核结果

**复合失败诊断已完整。** [AccountStore.kt](../../Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/AccountStore.kt#L147) 对本地失败优先生成清理失败提示；若远端撤销也失败，`Notice.code` 保留本地 `io`，`Notice.remoteCode` 保存远端 `timeout`。Notice 数据模型提供可选远端码，[NoticeCard](../../Chenova-Oreach/app/src/commonMain/kotlin/io/github/chenming0v0/oreach/ui/Components.kt#L53) 将主诊断码和远端诊断码分别渲染，账号页也同时显示操作消息与 NoticeCard。

[AccountRemovalNoticeTest.kt](../../Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountRemovalNoticeTest.kt#L101) 的远端 timeout + password 删除失败 fixture 通过 Engine fake 抛出稳定错误，并对 password key 注入 `io` 删除失败。测试代码断言主码 `io`、远端码 `timeout`、本地清理未完成、远端撤销未确认均可见；同时排除完整成功提示。单独本地失败用例核验 `remoteCode=null`，pending 用例核验本地失败与远端处理中同时可见，并排除“未确认”文案。

单键故障 helper 还断言 token、expiry、login time、暂停注册标记、置顶身份、profile 列表和 selected 项仍继续清理；故障 password 保留在 fake store 中，说明测试没有把失败删除误记为成功。内存 profile 状态仍移除目标项。

**非空 controls/servers fixture 已补足。** [AccountPasswordTest.kt](../../Chenova-Oreach/app/src/commonTest/kotlin/io/github/chenming0v0/oreach/domain/AccountPasswordTest.kt#L247) 为 AccountStore 提供 `LocalDevice` 和成功回包的 Engine fake，通过两个 profile 的登录/注册流程建立控制状态和设备快照。触发 timeout 前，测试明确要求 `controls` 与 `servers` 的 key 均为 `{A, B}`、两份 control 均 registered、两份 server snapshot 均有设备。timeout 后要求两个 map 的 key 都仅剩 A；A 的 control/server 快照与移除前相等，A 的 profile、身份、token、password、expiry、login time 和 selected 保留；B 的状态、凭据与配置被移除。

## 状态与覆盖

| 场景 | 实现结果 | fixture 状态 |
|---|---|---|
| remote timeout + 本地 password 删除失败 | 本地 `Notice.code=io`，`remoteCode=timeout`；消息同时说明本地清理未完成和远端撤销未确认。 | `AccountRemovalNoticeTest` 有对应断言；测试未执行。 |
| 只有本地 password 删除失败 | `Notice.code=io`，无远端码；消息报告本地清理未完成。 | 有单独用例；测试未执行。 |
| remote revocation pending + 本地 password 删除失败 | 本地错误码保留；消息同时说明本地清理未完成和远端撤销处理中。 | 有独立 pending fixture，并排除错误状态文案；测试未执行。 |
| timeout 时移除 B，A/B 控制和服务器快照均非空 | 状态 map 按 profile id 删除 B，A 的快照保持一致。 | `AccountPasswordTest` 有明确前置与移除后断言；测试未执行。 |
| `removeSelected()` 收到取消 | 源码将取消暂存，在 `NonCancellable` 中尝试本地清理并更新状态后重抛。 | 没有专用 `removeSelected()` 取消 commonTest；仅完成静态控制流核验。 |

## 静态核验与 hosted 状态

`.local/control2-ci/review138/followup_static.py` 对源码与测试 fixture 执行 11 项 Python 静态断言，全部通过；脚本自身通过 Python `ast.parse`。本次检查还记录了相关文件 SHA、编码和行尾属性，见 `followup_static.json`；更新后的状态矩阵见 `followup-state-matrix.json`。task140/141 前的 `audit_static.json` 和 `state-matrix.json` 保留为初次审查历史记录。

当前 Oreach 分支为 `dev2`，HEAD 是 `7e098535ca24a7b35610494f42b936c0c611a193`。工作树中的 task140/141 改动尚未进入该 SHA，因此既有 hosted 成功 run 不覆盖这些变更；新的 `shared-ui-control2.yml` / commonTest run 必须在集成后的新 SHA 上完成。

本次没有运行 Gradle、Kotlin/commonTest、Compose、Android、SecretStore 实际加解密、应用、媒体、Sunshine、Moonlight 或驱动，也没有修改源码、测试、Issue/D019、workflow；未提交、未推送或联系代理。
