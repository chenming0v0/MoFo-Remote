# 350：确定120FPS与画质配置的真实可实施接缝

辰林要求Moonlight/Sunshine链路最终能跑高帧率，原型质量/FPS/码率控件需有实际作用，授权temp工作树/子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读CLOUD-ONLY、HANDOFF冻结ABI、288能力缺口、338已整合自动编码器选择、当前正式媒体源码。任务以源码取证和下一步具体实施合同为输出，不把静态分析当120FPS已实现。

在父仓.temp/agent-worktrees/oreach-350-hfr-plan建立Oreach当前dev的只读工作树，分支codex/high-frame-rate-boundary。先在父仓control2/reports/350-high-frame-rate-implementation-boundary.md写基线/方案/owner；之后只写此报告及父仓control2/tasks/351-windows-stream-config.md、352-android-stream-config.md两份可直接执行的详细后续任务书，不修改生产源码/锁/ABI/workflow，不派生下一层代理。

已确认的事实：Android MediaState.streamOptions和Windows SharedMediaBackend.clientOptions固定1280x720@30/8000kbps。Windows host lib.codec发布1280x720/30；338已删除强制software并根据固定Sunshine最终chosen_encoder回填硬件属性，但未提升协商上限。Android EncoderBridge.WIDTH/HEIGHT/FPS和configure、apps_android.prepare_display/accept_stream、video_mediacodec.capture均限定1280x720@30。原型支持30/60/90/144及自定义码率，用户明确120帧目标。冻结media API有StreamOptions与ClientStart，没有已知动态配置动作。

请逐项追清并给最小可实施方案（不要泛泛建议）：
1. 当前固定Sunshine738edb6真实probe、serverinfo/launch/RTSP与编码会话在哪里承诺可接受分辨率/帧率；哪些来源能证明supported，哪些只有当前显示刷新率/配置目标，不能混作实际吞吐。Windows可否保持现有ABI而按真实上游能力提供可配置启动与软件回退；实现需改哪些确切函数/测试。
2. Android MediaProjection/VirtualDisplay/EncoderBridge owner如何在已授权同capture下按协商参数配置或重配，API34一次性consent约束如何保持；能否复用同VirtualDisplay resize/setSurface而不二次create，输入坐标与真实捕获区域怎样同步。必须对照实际source调用时序而非只引用平台常识。
3. 当前MediaManager的ClientStart/Stop/authorization/route lease能否同一批准下重启流；动态质量/FPS修改是否可通过既有Moonlight接口或GameStream restart实现，哪些改动真需要扩冻结ABI。不能建议跳过授权/换Surface/伪造成功，不能把“下次连接偏好”冒充当前已生效。
4. 给共享层一个最小跨平台配置/能力/已确认值合同及明确的分工接口，使后续Windows、Android工作树写集互不重叠；说明公共合同应先由哪一步落地，避免两代理同时改相同文件。保持30FPS默认可用回归；120及144选项必须基于实际能力，不能只改max_fps常量。
5. 云端验证拆分：普通hosted能验证的协商/错误/生效回执/stop重连，真实120FPS必须需要的GPU/显示源/编码/解码/呈现同session指标，准确列当前可用资源与具体外部阻断。不要凭Google API模拟器或软件截图宣称120FPS。

351/352任务书须写完整背景、冻结范围、精确路径、共同接口依赖、实施顺序、实际回归及CLOUD-ONLY、禁止套娃/联系代理、temp路径和限定commit方式，供父代理审核后派发。若存在无法同时满足的冻结边界，明确指出具体矛盾和可行替代，而不是先写假能力代码。

本机只允许读源码/只读Git/GitHub官方源码、Python文件/归档/hash/静态；可写临时Python脚本对调用图与配置常量/状态转换做可复核检查，不运行Rust/Cargo/Gradle/Node/Java/ADB/媒体或编译。只读已验证固定上游归档优先，参考338报告scratch中源码避免重复下载。务实只分析本目标真实会触发的问题。

不派生/联系代理，不推送/dispatch，不clean/reset--hard/rm-rf；不提交源码工作树，交完整报告与两任务文件。344在做视觉，348在做scan，禁止写其范围。报告需区分可立即实现、需先改共享合同、需外部云端硬件，不用抽象评分掩盖具体缺口。
