# 424：公共route/client交付复审、整合与真实云端测试接线

状态ACTIVE。用户授权temp独占和多代理。独立执行，不派生或联系任何代理。上下文压缩重读任务。
R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。W=R/.temp/agent-worktrees/oreach-424-adapter-integration，分支codex/stream-adapter-integration，基线84608b7（开始记录完整40位SHA）。父独占420公共Kotlin，395核心manager、396Windows、397Android、423Compose映射正在执行，不碰各自路径。

先全文读CLOUD-ONLY、design/stream-change-v2.md、403/409、411/412最终报告和对应任务；报告先写方案、完整基线、限定写集、CRLF。411/412原owner已完成报告并关闭，其修改目前尚未拣到父dev，由你在W复审并按序拣选：
411：fb32136a8a8d187b9c2679e4ad360954ab11baf4、482c3902763d5dea031cc24b691a2797ac7b2fc3、0a7c689eae23fd9ceacbf32e7b137295ff326faa、bc8a6403feaa020734be6212cb661512a086e605。
412：f3157402a6b0d0873b414af36a95b823183037d7、71905bfa595a244ed082164d5f3f615d603eb75b。

## 具体交付目标

1. 复审实际生产调用路径与原v1兼容，编写临时Python绑定源码/时序的验证脚本。411必须真实旧epoch取消/join/UDP队列与内核残包排空、固定route/端口/唯一reader、新旧TCP和18/10字节/MTU、stop优先不复活。412必须同lease/route/Surface的旧slot真实join、新native和新events、HTTPS固定证书与只读配对缓存、无再PIN、缺可选符号Unsupported且v1保留、异常和取消回收。不只看新增代码，也看原有start/stop/普通新批准有没有回归。只报现实会触发且影响需求的问题，可在本范围直接修复并补有意义的真实测试源码，不做理论防御。
2. 按411报告180–191在实际tests/media/transport/run_cloud.py和必要workflow/gate接入所有新实际Rust目标：库4项（原1+新3）、预算1/QUIC8/Tailnet3，保留原QUIC/Tailnet/MTU/FIN回归。Tailnet必须在真实testcontrol、两Node和动态库仍活着时跑，不能停止环境后补跑。结果清单按精确方法/零skip核验，不只编译目标。
3. 按412报告99–124增加测试CMake两份mock动态库、环境绑定、Rust stream_restart 12项与原native_loading回归；新增Python静态检查接线。新增可选client私有导出独立核验，不改冻结11个v1导出集合/生成器/ABI。
4. 将cached_restart_native.py真实HTTPS一次PIN+8000→14000→8000双重启与拒绝/撤销/换证/HTTPS取消测试接入合适的现有真正hosted Windows producer/媒体环境；如依赖同SHASunshine产物，保留exact SHA/run/attempt/hash绑定及失败归档，不能用旧SHA库或skip替代。它不等于平台decode/present完整媒体，报告准确。

## 独占写集

原411和412的全部生产/测试文件及必要修复；tests/media/transport/run_cloud.py及其验收/结果脚本；tests/media/protocol/CMakeLists.txt、相关Windows动态测试driver；私有client导出核验；必要.github/workflows/media-route-control2.yml（以实际名称为准）、media-control2.yml、media-native-control2.yml中仅上述测试接线与对应名单/gate。
不得写engine/core、media-api、shared app、两平台host/native/sink或Java/Kotlin、公共来源锁/catalog/Cargo.lock/FFI装配。395将消费traits，父集成负责装配；需要额外精确delta报告，不抢写。原型/根QA均禁写。父仓只写R/control2/reports/424-stream-adapter-integration.md，不提交。

本机仅Git/Python文件/hash/归档/静态mock/GitHub只读；不Cargo/rustfmt/Java/Gradle/Kotlin/Node/npm/C++/FFmpeg/应用/服务/浏览器/媒体/真socket，不伪造cloud环境。不得push/dispatch/cancel；所有实际编译/媒体云端由父发起。临时放自己的scratch，不clean/reset--hard/rm-rf。
最终记录6个拣选后SHA及后续修复/接线提交的完整SHA、精确文件列表、审查结论/真实临时复现、父需应用的最小assembly/锁/平台delta和准确云端命令/必需项数。UTF-8/LF，精确git add/commit --only，小提交，英文前缀专业中文标题和详细正文，代码注释中文。不要把静态模型说成Rust/socket或真实HTTPS通过。
