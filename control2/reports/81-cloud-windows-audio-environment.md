# 81：GitHub 托管 Windows 音频环境

## 实施方案（编辑前记录）

- 已完整读取任务 81、`control2/CLOUD-ONLY.md`、`control2/DECISIONS.md`，核对现有根工作流、`.gitattributes`、指定历史 session JSON，以及官方包 readme、26 页手册、许可页、产品页和 Windows 10 x64 INF。
- 当前根仓分支 `dev2`；三个独占目标原先没有内容或 diff。其他任务文件的 CRLF 警告不在独占范围，本任务新增文件统一 UTF-8/LF。
- 新增手动触发的 `windows-2022` GitHub 托管 workflow；环境门禁在任何安装、构建、探测前检查 Actions、github-hosted、Windows、仓库、dev2、run/attempt/SHA。
- 官方 VB-CABLE Pack46 固定 URL、长度与 SHA256。云端验证安装器 Authenticode、预期签名者，以及 catalog 和 INF/SYS 的内核签名及 catalog 归属；不修改证书库或安全设置。
- 官方论坛首帖的 `-i -y` 已被作者更正为 `-i -h`。安装限时，退出码、系统确认阻塞、重启要求、设备问题都作为失败证据，不伪装成功。
- 使用固定哈希的 MIT NAudio.Core / NAudio.Wasapi 2.2.1 调用真实 WASAPI；C# 小程序只在云端编译运行。显式选择 VB-CABLE render/capture 端点，先采集，再播放本次随机 nonce 对应的多段频率与幅度序列。
- Python 分析实际采集 WAV，验证每段频率、幅度、时长与顺序；保存 WAV、端点、服务、原始签名/安装日志、机器结果、文件哈希清单，绑定当前运行身份。
- 本机仅编辑、下载/hash 与语法/AST/XML/YAML 静态检查；云端首跑由主代理提交后 dispatch。交付环境验收工具，不宣称 Sunshine 端到端音频通过。

## 交付结论

独占范围内实现已完成，静态检查通过；真实 GitHub 云端安装、C# 编译与 WASAPI 回录尚待首跑。本次没有 Git 写入，因此新 workflow 尚未由本任务发布到 GitHub；不能据此声称 Windows 音频环境已经验收通过，更不能声称 Sunshine 端到端音频完成。

历史 run `46258739678` 的证据是 session 2、`interactive=true`、`DISPLAY1 1024×768`，同时音频设备为空、两个音频服务停止。问题定位为需要建立并验证音频环境，不能泛称托管 runner 没有交互桌面。

## 实现内容

- 独立工作流固定 `windows-2022`、`contents: read`，checkout/upload-artifact 固定提交 SHA；不拉取子仓，checkout 不保留凭据。总控、C#、Python 运行入口验证 Actions、github-hosted、Windows x64、指定仓库、dev2 与有效 SHA/run_id/attempt；PowerShell 同时要求云端管理员权限。
- 启动并验证 `AudioEndpointBuilder`、`Audiosrv`。使用官方现成 VB-CABLE 3.5.2.0 / Pack46，固定 ZIP 长度 1324680、SHA256 `bc44e8974191a5a2427d6c979e2dab08dbb09925f3f435dfa2f0ba3e45b6eb90`。
- 安装器必须通过系统 Authenticode，签名者指纹固定为 `A77952D93229D0EC36E2543081EEA7D125732B9C`。catalog 必须通过系统 Authenticode，微软硬件兼容性发布者指纹固定为 `6022340C9F4CB00307DF8DB036D392ADAC766212`。再使用系统 SDK SignTool 验证安装器、catalog 内核策略、INF/SYS catalog 成员关系，指定当前 OS 版本。签名原始输出、公开证书和原 catalog 保存到证据包。本机只静态读取了归档内签名证书元数据，可信链是否有效由云端决定。
- 依据官方论坛更正使用 `-i -h`。安装限时 120 秒，非零退出失败；3010/1641、新增待重启状态、设备问题代码 14 明确记录重启阻塞。没有导入根证书、启用测试签名、关闭安全设置或点击系统信任框的逻辑。
- NAudio.Core / NAudio.Wasapi 2.2.1 使用官方 NuGet 源，固定每个归档 SHA256、长度、MIT 许可。直接引用归档里的 netstandard2.0 DLL，清空 NuGet 源，C# 只在云端 .NET 8 SDK 构建；实际 SDK 信息单独记录。
- 使用真实 MMDeviceEnumerator 枚举所有渲染/采集端点，记录状态、ID、混音格式、错误。只选择唯一活跃 `CABLE Input (VB-Audio...)` 和 `CABLE Output (VB-Audio...)`，不选 16 声道备用口，不用默认设备替代。
- 每次生成公开随机 32 字节 nonce，对应六段变化的频率、幅度、时长序列。采集收到真实数据后开始 WASAPI 播放，保存 PCM16/48kHz/双声道激励和实际回录 WAV、每批采集字节数、时间以及播放/采集异常。
- 实际回录两声道逐段验证频率 ±4Hz、RMS ±20%、音调功率比 ≥90%、时长 ±60ms、静音间隔 ±50ms、完整录制长度及首尾静音。动态 nonce、文件哈希、端点方向、身份、采集字节数同时核对。任一检查失败，工作流返回失败。
- 分析器另有七项云端校验：有效合成信号、静音、错序、缺末段、过低幅度、缺右声道、nonce/序列不符。合成校验和真实回录结果分别记录，合成结果不能让真实验收通过。
- `result.json` 默认失败，并在每个阶段落盘；失败仍上传 artifact。证据含服务/PnP/签名驱动/重启快照、真实端点、签名/安装 stdout/stderr、setupapi 与设备/代码完整性事件、回录及机器分析。`evidence-manifest.json` 将所有文件哈希绑定 Git SHA/run_id/attempt；不转储环境变量或 secret。安装器、SYS、DLL 和工具归档留在临时 VM，不放进产品 Release。

## 精确修改路径

所有项目写入仅发生在以下 19 个新增文件；没有修改其他任务文件。

| 路径（工作根下） | 用途 |
| --- | --- |
| `.github/workflows/cloud-windows-audio-control2.yml` | 独立云端工作流 |
| `scripts/cloud_audio/Invoke-Acceptance.ps1` | 总控、阶段/失败/结果及证据清单 |
| `scripts/cloud_audio/Common.ps1` | 云端门禁、固定哈希下载、限时进程日志 |
| `scripts/cloud_audio/Environment.ps1` | 服务、PnP、重启和系统日志 |
| `scripts/cloud_audio/Tools.ps1` | 官方工具验签、安装、云端构建 |
| `scripts/cloud_audio/sources.json` | 来源、版本、哈希、许可和签名者固定值 |
| `scripts/cloud_audio/probe/CloudAudio.csproj` | 模块化 C# 程序项目 |
| `scripts/cloud_audio/probe/NuGet.Config` | 禁止隐式第三方包源 |
| `scripts/cloud_audio/probe/global.json` | .NET 8 SDK 选择 |
| `scripts/cloud_audio/probe/Program.cs` | 受门禁保护的枚举/录制入口 |
| `scripts/cloud_audio/probe/Evidence.cs` | 运行身份、JSON 和哈希 |
| `scripts/cloud_audio/probe/Endpoints.cs` | 真实 WASAPI 端点枚举/选择 |
| `scripts/cloud_audio/probe/Challenge.cs` | 动态 nonce 音调序列 |
| `scripts/cloud_audio/probe/Recording.cs` | 真实播放、采集和批次日志 |
| `scripts/cloud_audio/analyze.py` | 实际回录验收 |
| `scripts/cloud_audio/check_analyzer.py` | 仅云端运行的分析器校验 |
| `scripts/cloud_audio/README.md` | 入口、验收要求和证据说明 |
| `scripts/cloud_audio/THIRD-PARTY-NOTICES.md` | VB-CABLE 许可记录及 NAudio MIT 原文 |
| `control2/reports/81-cloud-windows-audio-environment.md` | 本报告 |

工作根绝对路径：`C:/Users/HEI/Desktop/MoFo-Remote(2)`。脚本最大单文件 195 行，音频、环境、工具和分析职责分开。

## 已完成的本机静态验证

- 4 个 PowerShell 文件通过 `System.Management.Automation.Language.Parser.ParseFile` AST 解析。
- 5 个 C# 文件通过 Roslyn `CSharpSyntaxTree.ParseText` 语法诊断；没有创建 compilation、生成程序集或执行 C#。
- 2 个 Python 文件通过 `ast.parse`；没有 import/执行音频分析或合成夹具。
- 2 个 JSON、2 个 XML、1 个 workflow YAML 解析通过；核对触发分支/路径、固定 hosted 标签、只读权限、不留 checkout 凭据、失败后上传及无 continue-on-error。
- VB-CABLE 与两个 NAudio 归档的实际大小及 SHA256 与清单完全一致；NuGet 元数据确认 MIT 与依赖关系；官方源码静态核对了本任务调用的 NAudio API。
- 新增源码均为 UTF-8/LF、末尾换行、无行末空白；指定路径 `git diff --check` 无错误。未跟踪新增文件也单独逐字节检查，未依赖 Git diff 覆盖它们。
- 根仓仍为 `dev2`。没有派遣或联系代理，没有 Git 暂存/提交/推送，没有本机应用/驱动/音频探测、运行、编译或调试。

## 主代理启动与验收

先由主代理审查、集成本报告所列文件到 `dev2` 并推送。workflow 的 `push` 触发仅匹配本任务工作流与 `scripts/cloud_audio/**`，这次推送会启动真正 GitHub 托管 VM 验收。

增加 push 的原因：只读 GitHub API 确认当前默认分支为 `main`；[GitHub 手动运行文档](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)要求 dispatch 的 workflow 存在于默认分支。任务限定不改 main，因此不能依赖全新 dev2-only workflow 立即可手动 dispatch。独占路径 push 提供不涉及 main 的实际首跑路径。

手动入口可用时，必要 dispatch 命令：

```bash
gh workflow run cloud-windows-audio-control2.yml --repo chenming0v0/MoFo-Remote --ref dev2
```

若 GitHub 返回 404/不可 dispatch，采用前述 dev2 push 首跑，不修改默认分支。然后获取 run ID 并核对 `headSha` 与主代理刚推送的提交一致：

```bash
gh run list --repo chenming0v0/MoFo-Remote --workflow cloud-windows-audio-control2.yml --branch dev2 --limit 5 --json databaseId,headSha,status,conclusion,event,url
```

用返回的真实 ID 替换下方 `RUN_ID`，查看结果、需要时重新运行同一提交、下载证据：

```bash
gh run view RUN_ID --repo chenming0v0/MoFo-Remote --json databaseId,headSha,status,conclusion,url,jobs
gh run rerun RUN_ID --repo chenming0v0/MoFo-Remote
gh run download RUN_ID --repo chenming0v0/MoFo-Remote --dir .local/control2-ci/audio-RUN_ID
```

`rerun` 是失败后按需使用，不能替代修复代码后的新 run。下载后只读取/hash，不在本机执行任何产物。

云端验收至少核对：run conclusion 为 success，`result.json` 与 `analysis.json` 均为 passed；Git SHA/run/attempt 全部一致；安装及内核签名检查退出 0；环境服务正常；真实 render/capture ID、录制批次和两声道六段测量完整；artifact 清单哈希一致。`media_e2e` 应保持 `not-run`。

## 云端待验与需登记事项

1. **首次云端编译与真实音频验收待执行。** 静态语法通过不等于编译或真实回录成功；当前没有新云端 run ID 或通过证据。
2. **官方安装器系统确认框/重启。** [官方论坛](https://forum.vb-audio.com/viewtopic.php?t=1766)首帖的 `-i -y` 已更正为 `-i -h`，管理员说明不能靠安装参数取消系统确认框。Pack46 新签名能否在当前 hosted 镜像无交互安装尚待验证；弹框超时将红色失败。官方 readme/手册建议重启；如果安装产生重启要求，当前短生命周期 hosted job 无法跨重启恢复，机器结果失败，登记该真实阻塞，不改安全设置。
3. **临时评估许可与后续长期使用。** [官方许可页](https://vb-audio.com/Services/licensing.htm)允许先安装测试；专业/组织使用需付费，包内 readme 的产品集成条件比当前网页更严格。此次仅独立临时评估，未分发或嵌入驱动。主代理应把持续 CI 使用的许可落实列入 Issue，不能将本次试用扩展为无限部署授权。
4. **固定工具身份。** Pack46 URL 仍可能被上游覆盖；哈希/长度/签名者变化会失败，更新前重新核验官方来源与许可。签名校验依据[微软 SignTool 文档](https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/signtool)。没有自造驱动或自签方案。
5. **媒体矩阵下一步。** 即使本 workflow 通过，也仅证明该 GitHub VM 上 VB-CABLE/WASAPI 播放采集闭环；Sunshine 音频捕获、Moonlight 播放、网络与 Android 方向仍需媒体矩阵真实验收。

这些事项只记录在本报告供主代理登记；本任务没有创建 Issue 或联系任何代理。
