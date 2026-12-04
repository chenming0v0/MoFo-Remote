# 275：Ornova携票STUN客户端基础接口

主代理执行；独占Chenova-Ornova/impl/src/stun.rs与impl/tests/stun_ticket.rs，不改Oreach/Onexus或其他代理文件。当前dev a57d949、工作树干净。已读现有stun编码/发现/取消逻辑及Onexus server/src/punch/stun.rs、229交付契约。CLOUD-ONLY，本机只文件/AST/hash/内存夹具，Rust编译/测试/rustfmt全部云端。不得改现有安全握手、ABI、取消和普通STUN兼容行为。

## 方案

现有discover只发无USERNAME的标准Binding Request，不能消费CF签票。新增明确的携USERNAME编码和cancellable发现接口，复用原transaction/source/XOR-MAPPED-ADDRESS解析、重传时序、读取超时恢复及取消逻辑。用户名作为不透明短效授权票据，不自行验HMAC、不新增密钥或协议。请求按现有标准attribute padding及FINGERPRINT编码，整包上限576字节；普通接口保持字节不变。

先核LF/diff，再最小修改。增加真实UDP集成用例：准确USERNAME/CRC/576边界、错source/错transaction忽略、同一socket和重传票据不变、取消与read_timeout恢复、无用户名普通回归继续运行。用Onexus公开fixture进行本地字节回放，不运行Rust或socket。定向源码复审后限定路径commit并推Ornova dev，运行完整protocol-control2；成功前不更新Oreach pin或开启features.punch。后续Oreach会话签票接线单列任务，不以本基础接口称端到端完成。

## 已完成记录

Ornova本地提交`cefa13c`，未推送。Python独立RFC5389编码与Onexus公开fixture逐字节相同；Rust grammar parser及LF/diff检查通过。Rust/Cargo和真实UDP tests等待新SHA云端，详`control2/reports/275-ornova-ticket-stun-client.md`。
