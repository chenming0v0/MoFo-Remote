# 任务155：虚拟显示真实设备 hosted runner 签名策略接手

## 背景与证据

旧 workflow run `46294309255` 默认跳过 `device` job。本轮为已提交 Oreach SHA `7e098535ca24a7b35610494f42b936c0c611a193` 实际 dispatch `device_test=true`：Windows 2022 run `46342727765` 中 helper 构建、driver重建、官方 CAT/DLL Authenticode 和 INF/DLL catalog membership 全部成功；device job 在 `install-test.ps1` 的 boot-policy preflight 因 runner 输出 `testsigning Yes` 失败，驱动安装根本未开始。设备 artifact 位于根外 `.local/control2-ci/vdd77-46342727765/`。

同一旧 SHA 上 Windows 2025 dispatch `46343500409` 已完成：helper、driver 成功；device 在 `install-test.ps1` 的 boot-policy preflight 因 runner 输出 `testsigning Yes` 失败，安装未开始；acceptance 保持失败。该 run 的 boot policy、设备证据与 acceptance artifact 均已检查。两次 run 的官方签名包均通过 Authenticode 与 INF/DLL CAT membership 核验；当前设备实测阻断是 hosted runner 开启测试签名策略，不是缺少签名资产。

## 工作根、阅读和独占范围

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach `dev2`。读取上述两次 Actions 的 run/job/artifacts、任务/报告84/148/150、`virtual-display-control2.yml`、`ci/install-test.ps1`、`ci/acceptance.py`、`ci/cloud.ps1`、`README.md` 与签名策略说明。允许修改 `Chenova-Oreach/.github/workflows/virtual-display-control2.yml`、`Chenova-Oreach/virtual-display/ci/**`、`Chenova-Oreach/virtual-display/README.md` 和签名/云端 runner 说明，以及本任务/报告155。不得改 Windows FFI 产品代码、其他workflow、其他仓/任务或代理范围；不要提交、推送、派生或联系其他代理。

## 实施计划

1. 先核验 Windows 2025 run `46343500409` 是否全流程完成，确认 headSHA、device job 真正启动、boot policy 原文、是否安装/恢复，并读取其失败 artifact；在任务中记录方案后动代码。
2. 保持禁止 test signing/nointegritychecks 的检查。**不得**修改 runner boot policy、开启测试模式、安装测试根证书、跳过官方签名/CAT校验、将“签名验证通过”冒充“已安装”或让 acceptance 在 device 失败/跳过时成功。
3. 若 Windows 2025 runner满足信任策略且设备链成功：将工作流默认/受支持image准确设到该runner（只有在确实有效时），确保 `device_test=true` 的旧 SHA及新SHA都在最终 gate保留绑定的原始设备证据。若仍测试签名：根据官方镜像/公开 GitHub-hosted runner合同调查是否存在不启用test-signing的合规Windows设备runner；只用GitHub/用户现有环境可验证的事实。没有可用合规runner时保留fail-closed，报告硬阻断与已有签名资产状态，继续其它可行修复。
4. 若runner策略合规但安装/设备测试继续失败，沿实际失败日志修复流程/解析/设备状态根因，保留完整 `if: always()` 原始 evidence 与去除无关敏感数据的摘要；禁止改产品验收断言使之误绿。添加纯文件fixture以覆盖实际修复。
5. 保持官方驱动的实际SHA、Windows Authenticode、CAT/INF/DLL成员核验、run/SHA/attempt绑定、实际两个不同桌面像素 nonce、五种生命周期场景和 package removal 清理合同。生产再分发许可对应性仍按原source manifest要求保持关闭，不因测试成功而启用。
6. 只运行 Python/Bash/YAML/JSON/PowerShell文本静态审计和纯文件fixture；不得在本机安装/启动任何驱动或App，不运行Windows UI、Sunshine/Moonlight/媒体/虚拟显示 helper、Cargo/Gradle或项目测试。必要的真实设备复测只能再 dispatch GitHub-hosted cloud runner并明确记录SHA；先读完 run `46343500409` 结果后再决定是否有意义再次 dispatch。

## 本轮执行方案（2026-11-30，编辑前）

1. 读取 Windows 2022 run `46342727765` 与 Windows 2025 run `46343500409` 的 run/job 元数据、设备预检原文和同 run/attempt/SHA 的原始 artifact；分别核对签名/目录成员校验、实际安装阶段及 acceptance。
2. 对照 GitHub 官方 runner image 源码与当前仓库可用 runner 资源，确认是否存在不启用 test signing 的合规 Windows hosted 设备 runner。
3. 若两个公开 Windows image 均启用 test signing 且当前仓库没有其它可用合规 runner，保持安装前拒绝策略，不改 workflow/CI/签名门槛；只写本任务与报告155，明确记录硬阻断和 artifact 身份。
4. 仅做 Python/JSON/YAML/文本及 artifact hash 静态核验；不 dispatch 新 run、不运行本机设备/驱动/App/media 流程，也不提交或推送。

## 务实原则

只修真实runner启动策略差异、设备安装链或能复现的流程失败；不允许降低Windows签名和回收要求换绿。若公共GitHub-hosted系统策略使安装无法运行，明确报告具体事实，不伪造通过，不要求辰林操作本机。

## 最终报告

写 `control2/reports/155-virtual-display-hosted-runner-policy.md`：列两次run SHA/attempt、各job/安装阶段、签名验证与设备证据实际状态、实现修复或 runner hard blocker、静态命令与输出、是否需新 SHA hosted复测。保留其他工作树和staged差异。
