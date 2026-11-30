# 任务223：Windows 虚拟显示 GitHub 云端设备路径复核

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；Oreach 分支 `dev2`。结论范围限于本次可核实的 GitHub Actions、仓库 runner 与账号可见 Codespaces 资源。

## 结论

**当前没有可用且符合签名策略的 GitHub-hosted Windows 真实设备验收路径。** 标准 GitHub-hosted Windows 2022/2025 镜像在真实设备 dispatch 中都以 `testsigning Yes` 启动，现有安装预检会按要求拒绝安装。当前 Oreach 和根仓均没有自托管 runner，`chenming0v0` 是个人账号且可见 Codespaces 数量为 0；因此本次可见 GitHub 资源中没有可替换的正常签名模式 Windows 设备 runner。更换这两个标准镜像或在标准 runner 中套 Windows VM，均没有符合要求的现实路径证据。

run `46422074899` 证明了 helper 与 driver 的云端构建及签名/CAT 核验成功；它没有尝试设备安装。该 PR run 中 `inputs.device_test` 为空，`device` job 被 workflow 条件跳过，acceptance 按合同以 `accepted=false` 拒绝了 build-only 结果。这项拒绝是正确的，不能作为设备测试失败或设备验收通过来记账。

## 指定 Run 证据

[GitHub Actions run 46422074899](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46422074899) 的只读元数据：workflow `Virtual display control2`，事件 `pull_request`，head branch `dev2`，head SHA `c68a6cd7553de81ab27f1aaaa659a19b7d1fae56`，attempt `1`，状态 `completed/failure`。开始于 `2026-11-30 12:47:50 UTC`，结束于 `12:48:55 UTC`。

| Job | GitHub 结果 | 实际含义 |
|---|---|---|
| `helper` | success | 固定来源准备、原生 helper 与桌面像素 fixture 构建、封存和上传均成功。 |
| `driver` | success | 上游 driver 重建和原官方包签名/CAT核验步骤成功。job 日志中的 Authenticode 工具输出显示官方 `MttVDD.dll` 验证成功、0 warnings、0 errors。 |
| `device` | skipped | Job 没有 steps；workflow 此 run 不是 `workflow_dispatch`，且设备测试输入未设置。 |
| `acceptance` | failure | 原始日志环境摘要为 `HELPER=success`、`DRIVER=success`、`DEVICE=skipped`、`REQUESTED=`；脚本输出 `accepted=false`、`production_installable=false`、`error=build-only or failed/missing device job`。 |

实际 acceptance artifact `vdd77-acceptance-46422074899-1`（ID `15380210660`，300 bytes，未过期）内容与日志一致。`gh run view --log --job 141859974785` 显示证据下载步骤被跳过，`Require actual device evidence for acceptance` 于 `12:48:52 UTC` 以 exit code 1 退出。artifact 列表中本次只有 helper、driver、acceptance 三项，没有 device artifact。可直接查看 [acceptance job](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46422074899/job/141859974785)、[helper job](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46422074899/job/141859508236) 和 [driver job](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46422074899/job/141859508864)。本次日志审阅未读取或输出 secret 值。

## 源码与 Evidence Contract

当前已提交 Oreach HEAD 为 `c68a6cd7553de81ab27f1aaaa659a19b7d1fae56`。相关源文件在此次根仓工作树中没有未提交改动。

- `Chenova-Oreach/.github/workflows/virtual-display-control2.yml:9-19`：设备测试仅由 `workflow_dispatch` 的 `device_test` 输入启用，默认 `false`；镜像选项只有 `windows-2025` 和 `windows-2022`。
- `Chenova-Oreach/.github/workflows/virtual-display-control2.yml:26-84`：helper 与 driver 在标准 `windows-2022` 构建；driver 步骤包括官方签名、CAT 与成员验证。构建/签名成功只表示对应构建和包审计步骤通过。
- `Chenova-Oreach/.github/workflows/virtual-display-control2.yml:85-119`：真实设备 job 条件为 `inputs.device_test`，runner 来自上述输入镜像；只有该 job 成功后 acceptance 才下载设备证据。
- `Chenova-Oreach/virtual-display/ci/cloud.ps1:4-16`：设备检查要求 `RUNNER_ENVIRONMENT=github-hosted`、Windows x64、管理员权限和交互桌面；不能由普通自托管 runner 或无桌面 runner 替代。
- `Chenova-Oreach/virtual-display/ci/install-test.ps1:17-21`：安装前记录当前启动策略，并拒绝 `testsigning` 或 `nointegritychecks`。该预检发生在包复核和 `pnputil /add-driver ... /install` 之前；源码后续 `:33-59` 才进入签名包复核、实际安装及设备生命周期测试。
- `Chenova-Oreach/virtual-display/ci/acceptance.py:10-48`：要求同一 run/SHA/attempt 的安装、设备、签名和云端记录；实际成功安装及清理、签名策略、真实云端管理员交互环境、五种生命周期场景、不同的物理/虚拟屏 nonce、两张有效且 hash 匹配的 BMP，以及原始安装/卸载/启动策略/SetupAPI 日志。
- `Chenova-Oreach/virtual-display/ci/acceptance.py:56-72`：helper、driver、device 必须全部为 `success`，否则 acceptance 写出失败证据并以非零状态退出；本次明确拒绝 build-only。
- `Chenova-Oreach/virtual-display/docs/SIGNING-POLICY.md:27-35`：规定 hosted 管理员交互环境、原始启动策略、原官方签名包检查、实际 `pnputil` 安装、SwDevice 绑定、DXGI 双屏 nonce、恢复与卸载，以及严格绑定同 run 证据。`production_installable=false` 因发行对应性、认证及媒体闭环未完成而保持关闭。
- `Chenova-Oreach/virtual-display/README.md:49-51`：说明签名核验不等于实际安装，并描述 `device_test=true` 的 hosted 设备路径及拒绝规则。

## Runner 与现有资源

本次对 GitHub API 做只读核验，未触碰账号秘密或外部云控制台：

| 资源 | 当前实测 | 对路径的影响 |
|---|---|---|
| Oreach repository runners | `total_count=0` | 没有仓库自托管设备 runner 可用。 |
| 根仓 repository runners | `total_count=0` | 根仓也没有 runner 可提供设备验收。 |
| `chenming0v0` owner type | `User` | 属于个人账号，不是可使用组织/企业自定义镜像大型 runner 的现有组织资源。 |
| 当前账号可见 Codespaces | `total_count=0` | 没有可用 Codespaces Windows 实例；Codespaces 本身也不是此管理员交互 Windows 显示设备合同。 |
| 当前 workflow 镜像选项 | 仅 `windows-2022`、`windows-2025` | 两个候选均已由任务155真实 dispatch 证实启动 `testsigning Yes`。 |

任务155的实际设备 runs 是 [46342727765（Windows 2022）](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46342727765) 和 [46343500409（Windows 2025）](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46343500409)，均基于 Oreach SHA `7e098535ca24a7b35610494f42b936c0c611a193`、attempt `1`。两次 helper/driver 构建及签名/CAT成员核验成功；设备预检读到 `testsigning Yes`，安装状态为 `stage=cloud_preflight`、`install=not_started`，acceptance 失败。详见 `control2/reports/155-virtual-display-hosted-runner-policy.md:22-35,41-54` 与 `control2/reports/169-windows-cloud-device-path.md:31-55`。这些历史 dispatch 才是当前两个标准 Windows 镜像真实设备兼容性的证据；本次 PR run 的 `device=skipped` 本身不能证明镜像策略。

任务155/169记录的 GitHub 官方依据：`actions/runner-images` 固定提交 `1ede08b87c78b9a8871f4761a20f9b5fd94796c4` 的 Windows 2022 与 2025 Packer 模板第57行均执行 `bcdedit.exe /set TESTSIGNING ON`；[GitHub-hosted runner 与 nested virtualization 文档](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners) 将嵌套 VM 描述为实验性且不受支持；[GitHub custom images 文档](https://docs.github.com/en/actions/how-tos/manage-runners/larger-runners/use-custom-images) 指出自定义镜像通过大型 runner 提供，Team/Enterprise Cloud 组织或企业才支持该大型 runner 路径。仓库 owner 是个人账号，仓库 runner 数量为零，故没有可选用该路径的现存资源。

## 构建验收与设备验收边界

**本次已通过的构建/包检查**：helper 编译；driver 重建；固定官方驱动包的 Authenticode/CAT与 INF/DLL 成员检查。它们为真实的云端构建和来源/签名证据，可用于这一级别验收。

**本次未发生的设备验收**：启动策略合规性确认、驱动安装、PnP 设备绑定、扩展桌面拓扑、双屏 DXGI nonce 像素采集、模式切换、正常/异常退出恢复，以及清理本次加入的 OEM INF。本次的 `device` job 被跳过；task155两次真实设备尝试则在安装前被签名启动策略拒绝。上述任一证据都不能由 driver build、Authenticode 检查、静态 fixture 或 acceptance 作业本身代替。

## 可继续执行的条件

仅当当前可见资源出现新的合规 Windows-hosted 设备 runner 时，才具备真实验收的执行前提。该 runner 必须在当前启动中满足正常签名模式、Windows x64、管理员和交互桌面要求，并允许真实 PnP/UMDF/IddCx 安装、显示器拓扑和像素采集；之后再由同一个 workflow run/attempt/SHA 生成并验证完整设备 evidence。标准镜像不能通过修改 BCD、导入临时信任根、跳过签名或嵌套 Windows VM 来替代这些条件。

在目前核实的 GitHub runner 与 Codespaces 库存下，**没有可实施的真实设备验收路径**。可继续独立验证 helper/driver 云端构建、包签名审计及不依赖虚拟副屏的 WASAPI/SDL 媒体路径；这些结果应单独报告，不计入真实虚拟显示设备验收。

## 本轮边界

本轮只读检查任务155/169、Oreach workflow/设备 evidence contract、run `46422074899` 元数据、经过筛选的 job 日志、acceptance artifact 和 GitHub runner/Codespaces 元数据。只新增本报告；未改源码或 workflow，未提交、推送、触发 Actions，未安装或运行设备/驱动，也未调用其他代理或读取/输出 secret 值。
