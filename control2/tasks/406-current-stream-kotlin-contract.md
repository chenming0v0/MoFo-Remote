# 406：S1共享Kotlin公共合同与默认不可用行为（C0侧线）

用户已授权持续实现、temp工作树及子代理。394最终572行设计已由父集成复审、owner关闭。父代理正在独占403树写Rust media-api的C0类型/Schema/四trait；你负责互斥的共享Kotlin合同，交付后合到同一CONTRACT_SHA，再派发平台任务。先全文读R/control2/CLOUD-ONLY.md、design/stream-change-v2.md（尤其§2、§4.5及C0/I1）、reports/394及当前S0 StreamConfiguration/Owner/Store/Port。先在R/control2/reports/406-current-stream-kotlin-contract.md写方案/owner/写集/LF。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。固定基线bfc165aef412a4c944ae2927c1ba3b72996ec860（已含402正式重连错误修复）。独占树R/.temp/agent-worktrees/oreach-406-stream-kotlin，分支codex/current-stream-kotlin-contract。

仅写app/src/commonMain/kotlin/io/github/chenming0v0/oreach/domain/StreamConfiguration.kt、StreamConfigurationOwner.kt、新CurrentStreamConfiguration.kt及职责清楚的CurrentStream*小模块；新对应commonTest/CurrentStreamConfigurationContractTest.kt及必要纯文件测试。不得写MediaStore、UiInputSender、平台Windows/Android、engine、preview/QA、公共锁和workflow；完整I1输入接线及controller运行交易由父集成后续实现，本任务是可编译且默认不开放功能的C0，不假称S1已实现。

具体：固定CurrentStreamKey、CurrentStreamSubmission、CurrentStreamStatus、CurrentStreamTransport、InputPauseToken、MediaInputBarrier及StreamConfigurationPort可选inputBarrier(null默认)，按572行设计§4.5的精确签名。currentChange与初次submitted/attempt/confirmed分离，StreamChangeResult加入明确Pending/Applied与业务错误投影，不破坏旧分支的穷举when：先搜全调用点，若需平台改动不要越界，选择源兼容独立sealed结果或列父集成精确delta。同一owner持唯一StateFlow；next保存/旧流冻结语义不变。attachCurrent/beginChange/observeChange/retireCurrent应具备实际身份/revision约束和可测纯状态逻辑，但controller默认changeCurrent仍明确Unsupported，直到真正I1输入闸门/transport交易接通。默认不发送media.stream.change，不制造确认或帧数。

按完整独立v2 JSON定义提供严格status解析与request序列化（类型字段、显式nullable、未知字段和完整target/session/request/revision一致性），不要改v1 JSON/Schema；缺host实际参数/decoder输出/新帧不能投影Applied。status中accepted与actual严格区分；实际目标fps/码率与吞吐不同。request_id32小写hex；session_id沿既有身份，不假设一定hex。设计中的session_stopping/receipt_timeout/awaiting_receipts新错误示例须支持，未知/非法状态不能被当成功。

临时Python文件/静态/mock复现旧S0保存/冻结和新状态时序；真正Kotlin回归覆盖完整v2例子、缺字段/旧revision/跨会话/同请求重复、保存next不改currentChange、旧初次streaming回调不覆盖新的currentChange、停止后不能重挂、默认controller无副作用Unsupported、strictApplied缺项拒绝。这些回归本机不运行Kotlin。若新增required_test_classes，报告给根合同的精确追加片段，不写根合同。务实原则：只做合同所需现实检查，不造通用事务框架。

本机仅Git/GitHub读取、Python文件/hash/静态/mock，临时脚本放自己的fastctx scratch；禁Java/Kotlin/Gradle/Node/browser/应用/媒体/Cargo/rustfmt及所有编译。禁push/dispatch/cancel、派生/联系代理、clean/reset--hard/rm-rf。精确git add/commit --only，专业英文前缀中文正文/注释，UTF-8/LF。父仓只指定报告不提交。交完整SHA/写集/公开API/状态证据/根合同delta/云端待验。压缩后重读。
