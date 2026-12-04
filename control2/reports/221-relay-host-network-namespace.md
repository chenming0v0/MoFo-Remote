# 任务221：GitHub-hosted TURN network namespace 修复报告

日期：2026-11-30（Asia/Shanghai）

仓库：`chenming0v0/Chenova-Oreach`，分支 `dev2`。Oreach 基线 HEAD 为 `c68a6cd7553de81ab27f1aaaa659a19b7d1fae56`；本轮没有提交、推送或触发 GitHub Actions。

## 结论

已将真实 TURN lifecycle harness 接入 GitHub-hosted Ubuntu 的独立 Linux network namespace。固定 Onexus revision 保持为 `b0b229f64d360caca8b4d9ba2a233d327985440a`，三个真实 relay 用例、TLS pin、capabilities 前置检查和租约/撤销断言保持原样。依赖和两个测试目标先在宿主 runner 准备；隔离阶段关闭代理、强制 Cargo 离线，并验证 netns、runner UID、loopback 地址和路由。静态验证通过；新 Oreach SHA 的 hosted relay 运行仍待主代理整合后触发。

## 修改

- `.github/workflows/engine-control2.yml` 在进入隔离网络前执行两个 relay 测试目标的 `cargo +1.100.1 test --no-run`，并在宿主环境构建 Onexus。后续 step 检查 `sudo`、`unshare`、`ip`、`setpriv` 等工具及非交互 sudo 权限，再用 `sudo unshare --net` 建立新 namespace。
- 新 namespace 中只启用 `lo`，配置 `11.87.0.1/32`，核对 `ip route get` 得到 `local ... dev lo`，并要求 IPv4、IPv6 均无默认路由。任何工具缺失、权限、namespace、地址或路由检查失败都会使 workflow 失败，不会调用 host-network fallback。
- 网络配置完成后通过 `setpriv` 恢复原 runner UID/GID，再运行 Python harness。Onexus、HTTPS fault proxy、Cargo 和 Rust 测试由该入口启动，继承同一个 netns。隔离环境移除大小写代理变量，设置 `CARGO_NET_OFFLINE=true` 和本地 `NO_PROXY`；harness 中先以离线模式执行原有 relay 单元测试，再串行执行三个 relay lifecycle 场景。
- `run_cloud.py` 在启动服务和测试前独立核验宿主与当前 netns 标识不同、当前 UID 等于 runner UID、relay 地址位于 loopback、local route 存在、没有 IPv4/IPv6 默认路由、Cargo 离线开启且外部代理变量已清除。检查失败会终止本次 harness。
- `test_run_cloud.py` 增加 workflow 步骤顺序、namespace/loopback/runner 身份/离线边界的源码合同，以及通过和失败路径夹具；未改变三个真实 Rust 测试名称或协议断言。

## 验证

- `python -B engine/core/tests/relay/test_run_cloud.py`：7/7 通过，包含有效隔离环境及错误 namespace、UID、代理、Cargo 在线和默认路由的失败门禁。
- Python AST：`run_cloud.py` 与 `test_run_cloud.py` 均解析通过。
- `engine-control2.yml`：YAML 解析通过；28 个 workflow `run` block 全部通过 `bash -n -c`。
- 三个目标文件均为 LF、无 CRLF、无尾随空白并有结尾换行；Oreach 已跟踪文件 `git diff --check` 通过。未跟踪的合同 fixture 使用相同的逐行空白检查。
- 未在本机运行 Cargo、Rust、应用、媒体或驱动测试；未运行 `unshare`、UDP 服务或触发 hosted workflow。

## Hosted 验收

由主代理将本任务限定文件整合进 Oreach `dev2` 并推送后，检查该新 SHA 的 `Engine control2` Linux job：

1. `Prepare relay tests outside isolated network` 成功构建两个测试目标。
2. `Real HTTPS and UDP relay lifecycle` 成功创建与宿主不同的 netns；`lo` 含 `11.87.0.1/32`，route 为 `local 11.87.0.1 dev lo`，没有 IPv4/IPv6 默认路由。
3. relay 单元测试以及三个 exact relay lifecycle 测试均实际执行；每个场景输出 `1 passed; 0 failed; 0 ignored`。首场景保留双向 1410-byte QUIC DATAGRAM 断言，其余场景保留登出、撤销和租约失效断言。
4. Onexus、TLS pin、HTTPS fault proxy 与 UDP 数据路径都在该 netns 中工作；`results.json`、逐场景测试日志及 Onexus 日志进入 `engine-control-plane-validation` artifact。

在上述新 SHA Hosted 结果通过前，真实 TURN network namespace 修复只完成静态验收，不能标记为 hosted 通过。
