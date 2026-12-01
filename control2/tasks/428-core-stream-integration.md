# 428：父集成manager合同复审与实际云端回归

父独占，W=R/.temp/agent-worktrees/oreach-428-core-integration，分支codex/current-stream-core-integration，基线Oreach d44b203，按顺序拣选395三个提交。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，P=旁MoFo-Remote(3)只读；已全文读395交付及主要stream_*、两端合同验证器与真实tests。修改前diff干净、LF。

复审的真实接缝问题：
- manager初次流未切换即Stop时idle()仍输出idle+closed/stopping，Kotlin严格合同只接受idle+stable；事务stop可输出stopped+stopping/cleanup_pending，而Kotlin旧Stopped仅允许closed。统一v2语义：无请求可返回idle或stopped；停止中必须stopping/cleanup_pending，回收后closed且cleanup_pending=false，绝不视作Applied。Rust与Kotlin验证器及manager实际null-query保持一致，冻结v1不改。
- stale revision拒绝须保留请求expected_stream_revision作为from；当前代码用最新revision会破坏原key绑定。业务失败仍能在正确原请求下返回，不能误触发未知回复全停。
- client abort到截止仍收不到旧流可用证明时不能直接Ok；保留原错误并完整停止。给真实manager受控回归增加未确认abort窗口覆盖。
- idle capability在停止、未开始播放或交易active时不得继续声明can_change_current。

写集：395 core stream小模块、必要media-api/src/stream_validation.rs及v2测试、app CurrentStreamStatus.kt及既有合同测试；engine-control2.yml增加普通13+3目标，新独立stream-manager-control2.yml用于真实hosted快速类型/普通manager/wire回归和精确原日志。专用1项Tailnet待424真实testcontrol runner整合后再接，不能默认ignored算通过。不碰424现有media工作流/transport/client文件、396/397平台或423/425UI。
本机仅Git/Python源码/语法/hash/mock，不编译、rustfmt、Gradle、服务、socket、媒体、浏览器。云端lock-refresh自动产生rustfmt.diff，精确验源/摘要后回填再同SHA编译。先编写临时源码绑定复现并添加必要真实Rust/Kotlin回归；只修真实合同不一致，不泛化防御。任务完报告静态与真实云端分别状态。
精确add/commit --only，英文前缀专业中文正文，UTF-8/LF，无clean/reset--hard/rm-rf。
