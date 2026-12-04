# 53：标准传输审查修复与媒体会话接口

工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，唯一实现仓 Chenova-Ornova，dev2。先读 control2/CLOUD-ONLY.md、reports/48-standard-transport-review.md、reports/35-standard-transport-implementation.md、tasks/37-media-02-transport.md 和 Chenova-Oreach/contracts/media-v1.md。本机禁止编译、安装/运行Moonlight、Sunshine、媒体调试；只编辑和静态检查。不可再派代理、联系其他代理、Git写、操作另一组/main/dev；完成后报告路径清单。已有全量编译/协议CI dbc2145通过。

先写实施方案到本报告开头，确认源码/CRLF后实施。唯一写范围 Chenova-Ornova/impl/**、spec/v0.2.md（兼容扩展）、README对应接口；不改Cargo.lock、顶层Cargo、CI或Oreach。主代理负责集成和云端检查。

1. 修复报告48 F1/F2，采用报告建议保持一次授权语义。加入3个真实回归（参考报告scratch/review48.rs，只读），不能因未授权探测或登记连接正常关闭误杀正在mTLS的成功路径；STUN取消保留同socket唯一reader、恢复timeout。
2. 为任务37-02真正实现有限媒体通道API：同步DirectSession兼容现有send/recv诊断，提供在同runtime驱动的媒体流open/accept/read/write/半关闭和DATAGRAM send/read/max_datagram_size/close/取消；不要只返回一个无人驱动Connection。实际设计优先可复用的克隆会话句柄+有界命令事件，给Oreach后续代理明确使用示例。媒体reader独占、生命周期可关停。
3. 媒体权限必须明确定义新的grant（建议media_session；以实际OpenAPI可衔接为准），邀请、enrollment/Authorize/Authorized四处一致。诊断邀请不能开启媒体/额外流或DATAGRAM；默认diagnostic API及现有调用兼容。不得把diagnostic_echo升级权限。增加正式媒体连接/监听入口或options以发起media grant。角色/通道业务封套由Oreach处理，这里只提供已授权标准传输。
4. 仅使用固定Quinn/rustls栈和现有X509，不自研密码、分片重传。设置合理stream额度/队列、MTU和有界内存；以实际应用需要为准，避免复杂泛化框架。
5. 提供真正云端两端测试：诊断grant拒绝媒体、媒体mTLS授权后多流并行/半关闭/取消、DATAGRAM边界/超MTU错误/关闭不挂、一次邀请及F1/F2回归。测试只写源，主代理GitHub执行。
6. 所有新增文件SPDX、中文注释、模块化。完成后写 control2/reports/53-standard-media-transport.md，含具体公共签名、Oreach接线示例、测试命令、静态与云端未执行状态。务实审查，只报现实阻塞。
