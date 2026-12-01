# 407：Windows真实decoder输出观察私有接口（独立于C0消费层）

用户授权继续实现、temp工作树和子代理。394最终572行设计已父集成复审并关闭，采用独立v2观察，不改冻结C sink/事件。403父集成写Rust公共合同，406写Kotlin公共合同，404写Ornova；本任务可独立准备真实native观察，不依赖C0类型，不派发396完整任务。未来396基线须包含本提交，不重复覆盖本观察接口。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、design/stream-change-v2.md第6.4/6.5/7节、reports/379/387/383/401和实际MoonlightBridge/observer/video/media_windows/FrameTag及上游只读源码；先在R/control2/reports/407-windows-decoder-observation.md写方案/owner/写集/LF。独占树R/.temp/agent-worktrees/oreach-407-decoder-observation，分支codex/windows-decoder-output-observation，基线bfc165aef412a4c944ae2927c1ba3b72996ec860（已含真正非testOnly配置与401可读性）。

只写engine/client/windows/native/{moonlight_bridge.h,moonlight_bridge.cpp,moonlight_observer.cpp,moonlight_video.h,moonlight_video.cpp,media_windows.cpp,windows_control.h}中观察相关最小修改，以及新增stream_observation.h/.cpp；必要tests/media/windows-client/stream_observation.cpp与纯Python test_stream_observation.py。不得写Rust lib/native/sink、C0、平台Kotlin、vendor/compat算法、媒体-client、host、CMake、workflow或公共锁/固定C header。构建新源及私有导出静态名单的必要delta精确写报告交父集成。优先头内/现有CPP实现减少额外构建接线。

新增可选私有导出：int32_t oreach_windows_sinks_observation_v2(uint64_t owner, oreach_media_buffer_v1* output, oreach_media_error_v1* error)。独立JSON形状按设计§6.5：schema_version2、owner、native_context原三个身份、decoder_serial、decoder/null、first_presented/null；decoder source=avcodec_receive_frame、真实frame_index/pts/coded/visible尺寸/implementation；first_presented需对应真实同frame/serial且成功呈现。无实际帧时null，不用setup/offer/窗口大小填充。只读getter不能创建decoder、刷新probe或改变buffer-too-small查询状态；锁内复制观察后序列化，销毁后不可读。

实际观察只在成功avcodec_receive_frame且FrameTag/opaque与accepted身份校验之后读取真实AVFrame.width/height/crop。上游初始化sample无有效生产FrameTag，绝不计入。decoder恢复/重建时推进本sink decoder_serial并清旧观察；新帧后才更新。呈现从现成功SDL/D3D observer回调绑定64位frame/PTS，不用统计计数合成首帧，不改原send/submit/reorder/reference回收语义。适配现私有FrameTag/bridge结构，不能改vendor算法或伪造HFR吞吐。保留原ABI全部字段/大小/函数指针和当前导出；新增独立可选符号不代表S1已开放。

必须临时Python字段/身份/回调模型及源码绑定复现：样本不入账、old serial/callback/未接受frame被拒、真实裁剪尺寸、64位frame/PTS、present对应同frame、恢复清空、getter两段buffer协议无副作用、stop/destroy/缺owner。编写小型真实C++验证场景供云端（不可本机运行），尽量复用原renderer/reorder夹具，不增加本地媒体执行或放宽原门槛。务实只测本次现实接缝，不造通用观察框架。

CLOUD-ONLY：本机只Git/GitHub读取、Python文件/hash/静态/mock；禁C++/Cargo/rustfmt/Node/Java/Gradle/应用/媒体/浏览器等。临时放自己的fastctx scratch。禁push/dispatch/cancel，禁派生/联系代理，禁clean/reset--hard/rm-rf。精确git add/commit --only，专业英文前缀中文正文/注释、UTF-8/LF；父仓只指定报告不提交。交完整SHA/路径/真实观察源/接口JSON/构建及导出名单delta/验证与云端待验。压缩后重读。
