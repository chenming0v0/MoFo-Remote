# 87：标准 TURN 客户端承载既有 QUIC 媒体

## 状态与范围

本轮接手时，任务87的 Ornova transport 与 Oreach core relay 实现已经存在于工作区未提交改动中。我逐项审阅后保留了这些实现，并修订 Oreach 保存的 Onexus 集成补丁建议、补全本交接报告。实际编辑仅涉及：

- `Chenova-Oreach/engine/core/tests/relay/Chenova-Onexus-integration.patch`
- `control2/reports/87-standard-turn-client.md`

没有编辑 Onexus、Ornova 生产源码、Oreach `media-transport`/`tailnet_media`、manifest、lock、workflow、UI 或其他任务文件。没有 Git 写入、联系或派遣代理。本机没有编译、运行项目、测试程序或媒体网络。

## 目标与既有协议合同

复用任务76已完成的标准 TURN/UDP 客户端和任务35/73已采用的 Quinn QUIC v1、TLS 1.3 与 mTLS。TURN 只转发加密后的 QUIC UDP；身份、会话权限及媒体授权仍由现有端到端握手和媒体租约提供。保持用户选定的直连路线，诊断会话不能领取 TURN 凭据或选择中继。

Oreach 上游媒体最大 UDP 包为 1400 字节，生产封套占 10 字节，QUIC DATAGRAM 应用负载需求为 1410 字节。QUIC 路径 UDP 包上限为 1452 字节；TURN 服务的 `max_peer_udp_payload` 表示 TURN 解封后完整 QUIC UDP 包的上限，至少需要 1452，且服务所有相关 socket 必须具有 DF 能力。不能把 1400 当成带封套的 QUIC 包上限，也不能用较小上限静默削减媒体包。

OpenAPI 当前候选字段要求源端发布标准 TURN Allocate 返回的 IPv4 relayed address，`kind=relay`；候选只提供寻址，不授予身份信任或媒体权限。自建 profile 必须已经过用户选择和实例验证；TURN 凭据只通过已批准且可续租的 `media_session` 获取，不进入日志或公开 DTO。媒体续租继续沿用双方已有租约流程，TURN Refresh 只维持标准 allocation。

## 接手审阅的实现

### Ornova transport

实现位于 `Chenova-Ornova/impl/src/transport/relay/`：

- `allocation.rs` 用固定版本 `turn 0.17.3` 的 `Client` 执行 Allocate、peer Permission/ChannelBind、Refresh 与关闭；专属 Tokio runtime 负责上游任务和 allocation 生命周期。
- `wire.rs` 通过 Quinn `AsyncUdpSocket` 适配 TURN 客户端底层 UDP，过滤 TURN 服务端地址，按 `RecvMeta.len/stride` 拆 GRO，并用独立 `UdpPoller` 等待可写。上游 TURN 报文和认证仍由成熟 crate 处理。
- `queue.rs` 为 Quinn 端提供单 peer、有界收发队列、独立可写 waker、取消与容量释放；不转发 ECN，不使用 UDP GSO/GRO 复用能力。
- `session.rs` 复用既有 mTLS/TLS 授权及 QUIC 建连、监听逻辑，不建立新的媒体密码协议。`lease.rs` 只接受业务层已确认的媒体截止时间；TURN Refresh 不会延长业务租约。
- `connect.rs`、`listener.rs`、`runtime.rs` 与 `session.rs` 提供抽象 socket 的接缝，并记录 relay 路径和实际 Quinn RTT。直连路径仍使用原生 UDP。

依赖与 crate test target 尚以 [Ornova 集成补丁](</C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/tests/relay/Chenova-Ornova-integration.patch>)交主集成方接入；其精确版本为 `turn/webrtc-util 0.17.3`、`async-trait 0.1.89`、`log 0.4.35`，需要在云端整合依赖锁和构建矩阵。

### Oreach core relay

实现位于 `Chenova-Oreach/engine/core/src/control_plane/relay/`，并接入 `control_plane/transport.rs`、`material.rs`、`established.rs` 和 `lease_state.rs`：

- `credentials.rs` 只允许已验证的 self-hosted profile 和明确批准、具有媒体租约的 session 领取凭据；校验设备、session、用途、实例 TURN 配置、有效期、1452 字节 peer UDP 上限及 DF 能力。响应秘密放入 `Zeroizing`，临时 JSON 在析构时清理。
- `material.rs::materials_for_path` 按所选路线过滤候选；relay 只接受 IPv4，且诊断 grant 不能选择 relay。普通 `materials()` 保持直连候选语义。
- `transport.rs` 建立单独 TURN allocation、发布本地 relayed address、获取对端候选，再复用 Ornova 的 QUIC/mTLS connect 或 listen。`established.rs` 校验实际 session 的 relay 标志与 owner 一致，DTO 报告 `relay-quic`、实例来源、真实 QUIC RTT 和实例 ID。
- `relay::Lifetime` 将已认证 session deadline 传给 allocation lease，期限失效或本地取消时关闭 transport，并异步调用该设备对应的凭据撤销接口。原 `renewal.rs` 及任务主代理已有撤销终态修复保持原样。

批准后的协调窗口固定 120 秒；`candidate()` 将每个候选期限设为 `min(clock.lower()+55, session.expires_at, coordination_expires_at)`，符合 OpenAPI 单候选最多 `now+60` 的约束。TURN 新分配凭据有效 60 秒，标准 allocation 默认 600 秒；allocation lease 只接受现有双方媒体续租确认的 deadline，TURN Refresh 不改变它。

接入 routes/devices 的选择和明确审批字段以 [Oreach 接线补丁](</C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/tests/relay/Chenova-Oreach-integration.patch>)交主集成方应用。其修改不触及任务88正在处理的 media-transport 与 tailnet_media 文件。

## 本轮修订的两个集成接缝

### 合法的零字节 peer datagram

原 [Onexus 集成补丁](</C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Oreach/engine/core/tests/relay/Chenova-Onexus-integration.patch:252>)在 `Native::recv_from` 对所有 `stride == 0` 都执行 `continue`。Quinn 的单包接收元数据以 `len=0, stride=0` 表示合法空 UDP datagram；TURN 上游的空 `DATA` 需要由 socket adapter 交给 TURN 库编码为标准 Data Indication。任务89的 `relay_data_cases.py` 已把空 `DATA` 纳入真实 UDP 验收。

补丁现在对 `stride == 0 && len == 0` 入队一个空 payload，让上游 TURN 处理；`stride == 0 && len > 0` 仍跳过，避免对无效 GRO 元数据调用 `chunks(0)`。这只修正 Onexus 集成补丁建议，没有改 Onexus 源文件。

### OpenAPI 候选与生成副本

当前 Onexus OpenAPI、`server/src/api/sessions.rs` 和 CF 生成合同仍将候选限制为 `host/srflx`；Oreach 已消费 `relay`。补丁现包含 Rust 候选校验、CF 类型、OpenAPI `Candidate.kind`/说明、TURN 1452 字节与 DF 配置字段，以及 `verify_openapi.py` 对 relay 候选、必填配置字段和 TURN 封装上限的静态断言。

Onexus 的 `cf-edge/src/contract.json`、`webui/openapi.yaml` 与 `webui/operations.js` 是从根 `openapi.yaml` 派生的文件。应用补丁后，主流程须在 Onexus 仓库运行 `python scripts/verify_openapi.py --sync` 生成三份投影，再运行 `python -B scripts/verify_openapi.py` 验证精确同步；此次没有新增操作，因此 `webui/operations.js` 内容应保持不变。CF 的实际请求体校验依赖 `contract.json`，只改根 OpenAPI 或 TypeScript 类型仍不能接受 relay 候选。

接口唯一来源及相关文件：

- `Chenova-Onexus/openapi.yaml`：`Candidate.kind` 增加 `relay`；`RelayConfiguration` 必须含 `max_peer_udp_payload=1452` 与 `dont_fragment`；`x-turn-policy` 记录 1452 字节 QUIC UDP、1456 字节 ChannelData、1496 字节 Send Indication、1488 字节 Data Indication 与 DF。
- `Chenova-Onexus/server/src/api/sessions.rs`：允许 `kind=relay`。
- `Chenova-Onexus/server/src/relay/mod.rs`、`server/src/relay/socket.rs` 与新增 `server/src/relay/udp.rs`：报告实际 peer UDP 上限；所有监听和 relay UDP socket 通过 Quinn Tokio wrapper 核验 DF；peer packet 上限为1452。
- `Chenova-Onexus/cf-edge/src/types.ts`、根 OpenAPI 派生的 `cf-edge/src/contract.json`、`webui/openapi.yaml` 与 `webui/operations.js`：同步 relay 候选与 TURN 配置字段；操作投影保持原样。
- `Chenova-Onexus/scripts/verify_openapi.py`：锁定候选类型、TURN 配置和协议封装上限，保留现有合同投影校验。

应用 Onexus 补丁后，由主流程运行 `python scripts/verify_openapi.py --sync` 生成 `cf-edge/src/contract.json`、`webui/openapi.yaml` 与 `webui/operations.js`，随后运行原同步门禁。它们是派生文件，不要求在补丁副本中手工复制整份 schema。

这些 Onexus 文件只作为主集成方应用的精确补丁目标；本轮没有改动它们。

## 精确的既有改动文件

以下是接手时已存在且本轮静态审阅的任务87实现文件；它们仍是未提交工作区的一部分：

- Ornova：`Chenova-Ornova/impl/src/transport/connect.rs`、`listener.rs`、`mod.rs`、`runtime.rs`、`session.rs`。
- Ornova 新增：`Chenova-Ornova/impl/src/transport/relay/allocation.rs`、`lease.rs`、`mod.rs`、`queue.rs`、`session.rs`、`wire.rs`；`impl/tests/relay/run_cloud.py`、`support.rs`、`turn.rs`、`upstream-sources.json`。
- Oreach：`Chenova-Oreach/engine/core/src/control_plane/established.rs`、`lease_state.rs`、`material.rs`、`mod.rs`、`transport.rs`。
- Oreach 新增：`Chenova-Oreach/engine/core/src/control_plane/relay/credentials.rs`、`mod.rs`；`engine/core/tests/relay/control_plane.rs`、`credentials.rs`、`run_cloud.py`；`Chenova-Ornova-integration.patch`、`Chenova-Oreach-integration.patch`、`Chenova-Onexus-integration.patch`。
- 本轮编辑：`Chenova-Oreach/engine/core/tests/relay/Chenova-Onexus-integration.patch`、本报告。

Oreach 的 Cargo manifests/lock、Ornova 子仓依赖和 test target、Onexus 候选/API/UDP能力字段及云端 workflow 接线均需主集成方按上述补丁整合；本任务没有本机改锁或 Git 操作。

## 静态证据与验证边界

- 完整读取任务87、`CLOUD-ONLY.md`、D008/D010/D012–D014、报告73/76、OpenAPI relay/session/candidates，以及工作区全部既有未提交差异；识别并保留任务88与其他并行任务的文件。
- 接手前根目录与 Ornova/Oreach/Onexus 子仓 `git diff --check` 均无输出。87 目标文件与本报告检查为 UTF-8/LF，无 CRLF 或裸 CR。
- 只读核对 Quinn `0.11.12`、quinn-proto `0.11.19` 与 quinn-udp `0.5.14` 缓存源码：`AsyncUdpSocket` 的 segment/ECN/`may_fragment` 合同、`Endpoint::new_with_abstract_socket`、`RecvMeta` len/stride/dst_ip，以及 Quinn Tokio UDP wrapper 的 DF 能力检查。此项是接口源码阅读，不是类型编译。
- 接手审阅的 Ornova/Oreach 新增云端测试入口均要求真正 GitHub hosted runner。没有本机执行 cargo、Rust/Python 项目测试、TURN 服务、媒体或网络测试；没有编译/运行成功声明。

## 主集成方云端待验

1. 应用 Ornova、Oreach、Onexus 三份集成补丁；在 Onexus 根仓运行 `python scripts/verify_openapi.py --sync` 与 `python -B scripts/verify_openapi.py`，确认 `cf-edge/src/contract.json`、`webui/openapi.yaml` 与根合同一致。云端构建时更新固定依赖和锁，保留 Quinn 0.11.12/TLS 1.3/turn 0.17.3，不绕过 locked 检查。
2. 真正 GitHub hosted Linux 从固定 coturn 4.6.3 源码提交构建独立 TURN 服务，核对 `upstream-sources.json` 中的来源归档 SHA，再把二进制传给 Ornova 入口：

   ```bash
   cd Chenova-Ornova
   python -B impl/tests/relay/run_cloud.py --coturn "$COTURN_BIN" --output "$RUNNER_TEMP/relay87"
   ```

   该入口逐项执行双身份 QUIC 双向 stream/DATAGRAM（1330 与 1410 字节，即 1320/1400 字节媒体包加10字节封套）、错误凭据、到期、关闭回收、错误 peer、allocation Refresh 与媒体 deadline 独立、TURN 服务丢失，以及原生直连回归。
3. 在包含 Onexus 补丁的同 SHA 云端工作区运行 Oreach 三项 relay lease/logout/撤销场景。以下命令要求 GitHub hosted Linux，并把真实服务置于隔离 network namespace：

   ```bash
   cd Chenova-Oreach
   sudo --preserve-env=GITHUB_ACTIONS,RUNNER_ENVIRONMENT,GITHUB_RUN_ID,GITHUB_SHA unshare --net bash -c '
     set -euo pipefail
     ip link set lo up
     ip address add 11.87.0.1/32 dev lo
     ONEXUS_ISOLATED_NET=1 python -B engine/core/tests/relay/run_cloud.py --onexus-bin "$1" --output "$2"
   ' bash "$ONEXUS_BIN" "$RUNNER_TEMP/relay87"
   ```

   保留 runner guard、真实 HTTPS 与 TLS fault proxy。另运行任务89 Onexus TURN 网络验收，确认零长度 DATA、权限、ChannelData、Refresh、过期及撤销。
4. 在同一 SHA 上运行两仓原控制面、QUIC DATAGRAM、MTU、FIN、lease 撤销和设备回归。确认普通直连仍走原生 UDP，relay DTO 的 `path/source/relay/rtt_source/rtt_ms/server_instance_id` 与真实 QUIC 状态吻合，绝无凭据字段。
5. 记录真实编译、运行日志、测试计数与 artifact SHA。以上项目均为云端待验；本报告没有认领任何未执行的测试。
