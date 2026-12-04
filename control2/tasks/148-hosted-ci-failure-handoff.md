# 任务 148：旧 SHA hosted CI 失败接手与新 SHA 验收映射

## 目标

只读接手上一波代理留待 hosted 的 CI 验收准备。现在 GitHub 四仓 PR `dev2 → main2` 都仍指向旧提交，所有旧 Actions 结果不代表当前未提交改动。读取相关失败 workflow/job/log，确认每个旧失败是否已由当前工作树代码针对性修复，并为下一波 `dev2` 新 SHA Hosted 修复代理整理一张精确任务映射表。

## 范围与边界

工作根只限 `C:/Users/HEI/Desktop/MoFo-Remote(2)`。可读四仓 GitHub Actions/PR/branch protection API、旧 run 的摘要/失败日志、当前本地 workflow 与既有 `control2/tasks`/`reports`；只写本任务和 `control2/reports/148-hosted-ci-failure-handoff.md`，可在 `.local/control2-ci/review148/**` 写临时审计脚本与结果。不要改任何源码、workflow、Release、Issue，不提交推送，不对 `main`/`dev`/`main2` 做操作，不派生或联系其他代理。

## 审查方法

1. 对四仓现有 PR 记录 base/head/旧 head SHA、required status check 名称与当前最新失败 run ID；只用能区分当前 SHA 的事实，不把旧成功 jobs 当作当前实现验收。
2. 读取这些失败的真实 GitHub Actions job log（特别是 root prototype、Oreach Engine/media/native/acceptance、Onexus Rust、Ornova compile/relay）；在报告列出故障文件/报错和失败在工作流哪一阶段，不复制凭据或无关长日志。
3. 将每条故障映射到当前工作树已存在的 repair task/report 和精确文件差异，判断它是已针对性修复待新 SHA 重跑、当前仍有未解决真实缺口、或只属旧失败且代码已有替代实现。不要只凭 task 报告，要将 workflow 里的命令/条件同工作树实际文件核对。
4. 形成后续顺序：Ornova 真实 TURN + protocol gate；Ornova 成功后更新 Oreach/Onexus 固定 revision 与 lock；之后 Oreach Engine/native/media/Tailnet、Onexus Rust/CF、root preview/workspace；收集每个新 run 与 artifact。必要时标明会被 main agent 新 SHA 阻塞的步骤，不启动新的 workflow。
5. 可以使用 Python/API JSON/静态 parse 复核脚本；不运行项目构建、Cargo、Gradle、浏览器、应用、媒体或本机服务。

## 务实原则

只分类真实会阻断当前新 SHA required checks、依赖锁或完整 Release 交付的失败；不要将旧 run 的偶发日志噪声写成阻断，也不要以旧 SHA 成功结果代替新代码验收。

## 最终交付

报告包含 PR/run SHA 表、精确失败任务/日志定位、修复状态及证据、后续逐仓 dispatch 顺序/成功标准；明确本任务未触发构建且当前没有新 SHA hosted 结果。
