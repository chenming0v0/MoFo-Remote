# 88：修复真实QUIC与Tailnet云端回归

工作根C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach dev2，当前4718c93。先读CLOUD-ONLY.md、报告63/78/79（按文件名查）、本任务，再写方案并检查源码/diff/LF。严禁无(2)目录、main/dev；不Git写入、不发Issue、不联系/派生代理、不修改下述范围外文件。本机禁止编译/运行测试/程序/模拟器，只源码静态与Python文件读取；运行验证仅GitHub云端，由主代理统一提交重跑。不要伪装GITHUB_ACTIONS。

独占：Chenova-Oreach/engine/media-transport/**、tests/media/transport/**、core/src/tailnet_media/**及core/tests/tailnet_media*、core/tests/support/tailnet_media.rs。如核心其他文件是直接根因，仅在报告交补丁建议，不动活跃87的core/control_plane/relay/Ornova transport、86 ffi/平台、85common UI。可以只读tunnel/tsnet实现。不要改manifest/lock/workflow。

真实失败证据：父仓.local/control2-ci/transport-46270202573下两个artifact目录。quic.log：11项10过，six_channels_fin_boundaries_mtu_and_port_ownership的3个TCP worker support.rs:394 read_exact UnexpectedEof，quic_routes.rs:38 join失败；不是UDP超时，需定位真正TCP half-close/lifetime问题，保留原6通道边界/FIN/MTU验收。原生4个PMTU新测试已过，不能删除测试或简单增超时。
Tailnet：consent4/4、control1/1、faults2/3；tailnet_netmap_peer_removal_revokes_without_waiting_for_heartbeat在core/tests/tailnet_media_faults.rs:152等待owner.validate撤销超时，support:51。真实tsnet/testcontrol PeersRemoved，不mock身份或撤销。定位netmap变动到owner失效路径，保证peer真正移除时即时撤销，且正常心跳/双端同意仍工作。
Engine .local/control2-ci/engine-46270202563.log有同范围Clippy：route.rs:187和tcp_proxy.rs:28 fetch_update弃用→try_update；limits.rs:57 manual_is_multiple_of。修真实告警，不allow掩盖。

编写针对根因的云端回归源码，必要临时脚本仅在云端执行；务实只报现实问题，不进行理论加固。报告control2/reports/88-transport-real-cloud-faults.md，列根因、精确变更、接口/行为、现有结果与新SHA待验。不得声称未运行用例已通过。
