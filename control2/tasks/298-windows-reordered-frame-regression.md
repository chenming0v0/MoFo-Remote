# 298：为 Moonlight Windows AU身份修复增加真实云端重排回归

辰林已授权继续实现、子代理和temp工作树。先读本任务、CLOUD-ONLY、283报告和当前Oreach源码。当前dev已包含c9a966a的AVPacket.opaque_ref/AV_CODEC_FLAG_COPY_OPAQUE帧身份修复；旧Windows烟测只用-bf 0，因此Python模型无法验证真正FFmpeg重排、tag释放和事件关联。本任务必须接入现有云端运行入口的有意义回归，不能只交新的字符串检查。

工作树：从当前Oreach dev创建 C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-298-frame-reorder，分支codex/oreach-frame-reorder-regression。独占 tests/media/windows-client/ 的新增reorder夹具、CMakeLists.txt、run_cloud.py及verify_evidence.py中仅本场景必要的接线。不要改run_live_cloud.py、live_ocr.py、test_live_ocr.py（292修复），不改workflow、生产decoder/ABI/vendor、源码锁或其它路径。报告父仓control2/reports/298-windows-reordered-frame-regression.md。先写方案/文件owner/HEAD/diff/LF，再改。

核对现有workflow实际Windows测试执行入口；CMake+现有cloud脚本必须真正调用新回归（不能只新增从不执行的exe）。在云端用固定FFmpeg生成至少一个有B帧的短H264流；由AU来源确定decode order与presentation order不同，并给AU设置明确64位index/PTS。通过实际Windows sink C ABI提交/receive/Present，证明每个output与对应输入身份一致，呈现重复不多计、未呈现释放/stop无悬挂；旧no-B帧两轮、音频、readback、resize/IDR门槛原样保留。若现有raw Annex-B夹具无法可信关联输入/输出顺序，应以ffprobe云端metadata建立固定表并校验，不靠假手填passed。素材必须真实重排，否则测试失败。

本机只读源码、写代码与临时Python文本/JSON/内存夹具；禁止本机ffmpeg/cmake/C++/媒体。真实执行由主代理统一推送。务实处理此次帧身份关联风险，不改性能目标或新增理论要求。不能派生子代理/联系运行代理；精确路径commit --only到隔离分支、不推送/dispatch，交报告和SHA。
