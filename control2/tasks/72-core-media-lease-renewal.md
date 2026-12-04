# 72：引擎消费标准HTTP双端媒体续租

根C:/Users/HEI/Desktop/MoFo-Remote(2)，Chenova-Oreach dev2。先读CLOUD-ONLY、reports/65/69、Chenova-Onexus/openapi.yaml中lease/Session/coordination_expires_at，核对真实core源码。先报告72写方案、行尾检查，再直接编辑独占范围。

独占：engine/core/src/control_plane/**、engine/core/src/coordination.rs、engine/core/tests/control_plane_media.rs、engine/core/tests/support/control_media.rs、engine/ci/control_plane_e2e.py。可新增engine/core/tests媒体lease专用文件。不要改media_manager、ffi/desktop/Android/shared/prototype/Onexus、Cargo/lock/workflow。65已完成关闭，69已完成关闭，66/67平台活跃，不联系。

69证明原120秒会真实断媒体，已实现OpenAPI PUT/DELETE /v0/sessions/{id}/lease：每端独立代数从1、同代幂等、120秒滚动、30秒建议续期、共同期限min、8小时上限。保留固定coordination_expires_at与短admission，旧accepted无media_lease不能自动续期。按正式契约让已批准且已mTLS建立的双方启动真实续租，每端只更新自己的代数；请求超时重试同代，收到可信Session快照再更新当前授权引用/期限，不能只改UI。候选窗口不得随续租延长。诊断语义保持。

快照核对profile/epoch/session/participants/peer key/grant/max截止/代数，忽略过旧revision，终态优先取消。同一个AuthenticatedSessionRef的期限可更新但要保持线程安全和失效不可复活。退出/切账号/设备注销/主动停止立即本地撤销并停止续租，再尽力DELETE；网络断开最晚已确认期限停止。不要引入新密码算法，不修改标准QUIC层。

云端真实两HTTPS+Engine用例应跨原120秒，确认两端续租后通路仍活；单端停止、后端终态、控制面失联必须过期；诊断不续期/不升级。修改65原等待120秒过期用例为符合新合同的断开控制面或停止单端续租，而不是删去到期门禁。合理总timeout支持3分钟级真实等待，预留日志。其他mock边界测试明确类别。Onexus69源码已经落盘，主代理推送后锁定新backend SHA，报告所需workflow引用。

所有编译/网络/应用测试只GitHub云端，本机只静态解析/格式/hash。不要Git写入/推送、再派或联系代理。报告control2/reports/72-core-media-lease-renewal.md列所有接口变化、源路径、实测/待验状态和云端命令。务实处理真实竞争，不为不可能边角扩范围。
