# 368：Windows Moonlight精确候选模式探测与客户端高帧率闸门

辰林要求使用真实Moonlight解码器并最终验收120FPS，授权独立temp工作树与子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读control2/CLOUD-ONLY.md、350/351/359报告、351任务及文末S0接口、当前Windows native capabilities.cpp/moonlight_video.cpp与固定Moonlight FFmpegVideoDecoder(testOnly)源码、实际impl JSON合同。先在父仓control2/reports/368-windows-decoder-mode-probe.md落方案/基线/owner/写集/LF，再修改。

351已完成关闭并合dev为cdb6975；本任务基线为当前Oreach b0ebf9d（完整SHA通过git rev-parse确定并记录，含351和367必需测试接线）。建父仓.temp/agent-worktrees/oreach-368-decoder-modes，分支codex/windows-decoder-mode-probe。360正在独占host/Sunshine精确probe，你独占client decoder capability，两者无需互相联系或等待。365独占真实输入测试/适配；352 Android；344视觉；主代理公共domain/UI与workflow。

现状：engine/client/windows/native/capabilities.cpp只用上游FFmpegVideoDecoder(true)测720p60且强制software，随后发布width/height/INT_MAX fps；正式装配351已AUTO。desktop WindowsStreamCapabilities因无精确证据仅允许720p30，所以即使360host高档可用，客户端仍拒绝高档。不能仅删除该拒绝或抬常量。

限定可写：engine/client/windows/native/capabilities.{h,cpp}及新增小型mode_probe模块、必要native CMake源注册；desktopApp/.../media/shared/WindowsStreamCapabilities.kt；对应WindowsStreamConfigurationTest.kt精确能力用例及tests/media/windows-client新的纯静态/来源检查；tests/media/windows-host/test_stream_config.py中旧INT_MAX固定断言改为新真实证据合同。若确需native私有能力观察字段，可加自有capability查询内部实现但不能更改冻结C sink导出签名/布局、media-api v1 schema、engine/media-client或Moonlight vendor算法。不能写host/windows/src/patch、input/window/PiP、worker、共同domain/UI、workflow或351其它平台owner。原测试中的默认/停止/回收合同不得删除。

实现目标：
1. 使用正式相同VDS_AUTO/renderer选择，在无活动媒体时串行逐一probe H264/8bit/SDR 1280x720的30/60/90/120/144。必须核上游testOnly真正验证哪些参数、样本实际大小、renderer/解码device是否创建、哪些只设置变量；只有真实配置接受层证据可发布，不把样本解码成功当持续120吞吐。复用上游decoder/renderer，不写自研解码或帧调度器。
2. 先确认testOnly的安全资源顺序：decoder销毁在SDL_Window前，所有失败异常都释放；避免probe扰动当前原生窗口/SDL事件/上游单例，active期间仅返回缓存并按输出/设备变化策略失效，真实启动仍二次initialize。候选条目整体存储，宽高/FPS不能独立max拼接。
3. v1能力可用保守的单720p envelope投影：只覆盖从默认30起所有产品候选连续通过的上限，或经现有schema验证的逐tuple记录；高档有洞不能放行未测项。hardware必须来自实际选中的上游实现/硬件context，无法确认就保留false并说明；AUTO请求本身不算硬解。未知旧INT_MAX来源继续只允许原30基线。
4. WindowsStreamCapabilities消费本进程当前受控native真正提供的候选证据。若不扩v1字段即可由新有限包络和来源版本严谨辨认，写清固定合同和失效条件；不能把任意外来有限max_fps称为精确probe。远端host仍按可信offer单条匹配，不能改其内容。设备probe失败/无法初始化高档时禁用并给原因，保留默认30和software回退。
5. 必要运行证据/测试源码：真实云端AUTO软件回退的逐候选配置结果、首帧/stop回归；固定上游不支持的模式必须拒绝；缺项、旧缓存、洞、错误来源、active期间副作用、配置失败的回归。GPU和实际120吞吐仍按350第10节外部验收，不使用INT_MAX/GPU名字/软件文件吞吐冒充。

如果核实固定Moonlight testOnly无法对FPS形成有效配置证据，则不要造精确成功：实现真实可达的受控配置探测接缝/新诊断，保持高档禁用并明确剩余最小接口；避免仅交分析。不得改冻结解码算法，所需新字段/导出先在报告说明给主集成。

本机只编辑/Git/GitHub只读/Python文件/归档/hash/静态/mock，禁止Cargo/rustfmt/Java/Gradle/Node/FFmpeg/EXE/DLL/媒体/窗口/浏览器运行。编写临时Python复现脚本验证真实候选/包络接受与旧逻辑差异、LF/来源/副作用边界；只报现实问题，别增加通用大框架。

不派生或联系代理，不推送/dispatch/取消任务，不clean/reset--hard/rm-rf。限定精确路径提交，英文前缀中文专业正文/中文注释。交完整报告、SHA/修改文件、上游确切证据、静态与云端测试入口、配置层/性能层剩余事实。由主代理复审后统一整合推送。
