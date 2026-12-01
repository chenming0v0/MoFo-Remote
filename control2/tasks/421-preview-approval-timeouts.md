# 421：修复真实云端原型批准回归的两项超时

状态 ACTIVE。用户授权持续实现及temp独占工作树。独立执行，不派生、不联系任何代理。

## 路径、固定来源和边界

R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。
执行树 W=R/.temp/agent-worktrees/root-421-preconnect-approval，分支codex/preview-approval-timeouts，固定根基线2bf4b6ebe302f317b23628bf372eb635288da898，Oreach固定3fe448a0ac2fbef4ee32a7c67818c4ab6b8cf0a7。
云端失败run46764648699/attempt1/job143062124811；PR同head run46764658750。原始失败日志父scratch C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/421-prototype-failed.log。
先全文读本任务、R/control2/CLOUD-ONLY.md、reports/391与402、design-preview实际源/测试/Gradle工作流。先写报告方案，核Git差异和CRLF，然后编辑。上下文压缩重读本任务。
本机禁止任何编译、Gradle/Kotlin/Java/Node/npm/cargo/rustfmt/C++/浏览器/应用/媒体/OCR；只Git、Python源码/归档/hash/静态mock和GitHub只读取证。不启动服务、不伪造CI环境。不得push/dispatch/cancel；父负责同SHA云端验收。

## 实际失败和目标

实际Wasm主/测试均编译成功；355 tests completed, 2 failed，均kotlinx.coroutines.TimeoutCancellationException：DemoPreconnectApprovalTest.androidExplicitApprovalRejects120AndRequiresSecondApprovalAfterRestore 与 windowsExplicitApprovalRejects120AndRequiresSecondApprovalAfterRestore。
源码与生产语义结合定位真实超时点；保留一次120显式批准→真实能力拒绝→恢复30/8000→第二次显式批准→Submitted/零帧/confirmed null的完整业务路径，不能通过删测试、改成直接状态赋值、延长超时掩盖条件错误或弱化断言过关。
生产Oreach402已修新批准清理旧notice的时序；必须核对当前Demo适配是否还假设旧notice/生命周期。Wasm测试环境可能runTest调度不同，按真实代码与实际XML/日志判断，不预设根因。

## 独占写集

只写W/design-preview/src内与Demo批准场景直接相关的Demo引擎/平台夹具和DemoPreconnectApprovalTest及必要专用辅助文件；允许针对该具体故障的根Python源绑定回归。不得写Oreach任何文件（父I1及416等正在独占），不得改像素阈值、需求清单、工作流、其他代理路径或原型。
父仓只写R/control2/reports/421-preview-approval-timeouts.md，不提交该报告。其他临时放自己的fastctx scratch。W根没有初始化子模块，读取O生产源码以固定Git blob/绝对路径为准；不要改其gitlink或初始化/复制源码。

## 验证、提交与交付

编写临时Python验证脚本真实绑定修改前后源码，复现该超时的状态/调度路径、完整两次批准、保存不连接、拒绝不丢诊断、第二次批准清理与无自动重连，准确标记static/mock。可读云端XML/源码/日志。只修现实触发问题；不报告理论边角，不牵涉无关功能。
保持UTF-8/LF，无无关格式变化；git diff --check。精确git add及git commit --only，英文前缀+专业中文标题和详细正文，代码注释中文。不要clean/reset --hard/rm -rf。
完成报告给完整提交SHA、精确文件、根因/调用路径、临时复现结果、云端待验及必须由父运行的目标；说明原355测试、168交互/157业务图/64三联未弱化。完成后直接最终回复，不联系其他代理。
