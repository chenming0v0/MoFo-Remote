# 365：修复当前Windows真实输入验收失败

辰林授权继续把媒体链路全部做完、temp工作树与子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读control2/CLOUD-ONLY.md、STATE最新段、292/294及Windows已有真实输入/协议报告和相关源码；在control2/reports/365-windows-protocol-input-failure.md先落方案、基线、独占写集和LF/diff检查。

实际云端来源Oreach fdd9536b97dc97475e9ff99575ced00ec7916f7a，完整media run46734165393 attempt1。windows-native与Sunshine构建均success；interactive job142979554831失败。日志已保存C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/365-interactive-fdd-failure.log。run_protocol_os.py第170行window_snapshot等待expected文本和key_up增加，在10秒后TimeoutError“真实OS窗口未产生预期证据”。独立artifact名media-interactive-evidence-46734165393-1，请通过GitHubAPI查精确id/digest，下载到你的scratch，核CRC/来源/实际窗口JSON/日志/截图，不从超时猜OS权限或键盘失败。若有图可用fastctx view直接看云端原图，本机禁启动截图/浏览器/应用。

从当前远端已存在Oreach46c381992a25683c7e5582495b46996ed13c2e1b建父仓.temp/agent-worktrees/oreach-365-windows-input，分支codex/windows-protocol-input-fix。独占可写tests/media/windows-host/run_protocol_os.py及其直接输入夹具/窗口测试源码、对应新Python纯文件/mock回归；必要仅scripts/media/cloud_interactive.py的此测试调用/失败证据接线。写生产输入前必须证明真实故障及精确路径，限定engine/client/windows/native/input相关自有适配文件（先核实际文件名）且不得改上游vendor或冻结ABI。若问题位于host/windows/src的360独占逻辑，记录证据给父代理，不越界。

并行范围：360独占受控Sunshine补丁/host src/精确probe回归；351独占desktopApp/shared和FFI装配；352 Android；344视觉；361只读核Windows native旧产物。不能修改/联系运行代理，不写probe/encoder/decoder/worker或别人的测试。你只修明确实际输入/测试故障，不重复361解码取证。

验收不变：真实窗口必须确实收到文本、键盘up/down、鼠标/滚轮等原用例；不写状态文件伪造输入，不删除键盘断言、不增加无界sleep、不把环境skip当pass。核焦点、真实目标窗口身份、剪贴/字符/扫描码机制、输入释放/停止顺序与当前固定上游协议。若是输入夹具焦点或时序，做有界真实条件等待和清晰失败诊断；若真实产品编码错误，最小适配修复保留观看态/授权与释放行为。

按用户要求写临时Python文件/内存/mock复现脚本，用实际artifact和固定源码解释前后差异；原路径错误/失焦/缺证据必须仍失败。新增真正云端运行断言及可追溯来源，不本机执行Windows输入或媒体。所有本机操作仅编辑/Git/GitHub只读/Python文件/归档/hash/静态/mock，禁止Cargo/rustfmt/Java/Gradle/Node/FFmpeg/EXE/DLL/应用/媒体/浏览器/ADB。

不派生或联系代理、不推送/dispatch/取消，不clean/reset--hard/rm-rf；保持原WIP。限定路径提交，英文前缀中文专业标题/详细正文、中文注释。完成交报告、完整SHA和文件、实际证据/临时验证、新云端应验路径及未完成项；不等待后续run，不宣称整个媒体已通过。
