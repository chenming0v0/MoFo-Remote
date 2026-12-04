# 402：正式连接前失败恢复与第二次批准生命周期修复

用户已授权持续工作、temp工作树及子代理。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY及reports/391-preconnect-explicit-peer-approval.md、370/381/390相关报告和正式源码。先在R/control2/reports/402-preconnect-error-lifecycle-fix.md写方案、owner、精确基线、写集和LF。独占树R/.temp/agent-worktrees/oreach-402-preconnect-retry，分支codex/preconnect-error-lifecycle，从36ef872da9da655c0e5195670a6e2f0d42a6d76d创建。

391在根独占树R/.temp/agent-worktrees/root-391-peer-approval交付9b12fdd5d03bbca104f4164129339a52e0125f7e，owner已完成关闭。根新增真实Canvas显式伙伴批准→合成30能力拒绝120→恢复30/8000→二次批准路径与Kotlin回归；正式源的两个问题阻塞该路径：MediaStore释放保留notice，新Connect未清理，UiModelProjection投影旧媒体错误，两端model的fail锁存使第二次弹窗仍失败；PhoneRouteModals先读connection.notice使正常回收cancel覆盖原能力错误。391报告第113行后有三文件建议补丁，完整临时patch位于C:/Users/HEI/.fastctx/world/conversations/codex-98b02c85/scratch/391-main-integration.patch。必须独立验证实际调用与竞态后决定实现，不能盲目照贴。

独占写集：app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/MediaStore.kt；ui/integration/UiActions.kt；ui/phone/business/PhoneRouteModals.kt；与此相关commonTest中的连接前配置/生命周期回归。优先把回归加入现有类，避免无关合同计数变更；若必须新增类，在报告给父集成根shared-ui-contract精确增量，不写父仓该合同。必要PhoneModel/DesktopModel只有上述三处无法合理解决且已说明实证时才可改本问题对应分支，不改样式与原型。根preview/QA由父集成，不能改；Windows/Android平台、engine/domain其他业务、S1合同均不在写集。

需求：只有新显式Connect通过所有前置校验、旧媒体资源完全释放后才清理旧错误；保留旧submitted/attempt/revision及失败页信息直到新连接真的开始；不能消除新attempt自己的失败，不能用旧异步回调重新污染新attempt；未批准不能begin，第二批准必须新session/generation，取消/关闭必须完整释放。手机失败页优先显示实际媒体失败，正常连接错误依旧可见。不能自动批准、绕能力策略、假confirmed/帧数或放宽391新断言。

必须临时Python模型/mock复现旧完整调用顺序→具体错误→修后结果，同时增加有意义的真实Kotlin回归供云端执行：初次120拒绝、恢复保存保留旧冻结值、无批准等待、二次明确连接/批准进入WaitingForFrame而非fail、第二次实际失败仍显示、无效连接动作不能清旧错误、资源占用不可清、取消/旧回调隔离。结合已有正式回归复用，不造与本次无关极端输入测试。核三文件patch对其他用户路径/原型语义的影响。

本机CLOUD-ONLY：只有Git/GitHub读取、Python文件/hash/归档/静态/mock；禁止Kotlin/Gradle/Java/Node/browser/应用/媒体、Cargo/rustfmt/C++/ADB。临时脚本放你的fastctx scratch；精确git add/commit --only，专业英文前缀中文正文与注释，UTF-8/LF。父仓只写指定报告不提交；不派生/联系代理、不push/dispatch/cancel、不clean/reset--hard/rm-rf。最终交完整SHA/写集/现实根因与复现/静态结果/云端待验/根合同需更新片段。压缩后重读本任务。
