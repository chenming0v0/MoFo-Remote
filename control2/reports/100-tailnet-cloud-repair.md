<!-- SPDX-License-Identifier: AGPL-3.0-only -->
# 任务 100：Tailnet 云端撤销回归接手

2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach 分支：`dev2`。

## 交付结论

已复核 79、86、88、96 号任务与报告、真实 hosted artifacts、生产撤销路径和 Tailnet 测试。Oreach 源码基线为 `7e098535ca24a7b35610494f42b936c0c611a193`。本次仅在 `engine/core/tests/tailnet_media_faults.rs` 增加两端 `identity_changed` 强断言，并完成本报告；没有提交、推送、切换分支、调度 workflow，也没有联系或派生代理。

任务 88 对旧 `PeersRemoved` 失败的修复已在后续云端结果中得到真实证据：官方 testcontrol 确认事件入队，接收 Node 的真实 snapshot 随后移除目标 peer，后台维护撤销旧 lease，owner 与 binding 进入终态；单边删除仍保留另一端的 peer，并由生产双向 40 秒期限约束。本次增加的断言要求两端终止原因都精确为 `identity_changed`，防止心跳自然到期或其他关闭原因被误认为即时 peer 移除成功。

## 读取与基线

按任务要求读取了 `tasks/79-tailnet-media-consent.md`、报告 79、86、88、96，以及 `CLOUD-ONLY.md` 和任务 100。执行前检查 Oreach 为 `dev2`、HEAD 为上述 SHA；根仓和 Oreach 含有其他并行未提交文件，本次未触碰。写入目标原始文件为 UTF-8/LF、无 CRLF；修改前独占范围 `git diff --check` 通过，目标文件此前无本地差异。

生产实现位于 `engine/core/src/tailnet_media/service.rs`：`maintain` 每 500ms 调用 `Session::refresh_identity`，读取真实 `Runtime::snapshot`；身份变化使 session 进入终态，并调用 `MediaManager::revoke_session`。`identity.rs` 会核对真实在线 peer ID、登录代次和双方地址。故障测试 helper 的 `remove_peer` 通过官方 testcontrol 注入事件，核验 `.applied` 回执与真实 snapshot 移除；`wait_revoked` 只观察旧 lease，不调用 `owner.validate()` 主动刷新，并继续断言 owner、binding 和 `media_terminated` 状态。

## 云端失败和通过证据

旧失败 run `46282168538`（Oreach SHA `905133a66cc9fc68b2c54139bc855f1654424cba`）的 `tailnet_media_faults` 在 `tailnet_netmap_peer_removal_revokes_without_waiting_for_heartbeat` 等待租约撤销时超时，测试耗时 69.55 秒。报告 88 记录的根因是旧测试没有区分 `PeersRemoved` 入队与真实 netmap 更新，因此原失败无法证明事件已到达目标 Node。

新 SHA `7e098535ca24a7b35610494f42b936c0c611a193` 的 hosted artifacts 显示：

- run [46294303734](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303734) 的官方 testcontrol 日志确认三组指定 recipient/peer 的 `PeersRemoved` 入队。`tailnet_media_faults` 为 **4/4 通过**，其中 peer-removal 用例记录 host/client snapshot 均已移除 peer、lease 已撤销、最终 state 为 `closed`；该 run 的六通道 UDP 用例另有失败，见下文。
- run [46294309282](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309282) 的 consent artifact 完成 consent 4 项、control 1 项、faults 4 项、transport 2 项，**11/11 通过**。faults 日志记录 host 的身份错误为 `identity_changed`，testcontrol 入队后真实 netmap 移除耗时 22ms 与 44ms，随后 host/client snapshot 均为 `closed`。此 run 的独立 Tailnet consent job成功；整条传输 workflow 仍因 `tests/media/transport/static_check.py` 对 Ornova 固定 ref `959f725ab9547e41a704ad4ebacf94ab6ae60847` 的断言失败，传输矩阵未启动。

上述 artifacts 绑定同一 Oreach SHA 和 `result.json` 记录的相同 native/library/schema 输入哈希，但一个六通道测试在 46294303734 中失败、在 46294309282 中通过。因此 `PeersRemoved` 与租约撤销已有 hosted 通过证据；本次新增的双端错误原因断言尚未包含在这两个 artifacts，需要主流程整合后重跑获得对应 SHA 的证据。

## 本次改动

在 `engine/core/tests/tailnet_media_faults.rs` 的 `tailnet_netmap_peer_removal_revokes_without_waiting_for_heartbeat` 中：

1. host 被真实 peer-removal 终止后，除原有真实事件回执、snapshot、lease、owner、binding、状态及 8 秒期限断言外，新增 `snapshot.error == "identity_changed"`。
2. client 的 peer 同样通过真实 `PeersRemoved` 移除后，保留原有 snapshot/lease/owner/binding/状态和 5 秒期限断言，并新增相同的终止原因断言。
3. 单边删除用例仍核验未收到移除事件的一端保留 peer，并等待真实双向保活期限内租约终止。没有 mock、sleep-only 成功条件、固定成功结果或放宽时限。

没有修改 `engine/core/src/**` 生产代码，因为本次复核到的 500ms 身份复核与 manager 撤销路径已符合合同，且新 SHA 的真实 peer-removal 回归已通过。也没有改 `tests/media/transport/support.rs`、media-transport、TURN、FFI、平台、UI、workflow、manifest 或 lock。

## 独立的当前 hosted 失败

run `46294303734` 的 `tailnet_media_transport` 中，`tailnet_approved_lease_six_channels_fin_and_revocation` 有 UDP worker 在 `tests/media/transport/support.rs:368` 和 `:423` 的 `recv_from` 返回 `WouldBlock`；该测试在同 SHA 的 run `46294309282` 通过。失败日志没有指出是媒体 route 实现错误还是 hosted UDP 时序/丢包。共用支持文件不在任务 100 的允许写入范围，六通道传输修复应由相应 transport 任务处理；本任务没有通过重试、降低负载或删除断言掩盖它。

## 静态检查与云端交接

静态检查：

- Oreach 任务范围 `git diff --check` 通过。
- 目标 Rust 文件 UTF-8/LF、无 CRLF/孤立 CR，文件末尾换行正常。
- 静态复核确认 peer-removal 测试仍调用真实 `remove_peer`、`wait_revoked`，保留双端身份断言、testcontrol 回执、真实 snapshot 删除及单边 40 秒边界；新增双端原因断言均落在 peer-removal 用例内。临时只读证据核验脚本 `.local/control2-ci/task100-latest/verify100.py` 通过，并确认报告无 CRLF/孤立 CR/行尾空白。
- 没有在本机编译或运行 Rust、Go、应用、网络或媒体测试。当前云端结果均先于本次断言变更，不将其当成本次改动通过证据。

合并本次文件后的新 SHA 应在 GitHub-hosted runner 运行：

```bash
python3 -B tests/media/transport/tailnet_media_cloud.py \
  --oreach "$GITHUB_WORKSPACE" \
  --work "$RUNNER_TEMP/tailnet-media-79" \
  --oreach-sha "$OREACH_SOURCE_SHA"
```

严格验收要求四个目标测试各自完整通过；testcontrol exit code 为 0；`tailnet_media_faults.log` 保留 `PeersRemoved` 入队、recipient/peer、真实 snapshot 移除耗时、host `identity_changed`、双端终态和未修改的单边期限用例；结果 SHA、run/attempt 与嵌套/外层 SHA256 对应同一构建。六通道 UDP `WouldBlock` 应独立保留为失败并按 transport 范围修复，不得据此跳过或重试 peer-removal 故障用例。

## 精确文件

- `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/tests/tailnet_media_faults.rs`
- `C:/Users/HEI/Desktop/MoFo-Remote(2)/control2/reports/100-tailnet-cloud-repair.md`
