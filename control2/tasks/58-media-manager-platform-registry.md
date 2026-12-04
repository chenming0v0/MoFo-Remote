# 58：核心媒体会话管理与FFI平台注册阶段B

完整读取 control2/CLOUD-ONLY.md、tasks/37-media-00-contracts.md、reports/45-media-contract-phase-a.md、reports/49-control-plane-core.md、reports/53-standard-media-transport.md、reports/52-windows-host-implementation.md、Chenova-Oreach/contracts/media-v1.md、engine/media-api/src/**、engine/native/include/oreach_media_v1.h、core现有session/lifecycle/lib实现和平台EnginePort。

工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)。直接实施管理层，不仅规划。唯一可写 Chenova-Oreach/engine/core/src/media.rs、engine/core/src/media_manager/**、engine/core/src/session.rs、lifecycle.rs；engine/ffi/src/**、engine/ffi/tests/media*；engine/native/registry/**；tests/media/manager/**。本任务明确不得修改core/lib.rs/core/Cargo.toml/根Cargo、控制面目录（主代理要整合49）、media-api、media-client、media-transport和平台sink/host，也不改app共享UI/平台入口/Gradle/CI。需要lib/manifest入口改动放integration.patch或报告，主代理顺序合入。

1. 按45合同实现media.capabilities/host.prepare/pair.prepare等完整请求分派/状态/取消及资源所有权、单会话generation、授权SessionLease/RouteLease与平台注册token。首帧必须来自真实FramePresented，不能connectionStarted伪Streaming。
2. 目前49认证引用仅diagnostic_echo，53提供Grant::MediaSession。不得自动升级诊断权限。设计真实独立媒体授权/手动邀请接线，并在本范围实现；后端media_session与core控制面扩展由后续owner。管理器能消费传入的已认证媒体transport和具备明确批准的lease，不能公开可伪造租约。明确跨端PairPrepare/armed/PIN/完成消息由可信媒体control通路承载，关联peer/session/generation/attempt，拒绝迟到。
3. 可注入真实HostBackend/ClientBackend/GameStreamRoute/VideoSink/AudioSink适配，不做伪装成功的默认backend。51、54、55、56、57仍在独占实现，依据冻结trait接入构造器通过报告约定；主代理后续装配。WindowsHost具体接缝已存在可只读。
4. 实现C ABI平台注册surface/capture/acquire/release/token。Windows HWND与Android JavaVM/GlobalRef/Surface受本进程registry生命周期保护，JSON不接受指针。不得未授权卸载/持有失效引用。ffi可信初始化需要为49配置TS/official origin提供平台专用API，若不能同范围完成清晰交接。
5. 有界队列、锁外阻塞、停止按合同先切断输入/路由再上游stop/join再释放sink/平台，失败要真实可重试；不泛化框架。

所有shell fastctx，用户禁止本机编译/运行调试Sunshine/Moonlight/APP；只编辑静态验证，真实验证在GitHub。禁止Git写、联络/再派代理、其他组/main/dev。先方案/源码确认/CRLF，提供有价值的云端生命周期测试和消耗真实适配的测试入口。完成报告 control2/reports/58-media-manager-platform-registry.md，列修改路径、签名、可应用接线patch、验证命令与确切未验证项。
