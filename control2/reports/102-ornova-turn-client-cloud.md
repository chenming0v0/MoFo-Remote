# 102：Ornova 标准 TURN 客户端云端接手

## 结论与边界

Ornova 继续以 `turn 0.17.3` / `webrtc-util 0.17.3` 承载 Quinn QUIC UDP：Allocate、CreatePermission、ChannelBind、Refresh 与 Refresh(0) 均由上游 TURN 客户端库处理；媒体身份和会话授权继续走既有 QUIC/TLS 1.3/mTLS。没有自定义 TURN/STUN 编解码、握手或媒体密码协议，也没有修改 production transport、Cargo manifest、lock、workflow、Oreach、Onexus、FFI 或 UI。

本任务仅修改两份 Ornova TURN 测试文件。标准 TURN 的长时限刷新场景已补强；当前 GitHub 主工作流在编译阶段被范围外的 `media_stream.rs` 调用签名不匹配挡住，TURN runner 尚未执行，因此本报告不把静态检查写成云端通过。

## 修改内容

### `Chenova-Ornova/impl/tests/relay/turn.rs`

将原 70 秒 allocation 刷新场景扩展为 345 秒双向真实 QUIC 媒体传输。测试双方仍以独立 TURN allocation 建立端到端 mTLS 会话，并在循环中双向发送和逐包核对数据。云端专用 coturn 时限设为 allocation 60 秒、permission 125 秒、ChannelBind 330 秒；业务媒体租约为 360 秒。这样持续通信必须跨越 TURN 客户端的 allocation、peer permission 和 ChannelBind 刷新时点，之后双方仍须由原 360 秒业务期限终止。

时限依据固定上游版本 `turn v0.17.3`：allocation refresh timer 采用已协商 lifetime 的一半；permission refresh timer 为 120 秒；ChannelBind 会在超过 5 分钟后由下一次发包触发刷新。源代码：[`relay_conn.rs`](https://github.com/webrtc-rs/webrtc/blob/v0.17.3/turn/src/client/relay_conn.rs)。coturn 的 `permission-lifetime` 与 `channel-lifetime` 仅在本次隔离测试进程内缩短；固定 coturn 4.6.3 手册明确说明 channel lifetime 不应在生产配置中改动：[`turnserver.1`](https://github.com/coturn/coturn/blob/b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85/man/man1/turnserver.1)。产品和自建服务器默认时限不变。

Cancellation/Drop 回归保留原来的 4 秒 relay 端口释放断言，并加注释说明 `TurnAllocation.local_addr()` 返回 coturn 分配的 relay 地址。测试从 coturn 所在主机绑定该地址，故能检查 600 秒 allocation 自然到期前服务端 relay socket 已回收；它不只是客户端本地 UDP socket 的重绑检查。其他既有用例继续覆盖双向空 QUIC DATAGRAM、1320/1400 字节媒体包、1452 字节 QUIC UDP 上限声明、拒绝低于 1452 或未确认 DF 的 relay、错误凭据/过期凭据、错误 peer、TURN 服务中断和原生直连回归。

### `Chenova-Ornova/impl/tests/relay/run_cloud.py`

更新测试登记，使 8 个 Rust 集成用例逐项由 GitHub-hosted runner 单独启动。仅 345 秒刷新用例使用 60/125/330 秒临时时限；其余用例仍使用 600 秒最大 allocation lifetime。运行入口保留 GitHub-hosted guard、固定 coturn 二进制摘要、密码不写入测试日志、每个用例单独 coturn 进程和 390 秒用例上限。

coturn 来源仍由 `impl/tests/relay/upstream-sources.json` 固定：版本 `4.6.3`、commit `b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85`、源码归档 SHA-256 `b527fe65d8da7c862bd1148184dc53e45d65a675ca7625b633d9d522334e3397`。没有更改来源锁。

## manifest 与 lock 核查

`impl/Cargo.toml` 固定 `turn = 0.17.3`、`webrtc-util = 0.17.3`、`async-trait = 0.1.92`，并登记 `relay_turn` 集成测试目标。`upstream-sources.json` 同时锁定 `turn`、`webrtc-util`、`stun` 源包版本及 SHA-256。

仓库根目录的 `Cargo.lock` 在 Git 索引中，但仍是旧依赖图，`ornova` 项下没有当前 manifest 新增的 TURN 依赖，因此不能直接供 `cargo --locked` 使用。`.github/workflows/protocol-control2.yml` 的 lock job 会在 hosted runner 执行 `cargo update --workspace`，固定 Quinn/rustls 相关版本，再运行 `scripts/check_transport.py --lock` 与 `cargo metadata --locked` 并上传生成后的 lock artifact；其余 CI job 使用该 artifact。当前 SHA `959f725ab9547e41a704ad4ebacf94ab6ae60847` 的 hosted lock job 成功。本任务没有更改或重写任何 lock 文件。

## 云端失败日志与当前阻塞

读取了本地保存的 Ornova 失败日志，并只读查询 GitHub Actions：

- [46293404235](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46293404235) 与 [46293409218](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46293409218) 使用 `dev2` SHA `959f725ab9547e41a704ad4ebacf94ab6ae60847`；branch policy、lock、source jobs 成功，Linux Tests 编译失败，build job 随后跳过。
- 两次失败相同：`impl/src/transport/media_stream.rs:115` 和 `:148` 调用 `runtime::receive_two` 时少传一个 `bool`。云端定义位于 `impl/src/transport/runtime.rs:165`，现有五参数签名包含 `prefer_ready`。因此编译未到集成测试阶段，`impl/tests/relay/run_cloud.py` 没有运行。
- 该调用文件不属于任务 102 的独占写入范围，未修改。解决此编译阻塞并将当前测试源码纳入可构建的 `dev2` SHA 后，才能取得 TURN 专项云端结果。

较早的 46292183814 是普通 transport 单元测试失败，不是 TURN 测试失败。它同样没有提供本轮 TURN 专项通过/失败结论。

## 静态检查

- `rustfmt --edition 2024 --emit stdout impl/tests/relay/turn.rs` 成功解析；输出重定向到空设备，没有写入源文件。
- Python `ast.parse` 成功；静态脚本核对 runner 的 8 个 CASE 名称与 Rust 测试函数逐项完全一致，并确认三项测试期限配置存在。
- 两个目标文件均为 UTF-8/LF、带末尾换行、无裸 CR 或行尾空白；Ornova 限定 `git diff --check` 通过。
- 没有执行本机 Rust 编译、cargo、测试、应用、网络服务、Sunshine 或 Moonlight；未提交 Git。

## GitHub-hosted 重跑命令

在真正 GitHub-hosted Linux runner 上先安装固定 Rust 1.100.1，并按仓库 hosted lock job 生成本次 manifest 对应的 lock：

```bash
cd Chenova-Ornova
rustup toolchain install 1.100.1 --profile minimal --component rustfmt --component clippy
cargo +1.100.1 update --workspace
cargo +1.100.1 update -p quinn-proto --precise 0.11.19
cargo +1.100.1 update -p quinn-udp --precise 0.5.16
cargo +1.100.1 update -p rustls-webpki --precise 0.103.17
cargo +1.100.1 update -p ring --precise 0.17.14
python scripts/check_transport.py --lock
cargo +1.100.1 metadata --locked --format-version 1 > metadata.json
```

再从上述固定 coturn commit 构建 `turnserver`，校验下载源码归档 SHA-256，并在包含本任务测试变更和可构建 Ornova 源码的同一 `dev2` SHA 执行：

```bash
python -B impl/tests/relay/run_cloud.py \
  --coturn "$COTURN_BIN" \
  --output "$RUNNER_TEMP/relay102"
```

入口会先执行 `cargo test --locked -p ornova --test relay_turn --no-run`，再逐项执行 8 个真实 coturn + Ornova QUIC 场景；刷新用例约运行 345 秒。当前 workflow 的 `media_stream.rs` 编译阻塞须先由其对应集成范围修复，且此次未提交的测试改动须纳入云端测试 SHA。预期报告文件为 `$RUNNER_TEMP/relay102/results.json`，其中必须包含所有 8 项实际通过记录和 coturn 二进制摘要。
