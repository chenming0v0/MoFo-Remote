# 75：Android可信媒体装配与共享入口

工作根仅 C:/Users/HEI/Desktop/MoFo-Remote(2)。先完整读 CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/67-android-app-media-assembly.md、reports/71-shared-media-controls.md、report55/56/58/65（用rg查精确文件名）、Chenova-Oreach/tests/media/app/android/README.md、engine/host/android/integration.md。用户已授权直接实现，先方案并核对源码、diff/CRLF，再编辑。不用rm -rf，不Git写入/推送，不联系或再派代理。

本机绝对禁止安装启动调试Moonlight/Sunshine/应用/模拟器、自托管runner，禁止本机Rust/Kotlin/Java/C++编译与测试运行；仅编辑/静态解析/格式/hash/GitHub只读，应用验证由主代理统一云端。

背景：67已完成Android壳、平台JNI/权限/Surface/Projection/Keystore/正式harness，但FFI仅有Windows媒体业务。71共享OreachApp已有MediaPlatformPort与MediaContent，必须统一正式设备/线路/审批入口，不能停在PendingAndroidMediaIntegration或独立手动邀请面板。65控制面已明确批准media_session、同一MediaManager、唯一RouteTransport。72在加双方续租，73在修标准MTU，74负责Windows。

你的独占：
- Chenova-Oreach/androidApp/**（67全部已完成，直接延续）
- Chenova-Oreach/engine/ffi/src/lib.rs、platform/**；新 engine/ffi/src/android_assembly/** 或 android_assembly.rs、相关新测试（不要改media_registry.rs）
- Chenova-Oreach/tests/media/app/android/**
- 如必须，engine/client/android/java/** 及 engine/host/android/java/**，但不能改变固定来源hash涉及文件，改后在报告给精确hash供主代理更新锁。
- control2/reports/75-android-trusted-media-route.md

禁止修改engine/ffi/src/assembly/**（74/73拥有）、trusted.rs、core/**、media-client/**、Cargo/lock、scripts/media/**、native C++/source锁/workflows/shared app/**/design-preview/**。新Android入口单独#[uniffi::export] impl Engine，用唯一的新名字如android_media_*，避免74正在修改assembly/api.rs；lib.rs在你范围内，可接模块、字段、shutdown。原公共API如果需支持Android且在别人的文件，只交补丁建议给主代理，实际Android调用你新导出的可信入口，不等待他人改完。

目标与要求：
1. 实现实际AndroidHostBackend、MoonlightClient、AndroidSinkFactory、同Engine PlatformRegistry/PlatformToken、GameStreamProxy、HostHooks、Keystore配对秘密装配；媒体库可能从APK zip路径加载，不canonicalize不可用zip路径/复制加载第二份DSO，遵循67 load顺序。
2. configure_platform_android或等效入口仅可信应用初始化调用，普通request/网络DTO不能注册指针/绝对路径。isAuthorized直接核验当前lease/media/session/generation与平台token，而不是JSON状态或固定true。
3. 正式MediaPlatformPort.start严格核对同Engine AuthenticatedSessionRef的profile/route/session/peer/role/generation/grant，再唯一take_media_transport(route_id)，不重复邀请、不重复authorize。client只取真实offer与唯一acceptor；host正确准备真实capture_id后host.prepare。保留实际手动邀请诊断入口可选兼容，但不可代替正式控制面媒体。
4. 在OreachApp注入port/content、复用71四导航/审批/首帧状态；Surface在authorization可得时挂载，不等target造成死锁；Projection真实用户授权与前台服务，可拒绝、取消、旋转、重复启动。API34+坐标限制如确实不能解决保持真实仅观看，报告清楚且不得声称全部输入完成。
5. interrupt与start不共享阻塞锁，Application级scope处理离屏/销毁；busy保留所有者、stop/Closed/join/unregister后才销毁Surface/capture。disconnect与release等待必须能被唤醒。输入ReleaseAll，旧generation迟到回调拒绝。
6. 更新真实harness走正式批准/平台入口，保留PixelCopy动态nonce、按钮/文本真实回传、真实音频观察及失败证据；增加有意义的权限拒绝/重复消费/取消/旧session测试；脚本只云端运行。
7. 冻结58 ABI/共享71API尽量不改；Cargo依赖如需新增写清精确manifest补丁由主代理改，不能用缺依赖为理由停止实现。不要造stub/no-op宣称完成。

最终报告写精确文件/导出接口、主集成manifest补丁、验证命令、实际静态证据与云端待验，不把源码完成当运行通过。保留专业中文注释和模块化，务实只修现实问题。完成后最终通知，不联系运行代理。
