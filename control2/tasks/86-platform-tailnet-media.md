# 86：Windows/Android正式平台接真实TailnetMediaOwner

根C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach/dev2。先完整读CLOUD-ONLY及报告74/75/79、71共享端口、contracts/media-v1.md。用户已授权，方案/源码/diff/CRLF先行。不得Git写入、联系派遣代理、本机应用/编译/模拟器/驱动运行；全部真实运行仅GitHub云端。

79已提交ac7ff00；74/75正式平台仍只接受QUIC AuthenticatedSessionRef。按79报告139–166接入真实TailnetMediaOwner：同Engine已批准route领取一次，owner.validate/role/snapshot核对业务材料，GameStreamProxy::new_tailnet、RouteKind::Tailnet、实际lease/received_offer/host hooks及pairing_control，不重做authorize、不用transport_socket伪造批准。长期owner保存直到stop/Closed/join及proxy cleanup成功，busy保留对象。client Surface先于target；Android系统录屏、capture上下文/isAuthorized同样实时核对TS活owner。平台秘密按真实TS stable identity/本地登录代次安全命名空间；不得使用空profile绕过隔离。

独占Oreach engine/ffi/src/assembly/**、android_assembly/**、trusted.rs、lib.rs（必要新模块接线）、新ffi tests；desktopApp/src/**、androidApp/src/**、tests/media/app/**；report86。不得engine/core/media-transport/host/client、manifest/lock、androidApp/build.gradle、scripts/workflows（82打包）、virtual-display（84）、shared app/common（85）。平台原生registry仅如必需可改但ABI不得变化。主代理已提交75依赖+79core依赖，正在云端刷新lock。

85并行共享UI消费79，仅报告同步，不联系。尽量保持现有MediaPlatformPort与MediaAuthorization字段兼容；当前结构不含TS材料时，用route_id和source在Rust内读取可信owner，类型新增/适配方案在报告给主代理，不能从客户端伪造公钥。可明确新增平台受控句柄导出，bindings云端重生。

先实现明确TS链路与有意义边界测试，不扩音频/副屏等无关任务。普通JSON任何字段不能新建授权。默认后端和原QUIC行为需保持，所有静态与云端待验明确。最终精确路径/新增导出/共享接口需要变更列出，不宣称未运行的编译通过。
