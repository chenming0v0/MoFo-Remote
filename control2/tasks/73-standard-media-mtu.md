# 73：标准QUIC与上游GameStream真实包长兼容

根C:/Users/HEI/Desktop/MoFo-Remote(2)，仅dev2。读CLOUD-ONLY、reports/51/53/57/66，Ornova/impl/src/transport/tls.rs、Oreach/engine/ffi/src/assembly/route.rs及上游实际源码。先报告73写当前包长/路径MTU依据、解决方案、行尾检查再实施。

66发现当前Ornova initial/min_mtu=1200且关闭PMTU；装配要求音频/控制最大1400+10封套，必然mtu_unsupported。不要虚报低上界绕过、不要截断、自制加密、分片或重传。优先使用标准QUIC路径MTU探测和上游ENet现有MTU配置；确认AudioStream 1400是缓冲上界还是实际产生长度，需要用真实Sunshine/Opus参数计算并保留合理极值，不能拿固定测试512/1024当生产上界。普通1500网络应能真正首帧；较小路径必须在真实支持能力内适配或明确错误。

独占可写：Chenova-Ornova/impl/src/transport/**、impl/tests媒体/MTU相关、spec标准MTU说明；Oreach/engine/media-client/**、third_party/media/patches/moonlight/**、tests/media/protocol/**、engine/media-transport/src限MTU相关、tests/media/transport限MTU相关、engine/ffi/src/assembly/route.rs。不要改其他ffi（主代理/平台后续）、host/android或scripts/media/workflow/锁（68）、core（72）、common（71）、原型（70）、Android（67）。66已最终关闭；现有53/63传输已云端全绿，保持FIN/撤销/读者合同。若须改Sunshine补丁给主代理精确补丁提案，68范围当前不碰。来源锁hash变更提供报告由主代理统一更新。

实现可验证的真实路径MTU/上游包限制兼容，提供针对标准QUIC默认路径、可降低MTU网络、真实上游最大控制音频包的云端测试/证据采集入口。必要外部事实只官方文档/固定上游源码。保留失败门禁，不将仅协商或TCP回环当媒体呈现。改完列依赖Ornova新SHA须更新的所有跨仓位置。

本机只静态解析/格式/hash和日志文件读取；禁止编译/网络测试/媒体/App/runner，所有实际执行GitHub云端。不要Git写/推送、不要联系或另派代理。最终control2/reports/73-standard-media-mtu.md列精确文件/API/常量依据与待云端检查。
