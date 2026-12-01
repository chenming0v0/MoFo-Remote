# 431：v2在实际1500/Relay路径上的包容量核对

状态ACTIVE，限定源证据与最小设计delta，不改其他owner源码。R=C:/Users/HEI/Desktop/MoFo-Remote(2)，O=R/Chenova-Oreach固定015d5da97f6bdb0c42f24469bb0988bd9ba5e8f5，N=R/Chenova-Ornova固定73d5bd3，P=旁MoFo-Remote(3)只读。独立执行，不派生/联系代理，压缩重读任务。先读CLOUD-ONLY、设计581行、411/424/427最终报告和真实FFI两平台requirements、route limits/Ornova relay与固定Moonlight/Sunshine源码。先在报告写方案/diff/LF。

父即将装配FFI，发现需先核现实接缝：两平台原audio/control上界1400，v1封套10需1410；v2封套18需1418。427真实TURN max_application_datagram为1414，1415已拒绝。395新双方偏好StreamV2，所以按当前装配直接negotiate_for(profile2)会在该路径拒绝初次连接，不能等到切换才发现，也不能为过关随便把1400改小。

任务：从固定上游源码与当前实际配置/允许codec证明video、audio、control完整UDP负载最坏上界，包含RTP/FEC/加密/ENet及双方各发送方向；精确路径、固定SHA、常量和调用链。只见实测1320或注释不是最坏上界证明。必要读取已缓存固定upstream归档及公开来源到自己scratch，只解包/比hash，不编译/执行媒体/本地socket。核对直接IPv4/IPv6/Relay/Tailnet实际容量和10/18预算，以及是否所有常见1500路径都受影响。

如果真实上界可严格收紧，交具体可执行的源绑定验证脚本、证明和父FFI requirements最小delta；说明需要怎样在云端覆盖最大包/加密/不同audio模式与超限拒绝，不能从请求假造数据。若不能收紧，交最小可实施的双方一致降级/显式协商方案，保证普通新批准与v1播放仍工作、S1不支持时明确Unsupported、无先发未知字节/双reader/暗中重配；不能单端把route设Legacy导致两边封套不一致。不改已固定18字节C0合同或public类型，不直接修改任何生产文件。

父已负责具体FFI装配，430核心代码、429Android、396Windows各自独占。你只写R/control2/reports/431-v2-packet-budget-proof.md及必要同名JSON，不提交父仓。静态/Python模型明确非实际媒体；只报常见路径会发生的具体问题。最终交严格结论、源证据/摘要、必要最小patch建议、云端验收清单。不得push/dispatch/cancel，不本机Rustfmt/Cargo/Gradle/Java/Node/C++/浏览器/应用/媒体/OCR，不clean/reset--hard/rm-rf。
