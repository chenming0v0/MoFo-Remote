# 91：Android正式音频与现代系统输入

工作根C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach/dev2当前0799d99。先读CLOUD-ONLY、PLAN、报告67/75/85/86及contracts/media-v1，写方案、核对真实源码/diff/CRLF。禁止另一目录/main/dev、Git写入、联系/派生代理；本机禁止编译、程序/模拟器/媒体运行、测试runner；仅静态/文件，运行交GitHub云端主集成。

独占androidApp/src/**（全部平台实现与测试）、engine/ffi/src/android_assembly/**、engine/host/android/**、engine/client/android/**、tests/media/android/**。不改common共享、desktop、engine/ffi/lib.rs、Cargo/Gradle manifest/lock、workflow、来源锁、scripts/media、core/control_plane/relay/tailnet_media、Ornova。需要ABI/依赖/共享字段或构建补丁在报告提供精确建议，主代理集成。

任务：当前Android正式媒体仍默认audio=muted，API34+input=false。用户要求全部可用，这两个不能作为永久完成状态。复用既有Sunshine核心采集/Opus和Moonlight解码/播放/输入，不自制协议或密码学。核对PlaybackCapture、AudioTrack/MediaCodec及JNI全部真实链路；正式有权限时开启stereo，用户拒绝录音仍有明确静音状态和继续观看能力。只采系统允许捕获的播放音频，不虚构受保护应用音频。录音权限必须走系统明确授权，保留Projection前台通知/停止和同Engine授权。

API34+需依据Android官方MediaProjectionConfig默认显示与onCapturedContentResize等处理全屏/局部来源、真实尺寸/旋转/缩放/坐标映射，具备明确完整显示捕获且Accessibility用户启用时开放实际受支持输入；无法映射的来源应说明并禁输入，不能简单删除版本判断后错误注入。保护录屏/输入撤销、锁屏、授权过期、cancel/busy join。至少API24/33/37实际能力用例源码，真实OS反馈云端待执行。

主代理已在0799d99修真实编译：OreachApplication media/sessions显式类型，CapturePreparation videoCapabilities?.areSizeAndRateSupported==true；保留。85/86 source/Tailnet owner已整合，不能丢失其取消/late callback保护。当前平台engine API保持兼容。UI如需新选项先用平台既有可用入口或报告common接口建议，不改共享原型合同。

完成后报告control2/reports/91-android-audio-modern-input.md：逐项功能、真实系统限制/状态、精确文件和所有新增导出/ABI hash/来源变动待主整合项、必要云端验收命令。只报现实重要问题，测试脚本要针对这次逻辑，不声称静态就是运行通过。
