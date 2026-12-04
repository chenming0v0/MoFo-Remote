# 412：公共Moonlight客户端同批准重启与已有配对核验（395 M3拆出）

用户已授权继续实现、temp工作树与子代理。394最终合同已父集成复审，接受公共media-client最小解冻以支持已有配对身份核验和新native重启，冻结C sink与vendor仍不改。403 Rust C0在09c4ea7/run46761200839真实11项测试通过；411负责route epoch、407/408只做两端native观察，父集成管理公共合同/装配。395后续将排除你的写集，不自行派发或联系395。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、design/stream-change-v2.md第1/4/6.1/6.5/8/9节、reports/394/403/409及实际media-client session/ffi/client_bridge/配对缓存/SinkFactory/原测试；先写R/control2/reports/412-client-cached-stream-restart.md方案/owner/基线/写集/LF。固定基线09c4ea73cc7c7b92481d992887d3e75135aa7272，独占树R/.temp/agent-worktrees/oreach-412-client-restart，分支codex/client-cached-stream-restart。

独占仅engine/media-client/src/{lib,session,ffi}.rs及新stream_restart.rs/必要职责小模块；engine/media-client/native/client_bridge.c与新client_stream_control.h；tests/media/protocol/test_stream_restart.py及新增必要native cached-restart测试文件；engine/media-client/Cargo.toml仅注册新测试，不改依赖；既有tests/media/windows-client/native_loading.rs只为可选符号/原兼容回归必要新增，不覆盖其他平台测试。不得写core/manager/route、平台Windows或Android、公共media-api/native冻结头、上游vendor、workflow、锁或sources.json导出表。需名单/CMake接线delta在报告给父集成。

目标实现ClientStreamControl（Rust C0真实签名）于同一MoonlightClient inner/slot。原start的pair.prepare/PIN路径、停止interrupt→wait_start→native.stop→sink.close→native.destroy→slot清空保持；新增restart只在旧slot已清空、request context/StreamKey/lease/route/Surface有效时创建新session/native并用新OperationContext与事件wrapper，复用同client_unique_id、原gamestream/v1/<peer>/缓存。本层不能重建lease/route/take_route/authorization，也不能调用旧pair.prepare造成第二attempt；成功复用真实list/select→launch(false)或同appBusy时resume(true)→LiStartConnection。缺配对缓存/证书变化或取消应失败并完整回收，不自动PIN或伪造成功。

新增可选私有导出oreach_media_client_revalidate_pairing_v2(uint64_t handle, oreach_media_error_v1*)，本地client_stream_control.h声明。新句柄configure之后、未launch状态调用既有ensure_server，通过真实HTTPS serverinfo检查paired、固定证书与可信offer一致；绝不调用gs_pair，不清配对记录。ffi loader可选加载，缺符号不影响所有旧v1功能，ClientStreamControl.supported=false供manager在drain前拒绝。不得更改oreach_media_v1.h或旧导出布局，不能把新私有符号加进冻结v1表。

参考真实manager配对只能一次的阻断先用临时Python模型/源码约束复现；再实现实际Rust/C和有意义云端测试源码：初次仍pair、同批准缓存restart两次、新native句柄/同route/Surface、无重复PIN、缺可选符号原start正常且restartUnsupported、旧slot未join拒绝、缓存撤销/证书变化、不允许跨session/旧key、取消任一步及finally回收。外部协商/route commit由manager负责，但本层不可凭一份请求重新授权或复活取消lease。模式/音量由现有平台选项恢复接缝，不伪造实际回执。

本机只有Git/GitHub读取、Python文件/hash/静态/mock；禁止Cargo/rustfmt/C/C++编译、FFmpeg/应用/网络服务/浏览器/媒体。临时放自己的fastctx scratch；禁push/dispatch/cancel、派生/联系代理、clean/reset--hard/rm-rf。精确git add/commit --only，英文前缀专业中文正文/注释、UTF-8/LF。父仓只指定报告不提交。交完整小提交SHA、文件、真实API/私有导出/构建名单delta、复现和静态回归、同SHA云端待验。压缩后重读。
