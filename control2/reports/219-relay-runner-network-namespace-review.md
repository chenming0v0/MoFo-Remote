# Task 219：GitHub-hosted relay harness network namespace 复核报告

日期：2026-11-30

仓库：根仓 `dev2`；Oreach checkout `dev2`，HEAD `1cbb1e1acf917f9a0896277d843d7349915b8313`；固定 Onexus 源码 HEAD `b0b229f64d360caca8b4d9ba2a233d327985440a`。

## 结论

**发现 P2 阻断：Oreach 当前 workflow 没有创建 Linux network namespace，也没有把合成 relay 地址 `11.87.0.1/32` 配到 `lo`。task216 修复的 Onexus backend 配置合同已经对齐，但 UDP 数据面因此仍不能获得可重复、隔离的本地回环路径。**

workflow 只设置 `ONEXUS_ISOLATED_NET=1`，随后直接运行 Python harness。该变量只满足 harness 的 runner guard，不会改变当前进程或子进程所在的网络 namespace。Onexus 的配置和凭据响应会给出 `turn:11.87.0.1:3478?transport=udp`，客户端先向该地址进行 TURN Allocate；成功分配后，Onexus 还会将 `11.87.0.1:<allocation-port>` 回报为 relay 地址。缺少本地地址配置时，第一步 Allocate 已经没有指向本机 TURN listener 的路由；发往该 IP 的 UDP 包不会因为 socket 绑定了 `0.0.0.0` 就自动进入本机 socket，而是按 runner 的路由处理，通常会超时或离开本地隔离边界。三项测试会真正领取 relay transport，因此这是实际云端测试的 P2 阻断，且当前隔离标志与执行环境不一致。

`11.87.0.1` 不是 RFC 5737 定义的 TEST-NET 地址。Onexus 当前 `public_v4` 策略也会接受它。应把它严格限制在新增的 network namespace 内，并通过 `lo` 的本地路由承载测试流量。

`features.relay=true` 仅代表配置启用 relay，不能替代客户端 Allocate、回连和 QUIC UDP 数据验收。

## 源码依据

| 依据 | 位置 | 事实与影响 |
|---|---|---|
| workflow 直接调用 harness | `Chenova-Oreach/.github/workflows/engine-control2.yml:105-109` | step 设置 `ONEXUS_ISOLATED_NET: '1'` 后直接运行 `python -B core/tests/relay/run_cloud.py`；该 job 中无 `unshare --net`、启用 `lo` 或地址添加命令。 |
| sentinel 只是自检 | `Chenova-Oreach/engine/core/tests/relay/run_cloud.py:55-58` | guard 只检查 `GITHUB_ACTIONS`、`RUNNER_ENVIRONMENT` 与 `ONEXUS_ISOLATED_NET` 字符串，没有核对 `/proc/self/ns/net` 或路由。 |
| harness 宣告 relay 地址 | `Chenova-Oreach/engine/core/tests/relay/run_cloud.py:17-18, 26-41` | `RELAY_PUBLIC_IP` 固定为 `11.87.0.1`，并传给真实 `Onexus init --relay-ip`。 |
| Onexus 启动配置 | `Chenova-Onexus/server/src/relay/config.rs:18-27` | relay 默认启用，控制端口绑定 `0.0.0.0:3478`，allocation 端口范围为 `49152-49279`，`public_ip` 取 harness 传入值。 |
| Allocate 的入口地址也使用同一 IP | `Chenova-Onexus/server/src/relay/config.rs:44-45`、`Chenova-Onexus/server/src/relay/mod.rs:171-176, 294-298`；`Chenova-Oreach/engine/core/src/control_plane/relay/credentials.rs:95-116` | Onexus 将 `turn:<public_ip>:3478?transport=udp` 写入配置及凭据响应的 `urls`；Oreach 将其解析为真正的 UDP socket 地址。缺失路由时首先影响 TURN 控制端口可达性，尚未到 relay peer 数据转发阶段。 |
| allocation 的真实地址 | `Chenova-Onexus/server/src/relay/socket.rs:187-200` | allocation UDP socket 绑定 `config.bind.ip()` 和范围内端口；返回的 relayed address 则使用 `config.public_ip` 与该 socket 端口。通配绑定不会替代内核对目标 IP 的本地路由。 |
| 地址被当作公网地址 | `Chenova-Onexus/server/src/relay/policy.rs:9-23` | `public_v4` 接受 `11.87.0.1`，并将该策略用于 relay peer。该合成地址必须避免走 runner 宿主默认路由。 |
| 测试会真正使用 relay | `Chenova-Oreach/engine/core/tests/relay/control_plane.rs:9-45` | route 必须为 `path=relay-quic` 且 `available=true`；批准后双方状态都必须报告 relay 路径。 |
| 测试验证 UDP 数据 | `Chenova-Oreach/engine/core/tests/relay/control_plane.rs:48-79` | 双端调用 `take_media_transport`，等待 QUIC DATAGRAM 至少 1410 字节，并双向发送、读取 `[87; 1410]`。这是实际 UDP relay 数据路径断言。另两个被 harness 运行的场景也分别领取两端 transport，验证 logout 与单侧续租失效：同文件 95-149 行。 |
| harness 将所有进程串起来 | `Chenova-Oreach/engine/core/tests/relay/run_cloud.py:95-103, 113-169` | Python 启动 relay 单元测试、Onexus init/serve、故障代理和三个 Rust 测试。只要 Python 入口在 netns 内，fork/exec 出来的这些服务与测试进程会继承该 netns。后续 Cargo 测试显式从父环境复制环境变量。 |
| HTTPS fault proxy 是本地服务 | `Chenova-Oreach/engine/ci/control_plane_e2e.py:39-49, 65-75` | `FaultProxy` 绑定 `127.0.0.1`，向同一 namespace 内的 Onexus HTTPS upstream 转发；它不是供 Cargo 下载依赖的外部 `HTTPS_PROXY`。 |
| 历史既定做法 | `control2/reports/87-standard-turn-client.md:103-116`、`control2/reports/93-turn-client-takeover.md:106-122` | 两份历史说明都明确要求在 GitHub-hosted Linux 上 `sudo ... unshare --net`，再执行 `ip link set lo up` 与 `ip address add 11.87.0.1/32 dev lo` 后运行整个 harness。 |

task216 的 `test_run_cloud.py` 验证固定 backend SHA、Onexus CLI/schema、TLS/capabilities 和用例名称；当前合同不检查 namespace 创建、`lo` 地址或 route，因此其 5/5 结果不能覆盖本发现。

## 最小真实云端修复

只需修改后续实现任务中的 Oreach workflow 调用层：保留 task216 固定 backend、真实 harness 和全部测试断言；在 GitHub-hosted Ubuntu 上把整个 `run_cloud.py` 入口置于新的 network namespace，并在该 namespace 中启用 `lo`、配置 `11.87.0.1/32`。不改 relay 地址、不造 mock，也不把 capability 检查当数据面通过。

1. **依赖准备与 HTTPS proxy**：在进入 namespace 前，沿用 runner 的 HTTPS 代理正常下载依赖，并以同一 runner 用户预编译 harness 会调用的两个测试目标：

   ```bash
   cargo +1.100.1 test --locked -p oreach-core --lib control_plane::relay::tests --no-run
   cargo +1.100.1 test --locked -p oreach-core --test relay_control_plane --no-run
   ```

   network namespace 只提供 loopback，不会自动连通 hosted runner 的外部 `HTTPS_PROXY`。进入 namespace 后，移除 `HTTP_PROXY`、`HTTPS_PROXY`、`ALL_PROXY` 及小写变体；设置 `NO_PROXY`/`no_proxy=localhost,127.0.0.1,11.87.0.1`，并令 Cargo 离线使用刚才构建好的依赖。这样 Rust 测试中的本地 HTTPS 请求直连同一 namespace 的 `FaultProxy`，不会尝试访问外部代理。若预编译后 Cargo 仍需要下载，离线执行应明确失败，不能退出 namespace 重跑。

2. **Ubuntu 权限与地址配置**：使用 GitHub-hosted `ubuntu-24.04` runner 的 passwordless `sudo` 创建 namespace。`unshare --net` 需要父进程具备 `CAP_SYS_ADMIN`；在新 netns 中设置 loopback 和地址需要相应网络管理权限，故由 `sudo` 执行配置。先检查 `sudo -n`、`unshare`、`ip` 和 `setpriv` 可用，配置失败就让 job 失败，不能回退到默认 host namespace。

3. **保持 runner 身份和子进程环境**：网络配置完成后，用 `setpriv` 把执行身份切回原 runner UID/GID，再 `exec` Python harness。这样 Cargo target、日志和 `$RUNNER_TEMP` artifact 由 runner 拥有，后续 workflow 步骤可继续读取；不要让整套 Cargo 构建以 root 写入工作树。通过 sudo 显式保留 harness 所需的 `HOME`、`CARGO_HOME`、`RUSTUP_HOME`、`RUSTUP_TOOLCHAIN`、`GITHUB_ACTIONS`、`RUNNER_ENVIRONMENT`、`GITHUB_RUN_ID`、`GITHUB_SHA`，同时保留 workflow 的 `RUNNER_TEMP`、`GITHUB_WORKSPACE` 和 `OREACH_MEDIA_CLOUD_ACK`。使用 `sudo ... env "PATH=$PATH"` 显式传入 runner 的工具搜索路径，避免 sudo 的 `secure_path` 使 Python 或 Cargo 不可见。harness 的 Onexus `Popen`、`cargo test` 子进程和 Python fault proxy 均从该环境继承；`OREACH_TEST_URL`、TLS pin 与 fault evidence 环境仍由 harness 原逻辑写入各测试进程。

   云端调用结构示例（参数路径由 workflow 传入；不是在本机运行）：

   ```bash
   runner_uid="$(id -u)"
   runner_gid="$(id -g)"
   host_netns="$(readlink /proc/self/ns/net)"
   sudo -n --preserve-env=HOME,CARGO_HOME,RUSTUP_HOME,RUSTUP_TOOLCHAIN,GITHUB_ACTIONS,RUNNER_ENVIRONMENT,GITHUB_RUN_ID,GITHUB_SHA,RUNNER_TEMP,GITHUB_WORKSPACE,OREACH_MEDIA_CLOUD_ACK \
     env "PATH=$PATH" unshare --net -- bash -euo pipefail -c '
       [[ "$(readlink /proc/self/ns/net)" != "$3" ]]
       ip link set lo up
       ip address add 11.87.0.1/32 dev lo
       route="$(ip -4 route get 11.87.0.1)"
       [[ "$route" == local\ 11.87.0.1\ dev\ lo* ]]
       exec setpriv --reuid "$1" --regid "$2" --init-groups \
         env -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY \
             -u http_proxy -u https_proxy -u all_proxy \
             CARGO_NET_OFFLINE=true \
             NO_PROXY=localhost,127.0.0.1,11.87.0.1 \
             no_proxy=localhost,127.0.0.1,11.87.0.1 \
             ONEXUS_ISOLATED_NET=1 RUSTUP_TOOLCHAIN=1.100.1 \
             python -B core/tests/relay/run_cloud.py \
               --onexus-bin "$4" \
               --backend-sha b0b229f64d360caca8b4d9ba2a233d327985440a \
               --output "$5"
     ' bash "$runner_uid" "$runner_gid" "$host_netns" \
       ../build/onexus-control-plane/target/release/onexus-server \
       "$RUNNER_TEMP/relay-control-plane-evidence"
   ```

   `readlink` 比较确保确实进入不同 netns；`ip route get` 必须显示目标为 `local ... dev lo`。整段 Python harness 在配置完成后以 runner 用户执行，因此它启动的 Onexus 服务、FaultProxy、Cargo 和 Rust 测试都留在该 namespace 中。外部 HTTPS proxy 只用于前置依赖准备；本地 FaultProxy 保持由 harness 在 namespace 内启动。

## hosted 验收条件

新 Oreach SHA 的 GitHub-hosted Linux job 必须同时留下：

- runner namespace 与新 namespace 标识不同；`lo` 已启动，`11.87.0.1/32` 存在，`ip route get 11.87.0.1` 指向 `local ... dev lo`。
- 固定 Onexus `b0b229f64d360caca8b4d9ba2a233d327985440a` 的真实进程正常启动，health、capabilities 和 TLS pin 正常；capabilities 仅作为服务配置前置检查。
- harness 的三个真实 relay 场景分别通过，Rust 测试输出为每个 exact test `1 passed; 0 failed; 0 ignored`；第一场景必须实际双向送达并读取 1410-byte QUIC DATAGRAM，另外两场景保留既有 logout、撤销和租约断言。
- `results.json`、Onexus 日志、逐场景测试日志作为 hosted artifact 上传；没有关闭断言、mock、host-network fallback 或被忽略用例。

本轮静态 fixture 11/11 通过，检查了当前 workflow 缺少 namespace、backend 对 relay IP 的配置与分配行为、测试确实进行真实 UDP 收发，以及两份历史记录中的既定 namespace 方式。本轮没有运行 `unshare`、UDP 服务、Cargo、Node 或应用。

Oreach 当前 HEAD 为 `1cbb1e1…`，task216 workflow/harness/fixture 仍处于未提交工作树；当前静态检查不能替代新 SHA 的 GitHub-hosted 结果。task216 的三个真实 relay 场景需在以上 namespace 修复合入并运行成功后才能标记完成。
