# 任务192：把 Windows 媒体交互验收接到真正 GitHub-hosted

辰林直接授权持续实现、自动解决、不要询问、CI失败派代理修复。工作根仅 C:/Users/HEI/Desktop/MoFo-Remote(2)，Oreach dev2；不得动main/dev/main2或另一组。目标是实现并准备真正 hosted Windows 原生 Sunshine/Moonlight 配对、画面/音频、OS输入、停止重连及SDL音量验收，不再依赖不存在的私有runner登记。

## 背景与必读
- 先读 PLAN、control2/CLOUD-ONLY.md、DECISIONS D011/D016/D018、reports/116/169/168/150、Oreach `.github/workflows/media-control2.yml` 的 `interactive-resource`/`interactive`/`windows-media-gate`、`windows-wasapi-tone` 与 windows-native producer。
- 当前interactive依赖没有配置的 `OREACH_MEDIA_CLOUD_READY` 和 `OREACH_MEDIA_TESSERACT` 以及零个 `[self-hosted, Windows, X64, oreach-cloud-media]` runner，永远不能实际测试。但已有真正 hosted Windows session验证为交互Session2，根云端WASAPI音频评价也真实成功。请直接利用现有 GitHub-hosted Windows能力，不要重复写无动作“缺runner”报告。
- 阅读 `scripts/media/cloud_interactive.py`、prepare_interactive.py、windows_session.ps1、cloud_audio.py、cloud_tools.py、tests/media/windows-client/{run_live_cloud.py,live_sinks.py,input_roundtrip.cpp}、tests/media/windows/{run_cloud.py,README.md} 与根 `.github/workflows/cloud-windows-audio-control2.yml` 和 `scripts/cloud_audio/Invoke-Acceptance.ps1` 参考。
- 原生客户端与Sunshine producer产物身份/hash验证必须保留；固定工具与源码许可也须保留。loopback真实原生结果仍只能标识native-loopback，不能宣称正式shared route/四方向已验。

## 实施要求
1. 先在任务文件写方案与准确写入范围，核对当前逻辑/diff/LF；当前media-control2已有task116/162等未提交差异，必须保留。你独占该workflow的 interactive/SDL接线、相关新hosted桌面准备脚本及必要的cloud_interactive/run_live_cloud桌面适配，不可覆盖其它jobs。
2. 将真实交互job接到标准 `windows-2022`（当前云端已证有interactive session），通过实际 OpenInputDesktop/桌面像素/默认音频端点等预检判定环境，删除私有runner登记/全路径人工变量依赖。不得伪造 `ready` 或跳过实际测试；缺资源仍如实fail并保存原始证据。workflow_dispatch显式关闭交互可以保留为部分运行，但正式gate仍要求完整。
3. 自动准备真正云端音频输出（参考已验根WASAPI方案；只对GitHub-hosted临时VM，保留固定官方签名/URL/hash与许可，不新增付费资源、不改系统签名策略/信任根）。OCR工具使用官方固定版本/哈希/源码许可并自动定位，不让用户填绝对路径。若已有Tesseract即验证版本/来源；安装只在云端。
4. 桌面2560x1440若标准runner不满足，基于fixture真实窗口几何决定合理布局/分辨率方案：可采用正常显示模式切换并记录/恢复，或调现有测试窗口布局以保证目标和renderer可见。不能直接删门槛令遮挡画面假阳性，不能用虚拟显示未签名驱动或testsigning绕过。
5. 把现有 `tests/media/windows/run_cloud.py` 真SDL/Opus音量测试加入同SHA适当hosted job，或复用同producer依赖。要求playback>0、静音清队列、恢复/旧generation拒绝/cleanup，不能dummy device或静音替代。
6. 真实配对30秒两次连接、nonce画面OCR、系统音调Opus/实际播放、OS输入反馈和释放必须实跑并保存原始日志/成功失败证据；只允许标识实际完成层级。不要修改 `scripts/release_media/acceptance.py` 降门槛。
7. 本机禁止运行任何项目、Cargo、Gradle、MSYS、媒体、应用、helper或音频；只允许静态/Python文件fixtures。代码实现后主代理审查提交，在GitHub-hosted执行。不得本机注册selfhosted。禁止rm -rf和输出secret。
8. 独占写入允许 `.github/workflows/media-control2.yml` 中你的job切片、`scripts/media/hosted_desktop/**` 新文件、必要的 `scripts/media/cloud_interactive.py`、`tests/media/windows-client/run_live_cloud.py` 与真实窗口布局代码。不得改MSYS依赖校验/source lock/catalog、Engine/FFI、Android、sharedUI、其它workflow、virtual-display签名策略；冲突接点只报告。
9. 不提交/推送、不派下级代理、不联系别的代理。完整实现后写 `control2/reports/192-hosted-windows-interactive-media.md`，列路径/事实、静态验证、精确hosted执行命令与未解决实际问题。只修实质问题，不空对空过度防御。

## 实施方案（编辑前，2026-11-30）

- 已读取本任务指定的 PLAN、CLOUD-ONLY、D011/D016/D018、116/169/168/150 报告和原生 producer、音量、真实配对脚本；Oreach 为 dev2。目标文件已核对原逻辑和 diff，均为 UTF-8/LF，无 CRLF 或空白错误。工作树既有 task116/162 等差异先保存独立快照，逐 job 比较保留。
- 写入范围：media-control2.yml 的 interactive 输入、interactive-resource、interactive、windows-media-gate 接线，以及 windows-native 中独立 SDL 步骤/证据切片；scripts/media/hosted_desktop/** 新模块；scripts/media/cloud_interactive.py；tests/media/windows-client/run_live_cloud.py、live_sinks.py、input_roundtrip.cpp 的真实窗口布局与证据适配；必要时 windows-host/os_window.cpp 的可见窗口坐标。本任务文件与同名报告是唯一父仓写入。
- 以 windows-2022 实测 OpenInputDesktop、会话、屏幕像素和默认 render endpoint 作为就绪条件；取消私有 runner 登记和人工 OCR 路径。显式 interactive=false 只跳过交互验收，最终门禁仍拒绝该部分运行。
- 新 hosted_desktop 模块复用已验 root WASAPI 环境的 VB-CABLE Pack46 固定来源/哈希/微软 CAT 和厂商签名/安装及驱动库字节检查；不改任何签名或信任策略。OCR 固定官方 Tesseract release，并记录可核验哈希、源码和许可；自动发现并验证，不信任未知已有安装。
- 按真实主屏工作区计算上下分离的目标窗口/renderer 布局，预检窗口实际矩形、可见性、遮挡及桌面像素；完整 nonce/text OCR、30 秒两轮、音频实际消费、OS 输入及断线释放门槛保留，明确只标记 native-loopback。
- SDL/Opus 测试复用 windows-native 的同 SHA 固定 prefix 和 runtime，在云端真实 WASAPI 设备运行现有 tests/media/windows/run_cloud.py；保留播放、归零清队列、恢复、旧 generation 与 cleanup 断言及失败日志。
- 本机只运行 Python 文件/模型和 YAML/AST/hash 校验，不执行 PowerShell/Cargo/Gradle/MSYS、任何媒体/应用或设备 helper；不提交、推送、派发或联系代理。完成后给出新 SHA hosted 命令与实际待验项。


## 实施状态（2026-11-30）

代码和 Python/YAML 静态复核已完成，细节见 `control2/reports/192-hosted-windows-interactive-media.md`。当前本地 `Chenova-Oreach/dev2` 改动未提交、未推送，也没有新 SHA hosted run；真实 Windows 音频安装、SDL/Opus 与两轮配对证据须在后续集成 SHA 的 GitHub Actions 中确认。
