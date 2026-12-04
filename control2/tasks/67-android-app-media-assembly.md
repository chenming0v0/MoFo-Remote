# 67：Android正式应用媒体入口与权限接线

工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，子仓Chenova-Oreach，全部dev2。先读control2/CLOUD-ONLY.md、UI-REQUIREMENTS.md、reports/55/56/58/61（完整实际文件名用rg），contracts/media-v1.md、engine/host/android/integration.md及真实Android入口和JNI生成逻辑。报告 control2/reports/67-android-app-media-assembly.md 先写方案和行尾检查，再实施。

独占写：androidApp/**（含56已完成host、55已完成client和instrumentation）、engine/host/android/java/**、engine/client/android/java/**、tests/media/app/android/**（新）。不得改engine Rust、shared app/**、desktop、workflow、scripts/media或上游补丁。68代理在NDK构建侧，66在ffi装配；不要联系他们或改其范围。

目标：将真实Android Surface客户端与MediaProjection/Accessibility被控接入正式MainActivity，用户可进入、确认身份/媒体授权/配对、取消/重试/停止；读56的限制，不能伪造权限或音频。正式四导航保留，媒体入口可暂用Android外层明确按钮和面板，报告shared统一slot需求。先使用58现有可信JNI平台registry/管理器接口；66正在增加通用ffi业务方法，不能猜生成签名，必要适配接口在报告提供明确可编译片段由主代理集成。

修NativeEnginePort整请求锁阻塞取消/status/退出的问题；保证本机Engine寿命与注册Surface/Projection全局引用一致。配置内置TS私有目录和官方可信origin，不以任意JSON注入路径/地址。Java源集、Manifest前台服务/权限、R8、Client/Host加载次序和generated instrumentation assets/jni均接入。

目前云端日志 .local/control2-ci/failure-46251475542.log 有Android Kotlin编译失败，务必先读取修复你范围内现实错误。另API24 smoke run46249321877可用gh只读下载到你scratch分析，主代理不会重复处理。不要git写入/提交/推送。

实现真实HostDeviceHarness和客户端instrumentation用户路径，供云端双设备/另一端真实GameStream运行。mock仅状态单测，不能冒充媒体端到端。保存失败证据，不跳过缺fixture。输出云端构建/调用参数、每个新公开签名和剩余云端验收项。

所有编译/应用/媒体/模拟器/网络运行必须GitHub云端；当前电脑禁止安装运行Sunshine/Moonlight/应用、禁止任何本机runner，不运行gradle/cargo/javac/媒体测试。本机只静态解析/格式/hash。不要另派或联系任何代理。务实审查现实路径，并编写云端临时逻辑复现脚本；不要用无关边角扩范围。
