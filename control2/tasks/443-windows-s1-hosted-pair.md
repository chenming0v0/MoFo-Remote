# 443：Windows真实云端双进程S1媒体验收接线

独立执行，不派生、不联系其他运行代理，压缩重读。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，W=R/.temp/agent-worktrees/oreach-443-windows-s1，分支codex/windows-s1-hosted，基线78b3805（创建时核完整SHA）。父已建树；P=MoFo-Remote(3)只读。先读CLOUD-ONLY、396/435/437完整报告、433和441任务、现run_stream_change.py/WindowsCurrentStreamCloud及cloud_interactive/prepare_interactive/hosted_desktop与windows-control2/media-control2真实产物/环境合同。

现状：Windows正式平台已enabled=true，同owner/controller→真实Surface/Mapper/Queue inputBarrier已接。FFI云端8bb3d55实际类型检查通过、新8+4私有测试通过；最新Rust格式父已云回填，生产Kotlin/真实S1媒体还没验。437原始ACK采集已真实QUIC通过，run_stream_change client --capture-result-ack即可，不需FFI扩展。原Windows S1脚本需要两个独立Engine进程、共享交换目录/真实安装产物和交互桌面；目前父workflow尚未调用。请把这段缺失补齐。

最小实际目标：利用现GitHub-hosted Windows真实交互桌面/声音准备，在同一host启动两个隔离JVM/Engine进程（host/client，分别private目录与独立身份、实际QUIC/TLS及授权），共享独占交换目录，执行同批准720p30 8000→14000→8000，原始host pipe/serial/join/actual encoder、真实decoder/同帧呈现、声音恢复、Surface/HWND/route不变、实际ACK及完整Stop。明确称云端同机双进程loopback，不得写成跨机器/NAT或120FPS通过。此阶段无需新付费主机/公网隧道/账户。已有脚本若可直接驱动优先复用，不另写媒体实现。

独占写集：tests/media/windows-host/run_stream_change.py及新hosted_pair.py/同范围证据回归小文件；desktopApp/src/test/.../WindowsCurrentStreamConfigurationTest.kt里WindowsCurrentStreamCloud对象（保留6个普通JUnit方法及父最后增强两项测试，不动这6方法）；scripts/media中新增专用S1编排小模块；已有cloud_interactive/prepare_interactive/hosted_desktop/desktop.py只在确需少量可复用接口时改。禁止生产desktop平台/engine/FFI/core/route/client/shared/Android、来源锁/catalog和workflow。父独占media-control2，最终交准确workflow patch/新job需求，不并行修改。

要把UI输入边界纳入诚实验收：现Cloud.main直接engine.change且surface input未启用，只能证明native链。优先在Cloud.main中使用既有共享StreamConfigurationOwner+CurrentStreamConfigurationController和同一真实SharedMediaSurface/Mapper输入barrier执行change，让它持实际初次options、真实cap/status并驱动生产队列；不新造第二状态机、不把Controller单测当媒体。输入用实际OS/生产Mapper事件，保存暂停前ReleaseAll、过期队列未跨epoch、恢复后真实host反馈及最终释放；若完整正式批准UI入口还需不同业务控制面，应明确此runner覆盖真实生产输入组件/共享controller，不冒充完整跨机器正式UI场景。

产物前提：核现windows-control2/media-control2产物是否含可运行desktop及engine。需要同SHA native与Rust/Kotlin完整包，必须在云端真实构建/收集，已有artifact producer identity可来自明确生产run/attempt但与当前sourceSHA一致，禁止拷旧库冒充。设计父workflow最小step/job接线，复用现下载/prepare/Java/Gradle固定工具，checkout fetch-depth=0以核CONTRACT和RUNTIME祖先。新runner可先单次云端JVM编译，再两个进程共享类路径避免并发Gradle目录锁；停止任一失败时都回收两个进程与实际资源，保存失败原始日志和原始ACK关闭封存，不能缺媒体仍passed。

本机只Git/Python AST/静态/内存mock/文件/hash；不Cargo/rustfmt/Java/Kotlin/Gradle/C++/应用/浏览器/媒体/服务/socket/设备/OCR，不伪造CI。不push/dispatch/cancel，父合完整候选再统一跑。新编排需写有意义临时模型及少量回归，覆盖子进程失败/超时双端收集与finally清理、缺ACK/旧producer/同源约束，保留437原27项Python与旧native full-live所有门槛。遇真实配置冲突先读源，不以放宽证据或伪造观察解决。

先在报告写方案/owner/基线/写集与LF，确认真实源再编辑；精确add/commit --only，英文前缀专业中文标题/正文、注释简中、小模块、UTF8LF，不clean/reset--hard/rm-rf。交付R/control2/reports/443-windows-s1-hosted-pair.md与必要JSON（父只新增不提交）；W干净、完整自身提交/路径、明确新增实际命令/产物布局/环境/精确父workflow delta/测试名单、源码模型与云端待验分别列，不拿实际未跑的S1称完成。尽量交可立即云端执行的完整接线，不只分析报告。
