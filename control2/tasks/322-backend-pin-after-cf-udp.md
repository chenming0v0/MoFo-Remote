# 322：同步已通过新CF→UDP验收的Onexus固定来源

主代理执行。Onexus dev e17a398c04ed538367dda65026a3f7c054254f2a已推，Rust push46719185982/PR46719198979、CF push46719186176/PR46719198784及CF→UDP push46719186210/PR46719198568全部success。316已核验19阶段与69源码hash。相对7620932，server/cf-edge/Cargo.toml/Cargo.lock生产来源逐字无差异，新增仅集成测试与独立workflow。

先确认LF/diff。将Oreach engine/core/tests/relay/run_cloud.py的EXPECTED_BACKEND_SHA、engine-control2.yml三处及media-control2.yml后端checkout一处统一到e17a398，根gitlink在同批次推送后再更新。不改历史报告、源码锁或功能开关。运行本机仅纯Python引用/AST/已有mock检查，实际Rust/HTTP/UDP只云端。限定路径提交后与312/314等统一推送，保留当前完整媒体运行，不为源pin单独中断长任务。
