# GitHub 托管 Windows 音频验收

入口是 `.github/workflows/cloud-windows-audio-control.yml`，只允许 `chenming0v0/MoFo-Remote` 的 `dev` 在 GitHub 托管 `windows-2022` x64 VM 运行。`scripts/cloud_audio/` 下的脚本推送到 `dev` 后自动验收，也提供 `workflow_dispatch`。PowerShell、C# 和 Python 运行入口都检查 `GITHUB_ACTIONS=true`、`RUNNER_ENVIRONMENT=github-hosted`、仓库/分支/运行身份。不要在本机设置这些变量模拟云端，也不要在本机安装、探测、播放或构建。

## 通过条件

1. 官方 VB-CABLE Pack46 下载长度与 `sources.json` 一致（不做哈希校验）；安装器 Authenticode 和签名者固定指纹通过；微软签名 catalog、INF/SYS 归属通过当前系统内核策略的 `signtool verify /kp /o`。
2. `AudioEndpointBuilder`、`Audiosrv` 均运行；已安装的签名驱动为 3.5.2.0；没有新增重启指示或 VB-CABLE 设备错误。
3. 真实 WASAPI 枚举得到唯一活跃 `CABLE Input (VB-Audio...)` 播放端点及 `CABLE Output (VB-Audio...)` 采集端点。测试在 `CABLE Input` 播放，并在同一 Render 端点启用 `AUDCLNT_STREAMFLAGS_LOOPBACK` 回录；该路径与 Sunshine Windows host 的 WASAPI loopback 捕获一致，不请求麦克风采集权限。16 声道备用播放口不会被误选。
4. 启动 WASAPI loopback 后，经同一 Render 端点播放当前随机 32 字节 nonce 对应的六段动态音调。原始 PCM16/48kHz/双声道回录必须匹配频率（±4Hz）、RMS（±20%）、纯度（≥90%）、时长（±60ms）、静音间隔（±50ms），两个声道都需通过；全程保存真实 WAV。
5. 分析器在云端先通过有效信号及静音、错序、缺段、低音量、缺失声道、nonce 不符的校验。该合成结果只校验分析器，机器结果必须同时通过真实 WASAPI loopback 回录。

不使用 `continue-on-error`、成功 skip 或软件内存复制来替代回录。安装器采用官方论坛更正后的 `-i -h`，120 秒超时即失败；系统驱动信任弹框不自动点击。安装返回 3010/1641、设备代码 14 或新增系统重启指示均返回红色失败。官方手册建议安装后重启；若当前 VM 无需重启已实际回录通过，只能证明这次运行可用。若重启不可持续，报告待解决，不尝试重启 runner。

## 启动

首次由主代理把本任务文件集成并推送到 `dev`，独占路径的 push 触发会自动运行。当前默认分支是 `main`；[GitHub 官方文档](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)要求手动 dispatch 的 workflow 存在于默认分支，因此不能把一个新建且仅在 `dev` 的 workflow 的手动入口视为已可用。本任务不修改默认分支。手动入口可用时的命令：

```bash
gh workflow run cloud-windows-audio-control.yml --repo chenming0v0/MoFo-Remote --ref dev
```

若返回 workflow 不存在/不可 dispatch，使用上述 push 首跑；随后可通过 `gh run rerun RUN_ID --repo chenming0v0/MoFo-Remote` 重试该提交。完整追踪和下载命令见任务 81 完成报告。

## 证据

产物名为 `cloud-windows-audio-<sha>-<run_id>-<attempt>`，保留 14 天。所有原始文件由 `evidence-manifest.json` 的路径/大小清单与运行身份绑定（不记录哈希）。关键内容：

- `result.json`：最终状态、阶段、异常、时间和 GitHub 身份。
- `analysis.json`：动态 nonce、实际每段每声道的频率/幅度/时长和机器门槛。
- `stimulus.wav` / `recorded.wav`、`capture-log.json`：激励、真实回录、采集批次字节数与时序。
- `environment-*.json`、`endpoints-*.json`、`selected-endpoints.json`：服务、PnP、签名驱动、重启指示、会话交互状态及真实 WASAPI 端点。
- `*.authenticode.*`、公开证书、原始 catalog、`signtool-*.stdout.txt` / `stderr.txt`：系统验签原始证据。
- `installer.*`、`setupapi.dev.log`、代码完整性/设备安装事件：安装退出码、超时和系统错误；在较早失败阶段，后续证据文件自然不存在。
- `source-files.json`、固定来源清单、NuGet 元数据和构建日志：代码与依赖来源。工具归档、DLL、安装器及 SYS 留在 VM 临时目录，不上传或放入产品发行包。

日志只选择运行身份及音频相关信息；不转储环境变量、token 或任何 secret。nonce 是公开测试挑战，不是密钥。

## 来源与许可

VB-CABLE 是 [VB-Audio 官方 donationware](https://vb-audio.com/Services/licensing.htm)，许可页允许先安装测试，再按实际用途购买许可。本任务仅将基础 VB-CABLE 作为临时云端评估工具，直接从官网下载完整原包，不嵌入产品安装器。官网来源 [www.vb-cable.com](https://www.vb-cable.com/)；VB-CABLE is a donationware, all participations are welcome。专业/组织长期使用和分发应由主代理登记许可落实事项。

包内 readme 对集成安装的限制比现行网页更严格；本实现没有产品集成分发。不要把临时评估解释成无限量专业部署授权。Pack46 URL、字节数、安装器/微软 catalog 签名者指纹均固定在 `sources.json`；上游包字节数或签名者变化会失败，必须重新审查再更新。

静默参数依据 [官方论坛 1766](https://forum.vb-audio.com/viewtopic.php?t=1766)：作者更正为 `-i -h`，管理员确认系统驱动确认框不能通过安装器参数取消。签名验证依据 [微软 SignTool 文档](https://learn.microsoft.com/en-us/windows-hardware/drivers/devtest/signtool)。

音频 API 使用 [NAudio 2.2.1](https://github.com/naudio/NAudio/tree/v2.2.1) 的 NAudio.Core / NAudio.Wasapi，许可证 MIT，官方 NuGet 源、版本与长度固定（不做哈希校验）；仅引用 `netstandard2.0` DLL，无额外 NuGet 依赖。NuGet 源清空，.NET 8 SDK 在 GitHub 镜像上选取 8.0.400 以上的可用 feature band；实际版本由构建日志记录。依赖包内元数据随证据保存。

本验收交付 Windows 音频环境。Sunshine 捕获、Moonlight 接收、网络传输、Android 音频仍由媒体矩阵验收。
