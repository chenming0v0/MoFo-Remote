# 任务193：修复 Coturn 版本探针意外启动服务器

根 C:/Users/HEI/Desktop/MoFo-Remote(2)，目标 Chenova-Ornova dev2；辰林明确授权继续、CI失败让代理修。只改 `.github/workflows/protocol-control2.yml` 的Coturn版本采集与如果同样存在于 `impl/tests/relay/run_cloud.py` 的版本探针；不要改runtime/session（task188已实现、191审查通过，主代理待提交）或其它gate语义。不提交推送、不派子代理、不联系其他代理。

真实现状：Ornova SHA `4f1fff7380c29376354f32b3aaf60368291c43ea` runs `46362132506`/`46362138323` 的Linux/Windows/Android构建测试已成功，但turn-relay job一直停在 `Build fixed coturn`（05:57开始）。源码 `.github/workflows/protocol-control2.yml:283` 使用 `turnserver -V`；主代理按固定上游commit `b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85` 查询 `src/apps/relay/mainrelay.c`，2146-2149行 `case 'V'` 设置 `TURN_VERBOSE_EXTRA` 并继续启动服务器；2471-2473行 `--version` 才打印 `TURN_SERVER_VERSION` 并 `exit(0)`。因而版本采集启动了一个长运行服务，后续9场景根本没开始，原“build未完成”是workflow状态不能说明编译仍在进行。

先读 CLOUD-ONLY、任务121/report121、现有workflow/source pin和run_cloud版本读取逻辑，编辑前写方案/核对CRLF与diff。修为正确 `--version`，给版本子进程合理有限超时（如20秒），保留退出码、tee管道pipefail、真实version输出并按现有pin要求验证，不把超时当通过。主代理将在你的报告/diff复核后提交新SHA并取消旧run，不要自行cancel/dispatch。可用纯Python临时脚本模拟外部argv/超时/错误和静态YAML检查，禁止本机运行Coturn、任何Rust/媒体/应用/构建。

必须完整搜索本仓相关workflow与relay runner其他同类版本探针是否也误用-V，修同一真实根因并列准确文件。报告 `control2/reports/193-coturn-version-probe.md` 含上游证据、修改、静态验证、hosted待验；只修现实问题。

## 实施方案（编辑源码前）

1. 只编辑 `Chenova-Ornova/.github/workflows/protocol-control2.yml` 的 `Build fixed coturn` 版本探针，以及本任务和报告；不改 `impl/src/**`、runtime/session 或 relay runner。全仓搜索确认唯一 `turnserver -V` 在该 workflow，`run_cloud.py` 没有独立版本调用，其余 workflow 未使用 Coturn。
2. 上游固定 commit `b6e53ca4c9fcdae1f4d1f6273db0dafe59cbfc85` 的 `mainrelay.c` 显示 `-V` 设置 `TURN_VERBOSE_EXTRA` 后继续流程，`--version` 打印 `TURN_SERVER_VERSION` 并退出；`ns_turn_defs.h` 将该版本定义为 `4.6.3`。复用已校验来源锁提供的 `ORNOVA_COTURN_SOURCE_VERSION`。
3. 将探针切换为 `timeout --signal=TERM --kill-after=5s 20s turnserver --version`，通过现有 `set -euo pipefail` 与 `tee` 保留超时/程序失败退出状态及原始输出；再用 `cmp` 要求输出严格等于 pin 版本加单个换行，否则构建步骤失败。现有静态来源、commit、URL 和归档 SHA 校验保持不变。
4. 修改前确认 workflow、runner、任务文件 UTF-8/LF、无 CRLF/裸 CR，目标 workflow 与 runner 无既有 diff；保存这些目标及 runtime/session 文件的 SHA-256 与换行基线，后续验证仅检查本任务 diff，确保不覆盖其他工作区更改。
5. 仅做 YAML、workflow shell、Python AST/静态合同及 diff/行尾检查；用临时 Python 模拟正确版本输出、pin 不符、非零退出和超时传播。禁止本机执行 Coturn、Rust、媒体或构建；hosted 验收待主代理合入新 SHA 后运行。

## 当前状态

版本探针已改为 `--version`，运行上限20秒并留5秒终止宽限；保留 `set -euo pipefail` 与 `tee`，输出必须逐字节匹配来源锁中的 `4.6.3`。全仓相关workflow/runner搜索只找到这一处 Coturn 版本探针；`run_cloud.py` 无独立版本读取逻辑。YAML、目标 shell 语法、runner AST、来源 pin、diff/行尾静态检查和临时假程序场景均通过。runtime/session 未改。本机未运行 Coturn、Rust、媒体或构建；新 SHA 的 hosted workflow 待主代理合入后验证。未提交、推送、取消旧 run、dispatch 或联系/派生代理。
