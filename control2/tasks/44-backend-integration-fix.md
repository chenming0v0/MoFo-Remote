# 后端审查修复、标准传输契约与完整云端产物

仅在22审查最终完成且主代理确认后派发。根C:/Users/HEI/Desktop/MoFo-Remote(2)。你独占Chenova-Onexus全仓；不要改Ornova、Oreach、根脚本/设计预览。先读reports/22-backend-review.md、19-standard-transport.md、33-delivery-fix.md和tasks/35 T6、41-cloud-package-integration。完整源码和官方API为依据，用户已经授权动手。先方案、现逻辑与diff/LF，再直接改；不本机编译/git写/再派代理/联系运行中代理，shell fastctx on hei1491，exec首行 // @exec: {"max_output_tokens": 60000}。

A. 修复22报告现实问题：CF过期/终态及幂等记录总量有界，在创建路径回收与施加账号/设备存储硬上限，cron有限预算分批继续清；用真实D1测试复现超过清理速率的流量并验证不积压。幂等记录有效但会话已清理的命中重试返回410，普通无关GET继续404；create/accept/reject/close都覆盖。Rust共享契约场景必须实际调用同一cf-edge/scripts/shared-scenario.mjs，隔离HTTPS实例+可信证书，不复制第三套。候选同代同正文立即重试定义为幂等返回成功且不再次消耗候选业务限频；两个实现对齐并补共享测试（主体总体限频仍保留）。

B. 标准传输契约：正式openapi.yaml升ornova/0.2；DeviceTransportIdentity按35 T6固定profile/root_certificate_der/root_certificate_sha256/server_name，候选请求与响应必需transport_identity，跟候选generation同一原子写入/同代冲突。新增migration，不能改0001冒充升级；移除旧X25519/UDP头语义，保持账号签名challenge字节不变。后端只存有界公开证书，端侧按公钥验证由35负责。同步CF/Rust严格schema、shared场景、webui副本和contract生成。报告需给主代理精确迁移和样例，禁止手写另一本对接文档。

C. 统一Cargo serde=1.0.229/json=1.0.154，Ornova新rev由主代理在35完成后填；先不要猜不存在提交或改浮动branch。真实Rust构建主代理处理。所有workflow测试仍启用。

D. 完整产物按33报告：CF BUILD-INFO补target=cloudflare-workers/run_attempt；全部PACKAGE内容在CI中压成onexus-cf-dist.tar.gz，并把openapi.yaml/corresponding-source.tar.gz独立同字节资产放release-upload上传，同run执行sha验证。原dist保留hidden或移除无用.gitkeep再计算清单。Rust build-info补run_url/run_attempt，已有每平台可执行+对应源归档按实际结构保持；上传包含全部来源/校验文件。打包源码含完整重建所需文件和锁，不能包含秘密。

E. 有针对性的静态脚本/SQL复现可本机Python执行，实际Rust/TS/Node编译与workerd运行必须云端，不能为了跑通删测试。报告control2/reports/44-backend-integration-fix.md，列具体文件、修复证据、待云端检查以及主代理需固定Ornova rev的单一位置。
