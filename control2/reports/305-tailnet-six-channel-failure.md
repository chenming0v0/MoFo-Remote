# 305：Tailnet 已批准六通道失败定位与修复

状态：根因定位、夹具修复、纯文件/内存模型审查及限定提交完成。新代码的 Rust 编译、格式检查与真实 Tailnet 运行须在云端完成。

## 归属与工作树

- owner：本会话 codex-b8a56974；不派生、不联系其他代理。
- 任务：`control2/tasks/305-tailnet-six-channel-failure.md`。
- 源仓：`C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach`。
- 从创建时的 dev HEAD `96e7760cf0fdaa7ebb9f19c7b8f14af79c9b2e2a` 建立工作树。
- 工作树：`C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-305-tailnet-channels`。
- 分支：`codex/oreach-tailnet-six-channel-fix`。
- 独占范围：`tests/media/transport/support.rs`、`tailnet_media_consent.rs` 及本目标支持文件；必要时才使用任务授权的 `engine/core/src/tailnet_media` 与对应测试。
- 其余目录只读。当前证据不要求修改生产实现。
- 修改前工作树干净，`git diff --check` 通过；相关文件 `i/lf w/lf`，无 CRLF/BOM，`.gitattributes` 要求 LF。

## 证据核验

- 失败 PR run：`46710916821`，attempt 1；SHA：`382b43350e32e66e354c5c3506ae39d35fa9de59`。
- job：`tailnet-consent`；步骤：`Validate actual Tailnet consent and revocable media leases`。
- 任务记录同 SHA push run `46710904161` 成功；本次根因判断以失败 artifact 和对应源码为依据。
- artifact：`15521893664`，原始 ZIP：`C:/Users/HEI/.fastctx/world/conversations/codex-074a2d7f/scratch/305-tailnet-consent-382.zip`。
- ZIP SHA-256：`2bf315781e55dfe3b45072daed316ba606f7c80d2d4300b74d4381d99a4c6f35`，大小 14042 字节，重新核验 hash 与 ZIP CRC 通过。
- 包内 `sha256.json` 的 11 个成员全部逐项核对通过；`result.json` 中 run/SHA 一致。
- 工作树 `support.rs`、`tailnet_media_consent.rs`、`approved_transport_evidence.rs`、`udp_proxy.rs`、`limits.rs`、`tailnet_media/session.rs` 的内容 hash 均与 artifact 的 source_sha256 一致。
- `tailnet_media_transport.log`：support.rs:423 两个客户端 recv_from 超时（WouldBlock），support.rs:368 一个服务端 recv_from 超时；22.96 秒后测试失败。另一项端口冲突/撤销测试成功。
- HTTP/HTTPS/RTSP/video 双端成功；control 服务端成功、客户端失败；audio 双端失败。client forwarded=[12,11,9]，host=[12,12,10]；双方路由仍 valid，dropped/expired/oversize/error_codes 全零。

## 已确认的根因与边界

旧夹具每种长度只发一次，收到唯一 echo 才发送下一种；服务端只按给定次数接收并立即结束。因此它把不可靠 UDP 当成了每次写成功即必达的传输。

`udp_proxy.rs` 的 forwarded 在本地发送成功或 Tailnet write 成功时累计。结合严格 stop-and-wait 次序，control 的最后一个 1400 字节请求已到达服务端并完成回送提交，但客户端没有交付该回包；audio 在 1320 字节同样缺一个回包，客户端停住，服务端继而等待 1400 字节请求超时。这正好产生两端 [12,11,9]/[12,12,10] 的计数。前面的 0/1/512/1024 字节成功，排除了此次失败由零长度首包、尚未学习端点或未批准 lease 引发。

已确认缺口在 host 回包提交与 client 本地交付之间。artifact 没有逐包底层抓包，不能进一步把缺口归到具体网络 hop 或 IP 分片。`route.rs::statistics` 对 Tailnet 将 upstream_dropped_datagrams 固定置 0，该字段不能证明底层没有丢包。修复对象是现有证据明确证明的夹具必达假设，不把缺证据的猜测写成生产缺陷。

## 实现方案

1. 将已有 TCP 客户端部分提取为共用帮助函数，保持三条 TCP 的 4096 字节与 FIN/反向响应检查不变；已有 QUIC/Tailnet 普通夹具继续沿用原路径。
2. 为已批准 Tailnet 六通道增加独立 UDP 夹具。各通道通过实际 UDP READY/echo 确认双向就绪及端点学习，再逐一交换原始 0/1/512/1024/1320/1400 字节载荷，不给载荷添加长度或序号封套。
3. 使用明确的 stop-and-wait、固定次数与固定总预算；仅重发当前未确认的数据报。服务端校验来源固定、内容精确及顺序，对已确认/已收到报文的重复发送给出幂等 echo；损坏、未来报文和持续黑洞仍失败。重复报文不推进覆盖，也不延长截止时间。
4. 通过测试线程间可靠完成通知保持服务端存活直到客户端确认最后一包，避免最后一个 echo 丢失后服务端提前关闭；任一线程失败能让另一端在预算内退出。
5. 输出每阶段尝试次数、长度、已完成覆盖、重复报文及失败原因，并保留原六通道 passed、路由统计与错误码。撤销、端口释放与租约身份检查沿用现有严格断言。
6. 编写临时 Python 纯内存逻辑复现：重现失败 artifact 的计数与阻塞，检查首包未就绪、请求/回包丢失、重复、最终回包重传、零长度及黑洞/错误内容等现实分支。静态检查源码与 LF/diff；不运行 cargo/rustfmt/Go/服务/网络媒体或构建。
7. 精确路径 `git commit --only`，报告提交 SHA；不推送、不 dispatch。新 SHA 的真实运行留给主代理在 GitHub hosted runner 验证。


## 已实现修改

以下五个相对路径均位于工作树 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.temp/agent-worktrees/oreach-305-tailnet-channels`：

- `tests/media/transport/approved_udp.rs`：新增 240 行专用夹具。video/control/audio 分别通过同一真实 UDP socket 完成 READY echo，再交换六种原始长度；逐字节匹配、固定回包来源和固定 host 临时端口映射。每阶段最多发送 4 次，双方共享每通道 10 秒绝对截止时间，每次等待最多占原 BUDGET 的四分之一。重复请求幂等回包，已确认旧 echo 只能计入接收统计；重复报文不推进当前阶段、不能延长预算。最后一包也保留服务端响应，直到客户端确认所有真实回包后发出线程完成通知。该通知不承载被测字节，不能使遗漏的 UDP 覆盖通过。
- `tests/media/transport/support.rs`：只提取 `tcp_clients`；普通 `six_clients` 仍调用同一 TCP 逻辑和原 UDP 循环。原 Endpoints::echo、FIN、4096 字节反向响应逻辑原样保留。
- `tests/media/transport/tailnet_media_consent.rs`：已批准用例接入新夹具，仍需 6 个 client 和 6 个 server 全部 passed；保留原始长度列表、route statistics/error_codes，增加 UDP 的就绪状态、完成长度与逐阶段 sent/received。撤销及端口重绑段逐字未改，测试总数仍为 2。
- `tests/media/transport/approved_transport_evidence.rs`：失败线程除了 passed=false，还记录具体 panic 内容，使通道、阶段、长度、尝试上限能进入最终 JSON。
- `tests/media/transport/tailnet_media_cloud.py`：仅给 source_sha256 清单添加新夹具文件；入口、版本、REQUIRED、数量门禁、timeout 和所有运行步骤未改。

没有修改生产传输、远控批准、lease、身份校验、锁、workflow 或其他代理的路径。没有用整测试重跑筛选通过结果。

## 源码链路与现实影响审查

参考源码均在同一工作树中，以下文件只读：

- `engine/core/tests/support/tailnet_media.rs` 的 Pair::approved/owners：双方进入 media_authorized 后才领取真实 owner；host/client 的 lease session ID 一致。
- `engine/core/src/tailnet_media/handshake.rs`：Accept → Confirm → activate → Ready 的批准握手；`session.rs`：身份代次、活跃租约和保活检查；`mod.rs`：owner.binding 只从已批准身份生成 TailnetBinding。
- `engine/media-transport/src/route.rs` 的 open/start：校验 lease/request/context 后，先为 host 准备三路 Tailnet UDP/TCP socket，再启动工作线程；client 先保留本地六端口。测试在两个 open 均成功后才启动业务数据。
- `engine/media-transport/src/udp_proxy.rs`：client 在 outgoing 入队前固定本地源映射；host 在 incoming 入队前固定批准 peer 的地址。reply 能由真实 READY/echo 确认映射可用。数据封套包含 10 字节，因此零长度业务报文也能完整通过 Tailnet，收到后仍以零长度 UDP 发给业务 socket。
- `engine/native/tsnet/internal/bridge/io.go` 与 `engine/tunnel/src/session.rs`：Tailnet UDP write 返回提交字节数，不提供对端 ACK；读写截止时间按操作设置。该层零长度业务包在线路上已有媒体封套，不能据此次日志归因到原生零长度读取分支。
- `engine/media-transport/src/limits.rs`：队列容量与 50/100ms 丢弃门槛未变；新夹具继续暴露真实 forwarded/dropped/expired/oversize。永久缺少任意指定长度时新协议仍失败。
- `tests/media/transport/quic_routes.rs`、`mtu.rs`、`tailnet_routes.rs`：原帮助函数调用参数和行为保留，不让普通 QUIC/Tailnet 用例接入此次重传协议。

## 已执行验证

1. 原 ZIP hash/CRC、包内 11 项 SHA、run/SHA 和六个相关源码 hash：通过。
2. `python -B tests/media/transport/static_check.py`：通过 UTF-8/LF/AST/TOML、来源固定、完整 FIN 门禁、锁证据连接和 shutdown_write 静态检查。只执行了其纯文件逻辑。
3. 临时纯内存审查脚本：`C:/Users/HEI/.fastctx/world/conversations/codex-b8a56974/scratch/305-verify.py`。
4. 审查产物：`C:/Users/HEI/.fastctx/world/conversations/codex-b8a56974/scratch/305-validation.json`。
5. 模型共 88 个确定性场景通过其预期结果：请求/回包单次丢失及重复覆盖 READY 和全部 6 种长度；持续黑洞、损坏内容、来源变化、越序报文均按预期失败；验证客户端失败退出、最终回包丢失时的服务端存活，以及旧 echo 连续到达也不能推进覆盖或延长总预算。
6. 旧夹具模型用 control 第 6 个 echo 与 audio 第 5 个 echo 缺失，精确复现真实 artifact 的 [12,11,9]/[12,12,10] 及两端 passed 分布。新模型在这两个缺失情景分别只重发对应载荷，并要求全部长度完成；把服务端改为最后一包后立即退出时，最终回包缺失场景按预期失败。
7. 共享 TCP 提取及原 UDP 源码等价核对、撤销/重绑/端口冲突段逐字核对、原两项用例及全六通道 passed 断言核对：通过。
8. `git diff --check` 与所有修改文件 LF/无 BOM/无尾随空白检查：通过。

脚本 SHA-256：`a43f1da59bc5dc676b1ac6326405830f3b96b00156b90624df1a3df88530699d`。

模型产物 SHA-256：`52925ca2427882c2b0b5b2eb1a1886a9bb0efb33bb292d1aa40a436bdd0a60a0`。

这些结果属于源码和模型验证，不是 Rust 或真实 Tailnet 的执行证据。本机没有执行 cargo、rustfmt、Go、构建、服务或网络媒体测试；没有推送或 dispatch。

## 限定提交与交接

提交 SHA：`9dbb106dbe393b7e2ff6a9619d36af659c4fe880`。父提交：`96e7760cf0fdaa7ebb9f19c7b8f14af79c9b2e2a`。

已使用 `git commit --only` 精确提交上述 5 个源码文件，共 262 行新增、5 行删除；提交后工作树与暂存区均干净。本报告位于父仓 `control2/reports/305-tailnet-six-channel-failure.md`，不混入子仓提交。

主代理后续在含此修复的准确 SHA 上运行既有 GitHub hosted `tailnet-consent` 入口。核验 `tailnet_media_transport` 原两项均通过、六通道双端全 true、UDP 三条通道均 ready 且 completed_lengths 为 [0,1,512,1024,1320,1400]，逐阶段 sent 不超过 4，并检查真实 route 错误与队列统计；同次继续执行原撤销、清端口及其他批准/故障门禁。记录新 run/artifact/SHA 并核对新 helper 的 source_sha256。Rust 编译和 rustfmt 结果以该云端运行判定；本会话未调度新运行。
