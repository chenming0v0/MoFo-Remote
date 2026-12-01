# 342：对齐真实携票端到端与已验收CF开关

主代理执行。329/337/336均已完成并关闭，已完整读取报告及关键源码。Onexus新dev012538b12decc6b16ce09b2f1e9fbf7b61c7edfe已推，CF run46732594799真实85项（新增42）通过并核验精确XML；Rust server/锁与e17一致。先整合329 f2f70e8及337 db98de7到Oreach，确认干净/LF/diff。

实施：将既有Onexus固定引用（relay runner、engine workflow三处、media workflow一处）和新增ticketed job/ref、ticketed_punch_checks::ONEXUS_SHA统一012538b；临时真实Worker config.vars显式PUNCH_ENABLED="true"，线上默认保持关闭。保留生产客户端capabilities门控、实际Engine签票、HTTP/TLS、同socket STUN/QUIC及所有时序/撤销/错误断言，不能伪造响应。同步TICKETED_PUNCH说明，追加实际start_cf配置mock验证，保留失效配置仍失败。

顺带将已整合338 Windows host README的旧“只允许软件”文案按真实上游自动选择与实际探测回填修正，当前720p30合同继续准确声明，不冒充120FPS。

本机仅Python文件/AST/mock和Git，禁止编译/网络协议运行。所有文件精确提交并推Oreach dev，云端运行实际客户端E2E、共享UI及媒体。后续根gitlink固定此已推来源，保留所有原WIP。
