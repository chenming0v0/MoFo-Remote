# 413：Kotlin/Rust C0与Windows真实观察接线（主代理）

用户授权持续工作，主集成直接实施。基线Oreach09c4ea73cc7c7b92481d992887d3e75135aa7272，原型只读、261/265 WIP保留。404/406/407/410报告已全文复审并关闭owner；404已推Ornova7e2bb8266b4779e5f5e7a2f3663a0bbd68edafe1但真实CI尚待验，暂不改Oreach依赖pin。411与412独占route/client，408独占Android client，不并写。

方案：复审406实际Kotlin状态/严格解析/默认Unsupported，拣选c44ead6；复审407原生成功AVFrame来源/同tag呈现/恢复清空/锁序，拣选7a0b3c8；拣选410最小std::string转换与hash/catalog链dbcc2f6。合并后按407精确delta补sources.json独立私有export（冻结v1不变）、tests/media/windows-client/CMakeLists.txt追加stream_observation.cpp及SDL依赖、reorder/cloud_main.cpp追加实际场景、Windows probe纯Python步骤加15项观察回归。核sources.json是否列在来源锁integration_files，若没有则不改公共锁；现410负责的公共锁/catalog整体核验保留。

C0既有Rust已云端11项通过，Kotlin新增32项必须进入Shared UI实际源码发现与根必需两类。根仅shared-ui-contract必需类追加、STATE/本报告/gitlink；375依然拥有scripts/QA，不应用405直到其交付。源码/行尾/冻结header与vendor检查，针对当前合并变化运行15项观察+必要既有mode/reorder/live源码检查，以及Kotlin两平台S0纯Python；禁止本机编译/应用/浏览器/媒体。

所有必要Oreach增量先精确提交并推dev，云端同SHA验证；统一固定CONTRACT_SHA为组合C0真实提交（Rust/Kotlin类型名按实际源，默认不开放S1）。395执行任务重新划分为core/tailnet独占M1，411和412拥有原M2/M3，后续396/397必须包含输出观察基线。四仓保持草稿，不合main。专业英文前缀中文正文/注释，精确git add/commit --only，不clean/reset--hard/rm-rf，临时文件放fastctx scratch。


主复审新增实证：406把三处PTS用Long/nullableSigned解析，而已冻结Rust v2和native都是u64；同时Kotlin拒frame_index=0而native/API允许。为消除真实跨语言合同不一致，主集成将新CurrentStream*中的PTS统一ULong/unsigned、允许零帧索引，并加一项完整高位PTS/零帧序号/负数拒绝回归；原v1时间字段不变。该变更仅新C0的Observation/StatusJson/Json辅助和既有新ContractTest，不扩运行中的代理写集。
