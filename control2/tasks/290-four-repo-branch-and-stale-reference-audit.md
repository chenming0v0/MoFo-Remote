# 290：四仓分支收敛、快照标签与旧引用只读盘点

## 用户目标与授权

辰林在当前对话要求继续完成此前四仓交接事项，并允许创建临时 worktree、使用子代理。此任务先写入文件，再由代理读取执行。授权限于只读审计与向父仓报告；不授权本任务推送、创建PR、改保护规则或改产品文件。

## 审计对象

- 主仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)`（GitHub `chenming0v0/MoFo-Remote`）
- Oreach：`.../Chenova-Oreach`（`chenming0v0/Chenova-Oreach`）
- Ornova：`.../Chenova-Ornova`（`chenming0v0/Chenova-Ornova`）
- Onexus：按主仓现有路径、gitlink 和本地仓库清单准确定位（`chenming0v0/Chenova-Onexus`）
- 交接基线：`control2/HANDOFF-20261201.md`。重点关注四仓 `dev/main/poor-*` 与默认分支、`archive-poor-*`、`snapshot-pre-moonlight-decoder-20261201`、Oreach `EXPECTED_BACKEND_SHA` 和 `engine-control2.yml` 三处、Onexus两处 `main2`、主仓 `STATE.md`/`DECISIONS.md` 过期规则。

## 边界与执行要求

1. 唯一允许写入：`control2/reports/290-four-repo-branch-and-stale-reference-audit.md`。所有仓库、原型、workflow、任务/决策/状态、refs与保护规则只读；不得提交、推送、删除、重命名、创建分支/标签/PR或触发workflow。
2. 对每仓记录本地当前分支/HEAD/工作区状态、本地与远端 `dev`/`main`/`poor-*` 的精确SHA和ahead/behind、默认分支、已存在与缺失的两个快照标签及其target。检查PR #9/#8/#8/#10是否仍存在、head/base/draft/state；仅读取GitHub。
3. 检查保护规则的真实读权限结果。若API权限无法读，写明权限错误，不能推断为无保护。
4. 搜索并列出旧分支名/旧SHA残留的精确路径、行号和上下文，特别是 Oreach pin/`engine-control2.yml`、Onexus `main2`、主仓 `STATE.md`/`DECISIONS.md`。确认命中是否活跃配置、历史证据、注释或失效操作说明。
5. 保留现有未提交内容：只读取状态，不运行清理、不切换或重置工作树，不触碰index。禁止输出认证令牌或仓库凭据。
6. 遵守务实原则：只报影响当前工作流、构建、PR、分支安全和恢复能力的实际残留；不把纯历史记录要求机械改写。可使用Git/GitHub只读命令与fastctx文件阅读。

## 交付

写唯一报告 `control2/reports/290-four-repo-branch-and-stale-reference-audit.md`。给出逐仓证据表、标签恢复点状态、旧引用的修复优先级和推荐的安全操作顺序。不得自行执行报告中的修复动作，不提交、不推送。
