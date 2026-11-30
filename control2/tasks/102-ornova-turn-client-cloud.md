# 任务 102：Ornova 标准 TURN 客户端云端接手

## 目标
接手报告 87、93，检查 Ornova 端成熟 TURN 客户端是否正确承载现有 Quinn QUIC，不重构既有协议；补齐真实 allocation/permission/refresh/撤销、双向空 DATAGRAM、1452/DF 和媒体租约期限验收。

## 工作区
根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标仓库：`Chenova-Ornova`；分支 `dev2`。读取 `control2/reports/87-standard-turn-client.md`、`93-turn-client-takeover.md` 和对应 task 文件，审查当前源码、manifest、来源锁以及上次 hosted 日志。

## 独占写入范围
只允许修改：
- `Chenova-Ornova/impl/**`
- `Chenova-Ornova/tests/relay/**`
- `Chenova-Ornova/tests/**` 中与 relay/TURN 直接相关的测试
- 本任务文件和 `control2/reports/102-ornova-turn-client-cloud.md`

不得修改 lock 文件、Oreach、Onexus、根工作流、FFI、UI、发布脚本或其他代理范围；若需要 revision/lock，只写报告给主代理。不要联系或派发代理。

## 验收要求
只使用成熟标准库与现有 Quinn/rustls/mTLS 路径，遵守 D008、D013、D014，保留 diagnostic_echo 与 media_session 隔离。测试必须真实验证 TURN allocation/permission/channel/refresh、租约撤销和双方不能单边延长；不删除失败场景、不降低边界、不伪造媒体。禁止本机编译、运行 Rust/应用/网络服务；可做静态 Rust/TOML/JSON/Python 解析和行尾检查。完成后写云端重跑命令、精确改动路径和报告，不提交 Git、不询问用户。
