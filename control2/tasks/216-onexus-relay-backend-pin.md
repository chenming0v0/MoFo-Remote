# 任务216：固定并核验兼容的 Onexus relay backend

## 目标与范围

修复任务213独立复审发现的 P2：Oreach hosted relay harness 固定的 Onexus `b5cf51fbbd1afaa7c61981bf89b448570411128f` 不含 TURN relay，导致初始化参数、配置 schema 和能力声明均不兼容。

唯一候选固定 revision 为 Onexus `dev2` 已验收提交 `b0b229f64d360caca8b4d9ba2a233d327985440a`。该 revision 的 Onexus hosted Rust/relay 证据为 Actions runs `46409486478` 和 `46409494908`；它们支持选定后端 revision 的构建及后端自身测试，不代替 Oreach 新 SHA 上三项真实 relay 生命周期测试的 hosted 验收。

允许改动仅限：

- `Chenova-Oreach/.github/workflows/engine-control2.yml`
- `Chenova-Oreach/engine/core/tests/relay/run_cloud.py`
- `Chenova-Oreach/engine/core/tests/relay/test_run_cloud.py`（本任务新增静态合同 fixture）
- `control2/tasks/216-onexus-relay-backend-pin.md`
- `control2/reports/216-onexus-relay-backend-pin.md`

保留 Oreach 工作树内其他并行修改与暂存状态。不得修改生产引擎代码、其它 workflow、支持模块、任务213/209及交付审查记录、根仓 TODO/STATE 或 Onexus 仓库；不提交、不推送、不触发 dispatch、不调用子代理。

## 已核实的 Onexus 合同

- `server/src/cli.rs` 的 `init` 接受 `--relay-ip`；没有 `--no-relay` 时使用 `RelayConfig::new(ip)` 启用 TURN。
- `RelayConfig` 结构为 `enabled`、`bind`、`public_ip`、`min_port`、`max_port`、`bytes_per_second`、`packets_per_second`；严格拒绝未知字段。默认值为启用、`0.0.0.0:3478`、49152–49279、每秒4,000,000字节和8,000包。
- Onexus 的 `Config` 同样使用 `deny_unknown_fields`，顶层有可选 `relay`；不应再手工拼接 relay JSON。
- `init` 不传 TLS 文件时，根据 HTTPS URL 主机生成自签证书。`/v0/capabilities` 返回 `features.relay`，值取自已加载的 relay 配置。

## 实施与验证

1. workflow checkout 与 relay / HTTPS E2E 的 `--backend-sha` 参数统一固定到同一完整40位 revision。
2. 使用该版本支持的 `--relay-ip` 初始化真实 relay，移除手工改写配置；health 成功后请求真实 `/v0/capabilities`，只有严格的 `features.relay=true` 才允许继续。
3. 新增纯 Python 标准库合同 fixture，核对 workflow SHA、CLI 选项、严格 relay schema、TLS 默认和能力正反断言，并保留三个普通 relay 测试及 TLS pin 流程。
4. 检查 LF/CRLF、Python AST、workflow YAML 与命令块、合同 fixture、`git diff --check` 和精确改动路径。不得运行 Cargo、项目服务或产品测试。
5. 由新 Oreach SHA 的 GitHub-hosted job 实测构建及三个真实 HTTPS/UDP relay 场景；在该结果出现前，relay hosted 验收保持待完成。

## 状态

实现与静态验证完成，源码合同 fixture、YAML、27个 Bash 命令块、换行和差异检查均通过。新的 Oreach SHA 尚未进入 hosted Actions；三个真实 relay 场景仍待新 SHA 云端验收。详见 `control2/reports/216-onexus-relay-backend-pin.md`。
