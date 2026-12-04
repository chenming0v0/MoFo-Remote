# 任务192：Windows 交互媒体接入标准 GitHub-hosted

日期：2026-11-30。目标仓：`chenming0v0/Chenova-Oreach`，本地分支 `dev2`。

## 结果

已完成限定代码实现和 Python/YAML 静态验证。Oreach `media-control2.yml` 的交互验收使用 `windows-2022`，自动检查交互桌面、真实屏幕像素、WASAPI Render 端点及同 SHA producer 输入；不再读私有 runner 标签、`OREACH_MEDIA_CLOUD_READY` 或人工 `OREACH_MEDIA_TESSERACT` 路径。默认 workflow dispatch 和 push 均请求完整交互验收。dispatch 显式设 `interactive=false` 时可运行部分 job，但最终 gate 仍将跳过状态判为失败。

Windows 原生 producer 完成现有 C ABI、MSVC 加载和 host harness 切片后，在同一 hosted job 复用同一 SHA 的实际 UCRT64 prefix 与 DLL 运行库，执行现有 SDL/Opus `tests/media/windows/run_cloud.py`。workflow 将 SDL 音频 driver 固定为 `wasapi`，失败仍记录日志、校验真实播放/静音清队列/恢复/旧 generation 拒绝/cleanup join，并上传 evidence。`windows-media-gate` 仍要求 Windows native、WASAPI tone、Android host pair 和完整交互 job 成功。

## 真实云端准备与证据

新建 `Chenova-Oreach/scripts/media/hosted_desktop/`：

- `prepare_audio.ps1`、`Cable.ps1`、`Common.ps1`、`Environment.ps1` 和 `AudioEndpoints.cs` 将已核验的根仓 Pack46 音频评估流程固定到 Oreach 的 hosted Windows 运行身份。先以固定长度/SHA256 下载，再核对官方安装器 Authenticode 发布者、微软 CAT 签名和 INF/SYS CAT 成员，安装后核验设备库的实际字节和 PnP/service 状态。仅临时 GitHub VM 将 `CABLE Input` 设为默认 Render，逐角色重读实际默认端点并记录身份和设备清单；安装、驱动签名、端点或重启检查失败均保留证据且返回失败。未更改启动策略、测试签名或系统信任根。
- `prepare.py` 在 Windows 临时 runner 自动安装固定的 Tesseract 5.5.0.20241111，核对安装器、Tesseract/Leptonica 源码、英文模型及 license 的大小/SHA256，记录并上传对应源码档案、许可原文、实际 CLI 版本、执行文件和模型摘要。所有临时下载路径在证据中剥离重定向 URL 的查询参数；不读取未知既有 OCR 安装，也不要求用户提供绝对路径。
- `desktop.py` 以 `OpenInputDesktop`、session、工作区几何、桌面 GetPixel 和实际窗口/renderer `WindowFromPoint` 检查判断交互环境。目标窗口和 renderer 根据真实工作区上下排布。标准 `1024×768` 桌面能容纳两者；工作区低于原生窗口所需宽高则明确失败并上传预检结果，不降低媒体或输入门槛、不装虚拟显示驱动。
- `run_live_cloud.py` 记录实测布局与桌面像素，两轮各要求真实配对/重连、至少30秒、至少60个呈现帧、首帧不超过10秒、目标 nonce 和输入文本 OCR、SDL/WASAPI 音频帧实际消费、OS 输入事件反馈，以及关闭后键鼠 release。交互验证器额外绑定当前 `GITHUB_SHA`、run、attempt、截图 SHA 和最终 `SHA256SUMS`；不能以 Native loopback 宣称正式 QUIC/Tailnet、四方向或正式发行验收。
- 交互准备与媒体 job 都以 always-run 上传阶段 JSON、安装/签名/系统诊断、固定工具许可、SDL 日志、真实 BMP 和成功或失败状态。临时测试身份/host state 仍留在私有目录，不混进公开 artifact。

## 改动路径

- `Chenova-Oreach/.github/workflows/media-control2.yml`：默认交互输入、ready 决策、标准 hosted Windows job、SDL/Opus job 切片、失败证据上传与完整 gate。
- `Chenova-Oreach/scripts/media/hosted_desktop/`：桌面预检/布局、固定音频设备准备、Tesseract 来源锁、许可说明和准备器。
- `Chenova-Oreach/scripts/media/cloud_interactive.py`：准备证据/OCR/Render endpoint 身份校验、完整交互证据校验及 `native-loopback` 状态。
- `Chenova-Oreach/tests/media/windows-client/run_live_cloud.py`、`live_sinks.py`、`input_roundtrip.cpp`：真实窗口布局、像素/OS 输入和两轮结果证据。
- `Chenova-Oreach/tests/media/windows-host/os_window.cpp`：host 测试窗按标准 hosted 桌面可见尺寸创建。

原 `windows-native` 其它 C ABI、MSVC DLL 加载和 harness 步骤保留原序列，SDL 切片在这些步骤之后运行；producer artifact 身份/hash合同和 Sunshine producer 验证未放宽。任务开始时保存了独立基线快照，并据此审阅上述 workflow 与窗口文件；task116/162 等已存在的同文件差异得到保留。

## 验证

只运行纯 Python 静态检查、YAML/JSON 解析和临时文件夹具，未运行 PowerShell、C#/C++ 编译、MSYS、Cargo、应用或音频/媒体：

- 5 个新增或修改的 Python 文件通过 AST；workflow YAML 解析出12个 job，3段内嵌 Python 校验块通过 AST。
- workflow 合同确认交互 runner 为 `windows-2022`、默认开、SDL 使用 WASAPI、native 切片顺序及最终 gate 必需依赖正确。
- 四组可见窗口几何 fixture（1024×728、1920×1040、940×676、2560×1400）通过；分辨率/工作区低于真实窗约束会拒绝。
- 官方 OCR 安装器、Tesseract 与 Leptonica 源码、英文模型、许可证文件共5个独立文件与锁定字节数/SHA256 一致。Oreach audio-source.json 与根仓 D016 固定源清单逐字段一致。
- 交互验证临时 fixture：完整两轮通过；交互运行失败、缺 WASAPI driver 或清理未完成均拒绝。SDL workflow 内嵌验证：有效证据通过、伪造 dummy driver 被拒绝。交互 BMP、SDL volume、attempt/SHA和 artifact 文件摘要合同均有正反路径回放。
- 限定文件 `git diff --check`、新增/修改文件 LF/UTF-8/末尾换行检查通过。

## GitHub-hosted 执行

本地 Oreach 仍在 `dev2`，源码改动尚未提交或推送，本报告也未运行 GitHub Actions；因此还没有本次 SHA 的真实安装、默认 endpoint、OCR、SDL 或配对运行结果。代码进入 Oreach `dev2` 后，工作流 push 会自动运行。必要时可明确 dispatch 完整媒体矩阵：

```bash
gh workflow run media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2 -f interactive=true
```

同一次 `run_id/run_attempt` 检查 `windows-native` 中 `sdl-volume-validation`、`interactive` 中 `hosted-prepare`/`interactive-validation` 及最终 `windows-media-gate`；下载：

```bash
gh run list --repo chenming0v0/Chenova-Oreach --workflow media-control2.yml --branch dev2 --limit 5 --json databaseId,headSha,status,conclusion,event
# 将 RUN_ID 替换为包含本次 dev2 SHA 的运行 ID
 gh run view RUN_ID --repo chenming0v0/Chenova-Oreach --json headSha,status,conclusion,jobs
 gh run download RUN_ID --repo chenming0v0/Chenova-Oreach --name "media-interactive-evidence-RUN_ID-1" --dir interactive-evidence
 gh run download RUN_ID --repo chenming0v0/Chenova-Oreach --name "media-sdl-volume-RUN_ID-1" --dir sdl-evidence
```

首次 GitHub 实际执行仍须观察 VB-CABLE 安装是否要求确认/重启、当前标准 runner 是否保持可打开的交互桌面，以及 SDL/WASAPI 设备是否真实可用；任何一项失败都会保留错误、设备和日志证据并阻止 gate。VB-CABLE 沿用 D016 的临时 hosted 评估方式；持续 CI 的许可条件仍按 D016 原记录处理，本任务未购买或扩充许可。
