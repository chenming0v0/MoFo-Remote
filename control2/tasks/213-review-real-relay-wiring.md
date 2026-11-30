# 任务213：Oreach Engine hosted relay 接线独立复审

## 目标与范围

独立只读复审 task209 的 Oreach Engine hosted relay 真实服务测试接线。目标源码为：

- `Chenova-Oreach/.github/workflows/engine-control2.yml`
- `Chenova-Oreach/engine/core/tests/relay/run_cloud.py`
- `Chenova-Oreach/engine/core/tests/support/control_media.rs`

参照 `engine/core/tests/relay/control_plane.rs`、`engine/core/tests/relay/credentials.rs`、`engine/ci/control_plane_e2e.py`、`engine/core/Cargo.toml`、当前 `engine/Cargo.lock`、task209 计划/报告及 GitHub Actions run `46406135189`。

仅记录现实可复现且影响 CI、功能或安全的 P1/P2；若发现问题，给出文件/行号、证据和最小修复方向。不得编辑 Oreach 源码、workflow 或 task209 文件，不提交推送，不运行本机 Cargo、Node、服务或项目测试，不调用其他代理。

## 复审方法

1. 阅读三处精确 diff 和相关 relay 生命周期测试，核实四阶段执行顺序、测试名称和真实服务调用链。
2. 检查固定 Onexus revision 的 CLI、配置 schema 和 capabilities 是否满足 harness 的启动参数与 TURN/UDP 合同。
3. 对照 manifest 与 lock，确认 Linux/Windows 其余 core 测试 target 覆盖；检查 URL、TLS pin、场景隔离、失败诊断及证据脱敏。
4. 使用短 Python 静态合同检查、AST 解析和 `bash -n`；检查相关文件 LF/CRLF。只读检查 hosted 历史日志，不触发新运行。
5. 写入本任务与复审报告，列出 P1/P2 发现和仍需 hosted 验收的状态。

## 状态

复审完成。发现一个 P2 阻断：workflow 固定的 Onexus SHA `b5cf51fbbd1afaa7c61981bf89b448570411128f` 没有 TURN relay 支持，与 `run_cloud.py` 的 `--no-relay` 启动参数及写入的 relay 配置字段冲突，因此首个 hosted relay 场景无法启动。详细证据、影响及最小修复方向见 `control2/reports/213-review-real-relay-wiring.md`。

没有修改 Oreach 源码或 workflow。新的 hosted SHA 验收尚未发生；旧 run `46406135189` 运行的是 task209 修改前的 `1cbb1e1acf917f9a0896277d843d7349915b8313`，只能确认原始缺失环境变量故障。
