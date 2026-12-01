# 387：Moonlight真实配置探测独立复审与云端接线

用户授权继续、temp工作树及子代理。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。379已最终交付且主代理全文读报告并关闭。先全文读CLOUD-ONLY、379/368/380报告、379任务和350第10节。先在R/control2/reports/387-moonlight-config-review-cloud.md写方案/owner/基线/写集/LF，再操作。

从O当前固定c71777f（用git rev-parse确定完整SHA并记录；含最新Android374和378）建R/.temp/agent-worktrees/oreach-387-config-cloud，分支codex/moonlight-config-cloud-review。先cherry-pick379的41ec0caf10944cf2af3d78296d5174571be78bcf，再独立修改。父代理尚未合379，最终交拣选及后续SHA，禁止主树改动。

独占写集：379实际17文件和必要Windows native/验证目标构建打包脚本、scripts/media/cloud_checks.py、scripts/release_media/windows_platform_tests.py的新增5项必需方法、tests/media/windows-host/test_stream_config.py两处过时client断言、Windows客户端README。workflow仅必要Windows probe部分；不得改Android任何段、扫码、最终gate原有needs、Sunshine host/patch、engine/media-client、冻结C ABI/vendor、UI/共享domain。383独占live_sinks/run_live_cloud/live_auto证据及cloud_interactive.py的live段，你不得写这些文件。父代理负责Android整合/旧interactive失败/根记录，无写集冲突。

复审实际链：合法独占MoonlightBridge先注册→FFmpegVideoDecoder(false)→正式AUTO/renderer/Pacer(frameRate)→真实pull等待→bridge.stop→上游decoder析构wake/join/Pacer清理→resetDecoder→bridge/window/SDL释放。检查成员析构顺序、异常/超时资源、active缓存无副作用、原submit/send/opaque/reorder语义。不能只看改动；要以固定上游ffmpeg/pacer和compat真实链接确认不存在空连接错误/死锁，写临时Python逻辑复现和source反例，只修现实问题。保留vendor/ABI/hash。

将独立mode_probe_validation.exe纳入现有Windows native producer实际构建/暂存/封装，运行其run_cloud.py且归档mode-probe.json/log并核source/run/attempt/hash；同源DLL abi_loader日志用--require-config --require-software验证，标准hosted验证软件回退，不能从参数声称硬解。独立EXE不替代生产DLL。支持/失败均保留真实诊断，180秒超时明确失败。旧sample-v1仍30，new auto-config-v2只连续前缀；initialized/pull/cleanup缺一不可，不把throughput_measured填true。

Windows配置必需名单新增5项后应26项，完整desktop80项；原21项保持。host静态测试原2处过时但主dev已把host max_fps改为encoder.max_fps/连续前缀，不能覆盖回旧host30，只迁移client旧testOnly断言。保留默认/停止/可信offer、原B/恢复/reorder、首帧/音量/输入等所有门槛。

本机仅Git/文件/归档/hash/Python静态与mock，绝禁cargo/rustfmt/Java/Gradle/Node/FFmpeg/EXE/DLL/窗口/媒体/浏览器；不伪造cloud guard。新增/既有Python相关回归和临时脚本验证实际编排/打包覆盖、缺文件/缺方法/skip/子进程失败/旧源拒绝，云端C++/Kotlin执行交父代理。不得派生或联系代理，不push/dispatch/cancel，不clean/reset--hard/rm-rf。精确路径git add与commit --only，专业英文前缀中文详细正文/中文注释。报告列完整两SHA、所有修改、实际缺口修复、静态结果与云端执行验收入口；不宣称120FPS完成。
