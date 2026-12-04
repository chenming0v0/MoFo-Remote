# 408：Android真实MediaCodec输出观察私有接口（独立于C0消费层）

用户授权持续实现、temp工作树及子代理。394最终572行合同已父集成复审/关闭。403父集成负责Rust合同，406负责共享Kotlin，404负责Ornova；本任务独占Android client原生/Java实际输出观察，可先实现固定JSON/私有getter，不依赖C0 Rust类型，不派发397完整任务。后续397必须以包含本提交的基线继续，不覆盖本观察。

R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，P=C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先全文读CLOUD-ONLY、design/stream-change-v2.md第6.4/6.5/7节、reports/374/382和实际MoonlightRenderer/NativeBridge/DecoderEvents/JNI/native owner与恢复锁序；先在R/control2/reports/408-android-decoder-observation.md写方案/owner/写集/LF。固定基线bfc165aef412a4c944ae2927c1ba3b72996ec860，独占树R/.temp/agent-worktrees/oreach-408-decoder-observation，分支codex/android-decoder-output-observation。

只写engine/client/android/native/{client_android.cpp,decoder_jni.cpp,android_media.hpp}；engine/client/android/java/io/github/chenming0v0/oreach/media/client/{MoonlightRenderer,NativeBridge,DecoderEvents}.java及新增StreamOutputObservation.java；moonlight-rules.pro仅必要新观察keep；新增客户端观察对应纯Python回归与必要真实instrumentation测试文件（先核现有测试目录，在报告定精确路径）。不得写Rust lib/native/sink、Android host/平台Kotlin、C0、冻结C sink头、vendor算法、CMake/workflow/公共锁/原59项名单。必要编译/R8/私有导出/新用例名单delta写报告交父集成。

新增可选私有导出int32_t oreach_android_sinks_observation_v2(uint64_t owner, oreach_media_buffer_v1* output, oreach_media_error_v1* error)。JSON形状固定按设计§6.5：schema_version2、owner、native_context三数值、decoder_serial、decoder/null、first_presented/null；source=mediacodec_output_format，真实frame_index/pts/coded/visible尺寸/implementation。读取buffer不得启动解码/修改状态，owner destroy后拒绝。只读getter和现有冻结Statistics/事件分离。

真实来源：同source==observedCodec、同recoveries、有效Surface下OnFrameRenderedListener对应帧，从该MediaCodec.getOutputFormat获取真实width/height/crop，不能读上游setup缓存/输入VideoFormat或Surface尺寸。格式查询不可持stampsLock再取recoveryMonitor而反转observeCodec锁序：先抓可核快照→释放锁查询→再核codec/recovery/owner，错代次/异常保持缺项；控制读取成本，不为每帧无必要反射/分配大JSON。恢复推进decoder_serial、清旧尺寸和首帧，新实际回调才可填；原decoded/presented/audio/回收逻辑和JNI64位身份完整保留。缺尺寸Pending，不伪造Applied或120FPS。

必须临时Python源码绑定/并发模型复现真实恢复竞争、stamps锁顺序、旧codec/Surface失效、crop规则、getOutputFormat缺字段、64位frame/PTS、未实际呈现/统计不补帧、buffer两段读取无副作用及destroy隔离。新增有意义的Java/instrumentation观察测试供云端，保留原59项与13+3场景，不把模型当设备证据。务实原则，只处理实际接缝，不增加无关通用框架。

本机仅Git/GitHub读取、Python文件/hash/静态/mock；禁Java/Gradle/Kotlin/C++/Cargo/rustfmt/Node/ADB/模拟器/媒体/应用/浏览器。临时放自己fastctx scratch。禁push/dispatch/cancel、派生/联系代理、clean/reset--hard/rm-rf。精确git add/commit --only，英文前缀专业中文正文/注释，UTF-8/LF；父仓只指定报告不提交。交完整SHA/文件/真实输出来源/JSON及JNI descriptor/构建和名单delta/验证与云端待验。压缩后重读。
