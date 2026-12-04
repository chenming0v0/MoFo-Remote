<!-- SPDX-License-Identifier: AGPL-3.0-only -->
# 88：修复真实 QUIC/Tailnet 云端回归

2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；实现仓：`Chenova-Oreach`，分支 `dev2`。

## 状态

已完成任务范围内的源码调整、云端回归接线和静态检查。没有在 hei1491 编译或运行项目、媒体测试或模拟器，也没有提交、推送或调度 GitHub workflow。任务书引用的失败产物来自 Oreach `4718c933675d7b92d342798798b84c5232621e64`；当前 Oreach HEAD 为 `905133a66cc9fc68b2c54139bc855f1654424cba`，本报告所列修改仍在工作树中，须由主流程整合后用新 SHA 在 GitHub 执行完整门禁。

云端结果仍待验。以下“根因链”区分了产物直接证明的事实和源码审查确认的终止路径；旧 QUIC 产物没有记录 route error 或两端 MTU，不能单靠该日志断言当时是哪一个数据报首先触发终止。

## 真实失败证据

- `.local/control2-ci/transport-46270202573/media-transport-quic-4718c933675d7b92d342798798b84c5232621e64-1/quic.log`：11 项中 10 项通过；`six_channels_fin_boundaries_mtu_and_port_ownership` 的三个 TCP worker 在等待 4096 字节回包时都遇到 `UnexpectedEof`，随后测试主线程在 `quic_routes.rs` 汇总 worker 失败。单项测试耗时 7.19 秒，日志没有 UDP timeout 栈，也没有 route error/MTU 记录。
- 同一 run 的 `tailnet-media-consent-4718c933675d7b92d342798798b84c5232621e64-1/tailnet_media_faults.log`：两项通过，`tailnet_netmap_peer_removal_revokes_without_waiting_for_heartbeat` 在旧 `support::wait` 中等待 owner lease 撤销超时。旧 testcontrol 日志只显示 Go 测试进程通过，没有证明目标 Node 实际应用了 `PeersRemoved`。
- `.local/control2-ci/engine-46270202563.log` 记录了 `route.rs:187`、`tcp_proxy.rs:28` 的 `fetch_update` 弃用，以及 `limits.rs:57` 的手写整除判断告警。

## QUIC 根因链与修改

旧 `RouteState::incoming` 把收到的 QUIC 数据报交给 `check_payload`，而该限制取自本端发送 PMTU。QUIC 两方向的路径容量可以不同，因此对端合法发送、且本端已成功接收的数据报可能被误判为超限。`RouteState::fail` 会停止整条 route；TCP bridge 的 route-stop hook 随后取消 QUIC stream 并关闭本地 socket 两个方向，表现为多个半关闭 TCP worker 同时提前读到 EOF。这个源码路径可以解释并发 EOF；旧日志缺少 route event，具体触发数据报仍须由新云端日志确认。

`route.rs` 将发送端本地数据报校验与接收端上限分开：本地发送仍按实际 PMTU 计划限制；QUIC 接收按 Ornova 固定 `MEDIA_DATAGRAM_CAP=1452` 校验，Tailnet 接收按 binding 上限校验，媒体封套占 10 字节。这样保留真实路径无法发送时的 `MtuUnsupported` 终止行为，也不再拿本端发送能力裁掉对端已送达的数据报。

原六通道回环的双向回包使用两端发送计划的共同边界。新增 `quic_faults::asymmetric_receive_keeps_half_closed_tcp_and_routes_alive` 通过真实 QUIC 和限长 UDP 路径分别验证 client→host 1404 字节、host→client 1152 字节；三条 TCP 在客户端 FIN 后保持等待，随后各自接收 131072 字节反向响应和 FIN。新增 `server_fin_preserves_client_upload_on_all_tcp_channels` 验证服务端先发 FIN 后，客户端仍可在三条 TCP 上继续上传 131072 字节。`Pair::open` 现在把两端 route event 汇入同一记录，六通道回归失败时输出两端 MTU 和 route error；FIN echo 改为读到 EOF 后报告实际响应字节数。

云端 QUIC 入口保留原六端口、FIN、MTU、冲突回滚、撤销、回压和会话隔离用例，并强制检查新增两项；README 记录非对称方向边界。新目标合计 13 项，必须由新 SHA 的 GitHub hosted run 全部执行。

## Tailnet 撤销路径与回归

固定 Tailscale v1.104.1 的 `testcontrol.Server.AddRawMapResponse` 返回 `true` 只表示 `PeersRemoved` 已入队，并会令该 Node 后续只接收显式注入的 map response。它不确认 netmap 已更新。旧回归没有这个回执，也没有读取目标 Node 的真实 snapshot，因此失败时无法区分故障注入未生效和 owner 撤销链未触发。

现有生产路径每 500ms 调用 `Session::refresh_identity`，通过 `Runtime::snapshot` 检查已绑定 peer 是否仍在线；身份失效后终止 session 并撤销 media lease。新增回归现在会原子发布故障文件，等待 testcontrol 对准确的 recipient/peer 组合成功入队，再等待该 Node 的 snapshot 真正移除 peer。随后只轮询旧 lease，避免用 `owner.validate()` 主动刷新掩盖后台维护问题，并要求 owner、binding 和 snapshot 一并进入终态。额外的单边移除用例检查未收到 `PeersRemoved` 的另一端仍保有 peer，并受现有 40 秒双向保活期限约束。peer ID 断言固定了 host/client owner 与各自 netmap 条目的对应关系。

`tailnet_media_cloud.py` 将单边用例纳入完整集合，保留双方同意、正常心跳、控制流、六通道 FIN、端口回收和撤销用例。生产 `core/tailnet_media` 已有 500ms snapshot 复核实现，本轮通过对真实 fault 注入和 snapshot 更新增加可观察断言来定位旧失败；它的成功撤销结果仍须由新云端运行确认。

## Clippy 修复

- `engine/media-transport/src/route.rs` 和 `tcp_proxy.rs` 将弃用的 `Atomic::fetch_update` 换为 `try_update`，保留原有原子更新和失败分支。
- `engine/media-transport/src/limits.rs` 将 `% 16 != 0` 换为 `!is_multiple_of(16)`，保留原有 packet-size 边界。

没有使用 `allow` 屏蔽告警。

## 修改文件

- `engine/media-transport/src/limits.rs`
- `engine/media-transport/src/route.rs`
- `engine/media-transport/src/tcp_proxy.rs`
- `engine/core/tests/support/tailnet_media.rs`
- `engine/core/tests/tailnet_media_faults.rs`
- `tests/media/transport/README.md`
- `tests/media/transport/quic_routes.rs`
- `tests/media/transport/quic_faults.rs`（新增）
- `tests/media/transport/quic_path.rs`（新增）
- `tests/media/transport/run_cloud.py`
- `tests/media/transport/support.rs`
- `tests/media/transport/tailnet_media_cloud.py`
- `tests/media/transport/tailnet_media_cloudcontrol/control_test.go`

## 静态检查与待验

Rustfmt `--check --edition 2021` 通过；Go `gofmt -d` 无差异；`run_cloud.py` 与 `tailnet_media_cloud.py` 的 Python AST 解析通过；任务范围 `git diff --check` 通过。对当前 Oreach diff 和新增文件共 38 个路径做了行尾检查，未发现 CRLF 或孤立 CR。Clippy 三个原始模式已从 `engine/media-transport/src` 消失。

没有本机编译、Clippy、Rust/Go 测试、Tailnet 网络测试或 GitHub run 结果。主流程整合后需在新 SHA 上运行完整 QUIC 13 项、Tailnet 11 项和引擎 Clippy；重点确认两个 route 的首个错误/MTU、三条 half-close 响应字节数、真实 PeersRemoved 到 snapshot 的耗时以及 lease 撤销耗时。不得引用 `4718c933` 的旧结果作为本次修改通过证据。

执行范围内没有修改 `core/control_plane` relay、Android/UI、manifest、lock 或 workflow；这些文件仍保留其他并行任务的现有差异。
