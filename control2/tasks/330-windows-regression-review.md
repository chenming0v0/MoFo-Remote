# 330：复审327 Windows回归修正并修复实际问题

用户授权继续实现、temp隔离工作树和子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，先读CLOUD-ONLY、327任务/报告、298原任务与源码。327在 .temp/agent-worktrees/oreach-327-windows 的codex/windows-upstream-stream-contract分支，主代理已完成提交，不再修改该分支。你从该分支创建 .temp/agent-worktrees/oreach-330-windows-review，分支codex/windows-regression-review。先写父仓control2/reports/330-windows-regression-review.md记录HEAD/方案/LF/owner，再编辑。

目标是独立验证327方案是否符合真实固定上游及原测试用途，并直接修正实际问题。请读生产engine/client/windows/native/{moonlight_bridge,moonlight_video,upstream_ffmpeg,moonlight_observer}，vendor/moonlight-qt/app/streaming/video/ffmpeg.cpp:710-719/1756-1850、当前测试CMake与云端打包/证据调用链，不只审diff。独占写集与327一致：tests/media/windows-client/reorder现有文件和必要verify_evidence.py，生产decoder/vendor/ABI/workflow只读，其他代理不可联系。

关键依据待你复核：原真实B帧经生产bridge+FFmpeg成功48提交47解码24呈现接点，但完整DLL在上游SPS fixup单参考/DPB1下失败frame104。固定x264 b35605ace3ddf7c1a5d67a2eb553f034aef41d55的set.c:147-153有B至少DPB2，文件只读C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/327-x264-set.c。精确成功bridge/失败sink证据ZIP同scratch/327-windows-native-164.zip（38200543bytes，SHA80514ca538bb069e7a47bfe91e5c313968e2bd4a0eda8c5b4df9d99d5de2d621），不要重复下载。

327保留真实B/重排/64位身份/最后引用的bridge全部门槛，完整DLL用独立48帧no-B/ref1流，要求全部解码和实际Windows呈现/隐藏回收，并明确区分证据。核对这没有掩盖现实产品缺陷；验证C++编译语义、FFprobe字段来源与合同、生产decoder/pacer对无B尾帧的实际行为、两个新目录收集/验证路径、超时、隐窗帧回收和旧音视频/resize门槛。切勿为测试改固定上游、伪造renderer能力、跳过真实重排或加自研解码。发现足够事实反驳327方案时必须报告明确理由，不为了绿灯沿用错误结论。

必须写临时Python文件/内存/静态验证脚本，复核真实ZIP内bridge门槛、错误合同/假B/FIFO/释放错/缺证据的拒绝以及写集和源码保护。已有16项内存回归、check_static.py可运行；只能本机静态解析/Git/Python归档等，不许C++编译、FFmpeg、播放器、Node、Gradle/Cargo/ADB或平台程序。真正Windows执行由主代理云端安排，不能声称运行通过。

务实审查，仅修现实可触发且影响本改动的问题。没有发现可修问题就交详细审查证据，不为了提交而改。必要修改直接在自己的工作树精确路径commit --only，英文前缀中文专业正文，最终报告提交和文件/验证/待云端项。禁派生/联系其他代理、推送/dispatch、clean/reset--hard/rm-rf。原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读，不属写集。
