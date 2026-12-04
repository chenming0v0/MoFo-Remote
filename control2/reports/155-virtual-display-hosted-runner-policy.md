# 任务155：虚拟显示 hosted runner 签名策略接手报告

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach `dev2`。

## 结论

Windows Server 2022 与 Windows Server 2025 两次真实 GitHub-hosted 设备验收均在安装前因启动配置 `testsigning Yes` 被现有策略拒绝。两次 run 的 helper 与 driver 构建、固定官方包 Authenticode 和 CAT 成员核验均成功；因此本次真实设备阻断是 runner 启用了测试签名模式，不能描述为官方签名资产验证失败，也没有发生驱动安装或设备验收。

官方 `actions/runner-images` 的 Windows 2022 与 2025 Packer 模板都显式执行 `bcdedit.exe /set TESTSIGNING ON`。当前仓库属于个人账号 `chenming0v0`，GitHub Actions runner API 返回 `total_count=0`；GitHub 文档说明自定义镜像仅可配合组织/企业的大型 runner，且大型 runner 只面向 GitHub Team 或 Enterprise Cloud 组织/企业。当前仓库没有可用的合规 Windows runner 路径。保持启动策略 fail-closed；本轮没有改 workflow、CI 或签名门槛，也没有再次 dispatch。

## 两次真实 hosted run

两次都是 `workflow_dispatch`、分支 `dev2`、Oreach 已提交 SHA `7e098535ca24a7b35610494f42b936c0c611a193`、attempt `1`。设备镜像选择及结果如下：

| Run | Runner image / OS | Jobs | 结论 |
|---|---|---|---|
| [46342727765](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46342727765) | `win22` / Windows Server 2022 Datacenter，build `20348`，image `20261123.376.1` | helper `141597909617` success；driver `141597909392` success；device `141598188764` failure；acceptance `141598312177` failure | `device_test=true` 已运行；`cloud_preflight` 拒绝，安装未开始 |
| [46343500409](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46343500409) | `win25-vs2026` / Windows Server 2025 Datacenter，build `26100`，image `20261123.321.1` | helper `141600372831` success；driver `141600372584` success；device `141600673193` failure；acceptance `141600775738` failure | `device_test=true` 已运行；`cloud_preflight` 拒绝，安装未开始 |

两台 runner 都记录为 GitHub-hosted Windows X64、session 2、interactive、administrator；Secure Boot 查询值为 `false`。对应 `boot-policy.log` 均原样包含 `testsigning Yes`。`install-test.ps1` 第21行按既有门槛抛出“禁止放宽签名策略。”；`install-status.json` 对两次 run 均记录 `stage=cloud_preflight`、`install=not_started`、`cleanup=not_needed`、`production_installable=false`。PnP 列表只有 Microsoft Hyper-V Video，日志没有本组件 `MttVDD` / `OreachVdd77` 安装记录。没有 `pnputil` 安装、helper 绑定、双屏像素、拓扑恢复或 OEM INF 清理证据。两份 `acceptance.json` 都是 `accepted=false`，设备 job 失败保持整体失败。

## 签名与构建证据

两个 driver artifact 的 `driver-build-status.json` 均为 `state=passed`。`windows-package-verification.json` 均记录 `signature_and_catalog_verified`，`production_installable=false`、`installation=not_tested`；固定 CAT 与 `MttVDD.dll` 的 Windows Authenticode 状态都是 `Valid`，签名证书 SHA-256 为 `69dfd3e1cbd49f039463edfe4c0d876c1dc7fdcd3aef08700a41355dc6c15fdb`，INF 与 DLL 的 CAT 成员检查均通过。`/kp` 返回码为 1，但该结果在已核实的 UMDF/IddCx 包策略中是非适用的内核策略诊断，不是本次 device job 的失败点。

helper 和 driver 原始证据中的 `run.json`、设备证据中的 `cloud-device.json` 与 `install-status.json` 都绑定各自 run ID、SHA 和 attempt；`helper-build-status.json` 与 `driver-build-status.json` 记录 run ID/SHA，artifact 名称和 Actions run attempt 对应到 `-1`。设备 artifact 的 `asset-hashes.json` 对每个原始证据文件提供 SHA-256；acceptance artifact 由 Actions 上传到对应 run/attempt，run 元数据提供相同 SHA。每个 run 都以真实失败结果保留，未把签名检查通过写成驱动已安装。

## Runner 能力核查

`actions/runner-images` 官方仓库在提交 [`1ede08b87c78b9a8871f4761a20f9b5fd94796c4`](https://github.com/actions/runner-images/commit/1ede08b87c78b9a8871f4761a20f9b5fd94796c4) 的 Windows 2022 与 Windows 2025 模板第57行都配置 `bcdedit.exe /set TESTSIGNING ON`：

- [Windows 2022 image template](https://github.com/actions/runner-images/blob/1ede08b87c78b9a8871f4761a20f9b5fd94796c4/images/windows/templates/build.windows-2022.pkr.hcl#L57)
- [Windows 2025 image template](https://github.com/actions/runner-images/blob/1ede08b87c78b9a8871f4761a20f9b5fd94796c4/images/windows/templates/build.windows-2025.pkr.hcl#L57)

GitHub 官方[大型 runner 文档](https://docs.github.com/en/actions/using-github-hosted-runners/about-larger-runners/about-larger-runners)说明自定义镜像通过大型 runner 提供，且大型 runner 仅对使用 Team 或 Enterprise Cloud 的组织/企业开放。本仓库 API 返回 owner type `User`、公开仓库、可用 repository runner 数量为 0；现有账号/仓库没有已配置的自定义 Windows image runner 或其他 runner 可供本次验收选择。

## Artifact 保全与静态核验

GitHub API 返回的八个 artifact 均 `expired=false`；原始解包内容已保留在父仓 `.local/control2-ci/vdd77-<run-id>/`，本轮未改写或删除。

| Run | Artifact 名称 / ID / 大小（bytes） |
|---|---|
| `46342727765`, attempt `1` | `vdd77-helper-46342727765-1` / `15343180703` / `755025`；`vdd77-driver-46342727765-1` / `15342727508` / `767584`；`vdd77-device-46342727765-1` / `15343035584` / `104215`；`vdd77-acceptance-46342727765-1` / `15342234367` / `302` |
| `46343500409`, attempt `1` | `vdd77-helper-46343500409-1` / `15343501159` / `755022`；`vdd77-driver-46343500409-1` / `15343426016` / `767590`；`vdd77-device-46343500409-1` / `15343112514` / `28855`；`vdd77-acceptance-46343500409-1` / `15342857754` / `302` |

Python 纯文件核验读取两次 run 的 `asset-hashes.json`：每次 helper 29 项、driver 41 项、device 15 项，共 170 个文件哈希检查；缺失 0、摘要不匹配 0。所有嵌入的 run/SHA/attempt 均与 Actions run 元数据一致。`rg` 检查设备 PnP 与 SetupAPI 原始记录，没有 `MttVDD` 或 `OreachVdd77` 安装命中。Oreach workflow/CI/README/signing policy 的 scoped `git diff --check` 通过且没有本轮代码差异；任务与报告文本的 LF、UTF-8、末尾换行及尾随空白已静态核验。

复核命令与结果：

- `gh run view <run-id> --repo chenming0v0/Chenova-Oreach --json ...`：两次 run 均 `completed/failure`、attempt `1`、SHA 一致；helper/driver 成功，device/acceptance 失败。
- `gh api repos/chenming0v0/Chenova-Oreach/actions/runs/<run-id>/artifacts`：每次返回 helper、driver、device、acceptance 四个 artifact，均未过期；名称、ID 和大小见上表。
- Python 只读核验逐项读取 `asset-hashes.json` 并计算 SHA-256：两个 run 都是 helper `29/29`、driver `41/41`、device `15/15` 匹配，缺失 `0`、不匹配 `0`。
- `rg -in 'MttVDD|OreachVdd77' <device-artifact>/setupapi.dev.log <device-artifact>/pnp-devices.json`：两次均无命中。
- `git -C Chenova-Oreach diff --check -- .github/workflows/virtual-display-control2.yml virtual-display/ci virtual-display/README.md virtual-display/docs`：退出码 `0`；本轮没有这些源码路径的差异。

本轮仅读取 GitHub Actions/API 与原始 artifact，写 task155 和本报告。未启动本机设备、驱动、应用、媒体、Sunshine、Moonlight 或 helper；未运行项目测试、构建、Cargo/Gradle；未更改 workflow/源码、提交、推送、dispatch 或联系/派生代理。

## 后续放行条件

当前真实 hosted device gate 保持阻断。只有出现满足签名策略的 Windows hosted runner（例如可用且合规的组织/企业自定义镜像环境），才有意义在明确 SHA 上重新 dispatch `device_test=true`。后续每个真实设备 run 必须记录 run ID、完整 SHA、attempt、runner image、启动策略原文与未过期的 helper/driver/device/acceptance artifact；验收需在同一次运行证明实际安装、设备绑定、两屏 nonce 像素、五种生命周期场景、拓扑恢复和本次 OEM INF 清理。正式再分发门槛仍为 `production_installable=false`。
