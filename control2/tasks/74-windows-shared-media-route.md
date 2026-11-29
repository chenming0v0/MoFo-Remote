# 74：Windows共享媒体入口与可信控制面接管

先读 CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/65-core-media-authorization.md（实际文件名用rg查）、reports/66-native-facade-windows-app.md、reports/71-shared-media-controls.md，以及本任务书。工作根仅 C:/Users/HEI/Desktop/MoFo-Remote(2)，所有路径均以它为根。用户已授权实施；先在报告写方案，再核对源码/行尾/diff后编辑。不联系、派发其他代理，不做Git写入/提交/推送，不访问另一组目录，不碰main/dev。

硬约束：本机禁止安装、启动、运行、调试Sunshine/Moonlight/本项目应用，禁止本机runner，禁止本机Rust/Kotlin/C++应用编译/运行测试。只编辑、静态解析/格式/hash、GitHub只读；完整编译验证由主代理统一云端。测试脚本要写，临时静态验证可运行，应用测试不得在本机执行。不要rm -rf。

目标：71共享OreachApp正式media_session申请/审批已经完成，66目前Windows独立邀请UI不能消费该route。实现真实MediaPlatformPort，并把71共享UI正式挂到Windows平台。控制面已经批准并创建同一MediaManager，禁止重新创建媒体邀请/重复authorize；必须接管65 Engine.take_media_transport(route_id)的唯一RouteTransport与同一AuthenticatedSessionRef，严格匹配profile/route/session/peer/role/generation/grant。start返回58真实OperationAccepted，然后共享UI只在真实首帧后显示Streaming。

独占编辑范围：
- Chenova-Oreach/desktopApp/src/main/**、src/test/**（延续66全部，不改Gradle）
- Chenova-Oreach/engine/ffi/src/assembly/api.rs、authorization.rs、windows.rs、mod.rs，以及新control-plane装配模块；不得改assembly/route.rs（73独占），不得改变windows.rs中DatagramRequirements/MTU策略（73后主集成）。
- 必要时engine/ffi/src/trusted.rs；不得改lib.rs、platform/**、Cargo.toml/lock或核心。
- Chenova-Oreach/tests/media/app/windows/**、相关新ffi独立测试文件（不改media_registry.rs）
- control2/reports/74-windows-shared-media-route.md

其他运行代理：67独占Android app/Java、68独占scripts/media和媒体workflow/源码锁、70独占design-preview、72独占core/control_plane续租、73独占Ornova传输/media-client/moonlight patch/ffi assembly route。不得编辑这些文件，不得给他们发消息。71已完成关闭，共享源码接口可只读稳定使用。

实施要求：
1. 使用report71的MediaPlatformPort/MediaContent，实际启动时核对可信Rust session，交接唯一reader。可新增UniFFI route接管/取消/释放入口，为后续Android复用保留合理平台中立参数，但本任务必须完成Windows路径；不得信任普通JSON DTO授权。
2. 继续66的受控Sunshine子进程/真实MoonlightClient/WindowsSinkFactory/GameStreamProxy。保留手动邀请为高级入口，正式UI不靠手工粘贴邀请。
3. 真实HWND/Canvas/surface从authorization出现即可准备，不能等待target造成启动互锁。跨四导航保持owner。输入只发当前manager媒体，关闭/失焦/停止ReleaseAll。控制不支持则准确禁用，不虚假成功。
4. start不得拿全局锁阻塞cancel；interrupt能并发唤醒offer/配对/启动。release需Closed/join/unregister后才能销毁窗口；busy保留所有者可重试。onUiDetached交Application scope收尾，不遗留后台capture/输入。
5. PIN来自可信当前attempt，否则保持空；禁止伪PIN/日志secret。DPAPI按profile的配对材料持续沿66。
6. 保留默认深色、miuix、四导航、设备远控、服务器账户优先级；正式入口不再另造冲突导航。Win与共源原型的共享内容一致，平台画面窗口仍可独立。
7. 增加有实际意义的状态/映射/取消/释放测试及GitHub云端运行命令，使用临时静态验证脚本检查语法和边界。只报现实会发生的问题。不得删原测试或以mock宣布媒体成功。

报告必须列方案、实际接口、精确改动文件、验证及未验证原因、主代理集成步骤。如需要改独占范围外lib.rs/Gradle，交独立建议补丁而不是直接改。不得将其当任务完结而漏写真实Windowsport。完成后发最终报告供主代理审核关闭，不联系其他代理。
