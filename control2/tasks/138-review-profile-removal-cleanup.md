# 任务138：独立复审服务器 profile 移除失败清理

## 目标

独立核验 task134 的失败清理实现，以及 task140/141 对复合诊断、pending 提示和非空控制/服务器状态 fixture 的后续修正。重点确认本地与远端错误码能同时呈现，pending 状态不会被本地失败遮蔽，超时移除只影响目标 profile 并保留其它 profile。

## 范围与限制

- 审查 Oreach `dev2` 的 `AccountStore.removeSelected()`、Notice 模型/UI、`AccountRemovalNoticeTest` 和 `AccountPasswordTest`。
- 只执行 Python 静态文本检查与 Python AST 解析；不运行 Gradle、Kotlin/commonTest、Compose、Android、SecretStore 实际加解密、应用、媒体、Sunshine、Moonlight 或驱动。
- 只写本任务、`control2/reports/138-review-profile-removal-cleanup.md` 和 `.local/control2-ci/review138/` 证据。不改源码、测试、Issue、workflow；不提交推送、不联系或派生代理。

## 复审结果（2026-11-29）

- task140 已补齐 task138 原 P2：复合失败以本地 cleanup 错误作为 `Notice.code`，远端撤销错误放入 `Notice.remoteCode`；NoticeCard 分别展示两个诊断码。`AccountRemovalNoticeTest` 的 timeout + password-delete failure fixture 同时断言 `io`、`timeout` 和两项失败状态文案。
- task140 已补齐 pending 文案缺口：本地清理失败且远端撤销 pending 时，独立分支同时报告本地清理未完成和远端撤销处理中；fixture 排除“远端撤销未确认”和完整成功提示。
- task140 的单键删除故障 fixture 确认 password key 删除失败后仍继续尝试其它密钥、置顶、配置和选中项清理；失败密码保留在测试存储中，状态不会谎报清理成功。
- task141 已补齐 map fixture 的 P3：timeout 前明确断言 A/B 的 `controls`、`servers` map 均有条目、两项 control 均 registered、两份 server snapshot 均有设备。timeout 后只保留 A，并核对 A 的 control/server 快照、身份、profile、凭据和选中状态；B 的 map 项与凭据被移除。
- 本次未发现上述复审范围内仍未修复的 P2/P3。`removeSelected()` 取消路径的 NonCancellable 清理顺序可由源码静态核对；仍没有专门的 `removeSelected()` 取消 commonTest。
- Python 静态检查 11 项全部通过，审计脚本经 `ast.parse` 解析通过。Kotlin/commonTest 未执行。
- 当前 Oreach `dev2` checkout HEAD 为 `7e098535ca24a7b35610494f42b936c0c611a193`；task140/141 改动尚未集成进该 HEAD。含这些改动的新 SHA 的 GitHub-hosted `shared-ui-control2.yml` / commonTest 验收待执行。
- 详细结论与状态矩阵见 `control2/reports/138-review-profile-removal-cleanup.md`；本次复核证据见 `.local/control2-ci/review138/followup_static.py`、`followup_static.json` 和 `followup-state-matrix.json`。旧 `audit_static.json` 与 `state-matrix.json` 是 task140/141 前的初次审查记录，保留作历史基线。
- 未修改源码、测试、Issue/D019 或 workflow；未提交/推送、联系代理或运行被禁止的命令。
