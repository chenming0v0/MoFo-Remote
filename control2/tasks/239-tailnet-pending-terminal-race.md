# 239：修复 Tailnet pending 到期仍变成 closed 的真实云端失败

完整读取本任务、control2/CLOUD-ONLY.md。用户授权继续修复与提交，不需再次许可。工作根 C:/Users/HEI/Desktop/MoFo-Remote(2)，实现 Chenova-Oreach，dev当前包含月光集成；禁止本机cargo/rustfmt/gradle/npm、应用、网络/媒体测试或模拟器。仅Python文件/静态/AST/hash与Git/GitHub编排，所有shell通过fastctx on hei1491。不得再开或联系子代理，压缩后重读任务。

## 确切证据

Oreach SHA6a9db6da5e24bb4b289f57901190b2ba160a7726，PR transport run46634074440，job142596106852 transport(tailnet) 失败；QUIC与独立tailnet-consent job成功，说明调度竞态仍在。已下载完整小型artifact到 C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/239-tailnet 。先全文看 tailnet-media-consent/result.json、tailnet-media-consent/tailnet_media_consent.log、sources hash。实际失败：core/tests/support/tailnet_media.rs:254，tailnet_pending_expires_and_never_revives 等70秒后 host={error:transport_closed,state:closed,status:media_terminated,revision:2}，client={error:authorization_expired,state:expired,status:media_terminated,revision:2}，同expires_at=1796124184。

历史160263c74ea4b51479525705e04d40fcd6e57fdf已改 engine/core/src/tailnet_media/session.rs，把pending连接关闭收敛为expired，但现在仍复现。不要再仅口头说已修，需找遗漏路径或终态竞态。

## 独占范围和交付

- 可修改 engine/core/src/tailnet_media/**、engine/core/tests/tailnet_media_*.rs、engine/core/tests/support/tailnet_media.rs 与 tests/media/transport/tailnet_media_cloud.py（仅必要验证接线）。如需其他模块，报告准确路径和最小修复，由主代理处理。不能改workflow、decoder、ABI、UI、manifest/lock。主代理编排媒体与后端pin；其他代理分别UI只读、Android测试诊断、CF部署。
- 先完整追踪pending创建、超时、wire断开、状态锁/修订与终态写入，核对git diff/LF，写具体方案到本任务。保留接受、拒绝、取消、过期、活跃连接断开各自语义，不把所有关闭无差别标过期。
- 写有意义的Rust定向回归供云端执行；本机不能运行Rust。可用临时Python重放真实状态机/调度顺序，结合源码锚点验证遗漏路径与修复，避免仅镜像正确实现的无效测试。保留已有70秒和严格expired断言，不放宽门槛。
- 显式暂存拥有文件、提交本地dev，不push、不clean/reset、不全量暂存。专业英文前缀+中文简洁标题/详细正文。完成报告 control2/reports/239-tailnet-pending-terminal-race.md，列根因、文件/SHA、静态复现、云端待验。只报现实可触发且影响当前交付的问题。

## 实施方案（2026-12-01，源码与证据核对后）

1. 已完整读取失败结果、日志、来源哈希；7份 consent 证据、139份源码归档均通过 SHA256 核验。当前8个 tailnet_media 模块与失败 SHA 的 Git blob 相同，相关源文件全为 LF，修改前 git diff --check 通过。
2. 根因链为 Reader::exact 的 EOF → handshake::host/client 的 Err 分支 → Session::fail。读取 EOF 不设置 Channel::stopped，fail 无条件请求 Closed，绕过旧版 check 的 Pending→Expired 分支。终态不可覆盖令后续70秒轮询不能纠正。fail 先写 error 再重新加锁写 phase，还允许到期线程插入，留下 expired/transport_closed 混合状态。
3. 在 session 私有终态模块集中处理 phase/error/revision：在同一个状态锁内一次写入；Pending 的 transport_closed/closed/cancelled/canceled 按已有待批准连接失效语义收敛为 Expired；Accepted/Active 的连接错误仍 Closed；明确 Rejected/Cancelled/Expired/Closed 一旦成立，后续收包失败不得改写。身份变更与非法帧仍保留各自错误。check 的通道已停分支复用同一分类，判断与写入不再分开取 phase。
4. 添加 Rust 定向回归，覆盖 EOF先到、超时先到、原生取消错误拼写、明确拒绝/取消终态、接受后/活跃连接断开、身份与协议错误。通过允许的 tailnet_media_cloud.py 接入真实云端 lib 测试并校验实际通过名称/数量。另以真实 Raw tsnet 连接验证 Pending EOF 与已批准 EOF 的不同终态；原生产60秒窗口及70秒等待保留，过期证据升级为双端严格 expired/error/revision。
5. 本机仅运行 Python 源码锚点与旧/新调度顺序重放、证据 hash/AST/LF检查；保留脚本和输出供复查。本机不执行 Rust 或媒体。显式暂存本任务文件范围，提交本地 dev，报告 SHA 与待云端验收项，不推送。
