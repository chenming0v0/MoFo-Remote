# 451：普通Engine云端流测试并发失败闭环

首先全文读取本文件，压缩后重读。只在指定temp树工作，不派生或联系其它代理。最终报告返回父流程；运行期间不要发消息。用户已授权持续修复，先写方案/基线/写集，后改代码。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)
O=R/Chenova-Oreach只读
W=R/.temp/agent-worktrees/oreach-451-engine-fixtures
分支codex/engine-stream-fixtures，基线6568d4576dcd0588eb5ab0c1f0552f7ea13c6ec3。
原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。
遵守R/control2/CLOUD-ONLY.md：本机不编译、不运行Rust/格式器/C++/Kotlin/JVM/应用/媒体/socket服务；只Git、Python AST/文件/hash/归档/内存模型与GitHub编排。不要设置假hosted环境绕过限制。

实际失败：91f382479f1686ee037034e2a64adbc6d8a19af3 engine run46782029867/attempt1，linux job143122450464。完整failed日志在C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/451-engine-91f.log。原ACK --lib缺env已经447修好，本次普通--lib通过；ticketed-punch job143122450445实际已success。新的失败是media_stream_change普通并行执行15项，14项在stream_support.rs:623遭Busy“本进程已有活动客户端”，仅1项通过。同一SHA专用stream-manager run46782029794用--test-threads=1实际36 Rust+27 Python全部通过，原始证据在父scratch/447-current-cloud/46782029794。不要把新失败说成全部功能失效，也不能取消单客户端生产约束。

父本地还看到worker.rs新增#[cfg(test)] mod tests放在stop/missing函数之前，而engine-control2有clippy --all-targets -D warnings。请按实际规则核此可达lint问题并最小迁移测试模块到文件末尾（如适用），不要动生产地址/路由逻辑。本机不能跑clippy，真实云端执行。

任务：
1. 全文读engine-control2、stream-manager-control2与已有manager生命周期测试/stream_support/stream_change/wire/ACK测试、原媒体客户端单进程许可机制。写具体方案后，修实际普通并行测试与真实资源模型不匹配。优先在测试夹具按已有风格提供正确互斥/清理隔离，使原断言和真实join/生命周期保持；若更合适在固定工作流对明确依赖单实例的测试串行，说明依据。不得靠放宽Busy、吞失败、删除方法或修改生产全局单客户端限制过门槛。
2. 查普通Engine入口接下来实际会执行哪些新增集成测试，环境与专用ACK/真实tsnet前提是否一致，只处理此真实入口可达的不匹配；不为未调用场景扩写。所有原合同8/manager18/生命周期4/ACK6保持，新Windows端点测试保留。
3. 编写临时Python源码绑定/内存模型复现并发Busy、修复的隔离与原清理顺序，检查原源码测试名单和断言完整。允许纯文件/mock回归；所有Rust执行只云端。
4. 可修改：tests/media/manager内与失败直接相关测试夹具及精确相关测试；.github/workflows/engine-control2.yml中对应执行命令/证据步骤；engine/core/src/media_manager/worker.rs只允许测试模块位置调整。生产core其它文件、Android、公共UI、Windows S1 runtime包/媒体workflow、来源锁/MTU只读。
5. 可新建专用engine-stream-fixtures-control2.yml，精确仅允许codex/engine-stream-fixtures/dev，使用真正GitHub-hosted、固定Rust1.100.1，复用普通Engine失败时相同test命令/并发设置及必要前提，保存方法与源码/run/attempt证据。允许仅推codex/engine-stream-fixtures并连续云端编译/修复/验证，不能推dev/main或改父workflow其它job；不得重复触发已有运行。保留失败原产物，不用后一次成功覆盖。不要运行全部无关主机媒体。
6. 真实云端通过后精确提交并报告完整SHA/云run/attempt/每方法与skip/失败计数、API产物大小/digest/CRC、源码绑定和剩余边界；如真实阻断超写集，交具体patch与原因。R只新增control2/reports/451-engine-parallel-fixtures.md/.json，不提交父仓。写集文件路径和hash都要列明，专业中文commit/注释，LF，不clean/reset/rm-rf。务实只报本次现实问题，不做理论防御或无关重构。
