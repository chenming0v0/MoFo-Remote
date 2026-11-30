# 任务209：Oreach Engine 真实 relay 生命周期测试接线报告

日期：2026-11-30（Asia/Shanghai）
仓库：`chenming0v0/Chenova-Oreach`，分支 `dev2`
开工 HEAD：`1cbb1e1acf917f9a0896277d843d7349915b8313`

## 结论

Engine Linux job 原先先用 workspace `cargo test --all-targets` 执行 `relay_control_plane`，而提供真实 Onexus HTTPS 服务、临时证书 pin、故障代理文件和 HTTP 事件文件的 `engine/core/tests/relay/run_cloud.py` 没有接入 workflow。三个 relay 测试因此先在 `support/control_media.rs` 读取未设置的 `OREACH_TEST_URL` / `OREACH_TEST_PIN`，最终因环境变量不存在失败；后续真实 HTTPS E2E 被 GitHub Actions 的失败步骤规则跳过。

现已把 `relay_control_plane` 作为唯一单独调度的 core test target：workflow 在构建固定 Onexus 后调用真实 hosted harness，按精确测试名逐项运行三个场景。测试仍是普通 `#[test]`，没有加 `#[ignore]`，没有 `--ignored` / `--skip`，没有 mock，也没有改动期限、HTTPS、证书 pin、relay、批准、撤销或登出断言。Linux 和 Windows 的普通 Engine 测试明确运行 core 的 lib 与其他所有现存 test targets；其余 workspace 包和原有 media-client/windows-media lib 测试也保留。

## 源码调用链与真实服务材料

workflow `.github/workflows/engine-control2.yml` 固定 checkout Onexus `b5cf51fbbd1afaa7c61981bf89b448570411128f` 到 `build/onexus-control-plane`，并在 `build/onexus-control-plane` 下通过精确 Rust toolchain 构建 `onexus-server`。relay harness 收到该二进制路径及 `--backend-sha`，拒绝缺失的服务二进制，并把 backend revision 与服务二进制 SHA-256 记入结果。

`engine/core/tests/relay/run_cloud.py` 要求 `GITHUB_ACTIONS=true`、`RUNNER_ENVIRONMENT=github-hosted` 和 `ONEXUS_ISOLATED_NET=1`。它为三个场景分别创建临时 Onexus 数据目录，启动固定 revision 的真实 Onexus HTTPS 服务，并启用真实 UDP relay；等待 `/v0/health` 成功后，再创建透明 HTTPS fault proxy。URL 指向代理端口，TLS pin 从该 Onexus 实例生成的 TLS 证书 DER 内容计算。脚本为每次测试单独设置 `OREACH_TEST_URL`、`OREACH_TEST_PIN`、`OREACH_TEST_FAULT_FILE` 与 `OREACH_TEST_HTTP_EVENTS`，按 `--exact --test-threads=1` 对应名称运行，不共享场景故障状态。

三项真实场景为：

- `relay_approved_media_1400_rolls_past_candidate_window_then_revokes`
- `relay_logout_closes_retained_media_and_releases_credentials`
- `relay_one_side_renewal_cannot_extend_other_media_lease`

已有 `engine/ci/control_plane_e2e.py` 仍在其后执行独立的真实 HTTPS 注册/批准 E2E；它使用独立服务实例和环境材料，不承担 relay 生命周期测试。

## 精确改动路径

| 文件 | 改动 |
|---|---|
| `Chenova-Oreach/.github/workflows/engine-control2.yml` | 在固定 Onexus 构建之后新增 Linux hosted relay harness 步骤，显式设置 isolated-network 和 Rust toolchain 环境并传入 backend SHA。Linux/Windows 的 workspace 测试排除 `oreach-core` 后，分别显式运行 core 的 lib 与其他14个 test targets；relay target 单独执行。将 relay evidence 目录加入 always 上传的 `engine-control-plane-validation` artifact。 |
| `Chenova-Oreach/engine/core/tests/relay/run_cloud.py` | 要求 backend SHA；缺少 Onexus binary 时写入失败 `results.json` 并退出。结果记录 backend SHA、当前场景、失败类型与失败信息；每场景保存 Onexus 服务日志、Rust 测试日志和真实服务事件记录。Relay 测试由精确名称正常执行。 |
| `Chenova-Oreach/engine/core/tests/support/control_media.rs` | 增加必需环境变量读取 helper；URL、PIN、fault-file、HTTP-events 缺失或为空时提供明确的 hosted harness 指引。 |
| `control2/tasks/209-oreach-real-relay-test-wiring.md` | 保存实施计划、开工根因、调用链、边界及当前状态。 |
| `control2/reports/209-oreach-real-relay-test-wiring.md` | 保存本报告。 |

`engine/core/tests/relay/control_plane.rs` 的三个测试函数和全部断言未改；`engine/core/Cargo.toml`、Onexus、其他 Engine suites、preview、root delivery、根 TODO/STATE 未改。工作树其他并行更改保持原样。

## 验证结果

- 纯 Python 静态 fixture **通过**：检查 workflow 调用顺序和固定 backend SHA、真实 URL/PIN/fault/event 环境接线、三项测试名、结果/日志证据，以及 Linux/Windows 对 core test targets 的覆盖集合。
- target 完整性核对 **通过**：当前 `engine/core/tests/` 根目录有11个自动发现 integration-test targets，`engine/core/Cargo.toml` 另声明4个 targets。两平台普通命令运行 core lib 和14个非-relay targets；唯一分离的 `relay_control_plane` 由专用 harness 运行。
- Python AST、GitHub Actions YAML 解析、Linux/Windows run block 的 `bash -n` **通过**。
- 对三个 Oreach 源码修改路径运行 `git diff --check` **通过**。源码与 task 文档均为纯 LF，CRLF 数为0。
- 本机没有运行 Cargo、项目构建、Gradle、Node、应用、Sunshine/Moonlight、驱动或模拟器。GitHub hosted Actions 也未运行；没有提交或推送。因此三项真实服务测试的运行结果仍待新 SHA hosted 验收，不能把静态接线 fixture 记作服务端测试通过。

## 新 SHA hosted 验收要求

父代理将本任务纳入 Oreach `dev2` 新 SHA 后，需要以该精确 SHA 验收 `.github/workflows/engine-control2.yml`：

1. Linux `Real HTTPS and UDP relay lifecycle` 成功；`relay-control-plane-evidence/results.json` 的 `result` 为 `passed`，三个场景各自均为 `passed`，`backend_sha` 为固定的 `b5cf51fbbd1afaa7c61981bf89b448570411128f`，并保留每例 `onexus.log`、`test.log` 和事件记录。
2. Linux `Real UDP lifecycle and HTTPS integration` 与随后 `Real HTTPS registration and approved peer connection` 成功。
3. `engine-control-plane-validation` artifact 同时包含 `relay-control-plane-evidence/` 和现有 `control-plane49-evidence/`；失败时也应由 `if: always()` 上传可用的 relay 诊断材料。
4. Windows `Windows real UDP and HTTPS tests` 成功，core 的14个普通 integration targets 与 lib 均按现有流程运行。三项需要 per-case 隔离 Onexus 实例的 relay 测试在 Linux hosted harness 中运行一次。

当前没有新 SHA hosted 结果；如任一 relay case 失败，先以该 artifact 的 `results.json`、Onexus 日志、测试日志和 HTTP 事件记录定位真实服务/协议问题，再针对实测原因修复。
