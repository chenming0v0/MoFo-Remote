# 337：复审并修正携票客户端真实E2E入口

用户已授权继续实现/temp工作树/子代理；父仓C:/Users/HEI/Desktop/MoFo-Remote(2)，原型C:/Users/HEI/Desktop/MoFo-Remote(3)只读。先完整读CLOUD-ONLY、329任务/报告及当前生产客户端调用与Onexus真实Runtime；329已交付并退出。Oreach从329提交f2f70e8f91a8a7aa88a7953dea9b93975c7a3046建 .temp/agent-worktrees/oreach-337-ticketed-review，分支codex/ticketed-e2e-review。先写父仓control2/reports/337-ticketed-e2e-review.md记录方案/HEAD/独占写集/换行与diff，再编辑。

复审329的8文件，直接修正真实会导致构建失败、协议测试不走真实客户端、票据/抓包/同socket错误关联、TLS验证失效、四会话隔离与撤销不准确、跨会话重放无效或泄露凭据的问题；不做纯理论防御。必须读生产control_plane/candidates/transport及support/control_media现有接口，Onexus Runtime/CF/TLS/UDP脚本，不止读diff。生产源码和依赖锁只读。不要把loopback通过当公网NAT或媒体成功。

已知门控阻断正在336独立Onexus工作树处理：CF将增加显式opt-in能力配置，默认部署/线上仍关闭。你不重复修此问题，不改Onexus，不联系336或其他代理。暂时保留固定e17a398与门控失败断言；报告指出新Onexus提交完成后需要哪几处pin/临时配置连接，主代理负责统一整合。不得伪造capabilities或手工代Engine签票让场景绿灯。

独占写集仅329的8文件：engine/core/tests/ticketed_punch.rs，tests/transport/ticketed_punch_{run,proxy,capture,checks}.py、test_ticketed_punch.py、TICKETED_PUNCH.md、.github/workflows/engine-control2.yml新增ticketed-punch job。主代理正在整合PiP/云端设备就绪/原型，不碰以上范围。source pin由主代理最后统一。

按用户要求编写临时Python复现/静态验证脚本，覆盖真实协议报文字段/生命周期与失败传播。已有15项纯Python回归可运行，但本机禁止Cargo/rustfmt/Rust/Node/服务/FFmpeg/ADB/应用或媒体；实际编译/协议只能云端。若发现Rust排版风险，按现有格式手工最小修正并明确云端format待验，不运行本机工具。

必要修复在自己工作树直接精确路径commit --only（英文前缀中文专业正文），无实际问题则不为提交制造改动。最终报告SHA/文件、问题及现实复现、验证脚本/结果、门控对接点和云端待验；提交后干净。不派生/联系代理、不推送/dispatch、不clean/reset--hard/rm-rf。
