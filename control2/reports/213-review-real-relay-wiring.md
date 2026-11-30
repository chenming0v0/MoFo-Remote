# 任务213：Oreach Engine hosted relay 接线独立复审报告

日期：2026-11-30（Asia/Shanghai）

仓库：`chenming0v0/Chenova-Oreach`，分支 `dev2`，审查时 HEAD：`1cbb1e1acf917f9a0896277d843d7349915b8313`

参考实现：task209 工作树中的三个目标文件；task209 尚未提交或推送。

## 结论

**发现 1 个 P2 阻断。** task209 将三项 relay 生命周期测试接入 hosted workflow 的执行顺序、测试名和其余 core test-target 覆盖基本正确，但固定构建的 Onexus revision 不含 relay 能力，且与 harness 的 CLI/schema 用法不兼容。新的 Linux hosted job 会在第一个场景初始化服务器时失败，三个真实 relay 测试不会执行。

### [P2] 固定 Onexus revision 不支持 harness 要求的 relay

位置：

- `Chenova-Oreach/.github/workflows/engine-control2.yml:94-105`
- `Chenova-Oreach/engine/core/tests/relay/run_cloud.py:84-91`
- 固定 Onexus `b5cf51fbbd1afaa7c61981bf89b448570411128f`：`server/src/cli.rs:23-37,216`、`server/src/config.rs:6-20`、`server/src/api/meta.rs:13-16`

证据：

1. workflow 在 `engine-control2.yml:94-100` checkout 并编译固定 Onexus SHA `b5cf51f…`，而不是浮动分支。
2. harness 在 `run_cloud.py:84-86` 对该二进制执行 `onexus-server init ... --no-relay`。固定 revision 的 `Init` 参数只有 `data_dir`、`url`、`bind`、证书和 `registration`，没有 `--no-relay`，Clap 会以未知参数错误退出；因此第一个场景不会进入 HTTPS/UDP 测试阶段。
3. 即使移除该参数，harness 随后在 `run_cloud.py:89-91` 向配置写入 `relay` 对象。固定 revision 的 `Config` 在 `config.rs:6-20` 使用 `deny_unknown_fields`，字段仅包含 HTTPS、注册、origin 和 STUN 配置；`serve` 读取配置时会因未知 `relay` 字段失败。
4. 固定 revision 的 `server/src/api/meta.rs:15` 明确返回 `features.relay=false`，`server/src/cli.rs:216` 的启动信息也说明 relay 未实现且未启用。即使绕过前两个启动错误，Oreach 的 relay credential path 仍会因能力不支持而拒绝测试（`Chenova-Oreach/engine/core/src/control_plane/relay/credentials.rs:21-25`）。

影响：

该工作流步骤失败后，Linux job 中后续真实 HTTPS E2E、Clippy 和构建步骤会被跳过；Windows/Android 依赖 Linux 的 job 也不会运行。`if: always()` 上传步骤会保存 harness 的失败 `results.json`，但不会生成任何已通过的 relay 场景或 `onexus.log`。这使 task209 的接线不能为本分支提供真实 relay 验收。

最小修复方向：

将 workflow 的固定 backend SHA 改为一个经过源码核实、包含该 harness 所需 TURN/UDP relay CLI、配置 schema、API 和 capabilities 的明确 Onexus commit；然后在 hosted smoke 中检查实际 capabilities 为 `relay=true`，再运行三项场景。仅删除 `--no-relay` 或跳过 relay 能力检查不足以修复，因为配置 schema 与 API 同样不匹配。

## 其余复审结果

- **执行顺序**：workflow 先 checkout/build 固定 Onexus，再执行 `run_cloud.py`，之后才运行普通 Engine 测试及 `control_plane_e2e.py`。这修复了旧 workflow 在后端环境材料产生前运行 relay 测试的顺序问题。
- **测试映射**：harness 的三项 `CASES` 与 `engine/core/tests/relay/control_plane.rs` 中三个普通 `#[test]` 函数精确相同；使用 `--exact` 串行逐例执行，没有通过 `#[ignore]` 或跳过参数削弱断言。
- **环境与 TLS**：`OREACH_TEST_URL` 指向本场景的 HTTPS fault proxy；pin 从同一 Onexus TLS 证书的 DER SHA-256 派生；URL、pin、fault-file 和 HTTP-events 均由 harness 显式传入，`control_media.rs` 对缺失/空值给出 fail-closed 诊断。每个场景分配独立临时服务状态、故障策略和事件日志。
- **证据脱敏**：复用的 `FaultProxy.record` 注释明确排除 Bearer、admission secret 和候选；事件只保存方法、路径、设备 ID、状态、租约代数/期限等断言数据（`engine/ci/control_plane_e2e.py:55-58,111-118`）。失败报告记录异常类型/消息与活动场景，服务及测试输出分别保存在场景日志中。
- **测试 target 覆盖**：当前 `engine/core/Cargo.toml` 有 4 个显式 integration-test targets，`engine/core/tests/` 根目录有 11 个自动发现 targets，共 15 个；Linux 与 Windows 工作流均显式执行 core lib 和除 `relay_control_plane` 外的其余 14 个 targets。workspace 其他 package 测试及 media-client/windows-media lib 测试仍保留。当前 `oreach-core` 没有需由 `--all-targets` 额外覆盖的 bin、example 或 bench 文件。
- **锁与版本**：Oreach `Cargo.lock` 中 `oreach-core` 版本为 `0.1.0-control2.1`，QUIC 相关锁定为 `quinn-proto 0.11.19`、`quinn-udp 0.5.16`、`rustls-webpki 0.103.17`；本次改动没有修改 manifest 或 lock。Onexus 是 workflow 单独 checkout 的固定 SHA，因此其 relay 能力必须在 Oreach 的 `Cargo.lock` 之外单独核实。
- **旧 hosted run**：`46406135189` 的 head SHA 是 `1cbb1e1…`，运行的是 task209 修改前的 workflow。日志显示三个 relay 用例都在 `control_media.rs` 因 `OREACH_TEST_URL` 不存在而 panic，符合 task209 记录的原始顺序故障；该 run 不能证明新 harness 已通过。当前 hosted run 列表没有 task209 工作树代码对应的新 SHA 运行。

## 静态验证

- Python AST 解析 harness 成功；三个测试名称、环境变量传递和固定 backend SHA 检查通过。
- Linux/Windows workflow Bash run block 的 `bash -n` 均通过；两平台各 14 个 core 非 relay target 与 manifest/自动发现集合一致。
- 固定 Onexus SHA 源码合同核对复现了 `--no-relay` 缺失、strict config 无 relay 字段、capabilities 返回 `relay=false`。
- 目标源码、相关 relay 测试、HTTPS harness、`Cargo.toml` 与 `Cargo.lock` 均为纯 LF，CRLF 数为 0；目标 diff 的 `git diff --check` 通过。
- 未运行本机 Cargo、Node、服务或项目测试，也没有触发新的 hosted run；未修改源码、workflow、task209 记录，未提交或推送。

## 状态

task209 的环境接线和测试调度通过静态复审，但 P2 backend 不兼容问题必须修复并由新的 GitHub-hosted SHA 验收后，才能将真实 relay 测试标记为通过。
