# 433：父集成同owner的FFI适配与生产输入启用

父独占。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，W=R/.temp/agent-worktrees/oreach-433-stream-assembly，分支codex/current-stream-assembly，基线015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5。P=旁MoFo-Remote(3)只读。W临时拣选397四提交仅为精确类型依赖；最终仅整合父433独占补丁，397正式交付链由429复审集成，避免重复导入。396Windows最终接口到齐后再接。已读395/397/411/412/420/424报告、C0 traits、实际FFI和平台输入源码；先方案/diff/LF，压缩重读。

1. 在FFI公共小模块将manager.stream_route_events映射RouteEpochEvents；同一个proxy同时登记v1 route与v2 route，按真实协商profile选择10/18封套，configure_stream_route_validation捕获该proxy。不得新建reader/批准/lease/route。1418对1414容量现实接缝交431独立源码核查，结论前保持现有完整1400声明，不伪造缩包或单端降级。
2. Android runtime保留同factory/client/host Arc以及基准StreamAdaptersV2；实际每次install proxy重配四个扩展，Tailnet host使用当次namespace实例。Host包装六方法委托同native，核同job/context/lease及停止；初次prepare仍会话级取消。
3. Windows以396实际构造/观察接口为准，同样保留同factory/client/host Arc、route槽/唯一reader及namespace。不改396仍在工作的文件；最终报告后复审再集成其delta。
4. 公共input barrier必须在可选v2 status attach前也能管理普通v1输入：以同owner已submitted/streaming的attempt+target维护epoch，不能因旧engine无status而把输入全部阻断，也不能晚attach时清掉已按下的键。UI canControl继续要求真实首帧，barrier只做身份/串行隔离。加实际协程回归；当前流change仍必须有真实status和完整options。
5. 429完成后核Androidcoordinator全部输入队列、stop最早retire/同Projection、音频恢复；396完成后核Windows shared以及独立MediaSessionController发送点。仅全部生产路径、ABI/导出/FFI齐备后显式enabled=true。默认C0与不支持场景继续原播放；saveNext不触发change，媒体外的错误不自动重批。

独占写集engine/ffi的装配小模块及所需旧文件、shared domain CurrentStreamInputBarrier及对应test；平台enable/发送点需原owner完成并关闭后再追加，429期间不写其平台文件。430独占coreRust/合同测试，不改；432独占UI编译/原型，不改；429独占来源锁/catalog/Cargo.lock不动。
本机仅Git/Python源码解析/hash/静态mock，禁止编译/格式器/设备/服务/应用/浏览器/媒体。先真实源码确认再编辑；临时source绑定/时序复现脚本，实际类型/媒体必须同SHA云端。精确add/commit --only，小模块、UTF-8/LF、英文前缀专业中文详细正文；不clean/reset--hard/rm-rf。最终报告明确FFI装配、启用与实际云端验收各自状态。
