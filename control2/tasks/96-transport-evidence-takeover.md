# 96：传输修复复核及完整交付证据门禁

先读共同要求、task88与report88全文、release/delivery相关脚本及control2测试报告。88已完成并交回，新QUIC13项、Tailnet11项待云端；不要重新实现已交回逻辑。主代理会立刻提交88并推GitHub，可只读gh检查最新dev2 engine/media-transport结果和固定SHA日志。

独占`Chenova-Oreach/engine/media-transport/**`、`tests/media/transport/**`、`engine/core/src/tailnet_media/**`、`engine/core/tests/tailnet_media*`和support/tailnet_media.rs；根交付脚本如有传输证据独立模块可修改但先核对路径，只负责transport_delivery及其tests，不能动其他发布/音频/原型脚本。不碰93的control_plane/Ornova、Android/desktop/common/workflow/manifest/lock。

重点：13项QUIC（6通道/FIN/非对称入站PMTU/两方向halfclose）及11项真实TS（双方批准/PeersRemoved入队及实际snapshot/40s保活/媒体owner）全部应进入交付证据。修正仍只认11QUIC/旧5Tailnet的门禁，校验精确case名、SHA/run/attempt和真实日志，不降低通过标准。若新云端失败，结合最新真实日志修本范围原因，不把静态和测试源码当执行成功。若尚无新run，先完成具体门禁补丁和必要云端回归源码，不阻塞等其他任务。报告`96-transport-evidence-takeover.md`列精确文件与需主代理集成的门禁/命令。
