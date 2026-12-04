# 任务 144：Ornova TURN 证据与 hosted gate 接手复核

## 背景与目标

接手旧任务 121/122/126/137 的 Ornova TURN hosted workflow、双向 relay 边界、真实 socket adapter 长度观测与 coturn 密码日志脱敏。静态实现已完成，但仍无本轮新 SHA 的 hosted 结果。旧报告存在证据口径演进：121/122 的早期报告仍提到 `1414+38` 映射，126 已纠正为真实 coturn relay 上 `RecvMeta.len=1452`、adapter `try_send` 拒绝 1453；必须核实现行代码、gate 与所有仍对外使用的报告口径一致。

## 必读与路径

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；只操作 `Chenova-Ornova` 的 `dev2` 工作树。读取 `control2/tasks` 与 `control2/reports` 中的 121、122、126、131、137、139、142，以及 `Chenova-Ornova/.github/workflows/protocol-control2.yml`、`impl/tests/relay/run_cloud.py`、`impl/tests/relay/turn.rs`、`impl/src/transport/relay/queue.rs`、来源锁与 Ornova `git status/diff`。需要审阅者依据的参考工作区就是上述 MoFo-Remote(2)/Chenova-Ornova，不得访问另一组对照目录。

## 独占写入范围

允许修改 Ornova workflow、relay runner、TURN integration test、queue 测试辅助，以及本任务和 `control2/reports/144-ornova-turn-takeover-review.md`。不得修改 Oreach、Onexus、根交付脚本、其它任务/报告、`main`/`dev`/`main2`，不得提交或推送，不要派生或联系其他代理。

## 核对与实施方案

先确认分支和当前 diff，检查目标文件行尾；在报告中先写待核对方案，再决定是否修复。对现有实现作完整接缝审查：

1. 专用 hosted TURN job 的 branch-policy/lock/source/Linux/build 依赖、coturn 固定来源与归档哈希、隔离 namespace、原九项场景和直连回归是否保留、失败日志 `if: always()` 上传及最终 fail-closed gate。
2. 边界 probe 是否实际从真实 coturn relay 的 `RecvMeta.len` 取得双向 1452，实际 adapter `try_send` 是否双向拒绝 1453、拒绝包是否确认未达；mTLS/QUIC 应用层 1414/1415 证据是否被准确分层描述。
3. coturn 与测试日志写 artifact 前的字节级密码替换、原子写入/回读、错误占位、results 与 manifest 摘要、最终 gate 扫描是否形成闭环。
4. workflow final gate 使用的 schema 是否确为当前 `ornova-relay-boundary-v2`，是否拒绝旧算术 v1 证据、错 SHA、错方向、短读数、日志残留或缺失场景。
5. 对确有影响实际 hosted CI/secret 泄漏/真实边界判断的问题，限制性修复；同时修正本次接手报告与旧报告中的过时结论，但不要为格式或理论边角重写无关文档。

只允许 Python/JSON/YAML/bash -n/AST/文本/行尾/diff 检查及仓库已有的纯文件 fixture；不得本机运行 Cargo、Rustfmt、coturn、TURN 网络、应用、媒体、Sunshine/Moonlight、模拟器或驱动。不要把静态通过表述为 hosted 通过。

## 务实原则

只报告现实中会令 hosted job 失败、秘密进入 artifact、或令 1452/1453 证据失真的问题；与当前代码无关或几乎不可能发生的理论风险列建议即可。不得降低真实场景、门禁或证据要求来换绿。

## 最终交付

在报告写清复核文件、发现与修复、运行的具体静态检查及结果、实际残余条件和 dispatch 命令；明确新 SHA hosted relay 与 gate 仍待云端执行。保留所有既有未提交改动。
