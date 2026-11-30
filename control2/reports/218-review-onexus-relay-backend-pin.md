# 任务218：Oreach Onexus relay backend revision 接线复审报告

日期：2026-11-30（Asia/Shanghai）

仓库：`chenming0v0/Chenova-Oreach`，分支 `dev2`，复审时 HEAD：`1cbb1e1acf917f9a0896277d843d7349915b8313`。task216 的 workflow/harness/fixture 改动仍在工作树，尚未进入新 commit。

固定 backend：`chenming0v0/Chenova-Onexus@b0b229f64d360caca8b4d9ba2a233d327985440a`。本地 Onexus `dev2` 工作副本干净且 HEAD 精确匹配此 SHA。`server/src/cli.rs`、`config.rs`、`api/meta.rs`、`relay/config.rs`、`relay/policy.rs`、`relay/socket.rs`、`tls.rs` 七份文件均与该 commit 的 GitHub raw 内容逐字节一致。Actions runs [46409486478](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46409486478) 和 [46409494908](https://github.com/chenming0v0/Chenova-Onexus/actions/runs/46409494908) 均以此 SHA 成功结束。

## 结论

**发现 1 个 P2 hosted relay 阻断。** task216 修复了 task213 指出的 backend revision、CLI 参数、配置 schema 和 capability 不匹配。但 harness 将 TURN 宣告地址固定为 `11.87.0.1`，Onexus 只在 runner 本机绑定 UDP 通配地址，workflow 没有把 `11.87.0.1` 配置到本机接口或路由到该服务。Oreach 随后会按真实服务返回值向 `11.87.0.1:3478` 发起 TURN/UDP；数据报不会因此到达本次 runner 中的 Onexus 实例，三个真实媒体场景无法完成预期 relay 链路。

### [P2] Hosted runner 未配置 Onexus 宣告的 TURN 地址

相关位置：

- `Chenova-Oreach/engine/core/tests/relay/run_cloud.py:18, 118-124, 150-170`
- `Chenova-Oreach/.github/workflows/engine-control2.yml:105-109`
- `Chenova-Onexus/server/src/relay/config.rs:18-27, 44-45`
- `Chenova-Onexus/server/src/relay/socket.rs:36-40, 187-200`
- `Chenova-Oreach/engine/core/src/control_plane/relay/credentials.rs:95-116`
- `Chenova-Oreach/engine/core/tests/relay/control_plane.rs:56-76, 98-114, 121-141`

证据与影响：

1. harness 在 `run_cloud.py:18` 将 `RELAY_PUBLIC_IP` 固定为 `11.87.0.1`，并在 `:118-124` 通过 `--relay-ip` 让真实 Onexus `init` 使用该地址。Onexus 的 `RelayConfig::new` 将 UDP listener 绑定到 `0.0.0.0:3478`，同时把配置的公网 IP 作为分配地址和 `turn:<public_ip>:<port>?transport=udp` URL 发布。`socket.rs:36-40` 和 `:187-200` 确认 listener/分配 socket 在本机绑定，但对端地址取自 `public_ip`。
2. Oreach 的 `configuration_server` 从真实 `/v0/relay/config` 响应解析 TURN URL 中的 IPv4 地址，随后将该 `SocketAddr` 直接填入 `TurnConfig.server`；没有把它映射到 localhost 或其他本地接口。
3. 三个测试都会调用 `take_media_transport`；用例随后验证分配后的双向 QUIC datagram、撤销或租约到期。它们要求 TURN UDP 数据包实际抵达相同 Onexus 进程。
4. `engine-control2.yml:105-109` 只设置隔离网络环境变量并运行 harness。workflow/harness 没有添加 `11.87.0.1` 到 loopback/runner 网卡、配置本地路由或在测试结束后清理此类网络配置。仓库搜索也未发现其他给该 hosted job 做此配置的步骤。

因此 UDP client 访问的是 runner 外部路由上的 `11.87.0.1:3478`，而本次服务的监听 socket 仅能接收被路由到该 runner 的本地地址。即使 HTTPS health、capabilities 和代理都成功，首次真实 TURN allocation 仍无法保证到达本地后端；媒体传输测试会失败或在超时后失败。这是 task216 当前尚未覆盖的实际 hosted 阻断。

最小修复方向：在 Linux hosted job 中为测试专用公网地址配置本地可达路由（例如将 `11.87.0.1/32` 加到 loopback，并确保动态分配端口 `49152–49279` 的回包留在本机），用 `trap` 在 job 退出时清理；或选用经 hosted 实测可达且 Onexus 校验接受的地址。随后由新 Oreach SHA 运行完整的三场景 TLS/UDP relay 验收。只检查 `features.relay=true` 不能证明 UDP listener 与宣告地址之间的网络路径成立。

## 其余检查结果

- **Revision 固定：通过。** workflow 的 Onexus checkout 使用完整 SHA `b0b229f…`；harness 常量与 `--backend-sha` 校验一致；relay harness 与 HTTPS E2E 的参数共两处，均传入同一 revision。hosted contract fixture 在后端构建前核实 checkout 的 HEAD。
- **CLI 与严格配置：通过。** 固定 revision 支持 `--relay-ip`；没有 `--no-relay`；`init` 使用 `RelayConfig::new` 生成启用状态、3478/UDP、49152–49279 分配范围及默认限速。Config 和 RelayConfig 均拒绝未知字段，harness 没有手写修改 relay JSON。
- **HTTPS/TLS 与 pin：通过。** 每个场景使用独立 HTTPS origin、upstream port 和临时状态目录。Onexus 按 origin 主机生成证书；health 通过同一证书建立信任，FaultProxy 加载该证书/私钥，Oreach `OREACH_TEST_PIN` 是证书 DER 的 SHA-256，并随测试 URL 传入。
- **Health/capability：通过。** 先等待真实 `/v0/health` 的 `status=ok`，再读取真实 `/v0/capabilities`。只有 JSON 对象中的 `features.relay` 严格为布尔 `true` 才会创建 HTTPS fault proxy 并运行 relay 用例；false、缺失和错误结构均拒绝继续。
- **测试映射：通过。** 三个用例名称与 Rust 普通 `#[test]` 精确一致；逐个使用 `--exact --nocapture --test-threads=1`，不使用 `#[ignore]`、`--ignored` 或跳过分支。每个场景有独立 Onexus 状态目录、故障策略、事件文件、服务日志和测试日志；汇总结果保留运行 SHA、backend SHA、二进制 SHA-256、活动场景及异常类型/信息。
- **其他 core targets：通过。** `Cargo.toml` 显式加自动发现共 15 个 core integration-test targets，其中 relay harness 单独运行；Linux 和 Windows 分别显式覆盖其余 14 个 targets，并运行 core lib。workspace 其他 package 与 media-client/windows-media lib 测试仍保留。
- **静态检查：通过。** `test_run_cloud.py` 5/5 通过；YAML 解析成功，Linux/Windows 21 个 Bash `run` block 通过 `bash -n`；目标三文件为 LF、CRLF 为 0、无行尾空格且以换行结尾；`git diff --check` 通过。

## Hosted 状态与边界

task216 目标改动未提交，因此没有包含这些改动的新 Oreach SHA hosted 结果。当前可见的 Oreach `engine-control2` 最新运行 `46406135189` 以旧 SHA `1cbb1e1…` 失败，属于 task209 接线前的历史结果，不能作为 task216 验收。Onexus runs `46409486478` 和 `46409494908` 只证明固定 backend 自身成功，不证明 Oreach hosted runner 的本地 TURN 地址可达。

本次仅运行纯 Python 合同 fixture、Python/YAML 静态检查、Bash 语法检查、只读源码/GitHub 核对；未运行 Cargo、服务、Node、模拟器或媒体测试。没有修改 Oreach/Onexus 产品文件、workflow 或既有 task；没有提交、推送或触发 Actions。
