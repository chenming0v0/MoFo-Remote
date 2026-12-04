# 92：Windows正式音频及虚拟副屏集成

根C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach/dev2当前0799d99。先读CLOUD-ONLY、PLAN、报告66/74/77/81/84/85/86、virtual-display/docs、media-v1；写方案核对源码/diff/CRLF。只对照组，禁止main/dev/另一目录、Git写入、联系/派生代理。本机不编译/运行任何应用、驱动、媒体、测试runner，只静态/文件；所有实际操作由GitHub云端主流程执行。

独占desktopApp/src/**、engine/ffi/src/assembly/**、engine/host/windows/**、engine/client/windows/**，可新增engine/ffi/src/virtual_display/**及tests/media/windows/**。不要改android/common/ffi lib.rs/trusted.rs/manifest/lock/workflow/scripts/media/source lock/virtual-display现有helper或CI（主代理会跟其云端失败）；需要lib.rs等公共导出提交精确补丁建议。当前87/88/89/90在其他模块。

Windows媒体当前clientOptions/hostOptions audio=muted，改为真实能力支持的stereo系统采集/播放，仍复用Sunshine/Moonlight现有声音协议和FFmpeg/SDL/Opus；验证实际sink与host选项传播，用户静音/停止及资源回收正确。客户端native窗口若已有音量/输入菜单可以完善；不要另起与共享UI不一致的主界面。云端真实音频环境由root scripts/cloud_audio单独处理，本任务不修改它。

副屏已有受控helper、签名/设备CI（task84），仍缺正式host/平台接线。实现独立显式管理员安装/卸载入口的Rust受控调用边界，用户主动触发才提权，per-user程序不自动安装驱动；未经验证正式驱动包不能标生产可用。会话明确选择副屏时创建唯一受控虚拟显示器、选择真实display_id供Sunshine采集，手机客户端应接此视频，停止/崩溃/取消后恢复原拓扑；保留既有显示器配置，不依赖本机预安装。当前驱动验收未过，能力应从实际安装/签名/设备查询给出。可只实现可信模块和平台方法，common共享入口建议放报告待统一接线，不改共享。

86真实Tailnet owner及79/QUIC装配保持：不再authorize、不添加重复控制读者、不drop长生命周期owner。主代理已0799d99修GetMonitorInfo WinDef.BOOL需.booleanValue，保留。尽量模块化，务实聚焦真实使用路径，新增必要测试源码及云端复现步骤。

报告control2/reports/92-windows-audio-display-integration.md列文件、现有/新增API接缝与主代理需要的公共导出补丁、实际限制、未执行的真实云端验收；静态检查不能称媒体/副屏可用。
