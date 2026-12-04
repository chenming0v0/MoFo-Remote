# 438：固定生产包上界进入真实云端传输门禁

独立执行，不派生、不联系其它代理；压缩后重读。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach，W=R/.temp/agent-worktrees/oreach-438-packet-bounds，分支codex/production-packet-bounds，基线0fbcc7ce305cd87f85e3701953aa58b274c89536。父已建树；此基线包括433两端FFI同Arc/profile与requirements1320/900、396原三提交、397+429全部交付、430已通过核心格式修复、当前Windows/Android来源锁；435窗口输入仍在另一树，勿重复实现。P=MoFo-Remote(3)只读。

先全文读CLOUD-ONLY、431报告/脚本/JSON、424与427报告及父scratch verify_433_packet_source.py/json。431基于015d5da严格证明video1040/audio1320/control900；父已对396 integration3与397/429新补丁在内存应用并核21个Windowsbefore/after，双平台audio/network/crypto、完整音频广播/视频分片段逐字一致，RTSP相关赋值仍相同，原6个上游pin相同。父保留视频余量64和P1024，最低v2容量1338。不要把旧1400+18拒绝测试改没，也不要混淆1320生产上界和真实路径容量（1414时运行期1396可，1397拒绝；1338时1320可1321拒绝）。

本任务把这份证明加入可持续的生产源码门禁与真正云端回归：
1. tests/media/transport/stream_epoch.rs保留原generic1400/1400的1414拒绝、1418通过，新增生产requirements1320/900：v1 1329拒绝/1330通过，v2 1337拒绝/1338通过/1414通过，P始终1024。新方法按现run_cloud.py实际注册、精确计数，保留424全部route/client测试。可新增有意义的真实QUIC双方payload边界场景，但不能改生产传输算法或core类型。
2. 扩展tests/media/protocol/mtu/check_sources.py及upstream-evidence.json，绑定431相关固定RTSP、SDP/ControlStream、VideoStream/PING、Opus实际CBR、双ENet、Android真实audio/platform与新的受控补丁实际结果，来源变化必须拒绝或精确重审；不要把静态fixture当实际发送。保留原Opus9档/CBC/ENet900/1400/576云端原生测试。check_capture.py按真实源/代理方向和封套层使用1040/1320/900，而不是未区分的1088；有证据才判方向，缺映射明确失败，不能静默漏检。
3. 给现Python证据校验器增加必要少量边界/错层/缺源拒绝回归与源码漂移反例，严格保留原门槛。临时脚本核这轮基线变动及生产上下文，原始zip/API size/digest/CRC/source/run/attempt绑定。不要声明云端最高档声音/视频已经通过，真实产品包捕获与实际呈现仍由父最后媒体矩阵验收。

独占写集：tests/media/transport/{stream_epoch.rs,stream_cloud_evidence.py,test_cloud_evidence.py,run_cloud.py}中增量及必要新对应测试；tests/media/protocol/mtu目录内上述门禁/证据/必要回归和真实native测试小文件；scripts/media/protocol_mtu.py若来源接线确需；.github/workflows/media-transport-control2.yml仅追加精确codex/production-packet-bounds分支允许及必要门禁接线。434独占tailnet_media_cloud.py/新stream-tailnet workflow及manager stream_wire测试，不得写。437独占coreACK/stream-managerworkflow，435独占Windows平台/input，父433独占FFI/平台最终启用/media-control2，来源锁/catalog父独占，禁止动。

允许仅推自己的codex/production-packet-bounds及运行该分支现media-transport-control2（分支guard只追加精确分支，保留dev/main和同仓dev→main PR）；不推dev/main/dispatch别的workflow/合并/发布/改保护/取消他人运行/购买资源。先查自动run避免重复。若原生protocol_mtu并非该workflow覆盖，提交准确media-control2增量给父，不另改父工作流。

本机仅Git、Python源码/AST/内存mock/文件/hash/归档/GitHub编排；禁止本机Cargo/rustfmt/C/C++/Go/Java/Kotlin/Node/FFmpeg/应用/设备/socket/媒体/浏览器，不伪造CI。真正云端失败全文原日志定位、修实际原因；格式只核云端生成补丁后回填。先在报告写方案/owner/基线/范围/LF再改；精确add/commit --only、英文前缀专业中文正文注释、UTF8LF、小模块，不clean/reset--hard/rm-rf。

交付R/control2/reports/438-production-packet-bounds.md与JSON（只新增不提交父）；W干净、仅自身提交SHA/路径，完整base依赖说明，方法计数增量，真实run/attempt/SHA/日志/artifact源绑定、原生已验与产品媒体待验分别说明，父workflow精确delta。不得复用旧SHA成功或内存模型冒充新实际Rust/native结果。
