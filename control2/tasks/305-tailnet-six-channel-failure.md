# 305：排查并修复 Tailnet 已批准六通道真实回环失败

辰林已授权继续、temp工作树和子代理。先读本任务、CLOUD-ONLY、相关真实源码和已核验artifact，再写方案/HEAD/owner/LF到control2/reports/305-tailnet-six-channel-failure.md。从 C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach 当前dev创建父仓 .temp/agent-worktrees/oreach-305-tailnet-channels，分支codex/oreach-tailnet-six-channel-fix。

证据：PR run46710916821，SHA382b43350e32e66e354c5c3506ae39d35fa9de59，job tailnet-consent在Validate actual Tailnet consent and revocable media leases失败。同SHA push run46710904161成功，故需定位实际竞态/夹具假设。artifact15521893664 ZIP已下载 C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/305-tailnet-consent-382.zip；sha256=2bf315781e55dfe3b45072daed316ba606f7c80d2d4300b74d4381d99a4c6f35，CRC通过。先重新核对hash与包内sha256.json，再读tailnet_media_transport.log/result.json。关键日志support.rs:423与368 recv_from.unwrap WouldBlock，六通道HTTP/HTTPS/RTSP/video成功，client control/audio失败，server audio失败；client forwarded[12,11,9] host[12,12,10]，dropped/expired/oversize/error_codes都0，单测22.96秒失败。不要直接把它叫网络波动或只加超时。

独占 tests/media/transport/support.rs、tailnet_media_consent.rs/tailnet_media_transport相关支持文件、必要 engine/core/src/tailnet_media 下与该已批准UDP通道相关的生产实现及对应测试。准确实际路径先rg找，其他目录（包括punch、media客户端、workflow、fetch_sources、AndroidUI、锁、vendor）只读。若问题在其它目录而必须修改，报告具体依赖，不能越权覆盖正在运行代理。

追踪批准lease→六通道建立→UDP转发/首包/端点学习→echo/关闭；检查真实不可靠UDP语义、并发首包对端是否ready、零长度报文、超时及撤销次序。若为生产缺陷，修复并加有意义回归；若为测试错误假设，保持所有6通道及0/1/512/1024/1320/1400字节覆盖，用协议明确的就绪/有界数据交换，不能任意忽略丢包、放宽passed或反复重试整测试来刷绿。不能更改远控批准/lease/身份校验、安全门槛或伪造runtime证据。

本机仅静态源码、Python纯文件/hash/内存夹具、Git/GitHub读取。禁止cargo/rustfmt/Go/服务/网络媒体/构建；真实运行只云端。编写临时脚本复现确认的时序/数据逻辑及审查现实影响，不能把模拟称实际验证。保留旧功能与真实失败诊断，完成精确文件commit --only与报告SHA后交主代理。不要派生/联系其他代理、不推送/dispatch、不clean/reset/rm-rf。
