# 任务171：修复 Ornova TURN job runner.temp 调度阻断

## 背景与确定根因

任务156复审后的提交 `b50112fb01e8b8603db53e4238974e840841b1ea` 已推送到 Ornova `dev2`。GitHub run `46353821108` attempt 1 在2026-11-30T04:31:39Z立即failure，Jobs API返回0个job、无日志。对提交中的 workflow 使用 actionlint 1.7.12静态检查，准确报出 `.github/workflows/protocol-control2.yml:207-210` 的 job-level `env` 不支持 `runner` context。根因已确认：`RELAY_OUT`、`COTURN_SOURCE_DIR`、`COTURN_PREFIX`、`COTURN_BUILD_LOG` 在job级引用 `${{ runner.temp }}`，Actions于调度前拒绝整份workflow。

## 实施方案与独占范围

只在 `C:/Users/HEI/Desktop/MoFo-Remote(2)/Chenova-Ornova` 当前 `dev2` 修 `.github/workflows/protocol-control2.yml`，并更新本任务与 `control2/reports/171-ornova-turn-job-temp-env.md`。先确认目标diff与CRLF；保留已提交b50112f及其他分支内容。移除job级runner.temp表达式；在第一个初始化step的step-level `env`（runner context允许）绑定RELAY_OUT，shell读取`$RUNNER_TEMP`设置Coturn源码/安装/日志路径并写`$GITHUB_ENV`，确保同job后续所有步骤仍收到同一变量。runner temp内绝对路径不出现在源码字符串，不改变relay/gate场景、安全网络隔离、失败证据或test逻辑。

执行Windows actionlint 1.7.12预编译静态校验、PyYAML解析、workflow job DAG/path合同检查及限定 `git diff --check`；不运行本机Cargo/coturn/应用/媒体。提交并推送只允许 `dev2`，workflow push触发真正Actions；复查新SHA所有job、relay与最终gate。若真实云端出现下一失败按run log继续修复。

重要事项记录到Ornova GitHub Issue #6。任务完成报告需列根因、旧run零job证据、静态验证、提交SHA和新SHA hosted run/attempt，不得把actionlint通过说成云端通过。
