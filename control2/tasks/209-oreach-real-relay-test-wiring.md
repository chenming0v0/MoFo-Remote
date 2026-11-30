# 任务209：Oreach Engine 真实 relay 生命周期测试接线

## 目标与边界

修复 Oreach `dev2` Engine hosted workflow 中三项 relay 生命周期集成测试在 Onexus 服务和 `OREACH_TEST_URL` / `OREACH_TEST_PIN` 可用前就被裸 `cargo test --all-targets` 执行的问题。让三项测试由现有真实服务 harness 在 GitHub-hosted Linux job 上逐项执行，并保留真实 HTTPS、证书 pin、注册/批准、QUIC relay、期限、注销及撤销断言。

仅改动 Engine CI/test harness 及本任务的两个记录文件。明确源码变更候选路径：

- `Chenova-Oreach/.github/workflows/engine-control2.yml`
- `Chenova-Oreach/engine/core/tests/relay/run_cloud.py`
- `Chenova-Oreach/engine/core/tests/support/control_media.rs`

记录文件：`control2/tasks/209-oreach-real-relay-test-wiring.md`、`control2/reports/209-oreach-real-relay-test-wiring.md`。不改 Onexus、preview、root delivery、其他 relay/transport suites、根 TODO/STATE；不提交或推送，不调用子代理。仅做静态检查和纯 Python harness/文件 fixture；所有 Cargo 构建与测试由 GitHub Actions 执行。

## 方案

1. 从当前 `dev2` 源码和 workflow 确认 Engine test 调用顺序、relay harness 的真实服务启动与临时验证材料来源，并记录精确路径和实际根因。
2. 不给 relay 测试加 `#[ignore]`，也不用 `--ignored` 或 `--skip`。workspace 全量测试排除 `oreach-core` 包后，Linux/Windows workflow 显式运行 `oreach-core` 的 lib、Cargo manifest 声明的三个非-relay test targets，以及 `tests/` 根目录自动发现的其他 integration-test targets；只有 `relay_control_plane` 目标由独立 harness 接管。workflow 在固定 Onexus revision 编译完成后调用 `engine/core/tests/relay/run_cloud.py`。该脚本为每个场景独立启动真实 Onexus HTTPS/UDP 服务和透明 TLS 故障代理，从该实例证书派生 URL/pin，逐项串行按名称运行三个普通测试，并保存日志。
3. 保持其他 Engine packages 测试、固定 HTTPS control-plane E2E、Clippy 和构建步骤；在 always 上传步骤中保存 relay harness 的结果、场景日志及构建日志。缺少固定 Onexus binary、URL、pin、故障文件或 HTTP 事件配置时给出可诊断错误。
4. 对修改前后相关文件做 CRLF 检查；修改后运行 `git diff --check`、Python 语法编译或纯 Python fixture（不导入/运行项目产品），审查精确 diff。不得在本机调用 Cargo。
5. 报告新 SHA 必须通过的 hosted Engine Linux 步骤与产物要求。此任务不推送，所以不把 hosted 验收标成已完成。

## 已核对源码与调用链

- `.github/workflows/engine-control2.yml` 在 Linux job 先 checkout 固定 Onexus `b5cf51fbbd1afaa7c61981bf89b448570411128f`，用 `cargo +1.100.1 build --locked --release -p onexus-server` 构建；随后原顺序先执行 workspace `--all-targets` 测试，再调用 `engine/ci/control_plane_e2e.py`。原 workflow 没调用 relay harness。
- `engine/core/Cargo.toml` 声明 `relay_control_plane` 为独立 integration-test target；`engine/core/tests/relay/control_plane.rs` 的三项测试通过 `Pair::new()`/`establish()` 执行真实注册、申请、host 批准、QUIC relay、会话续期/撤销与登出行为。除此之外，manifest 声明 `media_manager_lifecycle`、`media_manager_pairing`、`tailnet_media_transport` targets；Cargo 自动发现 `engine/core/tests/` 根目录的11个 `.rs` integration-test targets。workflow 明列这些其他目标，并将唯一需要 per-case 服务隔离的 `relay_control_plane` 分出。
- 开工版 `engine/core/tests/support/control_media.rs:19` 的 `source()` 对 `OREACH_TEST_URL` 与 `OREACH_TEST_PIN` 直接 unwrap；本任务改为明确报告缺失或空变量。URL/pin 实际由 `engine/core/tests/relay/run_cloud.py` 在每个场景启动固定 Onexus 后，从 TLS 证书生成；同脚本还创建 `OREACH_TEST_FAULT_FILE` 与 `OREACH_TEST_HTTP_EVENTS`，并给测试子进程设置环境变量。
- `run_cloud.py` 仅允许 GitHub hosted isolated network，在每个用例内启动 Onexus HTTPS/UDP、健康探测和透明 HTTPS fault proxy，串行运行三项 relay 测试，并为子进程设置临时 URL、证书 pin、故障策略与事件日志路径。原 workflow 未调用它。
- 现有 `engine/ci/control_plane_e2e.py` 有自己的固定 Onexus 后端实例和 HTTPS 验证材料，负责另一组真实注册/批准连接验收；它不负责这三项 relay 生命周期场景。
- 任务开工时 HEAD 为 `1cbb1e1acf917f9a0896277d843d7349915b8313`，分支为 `dev2`。工作树另有大量并行 dirty 文件；以上三个源码路径当时均未显示为已修改，本任务只改动这些目标路径，不触碰其余 dirty 内容。

## 修改前换行基线

截至开工检查，三个候选源码文件以及只读核对的 `engine/core/tests/relay/control_plane.rs`、`engine/core/Cargo.toml` 和 `engine/ci/control_plane_e2e.py` 均为纯 LF：CRLF 数为 0，无 CRLF 混用。后续报告记录编辑后结果。

## 状态

实现与静态复核已完成；hosted Actions 尚未运行，且本任务禁止提交/推送。确切 diff、验证及新 SHA hosted 验收要求见 `control2/reports/209-oreach-real-relay-test-wiring.md`。
