# 327：按固定 Moonlight 的实际码流合同修正 Windows 身份回归

父仓主代理执行。先读取CLOUD-ONLY、298任务与实现、固定Moonlight ffmpeg.cpp:710-719/1756-1850、固定x264 encoder/set.c:147-153及精确失败产物。当前Oreach基线4e87e8d8d58503378e53e4d22c9e65d9f629e328，修改前确认diff和LF。保留所有其他代理工作树、WIP和写集。

真实证据：run46718540953/attempt1/source16424e0，Windows job142897671902失败；artifact15530655384为38200543bytes，SHA256 80514ca538bb069e7a47bfe91e5c313968e2bd4a0eda8c5b4df9d99d5de2d621。bridge.json证明48提交/47真实解码/24呈现接点、23→24最后unref dropped；原no-B播放烟测成功。full sink开启上游H264 SPS fixup后在frame104失败。固定上游无AVC reference invalidation时把num_ref_frames/max_dec_frame_buffering改成1；x264真实B帧至少需要2个DPB槽，当前还使用默认多参考帧。不能靠ref=1猜测修复，也不能为测试改vendor、伪造renderer能力或添加自研decoder。

方案：保留原48帧真实B帧/ffprobe重排/64位身份/最后引用/重复present的生产bridge完整门槛；完整Moonlight DLL present/hidden则使用与Sunshine低延迟编码合同一致的独立48帧no-B、ref=1码流，仍走冻结ABI和实际Windows Present。每套独立ffprobe/AU来源表，验证器按真实码流合同检查，禁止把no-B产物当B回归通过。full sink保留>=12实际呈现、hidden无呈现、cleanup<10s、调用者HWND保留、stale handle拒绝、destroy后无回调和最终received=presented+dropped。无B码流不再断言必有B尾帧，B尾帧要求留在真实bridge。摘要明确两类证据，文档说明支持范围；既有两轮烟测、音频、resize、源hash和许可门槛全部保留。

源码独占tests/media/windows-client/reorder及必要windows-client/verify_evidence.py；不碰vendor/production decoder/ABI/锁/workflow。必要新增文件必须补当前许可来源映射的准确角色（只动对应条目）。先落报告再改，静态Python复现验证器对错配/FIFO/64位截断/假B/错合同/释放错误的拒绝。只在云端运行C++/FFmpeg/Windows播放；本机禁止编译或媒体。代码精确提交，再统一排队云端完整media候选，保留运行中run不取消。
