> 最新执行约束：先读 `control2/CLOUD-ONLY.md`，禁止本机安装/运行/调试任何媒体程序，包括将本机注册为CI runner。

# 52：Sunshine Windows被控端实现
工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)。先完整阅读37-media-03-windows-host.md、报告36和45、Oreach/contracts/media-v1.md、engine/media-api/src/backend.rs，按冻结接口直接实现，不再仅规划。独占范围完全沿37-03：engine/host/windows/**（排除virtual_display.rs）、desktopApp/.../media/host/**、tests/media/windows-host/**；报告根control2/reports/52-windows-host-implementation.md。51正写Moonlight公共client，46构建源码脚本，49core控制面，互不改范围。不得Git写/本机编译/派或联系代理；shell只fastctx。
任务03所有实用要求适用，必须用随包固定Sunshine子进程，Windows Job Object生命周期、真实ready/PIN stdin字节提示、私有配置与state、取消/重启、真实显示枚举与软件编码；源码可静态核对固定.temp/Sunshine。公共HostBackend方法以45冻结版为准含arm_pairing，不等getservercert才armed。补可云端执行真实OS测试窗口/harness。提供Cargo/CMake局部目标和依赖，根注册/CI由主代理整合。没有显示应明确capture_unavailable，不能生成黑帧假成功。专业中文注释，GPL来源留许可，不重新造加密/媒体协议。
