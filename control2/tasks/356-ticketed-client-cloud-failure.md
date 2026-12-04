# 356：修复当前客户端携票直连云端失败

辰林已授权完成四仓与真实Onexus/Ornova/Moonlight链路、temp工作树和子代理。父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach源码Chenova-Oreach，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先读control2/CLOUD-ONLY.md、329/337/342任务与报告、当前源码和diff/换行，再在父仓control2/reports/356-ticketed-client-cloud-failure.md记计划、基线、独占范围。

当前Oreach dev=71a4df200c0598da40a419c9f1cc0418111d10b6，Onexus=012538b12decc6b16ce09b2f1e9fbf7b61c7edfe；两者远端已存在。新增真实ticketed-punch在push run46735645594 job142966103771及PR46735658167失败。日志已在C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/356-ticketed-client-71a.log：18秒内报告“ticketed client integration failed (CheckError); inspect evidence.json”。精确artifact15535684081，名称engine-ticketed-client-46735645594-1，10801bytes，API/log ZIP SHA256 ba17544b6cc8e6bf1db0beac7f17771907f2c02ec96cbaf241fa1bd1f6e65afa。下载至自己的fastctx scratch，核对run/head/artifact digest/ZIP CRC后读取证据，定位真实失败阶段。不要猜CheckError就是服务端缺陷。

从Oreach当前dev建立父仓.temp/agent-worktrees/oreach-356-ticketed-fix，分支codex/ticketed-client-cloud-fix，直接实现有证据的最小修复。独占可写：tests/transport/ticketed_punch_*.py、test_ticketed_punch.py，engine/core/tests/ticketed_punch.rs，确有生产失败证据时engine/core/src内与ticketed STUN/QUIC验证直接有关的文件。可新增独立测试小模块。工作流仅可改engine-control2.yml中ticketed-punch job及其直接脚本接线，其余jobs/后端SHA/依赖/锁/冻结ABI/vendor/Android/Windows媒体/UI不改。不改Onexus：若发现必须改后端，记录准确源码与最小改法交主代理开另一工作树。当前其他代理独占phone/desktop/theme/preview、scan/MainActivity、高帧率只读方案，不越界。

保持真实两端Engine→Onexus申请/批准→真实签票STUN→同socket QUIC/TLS流程；不能伪造响应、跳过permit/approve/期限/会话隔离、将未执行测试计成成功、放宽抓包与同socket证据、打开线上punch。临时测试Worker可明确PUNCH_ENABLED=true，默认与线上仍false。审查329/337取消/关闭/撤销/跨会话重放所有门槛不得删除。

依据实际故障编写临时Python静态/内存/mock验证脚本，至少复现此次前后差异，保留原协议回归；如Rust需编译，编写真实用例交云端。本机禁止cargo/rustfmt/Gradle/Java/Node/npm/FFmpeg/ADB/浏览器/媒体/应用运行；只允许编辑、Git、GitHub读取、Python文件/hash/归档/静态/mock。不要在本机执行生产网络E2E。务实只报真实触发、后果明确的问题，别扩成无关防御框架。

不得派生或联系子代理；不推送/dispatch，不取消云端任务，不clean/reset--hard/rm-rf。按确切路径git add和commit --only，英文前缀中文专业标题、详细正文、中文注释。交最终报告：根因、精确云端证据、提交SHA/文件、临时验证结果、须由父代理执行的云端验证与仍缺的运行证据，工作树保持干净。完成后父代理复审整合推送，你不要等待或重试后续云端。
