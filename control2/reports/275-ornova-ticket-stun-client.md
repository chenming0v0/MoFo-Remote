# 275：Ornova携票STUN基础接口交付

Ornova本地 `dev` 提交 `cefa13c`（尚未推送、没有新SHA云端结果），仅涉及 `impl/src/stun.rs` 与 `impl/tests/stun_ticket.rs`。普通无票STUN发现保持原编码；新增独立的USERNAME票据编码、带取消/超时预算的发现入口。

实现沿用既有事务ID生成、标准FINGERPRINT、同一UDP socket重传、来源地址与XOR-MAPPED-ADDRESS/事务校验、取消轮询及read_timeout恢复。每次重试发同一request bytes，票据作为不透明UTF-8 USERNAME，空值/超过RFC 513字节长度拒绝，最终报文上限576字节。没有调用本地HMAC验票或改变Ornova握手、ABI及vendor。此接口还未由Oreach的会话批准流程调用，`features.punch`继续关闭。

新增4项真实UDP集成用例：Onexus 229公共punch fixture票据的USERNAME/padding/fingerprint与528字节预算；用户名长度513/514/空边界；同socket确认重试字节完全相同，并先送错来源和错事务响应后校验成功响应；携票发现取消并恢复进入前的socket读超时。它们是待云端执行的Rust tests，本机没有运行cargo、rustfmt或socket测试。

本地静态验证：Python独立RFC5389报文编码与 `Chenova-Onexus/tests/fixtures/punch.json` 中495字节grant的packet_hex逐字节相同（528字节，header length 508，USERNAME padding及FINGERPRINT CRC一致）；Rust grammar parser成功解析修改的两个文件；CRLF与 `git diff --check` 均无问题。该验证不是Rust编译/运行结果。

后续顺序：Onexus/Ornova相关push次序协调后，推送此提交运行完整 `protocol-control2.yml`；审阅同SHA linux/windows/android、Clippy及其余TURN/网络门禁。成功后再更新Oreach固定Ornova revision并云端刷新锁，接通Oreach从已批准会话领取grant、调用携票STUN候选发现、最终按现有Ornova QUIC/TLS认证建连。任何该步骤完成前均不把端到端punch记为通过。
