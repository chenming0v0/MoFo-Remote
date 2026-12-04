# 任务207：Tailnet pending 到期状态复现与证据增强

日期：2026-11-30（Asia/Shanghai）。仓库：`chenming0v0/Chenova-Oreach`，分支 `dev2`。本地基线 HEAD：`58441e1939e7f8b60dda4ca2244ac47daeeecdef`。本轮未提交、推送或触发 workflow。

## 结论

旧 run `46363099098` 的失败尚不能归因为某个生产状态机缺陷。旧 artifact 只证明 host 侧 `Pair::state(...)["state"]` 在70秒内没有等于 `expired`，没有保存 host/client 两侧最后的 `state`、`status`、`revision`、`expires_at`、`error`。按 task207 的证据门槛，本轮没有向生产状态机添加猜测性修复；完成了状态流核对，并增强下一次 GitHub-hosted 重跑中的诊断和不可复活断言。

因此本轮的结果是**测试证据接缝改进，不是已证明的产品过期修复**。真正 hosted 的 60 秒期限行为仍待新 SHA 验收。

## 状态机和失败观察路径

1. `engine/core/src/routes.rs:388-425` 的 Tailscale media route 调用 `tailnet_media.connect`。客户端申请先在 `engine/core/src/tailnet_media/service.rs:229-267` 建立 Entry，再由异步 client handshake 连接 host。
2. host 握手在 `engine/core/src/tailnet_media/handshake.rs:33-139` 收到申请后创建 `Session`，由 `Session::new` 采用 `APPROVAL_SECONDS` 设置单调时钟 deadline。常量在 `engine/core/src/tailnet_media/protocol.rs:7-10`，pending approval 固定为60秒。
3. host 等待批准时每轮调用 `Session::check`（handshake.rs:91-109）。状态查询链为 `tailnet_media/mod.rs:98-100` → `Entry::view`（service.rs:24-30）→ `Session::view`（session.rs:261-281）。非终态 view 会检查 deadline；`session.rs:87-113` 在到期后转为 `Expired`。
4. `Session::decide`（session.rs:115-137）在写入批准前检查期限；终态迁移在 `session.rs:156-174` 只允许从非终态写入，故已终止的状态不会被该终止函数覆盖。
5. `control_plane::Profile` 与 `tailnet_media::Session` 是不同会话状态。旧失败断言读取 Tailnet 本地 `Entry`，因此修改 `control_plane/polling.rs` 的服务器信令缓存不会修复这条状态观察路径。

源码路径表现出到期应转 `expired` 的逻辑，但仍不能仅凭静态阅读解释旧 run 的实际状态。旧证据没有最后快照，当前也不能确定它当时停在 `pending`、进入 `closed`，或出现了其他端点差异。

## 本轮改动

只改了 Oreach 的两个云端测试文件：

- `engine/core/tests/support/tailnet_media.rs:234-273` 新增 `Pair::wait_expired_state`。沿用20毫秒采样和调用方提供的观察预算；本测试仍传70秒。每次读取 host 与 client 两端状态；到期时打印两端的 state/status/revision/expires_at/error 与 elapsed_ms，超时时 panic 信息保留同一组最后快照。
- `engine/core/tests/tailnet_media_consent.rs:89-103` 改用上述 helper，明确断言观察结果为 `expired`；过期后批准请求必须失败并复查仍为 `expired`，领取 Tailnet media owner 必须失败并再次复查仍为 `expired`。

没有改生产 TTL、approval/lease 语义、Tailnet 协议、状态机或任何 `control_plane/**` 文件。没有缩短测试等待、放宽终态要求、忽略错误或加入自动重试。

## 临时纯 Python 验证

临时脚本保存在 fastctx scratch，不进入仓库：

`C:/Users/HEI/.fastctx/world/conversations/codex-439cf2ec/scratch/tailnet_207_state_fixture.py`

使用工作区捆绑 Python 解释器运行，14/14 检查通过。覆盖项包括：源码中的60秒 deadline、到期到 Expired、查询与 host handshake 接缝、终态保持、70秒 hosted 观察预算、host/client 诊断字段、过期后拒绝批准与领取；状态模型也复现了旧的“状态始终 pending → 70秒通用等待超时”形状，并验证新诊断保留 host pending 与 client closed 的差异，以及 expired 不可接受/不可复活。

该脚本仅是 Python 源码与状态模型 fixture；没有执行 Rust、Cargo、真实 Tailnet、tsnet、应用或媒体服务，不能作为 hosted 行为通过的证据。

## 差异隔离与静态检查

- Oreach 分支仍为 `dev2`，HEAD 仍是 `58441e1939e7f8b60dda4ca2244ac47daeeecdef`。
- 本轮在 Oreach 新增的工作树差异仅为上述两个测试文件。已有大量其它 staged/unstaged 文件保留；index 仍只有原有 `tests/media/build/check_spdx_coverage.py` 和 `tests/media/build/test_spdx_coverage.py` 两项新增，本轮没有 stage 内容。
- `git diff --check` 对本轮两个文件通过。
- 两个改动文件保持 LF：`tailnet_media_consent.rs` 为180行 LF、无 CRLF/bare CR；`support/tailnet_media.rs` 为311行 LF、无 CRLF/bare CR。
- task179 的四个 Ornova 固定引用未改，当前 SHA256 与编辑前核对值一致：
  - `engine/Cargo.toml`: `15623dbd160a209560248a0e9fb086751721498651ee41f09d54e915cd06319b`
  - `.github/workflows/media-transport-control2.yml`: `3cff8ab2928823041806ee33f9eac2065cf725b058aa6e86d80ce2caf5be6d46`
  - `tests/media/transport/cloud_evidence.py`: `0edfe4e33f2608f9dbd3d4a6068121d7a23b14c4d4223d3845692ed372216913`
  - `tests/media/transport/README.md`: `50f0a8bcf13243ea2d3631e3435e307c4b6ea5fd1e17a7a45e260b2ea53e76fd`

## Hosted 状态与后续判据

旧 run `46363099098` 仍是唯一真实 Tailnet pending expiry 运行证据，结果失败；本轮没有产生新 SHA 或新 Actions run。下一次获准的 GitHub-hosted 重跑会给出足以区分状态路径的快照：

- host `expired`，client `expired` 或其他终态：核对状态传播与审批拒绝断言；
- host `pending` 且 `expires_at` 已过：本地 Tailnet session 的 deadline/check 路径没有按预期推进，依据源码和 artifact 再制定窄范围生产修复；
- host `closed`：依据 error 与 client 快照追查是传输关闭还是身份刷新失败；
- host 查询报错：由 runner 保存的 test log 与两端先前 evidence 定位 Entry 生命周期或读取错误。

只有在这些证据确认状态机根因后，才修改相应产品路径。真实60秒生产 TTL、过期后 fail-closed 与不可复活断言继续保持。
