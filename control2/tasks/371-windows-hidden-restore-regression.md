# 371：补齐同一Windows媒体sink隐藏后恢复的真实回归

辰林要求Moonlight链路、原型窗口/小窗/恢复行为可用，授权temp工作树和子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读CLOUD-ONLY、327/330/361最终报告、当前reorder与renderer_smoke源码和既定验证器；父仓control2/reports/371-windows-hidden-restore-regression.md先落方案、基线、精确写集及LF/diff，再改。

361已最终交付并关闭。fdd云端Windows native实际通过原B-bridge、no-B/ref1完整DLL可见和隐藏回收；但隐藏场景SW_HIDE后直接stop，没有同sink再次显示的恢复。原resize烟测每轮900提交782呈现，两次59帧缺口对应约2秒IDR间隔；这是固定注入夹具的实际数据，不能据此断言生产网络也2秒恢复。现缺口是“保留同一个sink/Surface隐藏再显示，真实新帧恢复并正确回收”，不是要改上游解码算法。

从Oreach b0ebf9d（git rev-parse记录完整SHA，已远端dev）建立父仓.temp/agent-worktrees/oreach-371-hidden-restore，分支codex/windows-hidden-restore-regression。独占可写tests/media/windows-client/reorder/{sink_regression.cpp,event_log.h,cloud_main.cpp,verify.py,test_verify.py,README.md}，必要新增同目录小型Python静态验证模块。优先在现有translation unit加入一个新场景，避免改CMake。不能修改生产native/ABI/vendor/decoder、tests/media/windows-client/check_static.py、WindowsStreamCapabilities或现有fixture编码策略；368正在native能力探测，360在host，365在真实输入；不可联系或改其范围。

实现真实云端场景：
1. 复用独立no-B/ref1 low-delay真实H264夹具，保持原两个可见/隐藏场景和B-frame bridge全部门槛。增加新visible→hidden→visible→stop/cleanup场景；同HWND、同注册sink/handle和context/generation，不能destroy/create假装恢复。
2. 隐藏期间实际送帧、确认解码继续、Present计数不增长且隐藏帧资源最终回收；再次显示后继续送有新64位身份/PTS的帧，等待真实Present恢复，并用阶段边界和单调时钟证明至少一个恢复后新帧呈现，不能靠idle前旧帧计数。若恢复确需IDR，使用夹具内有效IDR并保留原flags/实际AU，记录请求与首帧；不得篡改非IDR标记或把呈现接点当真正Present。
3. 保持旧句柄拒绝、stop/join、最终received=presented+dropped、destroy后无迟到回调与原窗口身份校验。可记录恢复时间但不拿本夹具当网络/120性能。
4. 扩展verify.py严格要求新增场景及完整阶段证据，同时原16项/B帧/low-delay验证仍保持。检查没有“隐藏时present”或“恢复后没有新帧”混过。新增纯Python反例覆盖缺阶段、偷换handle/context、复用旧present、隐藏新增present、缺最终回收和错误PTS。
5. 本机用361原云端产物作回归读取（scratch路径见361），证明旧16项规则仍拒绝其既有反例；旧产物缺新场景须作为尚未运行，不改写原证据。新增场景只写C++/验证源码，实际执行由父代理推后云端完成。

临时Python文件/内存/静态脚本放自有fastctx scratch，可对新阶段模型验证拒绝逻辑但标明不是媒体实测。务实只报实际范围问题。本机禁止任何C++/Rust/Gradle/Node/Java/FFmpeg/EXE/DLL/媒体/应用/浏览器运行；只编辑/Git/GitHub只读/Python文件/归档/hash/静态/mock。

不派生或联系代理、不推送/dispatch/取消，不clean/reset--hard/rm-rf。限定精确路径commit，英文前缀中文专业标题/正文、中文注释。交最终报告/完整SHA/文件、原门槛保持与新增证据合同、临时验证和父代理云端入口，不等后续运行。若实际新场景暴露生产bug，在本范围保留失败诊断并交主代理，不抢改368生产源码。
