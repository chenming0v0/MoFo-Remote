# 任务207：修复 Tailnet pending 会话到期状态不可见

日期：2026-11-30。目标仓：`Chenova-Oreach`，分支 `dev2`。用户已授权继续实施，不等待额外确认。

## 真实失败证据

任务201只读复盘确认：GitHub Actions run `46363099098`、Oreach SHA `58441e1939e7f8b60dda4ca2244ac47daeeecdef`、attempt 1。`tailnet-consent` job 成功编译、启动两个真实 tsnet 节点和 testcontrol；4 项用例中3项通过。`tailnet_pending_expires_and_never_revives` 等待70秒，仍未观察 host `Pair::state(...)["state"] == "expired"`，support 最终报告真实Tailnet等待超时。testcontrol退出码0。失败artifact/hash、job日志和路径已在 `control2/reports/201-oreach-ci-triage.md` 第67-82、135-143行记录。现有 dirty diff 没改这个测试/support，也无信令 expiry 的行为改动。

## 执行方案与范围

1. 阅读 `PLAN.md`、`control2/CLOUD-ONLY.md`、`control2/DECISIONS.md` D012/D015、task201/report201；核对 Oreach `dev2` 当前 HEAD、dirty/staged差异、目标源码和文件行尾。先把确定的状态流与修复方案记入本任务，再改代码。
2. 追踪真实过期时钟：`engine/core/tests/tailnet_media_consent.rs`、`engine/core/tests/support/tailnet_media.rs`、`engine/core/src/control_plane/{established.rs,lease_state.rs,polling.rs,renewal.rs,transport.rs}` 与共享 session state；识别 handler/轮询是否按 `expires_at` 惰性推进终态，以及宿主与客户端是否可读取同一个终态。
3. 保持生产 `pending_session_ttl_seconds=60`、现有批准与双方Tailnet授权、短期租约语义不变；不得延长时间、缩短等待来掩盖失败、忽略错误、改成接受任意状态。过期后必须 fail-closed、不能接受/复活 pending。
4. 对真实发现的原因实施最小修复，补足会在用户路径复现的Rust回归。如果只是测试轮询接缝问题，先证明production state已过期且只改善证据/轮询；不得为了让测试绿而改变产品到期语义。
5. 编写临时纯Python状态/文件接缝验证脚本，分别复现及时观察、已过期终态、请求后不可复活，并对比修复前失败条件；临时脚本写到fastctx scratch且不进入仓库。Rust测试、Cargo构建与真实Tailnet验证只能在GitHub-hosted，禁止本机Cargo、应用、服务、tsnet/媒体、Sunshine/Moonlight或设备运行。
6. 本次不得提交、推送、dispatch workflow或修改task179四个Ornova pin文件。只可改 `Chenova-Oreach/engine/core/src/control_plane/**`、必要的相邻 `engine/core/tests/**` / `engine/core/tests/support/**` 和本task/report；保留其他所有dirty/staged文件及权限。不要动任务192 Windows媒体、Android UI或Tailscale tunnel主体。
7. 完成后准确记录源码行号、状态变化机制、临时复现、静态/diff/行尾验证、hosted pending；不能用未运行的Rust测试宣称修复已通过。

## 本轮状态机分析与实施方案

源码核对确认该失败断言观察的是 Tailnet 本地媒体申请，不是 `control_plane::Profile` 的云端信令缓存：`routes.rs` 的 Tailnet media 分支调用本地 `tailnet_media.connect`；host 握手在 `handshake.rs` 创建 `Session` 并将它挂到 `Entry`；`Entry::view` 调用 `Session::view`。`Session::new` 以 `APPROVAL_SECONDS=60` 建立单调时钟 deadline；握手循环和每次非终态 `view` 都调用 `Session::check`，到期后应转为 `Expired`。`decide` 也先检查同一 deadline，`terminate` 保留已有终态。因此 control-plane 的 mailbox/cache 惰性推进不在这条观察路径上，改 `control_plane/**` 不会改变本测试所读的本地 Tailnet 状态。

旧 run 的 artifact 只留下70秒等待超时，没有最后一次 `state/status/revision/expires_at/error` 快照。现有证据无法分辨本地状态停在 `pending`、因连接/身份事件进入 `closed`，或其他接缝故障；生产状态机源码的可见路径本身预期会到 `expired`。本轮不写猜测性的生产控制面改动。

最小实施为在允许的 `engine/core/tests/support/tailnet_media.rs` 增加专用状态等待器：保持70秒观察预算，成功时记录状态与修订；超时只输出状态、status、revision、expires_at、error 和 elapsed_ms。原回归在观察到 `expired` 后仍分别尝试批准和领取，并在每次失败后再次断言状态仍为 `expired`。生产60秒 TTL、双方授权、Tailnet协议与批准语义均不改变。临时纯Python脚本验证源文件接缝和及时观察/过期/不可复活合同；这不是 Rust 或 Tailnet 执行结果。下一次 GitHub-hosted run 的快照将决定是否存在必须扩大到 `tailnet_media/**` 的真实产品修复；该路径不在本任务授权改动范围内。

## 本轮执行结果

- 已完成指定状态流分析；旧 run 缺少超时状态快照，因此没有证据支持生产状态机修复，不改产品代码。
- 已在 `Chenova-Oreach/engine/core/tests/support/tailnet_media.rs` 增加 host/client 超时状态快照，在 `engine/core/tests/tailnet_media_consent.rs` 保持70秒观察并加强 expired 后拒绝批准、拒绝领取及终态复查。
- fastctx scratch 中的纯 Python 源码/状态模型 fixture 14/14 通过；Rust、Cargo、Tailnet 和应用没有在本机执行。
- `git diff --check` 与 LF 行尾检查通过；原有 staged 两个 SPDX 文件保持 staged，task179 四个 pin 文件保持原 hash。
- 本地变更已记录于 `control2/reports/207-tailnet-pending-expiry-state.md`。未提交、推送或 dispatch；真实 Tailnet pending expiry 仍待 GitHub-hosted 新 SHA 验证。

## 务实要求

只处理这个真实 hosted 失败及其必要回归；如果当前日志不足以判定根因，先写只读证据缺口和可在下一次 hosted run 采集的最小状态快照，不制造猜测性代码修复。不要派生代理、不联系或打扰其他代理，不向用户提问。
