# 任务171：Ornova TURN job 临时目录表达式修复

## 根因与影响

Ornova `dev2` 提交 `b50112fb01e8b8603db53e4238974e840841b1ea` 的 GitHub Actions run `46353821108`、attempt 1，在启动后立即失败。REST Jobs API 返回 `total_count=0`，check suite 为0个 check run，日志不存在。GitHub CLI显示 “This run likely failed because of a workflow file issue.”

使用 actionlint 1.7.12 对固定 SHA 上的 `.github/workflows/protocol-control2.yml` 检查，唯一诊断为207–210行 job级 `env` 使用了不可用的 `runner` context：`runner.temp` 只可在允许该context的 step 层使用。故失败发生于 Actions runner 调度前，尚未运行 branch-policy、cargo build、Coturn或任何验收gate。

## 修复

移除 `turn-relay` job级临时目录环境变量。初始化证据的第一步在step级 `env` 读取 `runner.temp`，然后将 `RELAY_OUT`、`COTURN_SOURCE_DIR`、`COTURN_PREFIX`、`COTURN_BUILD_LOG` 四项完整路径以GITHUB_ENV多行格式写给同job后续步骤。初始化步骤启用 `set -euo pipefail`，任一导出失败立即令job失败。没有改变job DAG、Coturn来源锁、九个relay场景、网络namespace、证据生成/脱敏或最终gate合同。

## 静态验证

- actionlint 1.7.12：workflow全文件检查通过。
- PyYAML 6.0.3：workflow解析成功，7个job与结构完整。
- 结构回归断言确认 `turn-relay` 无job级 `env`、runner.temp只在step-level env出现、GITHUB_ENV导出四个路径且printf包含四个真正换行转义。
- 限定 workflow `git diff --check` 通过；目标文件为UTF-8/LF，修复未引入CRLF。
- 未在本机运行Cargo、Rust、Coturn、项目程序、媒体或设备测试。

## Hosted 状态

本报告编写时修复仍在 `dev2` 工作区，尚未形成新SHA。actionlint/PyYAML仅验证静态合同，不代表Hosted CI通过。后续记录提交SHA、Actions run ID/attempt、全部job与TURN artifact最终gate结果。

## Hosted run复核（2026-11-30）

修复提交 `fd3e7c0cb80da3a6e18f925e1381e0b0415e1d11` 已触发 run [46355386429](https://github.com/chenming0v0/Chenova-Ornova/actions/runs/46355386429)，attempt 1。现有job证明workflow已成功调度：`branch-policy`、`lock`、`source` 均 success。Linux格式/Python步骤失败于唯一一处 `impl/src/transport/relay/queue.rs:384` rustfmt差异；该 job后续Tests未运行，`build` 与 `turn-relay` 因依赖跳过，最终gate失败。任务172受命按该云端日志只修这一处，并由新SHA重新执行完整hosted验收。该结果证实任务171已解决“零jobs workflow无效”问题，但整个Ornova gate仍未通过。
