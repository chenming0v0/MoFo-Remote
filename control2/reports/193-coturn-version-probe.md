# 任务193：修复 Coturn 版本探针意外启动服务器

## 结果

Ornova 的 `Build fixed coturn` 步骤已从 `turnserver -V` 改为有界的 `turnserver --version` 探针，并将实际输出严格校验为来源 pin 的版本。修复只涉及 `Chenova-Ornova/.github/workflows/protocol-control2.yml` 的版本采集；relay runner 本身没有版本探针，无需修改。

## 上游依据

固定上游 commit `b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85` 的 [mainrelay.c](https://github.com/coturn/coturn/blob/b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85/src/apps/relay/mainrelay.c#L2146-L2149) 中，`case 'V'` 仅将 verbose 级别设为 `TURN_VERBOSE_EXTRA` 并继续执行；同文件的 [`--version` 分支](https://github.com/coturn/coturn/blob/b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85/src/apps/relay/mainrelay.c#L2471-L2473) 打印 `TURN_SERVER_VERSION` 后调用 `exit(0)`。固定源码的 [`ns_turn_defs.h`](https://github.com/coturn/coturn/blob/b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85/src/ns_turn_defs.h#L34) 将其定义为 `4.6.3`。

仓库搜索确认唯一 Coturn 版本命令位于 `Chenova-Ornova/.github/workflows/protocol-control2.yml`。`Chenova-Ornova/impl/tests/relay/run_cloud.py` 只启动服务二进制运行 relay 场景，并记录二进制 SHA-256，没有独立的版本探针；其余已检索 workflow 没有调用 Coturn 版本命令。

## 修改行为

`Build fixed coturn` 保持现有 `set -euo pipefail` 和 `tee`，执行：

```bash
timeout --signal=TERM --kill-after=5s 20s \
  "$COTURN_PREFIX/bin/turnserver" --version 2>&1 \
  | tee "$RELAY_OUT/coturn-version.txt"
printf '%s\n' "$ORNOVA_COTURN_SOURCE_VERSION" | cmp - "$RELAY_OUT/coturn-version.txt"
```

版本子进程运行20秒仍未退出时发送 `TERM`，再给5秒终止宽限后由 `timeout` 强制结束；在 `pipefail` 下超时或程序非零退出会失败。下一行把探针输出与前一步从已校验来源锁载入的 `ORNOVA_COTURN_SOURCE_VERSION` 做精确字节比较，只有版本号加单个换行与 pin 一致才继续。来源锁中的版本、commit、URL、归档 SHA 校验均保持原样。

## 验证

- PyYAML 成功解析 workflow；抽取的 `Build fixed coturn` shell 通过 `bash -n`；`run_cloud.py` 通过 Python AST 解析。
- 静态检查确认探针为 `--version`、超时为20秒并配置5秒终止宽限、管道保留 `tee` 和 pin 比较，Coturn pin 与版本 `4.6.3`、commit、URL、归档 SHA 相符。
- 临时假程序覆盖四种结果：正确 pin 返回0；版本不符由 `cmp` 返回失败；模拟探针退出码23仍返回23；模拟无响应在缩短的测试时限后由 `timeout` 返回124。四种情况的 argv 均确认是 `--version`。测试未运行 Coturn 二进制。
- 相关 workflow/runner 搜索只发现修改后的单一 Coturn 版本探针。`git diff --check`、UTF-8/LF 检查通过；`impl/src/transport/runtime.rs` 与 `impl/src/transport/session.rs` 的 SHA-256 与修改前基线一致。

## Hosted 验收

按 task193 的限制，本机没有运行 Coturn、Rust、媒体或构建，也没有取消旧 run 或 dispatch 新 workflow。主代理复核并将变更合入 Ornova `dev2` 新 SHA 后，再运行 `protocol-control2.yml`；验收应确认 `Build fixed coturn` 快速记录精确版本，并让后续九个 relay 场景实际开始及最终 gate 验证证据包。
