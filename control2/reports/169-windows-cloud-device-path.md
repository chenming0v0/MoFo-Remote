# 169：合规 Windows 云端设备路径与可先行媒体验收

日期：2026-11-30。工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；MoFo-Remote 与 Oreach 当前分支均为 `dev2`。本任务只写本报告及 `.local/control2-ci/cloud169/`。

## 结论

在本轮可核实的 GitHub 资源中，没有满足现行签名门槛的真实 Windows 设备验收路径。两次标准 GitHub-hosted Windows 设备 run 都在当前启动策略预检处真实失败：Windows Server 2022 和 2025 均回报 `testsigning Yes`，`install-test.ps1` 随即拒绝继续；两次实际驱动安装都没有开始。该拒绝正确保护了正常签名模式要求，应保持原样。

GitHub API 显示仓库 owner 类型为个人用户 `User`，MoFo-Remote 与 Chenova-Oreach 的 repository runner 数量均为 0；当前账号可见 Codespaces 为 0。GitHub 官方说明，hosted runner 中运行嵌套虚拟机虽技术上可行，但不受支持且无稳定性保证；Windows 自定义镜像只适用于 GitHub Team/Enterprise Cloud 组织或企业的大型 runner。当前没有已有的大型 runner/自定义 Windows 镜像可用。故停止继续试换标准 Windows 镜像或在 hosted runner 里嵌套 Windows VM。

结论范围是本次只读核验到的 GitHub 仓库、runner、Codespaces、工作流、run 与 artifact。没有通过读取账户秘密或本机云账户工具探查 GitHub 以外的订阅；目前没有可复现证据表明另有现成外部 Windows VM 可供本任务使用。若以后确有已开通且获准使用的云资源，按“最小外部能力合同”接续即可。

## 复现方式与当前源码门槛

在仓库根目录运行：

```text
python -B .local/control2-ci/cloud169/verify_report.py
```

脚本只读取仓库文件、GitHub Actions/API 只读元数据和已保存的 155 号 run artifact；不读取 secret，不执行项目程序、workflow、driver、runner、音频或媒体。成功输出：

```text
PASS: signature gate, hosted inventory, two device artifacts, WASAPI/SDL job contracts
device run 46342727765 attempt 1 stage=cloud_preflight; hashes helper=29, driver=41, device=15
device run 46343500409 attempt 1 stage=cloud_preflight; hashes helper=29, driver=41, device=15
repository runners root=0 oreach=0; visible Codespaces=0
remote WASAPI tone job present=False; root audio conclusion=success
```

核验实现位于 `.local/control2-ci/cloud169/verify_report.py`；脱敏查询结果和 artifact 元数据位于 `.local/control2-ci/cloud169/github-evidence.json`。脚本逐项验证设备证据里的 run/SHA/attempt、`boot-policy.log`、`install-status.json`、`acceptance.json` 和 `asset-hashes.json`；两次 run 各核验 helper 29 项、driver 41 项、device 15 项，共 170 项，缺失和摘要不匹配均为 0。

设备安装源码的实际顺序是：`virtual-display/ci/install-test.ps1:17-21` 读取当前启动策略并拒绝 `testsigning` 或 `nointegritychecks`；这发生在 `package_verification` 与 `pnputil /add-driver ... /install` 之前（约第 33–45 行）。策略失败时，状态明确记为 `stage=cloud_preflight`、`install=not_started`、`cleanup=not_needed`。`virtual-display/source-manifest.json` 仍为 `package.production_installable=false`。因此本轮证据没有把签名文件验证成功误写成驱动安装或产品可安装。

## 真实 Windows 设备 run 证据

两次 run 都是 Oreach `dev2` 的 `workflow_dispatch`，完整源码 SHA 为 `7e098535ca24a7b35610494f42b936c0c611a193`，attempt `1`。artifact 均尚未过期；以下安装状态和本地副本均可按任务 155 的目录重查。

| Windows 镜像 | Run / attempt | Job 结果 | 设备证据 | Artifact ID（helper / driver / device / acceptance） |
|---|---|---|---|---|
| Server 2022 (`win22`) | [46342727765](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46342727765)，1 | helper/driver 成功；device/acceptance 失败 | `testsigning Yes`；`cloud_preflight`；安装未开始 | `15343180703 / 15342727508 / 15343035584 / 15342234367` |
| Server 2025 (`win25-vs2026`) | [46343500409](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46343500409)，1 | helper/driver 成功；device/acceptance 失败 | `testsigning Yes`；`cloud_preflight`；安装未开始 | `15343501159 / 15343426016 / 15343112514 / 15342857754` |

官方包 Authenticode/CAT、INF/DLL CAT 成员验证在两次 driver 产物中成功；这排除了“签名包在预检前就验证失败”这一解释，但不代表系统接受了安装。设备 PnP 与 SetupAPI 记录没有本组件安装，acceptance 均为 `accepted=false`。本地完整 artifact 副本及关键原始证据位于：

- `.local/control2-ci/vdd77-46342727765/vdd77-device-46342727765-1/`，以及同目录下的 `vdd77-helper-46342727765-1/`、`vdd77-driver-46342727765-1/`、`vdd77-acceptance-46342727765-1/`。
- `.local/control2-ci/vdd77-46343500409/vdd77-device-46343500409-1/`，以及同目录下对应的 helper、driver、acceptance artifact 目录。

每个设备目录包含 `boot-policy.log`、`cloud-device.json`、`install-status.json`、`pnp-devices.json`、`setupapi.dev.log`、签名复核日志和 `asset-hashes.json`。GitHub artifact 的 SHA-256、ID、名称、大小、过期状态，以及以上逐文件核验摘要已保存在 `github-evidence.json`。

GitHub `actions/runner-images` 官方 Windows 2022/2025 模板也设置 `bcdedit.exe /set TESTSIGNING ON`：

- [Windows 2022 模板（已固定提交）](https://github.com/actions/runner-images/blob/1ede08b87c78b9a8871f4761a20f9b5fd94796c4/images/windows/templates/build.windows-2022.pkr.hcl#L57)
- [Windows 2025 模板（已固定提交）](https://github.com/actions/runner-images/blob/1ede08b87c78b9a8871f4761a20f9b5fd94796c4/images/windows/templates/build.windows-2025.pkr.hcl#L57)
- [GitHub-hosted runner 与嵌套虚拟化说明](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners)：nested VM 属实验性且不受支持。
- [GitHub 自定义镜像使用条件](https://docs.github.com/en/actions/how-tos/manage-runners/larger-runners/use-custom-images)：自定义镜像只能与 Team/Enterprise Cloud 组织或企业的大型 runner 配合使用。

## 不依赖虚拟副屏驱动的 WASAPI/媒体工作

| 入口 | 能做什么 | 当前证据与限制 |
|---|---|---|
| 根仓 `.github/workflows/cloud-windows-audio-control2.yml` 的 `audio-environment` | 在 GitHub-hosted Windows 2022 上检查签名 VB-CABLE 音频设备并做真实 WASAPI loopback 回录；不安装虚拟显示驱动。 | [Run 46287039506](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46287039506)，attempt 1，根仓 SHA `533298ced50a94267721b7778c356dddde1c0189`，job 成功；artifact `15319909038` 未过期，大小 836326 bytes，archive digest `sha256:0e8219b8e744477631521d44bb687256b512fdf226409ef16c9791f5e12fef34`。`result.json` 明确 `media_e2e=not-run`，所以它只证明该次 hosted WASAPI/VB-CABLE 环境，不证明 Oreach 当前 Rust 测试或 Sunshine/Moonlight 媒体闭环。 |
| Oreach `media-control2.yml` 的 `windows-wasapi-tone`（当前工作树版本） | 固定 Rust 工具链执行 `cloud_wasapi_loopback_records_stereo_test_tone`：真实播放并从 `eMultimedia` loopback 回录双声道 440Hz 测试音；证据绑定源码 SHA、run、attempt 和声道指标。Job 独立使用 `windows-2022`，不依赖 `windows-native`、Sunshine/MSYS 或虚拟副屏设备。 | **尚无云端执行证据。** 本地 `Chenova-Oreach/.github/workflows/media-control2.yml` 有未提交差异；远端 SHA `7e098535ca24a7b35610494f42b936c0c611a193` 不含该 job。Oreach run 46294303680、attempt 1 的 job 清单也没有 `windows-wasapi-tone`，最终 gate 失败。主代理把现有差异整合进新 SHA 后可单独依据该 job 的产物验收；无需等待虚拟副屏 runner。 |
| `Chenova-Oreach/tests/media/windows/run_cloud.py` | 编译并运行真实 SDL/Opus Windows sink，验证实际播放计数、音量归零时清除队列、恢复播放、旧 generation 拒绝及 stop/join 清理。只要求 hosted Windows 与真实 SDL 音频设备，不要求虚拟副屏。 | README 已给出云端命令和 evidence 文件，但在已审阅的远端 `media-control2.yml`/run 46294303680 中没有这项脚本的执行记录。应在后续获准整合的 hosted Windows job 中运行；不能以静态源码或 root WASAPI 环境 run 代替。 |
| Oreach `windows-native` / `windows-media-gate` | 原生媒体构建与相关门禁，可先证明 Windows 原生代码、ABI/renderer 等不涉及设备安装的部分。 | run 46294303680 的 `windows-native` 在固定来源/源码封存阶段失败；后续依赖步骤被跳过，`windows-media-gate` 失败。没有本轮 Windows WASAPI tone 或完整 Sunshine/Moonlight 运行证据。 |

标准 WASAPI recording、SDL 音量和普通显示器上的其他 hosted 媒体路径应继续按各自同 SHA job 验收；虚拟副屏仅是专用安装、真实 GDI ID/像素和拓扑恢复场景的前置条件，不应阻塞这些独立音频门禁。特别是 `windows-media-gate` 的整体通过仍取决于它声明的全部依赖；单独 WASAPI job 通过只说明该真实回录场景通过。

## 最小外部能力合同

只有已有、获准且无需本任务新建或付费的下列环境出现后，才值得重新开展真实设备验收：

1. 一个可被当前集成流程合法选择的 GitHub-hosted Windows x64 大型 runner，配有经批准的 Windows 自定义镜像。其真实启动项必须在本次启动中为 `testsigning` 与 `nointegritychecks` 关闭；不能只编辑 BCD 后不重启，也不能导入临时信任根、自签或放宽完整性策略。普通自托管 runner 会被 `cloud.ps1` 的 `RUNNER_ENVIRONMENT=github-hosted` 检查拒绝。
2. 设备 runner 能以管理员身份进入交互桌面，具备实际基础显示器和可用的 PnP/UMDF/IddCx 桌面能力；允许执行正常签名包的安装、可能需要的重启、驱动清理，并保留原始启动策略、PnP、SetupAPI、Code Integrity、UMDF 与拓扑证据。
3. 该运行使用同一 SHA/run/attempt 的 helper、固定官方签名驱动包及 acceptance artifact。通过条件仍是本组件实际安装和绑定、真实新增 GDI 输出与像素证据、停止/EOF/异常场景恢复原拓扑、只清理本次加入的 OEM INF；所有状态都绑定本次运行身份。`production_installable=false` 继续保持，设备测试成功本身也不会自动解除发行门槛。
4. 现有 `virtual-display-control2.yml` 选择的是 `windows-2022`/`windows-2025` 标准镜像标签。若将来要使用大型 runner，须由主代理在已获准的集成变更中选择它的合法 runner 标签，并在同一 SHA 上重新运行原设备验收；本任务没有改 workflow，也没有 dispatch。

另有独立的正式发行阻断：报告95、103、150 记录的随包 helper 尚无验收过 Authenticode 的发行资产，且 `production_installable=false`。设备测试 runner 满足外部合同后，只能继续证明内部真实设备用例；发布前仍须提供签名 helper、固定哈希并通过既有发行核验。

若上述已有能力不存在，当前 Windows 真实副屏验收维持阻断；停止枚举其它标准镜像与 hosted nested VM。与此同时，先推进表中独立 WASAPI 与 SDL/Opus 门禁。

## 本轮边界与最终状态

只读检查限定在带 `(2)` 的工作根。保留了根仓和子仓既有工作树差异；未更改 workflow、源码、签名门槛、账户/组织、外部资源或账号配置，未创建/付费资源、未启动本机应用/媒体/驱动/runner、未 dispatch、未读取或输出 secret，也未派生代理。本轮本机执行仅为 Python 静态合同/哈希核验和 GitHub API/Actions 只读元数据查询。

剩余阻断明确为：现有 GitHub Windows 标准镜像启动时启用测试签名；个人账号没有可用 repository runner、可见 Codespace 或大型 runner 自定义镜像入口；尚无已证明可用的合规大型 Windows runner。Oreach 当前远端 SHA 也尚未包含 WASAPI tone job；SDL/Opus 实测仍待获准的云端 job。除此之外，没有继续探索标准镜像或嵌套 VM 的证据价值。
