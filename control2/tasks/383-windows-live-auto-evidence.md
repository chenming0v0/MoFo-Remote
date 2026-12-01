# 383：Windows完整原生闭环使用AUTO并绑定实际decoder证据

用户授权继续、temp工作树和子代理。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读CLOUD-ONLY、368/361/380报告、350的10节，以及实际live_sinks.py/run_live_cloud.py、scripts/media/cloud_interactive.py与生产MoonlightBridge统计来源。先在R/control2/reports/383-windows-live-auto-evidence.md记录方案/基线/owner/写集/LF再改。

从O固定71dbb8f0887b1a86fa5605f520028d7176070e28建R/.temp/agent-worktrees/oreach-383-live-auto，分支codex/windows-live-auto-evidence。仅可写tests/media/windows-client/live_sinks.py、run_live_cloud.py、新独立live_auto_evidence.py/test_live_auto.py及该目录README相应段；scripts/media/cloud_interactive.py仅完整live证据校验/白名单部分。不得改其host-exact/protocol OS段。379独占native probe/bridge，不能改；374独占Android，其他正式UI/domain/worker/协议/ABI/vendor均不改。

已确认实际缺口：正式engine/ffi/src/assembly/windows.rs prefer_d3d11va=true，Video::run将其映射VDS_AUTO；完整云端测试live_sinks.py:108仍把hardware传0强制software，cloud_interactive.verify_live_evidence也未核实际decoder或帧事件来源。现成统计event8含frames_received/decoded/presented、decoder_name，名称来自真实AVCodecContext codec/hw_device_ctx，但这个字段不能单独证明任意GPU adapter/硬解性能。

实现：完整live夹具改用与正式一致AUTO、native_input=false/初始音量0语义，记录真实options调用和每轮绑定（context/media_id/wire_id/generation、sink handle/process等）。保存实际frame decoded/presented/statistics回调（锁下顺序、单调观察时间、64位index/PTS）和最终统计，将两轮AUTO实际选择与同轮帧关联；产物白名单、来源/hash、清理后最后统计和释放证据一起验证。必要用独立小模块避免再堆现有长文件。不能从AUTO请求推断硬解；当前标准hosted预期可验证软件回退，硬解若出现按实际记录且不能只凭名字认定GPU验收。379将来新探测不能影响本任务既有统计合同。

保留所有原30秒/两轮、>=60真实呈现、10秒首帧、WASAPI音频、实际按钮/随机文本/OCR、按住Shift断开release、第二次配对和进程/窗口清理门槛。真实源固定720p30，不修改成假120。原native smoke/reorder继续forced-software以便独立基线，不改其合同。本任务不要顺手修其他键盘夹具或生产逻辑。若发现decode事件与最终统计不一致等真实问题，保存证据，不降低门槛。

新增纯Python文件/内存/mock测试，必须验证实际options参数及事件collector路径（mock C DLL和窗口，不加载DLL）、同轮来源/重复或错context/假decoder/缺终态/改hash/旧software夹具不能冒充AUTO等现实反例。临时脚本在scratch。可读取现成云端artifact做旧证据拒绝，不能冒充新AUTO实跑。将新test_live_auto显式接入cloud_interactive的真实live前置检查，无需改workflow。

本机禁Cargo/rustfmt/Java/Gradle/Node/FFmpeg/EXE/DLL/窗口/浏览器/媒体，禁止伪装cloud guard。仅编辑/Git/GitHub读/Python文件hash归档静态mock。不得派生或联系代理、不push/dispatch/cancel、不clean/reset--hard/rm-rf。只在独立树精确路径git add+commit --only，专业英文前缀中文详细正文与中文注释。最终交SHA/文件/前后实际缺口/模型结果/云端需核条目；父仓只指定报告。
