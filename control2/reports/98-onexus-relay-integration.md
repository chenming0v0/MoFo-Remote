# 98：Onexus 标准 TURN 合同与 socket 接线

## 实施方案与源码基线

基线为 `Chenova-Onexus` 子仓 `c8eb733`。子仓接手时工作区干净；父目录已有 OrNova、Oreach、原型和 control2 其他任务的并行改动。本任务仅修改 Onexus 的 relay 后端、OpenAPI/CF合同、必要类型/CF禁用响应、合同生成副本和 relay 验收文件；没有改其他仓、Cargo manifest/lock、workflow、来源锁或 Git 状态。

实施前已阅读任务98、共同交接、CLOUD-ONLY、报告76/87/89、Oreach `Chenova-Onexus-integration.patch`，并核对候选发布、TURN listener/allocation socket、CF relay 配置、合同投影脚本与现有 relay 测试。当前候选发布仅接受 `host/srflx`，TURN socket 没有明确设置 DF，peer UDP 上限和合同仍是1400字节。报告89的 aioice DATA 属性注册、空 DATA、真实 UDP 授权/撤销与600秒自然 allocation 到期测试已经存在，按要求继续保留。

## 实际改动

### 候选与合同

`server/src/api/sessions.rs` 现在接受 `kind=relay`，同时保留 `host/srflx` 的既有处理、地址长度、IP字面量、端口、过期窗口、generation、幂等与限频检查。relay 地址额外要求符合现有 relay peer policy 的公网 IPv4；候选仍只是未验证寻址信息，不授予信任或媒体授权。新增云端运行验收发布三种候选，并验证私网及 IPv6 relay 候选被拒绝。

根 `openapi.yaml` 的 Candidate enum/说明现在包括标准 TURN Allocate 返回的公网 IPv4 relay 候选。RelayConfiguration 增加必填 `max_peer_udp_payload=1452` 与 `dont_fragment`；`x-turn-policy` 明确记录1452字节 QUIC UDP包、1456字节 ChannelData、1496字节 IPv4 Send Indication、1488字节 Data Indication及DF要求。CF合同类型同步允许 relay。CF继续不提供媒体TURN，`GET /v0/relay/config` 返回 `enabled=false`、`max_peer_udp_payload=1452`、`dont_fragment=false`。

### TURN UDP socket 与负载

新增 `server/src/relay/udp.rs`，所有 TURN listener 和每个 relay allocation socket 都经同一 bind helper 创建。Linux 设置并读回核验 `IP_MTU_DISCOVER=IP_PMTUDISC_DO`；Windows设置并读回核验 `IP_DONTFRAGMENT`。选项设置或读回失败会拒绝该 socket；其他操作系统当前返回 Unsupported，不启动 TURN，避免宣称未核实的DF能力。既有配置响应只有在 relay 已成功启动后才会报告 `enabled=true,dont_fragment=true`。

`server/src/relay/socket.rs` 将 peer UDP 收发上限从1400提高到1452；TURN控制入口原有1500字节报文限制保留。空 UDP 数据报的长度为0，满足现有 `n <= 1452` 逻辑并仍按包数限流，不会因零长度而被丢弃；任务89的真实 aioice 测试继续覆盖空 DATA。

### 测试和生成副本

`tests/relay_data_cases.py` 与 `tests/relay_probe.py` 将上边界扩到1452/1453，覆盖1452字节双向 Data Indication/ChannelData通过、1453字节丢弃，以及0/1/3字节负载。`tests/relay_runtime.py` 检查启用服务返回的1452/DF能力并覆盖 relay 候选。既有 `tests/relay_lifetime_cases.py` 和 runtime 中的600秒自然到期、媒体续租、permission续期、对端allocation存活和过期断流逻辑未改。

先逐行检查 `scripts/verify_openapi.py`：`--sync` 只读取根 OpenAPI、CF router、WebUI app并写入三个派生文件，没有启动服务、网络、测试或构建。运行：

```text
python -B scripts/verify_openapi.py --sync
python -B scripts/verify_openapi.py
```

同步后 `cf-edge/src/contract.json` 与 `webui/openapi.yaml` 已更新；`webui/operations.js` 由生成器重写后与基线逐字节相同，因为本任务没有新增或修改操作。

## 精确文件清单

本轮修改或由合同生成器更新：

- `Chenova-Onexus/server/src/api/sessions.rs`
- `Chenova-Onexus/server/src/relay/mod.rs`
- `Chenova-Onexus/server/src/relay/socket.rs`
- `Chenova-Onexus/server/src/relay/udp.rs`（新增）
- `Chenova-Onexus/openapi.yaml`
- `Chenova-Onexus/scripts/verify_openapi.py`
- `Chenova-Onexus/cf-edge/src/contract.json`（生成）
- `Chenova-Onexus/cf-edge/src/relay.ts`
- `Chenova-Onexus/cf-edge/src/types.ts`
- `Chenova-Onexus/webui/openapi.yaml`（生成）
- `Chenova-Onexus/webui/operations.js`（生成；与基线内容一致）
- `Chenova-Onexus/tests/relay_runtime.py`
- `Chenova-Onexus/tests/relay_data_cases.py`
- `Chenova-Onexus/tests/relay_probe.py`
- `control2/reports/98-onexus-relay-integration.md`

`tests/relay_lifetime_cases.py` 保持原样，仍由 `relay_runtime.py` 调用。

## 静态检查结果

- `python -B scripts/verify_openapi.py --sync` 和随后无写入的 `python -B scripts/verify_openapi.py` 均通过，报告 **21路径 / 27操作**，路由和生成副本同步。
- 以当前子仓 HEAD 的 OpenAPI 为基线比较，全部27个 `paths`/操作定义完全相同；`webui/operations.js` 与基线字节相同。原有登录鉴权、显式媒体批准、120秒双边媒体租约、60秒新 allocation 准入、HTTP撤销及非媒体禁止操作没有改变。
- Python `ast.parse` 静态解析 `verify_openapi.py` 与所有修改及保留的 relay Python测试文件，成功；没有运行测试程序。
- 16个目标/报告文件检查为 LF，无 CRLF、裸 CR或行尾空白；Onexus `git diff --check` 通过。
- 生成器来源已检查，写入范围只有 `cf-edge/src/contract.json`、`webui/operations.js`、`webui/openapi.yaml`。

本机没有运行 Rust 编译、Python测试 runner、CF构建、服务、浏览器或网络测试。以上证据仅为源码、合同、Python AST、生成同步和文件检查。

## 对接边界与 GitHub 云端待验

公开合同接缝是现有 `PUT /v0/sessions/{session_id}/candidates` 与 `GET /v0/relay/config`，未增加操作。Oreach仍须由主集成方应用其消费补丁，在已选择并验证的自建 profile、获批 media_session及双方有效媒体租约条件下选用 relay 候选并领取 TURN 凭据；QUIC/TLS身份与媒体授权保持原有端到端逻辑。消费者 socket 对 `RecvMeta.len=0,stride=0` 的合法空 UDP处理仍由 Oreach 的87补丁负责；Onexus侧以真实0字节 DATA发送/接收用例接通服务器处理。CF合同与类型同步接受 relay 候选，但 CF 仍固定关闭 TURN。

真正 GitHub-hosted Linux/Windows runner 应执行现有 `.github/workflows/rust-control2.yml` 的完整矩阵：

```bash
cargo +1.100.1 fmt --all -- --check
python scripts/verify_server.py --static
cargo +1.100.1 test --locked --workspace
cargo +1.100.1 clippy --locked --workspace --all-targets
cargo +1.100.1 build --locked --release --workspace
python scripts/verify_server.py --runtime --binaries target/release
node tests/webui_state.mjs
```

Linux TURN验收按 workflow 的隔离网络步骤运行，必须是真正 GitHub-hosted runner：

```bash
test "$RUNNER_ENVIRONMENT" = github-hosted
sudo --preserve-env=GITHUB_ACTIONS,RUNNER_ENVIRONMENT,CI unshare --net bash -c '
  set -euo pipefail
  ip link set lo up
  ip address add 11.76.0.1/32 dev lo
  ONEXUS_ISOLATED_NET=1 "$1" -B tests/relay_runtime.py target/release
' bash "$(command -v python)"
```

该步骤需真实验证 aioice 0.10.2 的 relay 候选发布、空/非空 DATA、1452/1453边界、DF配置、权限/撤销和 report89 保留的600秒自然 allocation 到期，生成本提交对应 `dist/relay-verification.json`。600秒验收需实际等待完成。

CF hosted workflow 仍需执行 `python ../scripts/verify_openapi.py`、`python -m openapi_spec_validator ../openapi.yaml`、`npm run contract:lint`、`npm run types`、`npm run contract:compile`、`npm run typecheck` 和 `npm run test:runtime`。这些云端任务尚未运行；编译兼容性、实际内核DF读回、TURN互通和真实到期均待验。当前DF helper覆盖workflow目标Linux/Windows；其他操作系统启用TURN时会明确失败关闭。
