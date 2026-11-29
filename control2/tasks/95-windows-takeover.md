# 95：接手92 Windows正式声音与副屏

先读共同要求、task92、report92草稿及66/74/77/81/84/85/86、virtual-display/docs和media-v1。92旧代理已停止，继承全部实际文件。独占`Chenova-Oreach/desktopApp/src/**`、`engine/ffi/src/assembly/**`、`engine/host/windows/**`、`engine/client/windows/**`，可新增`engine/ffi/src/virtual_display/**`和`tests/media/windows/**`。不改common、android、ffi/lib.rs/trusted.rs、manifest/lock/workflow/scripts/media、现有virtual-display/helper/CI、root scripts/cloud_audio。

继续完成真实WASAPI主机能力→可信offer→双方stereo选项与SDL/Opus播放，音量0清待播数据、停止join/sink清理。共享默认仍muted的接缝在报告给主代理精确UI/FFI补丁。副屏需显式用户选择与独立安装/卸载管理员动作；可信随包路径/hash/签名、长期helper lease、真实display_id给Sunshine、取消与崩溃恢复原拓扑；恢复失败保留owner/busy。不能把未过设备/微软签名验收的包标生产可安装。主代理继续处理GitHub真实音频E_ACCESSDENIED，不重复改该环境脚本。

保留Tailnet/QUIC授权唯一读者与取消机制，GetMonitorInfo的WinDef.BOOL.booleanValue修复。源码模块化，写完整`report95-windows-takeover.md`，必须实现并给精确公共接线补丁及针对根因的云端测试源码，不停在方案。
