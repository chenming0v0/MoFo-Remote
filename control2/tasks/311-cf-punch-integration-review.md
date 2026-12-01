# 311：审阅303真实CF→Rust UDP集成并修复阻断执行的问题

辰林授权继续实现、独立子代理和temp worktree。先完整读303任务和报告、CLOUD-ONLY、D022/D023，再写方案/HEAD/diff/LF到父仓control2/reports/311-cf-punch-integration-review.md。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，Onexus源仓Chenova-Onexus。303交付commit e7a51094abe737d8d552275451005fb45e7edf4f，尚未推送。创建新的 .temp/agent-worktrees/onexus-311-punch-review，分支codex/onexus-punch-integration-review，直接基于此commit。旧303工作树只读，主代理正独立审阅Android音量，不重复303审查。

独占303新增的tests/cf_punch_udp.py、cf_punch_runtime.py、cf_punch_checks.py、tests/CF_PUNCH_UDP.md、.github/workflows/cf-punch-udp-control2.yml及必要本场景纯Python测试；生产/锁/部署/能力开关只读。逐条追踪真实CF HTTPS注册/批准/签票→真实Rust UDP验票，确认Miniflare/Wrangler锁定版本实际CLI、D1/KV/认证/设备签名合同、Rust配置与进程启动清理、HTTP/UDP的timeout和去敏产物。确保不通过Python自己签票绕过CF，features.punch保持false，所有失败能传到job。对照当前代码与依赖源码/已有测试确认实际可运行性，不能只读报告。

如发现现实会发生的编译前/运行时阻断，直接在独占worktree修复并编写临时Python文件/内存/mock复现与审查，不增无意义防御、不降19阶段门槛。不本机运行Rust/Node/Wrangler/服务/媒体/构建，也不要伪造GitHub环境变量来绕过门禁。必要只读获取固定依赖文档/源码允许。现有303未云端运行，不得报告云端通过。

不能派生/联系其他代理，不能推送/dispatch或写主checkout；不clean/reset/rm-rf。仅修改实际必要文件并git commit --only；如果无缺陷则报告准确审查范围和验证实绩即可，不强造修改。最终交付父commit+修复SHA、改动路径、云端启动命令及剩余风险，主代理统一审阅整合推送。
