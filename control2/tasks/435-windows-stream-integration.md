# 435：Windows交付复审、原生输入排队隔离及云端名单

独立完成，不再派生代理，不联系其他运行代理。压缩后重读本任务。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，W=R/.temp/agent-worktrees/oreach-435-windows-integration，分支codex/windows-stream-integration，基线a8f389a（核完整SHA）。P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读R/control2/CLOUD-ONLY.md、396最终报告和任务、420公共输入报告、433父任务及相关真实源码。用户已授权持续实现；本机仅Git/Python源码静态/内存模型/hash/归档，不Cargo/rustfmt/C++/Kotlin/Java/Node/媒体/应用/服务/设备/浏览器。禁止push/dispatch/cancel、clean/reset--hard/rm-rf；最终父统一整合推送云端验证。

你的工作树先按顺序拣396：58115978b44885176b460504c67b9017bc83acba、0b1f4bc17d9b59808a585b27bd7afa1cfa523582、0f7a69b3d2526b0388617755f104bf6a6711bd3d，再拣父433已提交公共兼容修复f85a5f8（仅类型/行为依赖，最终父不会重复拣此依赖）。先核396三提交patch来源、实际25文件、host生命周期/lease/context/旧session join/actual encoder与factory ticket/read-close/volume；结合实际用途，只修现实可复现问题，不重写407观察算法或放宽Applied条件。临时脚本复现并验证旧队列入队→暂停→恢复→发送错认新代次的问题及修复。

独占新增写集：desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/{SharedMediaSurface,WindowsMediaPlatformPort,WindowsCurrentStreamConfiguration,WindowsStreamConfiguration}.kt，desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/client/{DesktopInputMapper,DesktopInputQueue}.kt，实际仍直接发送media.input的同目录MediaSessionController.kt（先确认路径），这些对应精确Kotlin test；scripts/media/windows_sunshine.py；scripts/release_media/windows_platform_tests.py；tests/media/app/windows/run_cloud.py；tests/media/windows-host/test_stream_config.py。396三提交的Windows Rust/host patch/client观察文件如实际bug必要可修，但任何上游受控patch/hash修改必须报告来源锁delta，不能写公共锁/catalog。不要改shared app公共controller/barrier/UI、engine/ffi（父433）、core/manager/wire、公共client/route、Android、workflow。429独占upstreams.lock/catalog，必须只交delta。

必须完成：
1. 同controller.inputBarrier从平台到SharedMediaSurface→DesktopInputMapper→DesktopInputQueue。入队冻结target+epoch token，drain不能混合不同epoch；真正发送时同barrier.send复核。不要在外层send重复嵌套同一Mutex。ReleaseAll/普通Stop/drainAndRelease和旧无barrier调用兼容。核MediaSessionController独立入口，能参与S1的输入必须同样隔离。新增真实协程/队列回归，保留原方法，不镜像实现凑数量。
2. collector六方法、同process/HWND/Surface/owner和当前音量、stop最早retire继续原逻辑。当前enabled仍false，父433最后核两平台/MTU/FFI齐后统一开启，不能直接启用或假造支持。
3. producer controlled_host_integration 2→3；按396 scratch里的396-parent-s0-check.patch迁移旧两条文本锚点，保留原全部语义；windows_platform_tests必需WindowsCurrentStreamConfigurationTest 6方法以及你新增测试的方法加入真实名单；tests/media/app/windows/run_cloud.py unit过滤追加必要类。396当前desktop源预计86项，按最终实际发现计数，普通条件场景不冒充执行。
4. 交父workflow精确delta：host/client --lib新增8+4私有测试、原host_lifecycle/native_loading保留；renderer_smoke407保持。新run_stream_change需同候选runtime/original ACK和两机实际交互环境，父另接，不伪造通过或复用旧SHA。明确你的新增输入测试如何被云端实际执行。

先在报告写方案/owner/基线/写集；确认实际源与diff/UTF8LF。临时Python审查和逻辑复现只能计静态/mock，运行编译与媒体必须云端。精确add/commit --only，英文前缀专业中文详细正文，注释简中，小模块。报告R/control2/reports/435-windows-stream-integration.md，父只新增此文件不提交；W干净，完整396拣选SHA映射、f85依赖映射、你自身提交/路径/hash、测试清单/来源锁及workflow delta、剩余具体待验。完成后父读最终报告确认关闭才能改你的写集。
