# 任务 106：云端音频权限与证据审计

## 结论

GitHub 托管 Windows 的 VB-CABLE/WASAPI **环境音频评估已通过**。Run `46287039506` 的真实 WASAPI render-loopback 录音、六段 nonce 音调分析、来源固定值、签名检查、证据文件哈希及运行身份均与成功 CI 记录一致。

**产品端到端声音仍未验收。** `result.json` 与 `analysis.json` 均将 `media_e2e` 标为 `not-run`；本次不覆盖 Sunshine 音频捕获、Moonlight 播放、网络传输或 Android 音频。此报告补充并更新报告 81 当时“等待首跑”的状态，不把环境评估提升为产品验收。

## Run 与 Artifact 身份

- 仓库/分支：`chenming0v0/MoFo-Remote` / `dev2`；事件为 `push`。
- Workflow：`Control2 cloud Windows audio`，job `audio-environment`。
- Run：[`46287039506`](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46287039506)，attempt 1；结论 `success`。
- `headSha`、证据身份中的 `git_sha`：`533298ced50a94267721b7778c356dddde1c0189`。
- 托管环境：`github-hosted`、Windows x64；证据中的 `image_os=win22`，`image_version=20261123.376.1`。
- 环境门禁、checkout、Real WASAPI audio acceptance、Upload audio evidence 四个工作步骤全部成功。C# probe 在 hosted VM 上 `dotnet build` 成功；录音、分析和全部 SignTool 子进程均退出 0，未超时。
- Artifact：`cloud-windows-audio-533298ced50a94267721b7778c356dddde1c0189-46287039506-1`，GitHub API 报告大小 `836326` bytes、digest `sha256:0e8219b8e744477631521d44bb687256b512fdf226409ef16c9791f5e12fef34`，尚未过期。

## Evidence manifest 与来源核验

对 `.local/control2-ci/audio-46287039506-audit2/cloud-windows-audio-533298ced50a94267721b7778c356dddde1c0189-46287039506-1/` 做了本地只读文件审计：

- Artifact 解包后共 78 个文件，其中 `evidence-manifest.json` 自身 1 个；manifest 中 77 个相对路径均唯一，逐一核对文件大小与 SHA-256 后全部匹配。
- manifest 无缺失项、无重复路径、无额外未登记文件。manifest 不对自身递归计算哈希；该次上传包另由 GitHub Artifact API 提供上述 digest。
- `result.json`、`analysis.json`、`analyzer-checks.json`、`capture-log.json`、`challenge.json`、`recording-files.json` 和 `source-hashes.json` 的运行身份均与 manifest 一致：仓库、commit、run、attempt、`refs/heads/dev2`、托管环境、Windows、X64。
- `source-hashes.json` 列出 18 个脚本/探针/来源/说明文件。将清单与 commit `533298c…` 的 `scripts/cloud_audio/**` 树逐项比对，覆盖集合完全相同；18 个哈希都与该 commit 的 Git 对象内容一致（仓库 `.gitattributes` 固定 LF）。Artifact 内 `sources.json` 的字节哈希也与源哈希清单相同。
- Workflow 本身从 commit `533298c…` 的 Git 对象读取；GitHub run 的 `headSha` 与该 commit 完全一致。workflow checkout 固定 `${{ github.sha }}`，上传名称同时绑定 SHA、run ID 和 attempt。
- GitHub API Artifact digest 与 manifest 的用途不同：API digest 标识 GitHub 上传包；manifest 对解包后的每个证据文件逐个校验。本次审计没有声称从解包目录重新计算出了压缩包 digest。

固定来源证据与仓库 `scripts/cloud_audio/sources.json` 一致：

| 组件 | Artifact 记录的实际大小 / SHA-256 | 固定值核对 |
| --- | --- | --- |
| VB-CABLE Pack46 | `1324680` / `bc44e8974191a5a2427d6c979e2dab08dbb09925f3f435dfa2f0ba3e45b6eb90` | 大小、SHA-256 相同 |
| NAudio.Core 2.2.1 | `138411` / `794645dbfd30e4880663d52d9d9224d55c301fa54228ff623c95d572c7887347` | 大小、SHA-256 相同 |
| NAudio.Wasapi 2.2.1 | `277216` / `c8396b8dbab86a2619edfd9158beaf18c21cb86677099b5594950fd8651b9d1a` | 大小、SHA-256 相同 |

Artifact 中安装器、catalog、驱动 signer 公开证书的 DER SHA-1 分别为 `A77952D93229D0EC36E2543081EEA7D125732B9C`、`6022340C9F4CB00307DF8DB036D392ADAC766212`、`762B6D6B2958E709F24C8DEA080150E2D4FB5889`。前两个与来源清单固定的安装器及 Microsoft catalog signer thumbprint 一致。Authenticode 记录显示安装器、catalog、driver 的状态为 `Valid`。process JSON 记录的实际 SignTool 参数及退出结果为：安装器 `verify /pa /v /all`、catalog `verify /kp /v`、INF `verify /kp /v /c <catalog> <inf>`、SYS `verify /kp /v /c <catalog> <sys>`，四项均退出 0 且未超时；这些命令没有传 `/o`。

安装后快照记录 VB-CABLE 3.5.2.0、提供方 VB-Audio Software、PnP 状态 `OK`、问题码 0、驱动服务 `Running`；最终快照的 `AudioEndpointBuilder` 与 `Audiosrv` 均运行，设备问题码和新增待重启标志为空。包、安装器、SYS、NuGet 归档和 DLL 留在临时 hosted VM；Artifact 保存的是固定来源下载元数据、签名/安装日志、公开证书、catalog/INF 及运行记录，没有将临时工具作为产品资产发布。

## 音频与代码合同

Artifact 中 `result.json` 为 `passed/complete`，`analysis.json` 为 `passed`。challenge nonce、analysis nonce、recording-files nonce 一致；`stimulus.wav` 与 `recorded.wav` 的实际哈希分别匹配 challenge、analysis、recording-files 三处记录。保存的 analyzer 结果为 6 段、48 kHz、双声道，逐段两个声道的频率、幅度、纯度、削波、时长和间隔门槛均为通过。七种 analyzer 合成正/负例也均按预期判定；这些合成例只验证分析器，不替代真实录音。

本次代码合同是：

- Workflow 只在 GitHub-hosted `windows-2022` 执行，明确检查仓库、`dev2` 与 Windows runner；PowerShell、C# probe 和 Python analyzer 还分别校验 hosted 运行身份，PowerShell 另要求管理员权限。
- C# 先执行 hosted gate，再做端点枚举/录音。录音入口选中 Active 的 `CABLE Input` Render 端点，通过 `NAudio.WasapiLoopbackCapture` / `AUDCLNT_STREAMFLAGS_LOOPBACK` 对该 Render 端点回环，同时用 `NAudio.WasapiOut` 播放 challenge；`CABLE Output` Capture 端点仅通过 MMDeviceEnumerator 解析、记录设备对象和 ID，没有创建其 Capture stream，也没有从该端点直接采样。
- 前次采集客户端初始化 `E_ACCESSDENIED` 的问题，在此运行路径中通过使用 render-endpoint loopback 而不创建 CABLE Output Capture stream 避开；因此本 run 证明 loopback 可用，不证明 Windows 麦克风/录音采集权限已获授，也不证明虚拟线缆的 CABLE Output 采样路径。
- 本次也不证明应用产品音频链路、Sunshine→网络→Moonlight/Android、Android 录音权限或真实产品会话授权。
- workflow 对成功和失败都上传 evidence；总控初始状态为 failed，只有真实回录与分析完成后才置 passed，失败会写错误并使 job 失败。`result.json`、`analysis.json`、README 和 workflow summary 都保留 `media_e2e=not-run` 或等价范围说明。没有代码路径导入根证书、关闭签名策略或把驱动打包进产品。

## 审计过程与结果

本审计只读取 GitHub Actions 元数据、源码、JSON/文本/证书文件并对 Artifact 文件计算大小与哈希；没有解码或播放 WAV，没有在本机安装设备、运行音频/应用/驱动或进行项目构建。使用的只读核对入口：

```bash
gh run view 46287039506 --repo chenming0v0/MoFo-Remote \
  --json databaseId,workflowName,event,status,conclusion,headBranch,headSha,attempt,jobs,url
gh api repos/chenming0v0/MoFo-Remote/actions/runs/46287039506/artifacts

git show 533298ced50a94267721b7778c356dddde1c0189:.github/workflows/cloud-windows-audio-control2.yml
git ls-tree -r --name-only 533298ced50a94267721b7778c356dddde1c0189 scripts/cloud_audio
```

manifest 完整性核对使用临时 Python 只读脚本：解析 manifest、列出解包目录、逐文件比较大小与 SHA-256，并将源哈希清单与指定 commit 的 tree/blob 比较。没有运行 `analyze.py`、`check_analyzer.py` 或 C# 程序。

**审计结论：未发现需要修复的来源、manifest、运行身份或 CI 证据缺陷。** 未修改已通过流程或产品代码；本次唯一写入为本报告。报告 81 的首次云端验收状态现由该成功 run 更新，产品端到端验收仍需独立媒体矩阵证据。
