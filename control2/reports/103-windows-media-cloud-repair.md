# 103：Windows 音频与副屏云端修复报告

## 交付状态

任务103仅在 `dev2` 工作树修改，未提交 Git。新增 Oreach hosted WASAPI 真录音回归：向 Windows 默认多媒体 render endpoint 播放固定 48kHz 双声道 PCM 测试音，再从同一 `eMultimedia` endpoint 的 WASAPI loopback 实际读取采样；测试要求至少 500ms 帧数据和非零录音包，并按需输出绑定 run ID、源码 SHA、格式及录音计数的 JSON。生产 host 探测也使用 `eMultimedia`，探测失败继续回退为静音。

本轮没有本机编译或执行测试。Rust 格式、API 定义核对、行尾和 diff 静态检查通过。新回归的 Windows hosted 编译、真实回录和正式 EXE 打包均待同 SHA 云端运行；虚拟副屏真实设备门槛继续保持阻断状态，直到提供已验签的 helper/驱动发行资产并获得实际设备安装、GDI 输出与拓扑恢复证据。

## 实施前基线与方案

工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，目标仓库 `Chenova-Oreach`，当前分支 `dev2`，接手 HEAD `7e098535ca24a7b35610494f42b936c0c611a193`。已读取任务103、报告92/95/86，复核 Windows media/FFI 源码以及相关 hosted 运行与日志。写入范围仅为任务103允许的 Windows host 与 `tests/media/windows/**`，另写本报告。

GitHub 证据：

- Oreach `Windows Control2` run [46270202552](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46270202552) 在 `DesktopMediaFullscreen.kt:28` 报 `WinDef.BOOL` 不能传给 Kotlin `Boolean`。dev2 提交 `0799d99` 已改为 `.booleanValue()`；当前源码包含修复。最新 Oreach run [46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680) 的 Kotlin job 成功编译桌面媒体模块。
- run `46294303680` 的 Windows native producer 在完整源码封存失败，日志指出 `mingw-w64-gettext-1.0-1.src.tar.zst` 没有上游源码实体；同 run 的 `windows-sunshine` job也在来源/源码打包失败。该归档管线不在任务103允许修改范围，Windows Control2 完整打包与本轮媒体测试因此未被执行。
- 虚拟显示 run [46294309255](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309255) 的 helper 与驱动构建步骤成功；该次 `device_test` 未启用，设备 job 被跳过，acceptance 因没有真实安装、显示扩展、像素与拓扑恢复证据而失败。当前随包 helper 尚无 Authenticode 签名发行资产，`production_installable=false` 维持关闭。
- 根仓独立 Windows 音频环境 run [46287039506](https://github.com/chenming0v0/MoFo-Remote/actions/runs/46287039506) 在根仓 SHA `533298ced50a94267721b7778c356dddde1c0189` 成功，证明该次 VB-CABLE/WASAPI 环境验收完成；它不替代 Oreach Sunshine host、客户端 SDL 播放或当前 Oreach 源码的 hosted 结果。

实施方案是在 Oreach host 的 ignored hosted 测试中播放已知音调并采集真实 loopback packet，保存明确的录音计数与 HRESULT；不在产品启动时播放探测音，不将端点枚举或静音数据计为录音。报告95已有的授权音量和副屏 owner 实现只做静态复核，不扩大至任务103禁止目录。

## 实际改动与验证范围

### WASAPI 真实回录

`engine/host/windows/src/audio.rs` 的 production probe 与 hosted 回归均选择 `eRender/eMultimedia`。probe 仍实际初始化共享模式 loopback、取得 `IAudioCaptureClient` 并 Start/Stop；COM/WASAPI 错误继续保留 HRESULT 并让 host 能力降为 muted。

新增 ignored 测试 `cloud_wasapi_loopback_records_stereo_test_tone`：要求 GitHub hosted Windows 环境；创建固定 2 秒、440Hz、48kHz、双声道 PCM WAV，经 Windows 音频端点播放，同时轮询 WASAPI loopback；读取的 buffer 必须包含非零 PCM 样本，累计录音不少于 500ms。测试核对双声道、采样率、录音帧数和非静音包数。若 `OREACH_WASAPI_EVIDENCE` 已设置，输出带 run/SHA、endpoint role、sample rate、channels、captured frames 和 acceptance 状态的 JSON；失败 HRESULT 写入测试日志。

这项测试直接覆盖 loopback 实际录音能力。没有数据、只有静音包、访问被拒绝或格式不是双声道都失败；生产 fallback 仍只提供 muted。

### 音量、显示器与副屏 owner 静态复核

- FFI 建立 `WindowsSinkFactory` 时 `initial_audio_volume=0`。`set_client_volume` 要求有效授权、client 角色、已启动媒体，且 media ID/generation 与当前 start 结果一致后才设置 SDL sink。
- 原生 sink 回调统计设备消费的媒体采样；音量归零时共享端口清理待播 Opus 包与 PCM，停止流程等待 worker join 后关闭 SDL/解码器。`tests/media/windows/audio_volume_smoke.cpp` 的 hosted 回归保留实际 SDL 设备、静音清队列、恢复播放、旧 generation 拒绝与 cleanup 检查。
- Windows 被控端要求用户选择实际显示器或虚拟副屏。虚拟副屏启动受当前 host 授权约束，FFI 使用 helper 实际返回并重新枚举的 GDI `display_id`；helper/驱动 hash 与 Authenticode 在提权前验证。
- authorization release 先停媒体并等待 Closed、join worker、关闭 route，再调用 `stop_virtual_display`；helper 必须确认 `restored` 才清除 owner。失败保留 owner 供重试。安装/卸载仍需桌面设置中的独立确认和管理员流程。
- 虚拟显示设备测试保持 ignored hosted-only，要求签名 helper 与固定签名驱动、真实新增 GDI ID、stop/恢复后清单相同、broker EOF 恢复和只卸载本次固定驱动包。当前签名 helper 缺失，测试不能报告通过。

本任务实际修改：

- `Chenova-Oreach/engine/host/windows/src/audio.rs`
- `Chenova-Oreach/tests/media/windows/README.md`
- `control2/reports/103-windows-media-cloud-repair.md`

此前 `Windows Control2` Kotlin `BOOL` 修复已包含在提交 `0799d99`，本轮没有重复编辑该文件。

## 静态检查

- `rustfmt --edition 2021 --check engine/host/windows/src/audio.rs` 通过。仅运行 Rust 格式工具，没有调用 Cargo、Gradle、CMake、编译器或测试 runner。
- 已从缓存的 `windows 0.62.2` API 源码核对 `PlaySoundW`、`SND_*`、`IAudioCaptureClient::{GetBuffer,ReleaseBuffer,GetNextPacketSize}` 与 `AUDCLNT_BUFFERFLAGS_SILENT` 签名/常量；核对 `PCWSTR::null()` 定义。
- `git diff --check -- engine/host/windows/src/audio.rs tests/media/windows/README.md` 通过。目标文件为 UTF-8/LF、无 CRLF，末尾换行完整。
- Oreach 仓库和根仓当前分支均为 `dev2`。未暂存、提交或推送；没有本机安装/启动 Sunshine、Moonlight、应用或驱动，也没有本机音频播放、录音、编译或媒体运行。

## Hosted 验收命令

### WASAPI loopback 真实录音

只在 GitHub hosted Windows x64 runner 执行，并对包含本轮文件的同一 SHA 采证：

```powershell
$env:OREACH_WASAPI_EVIDENCE = "$env:RUNNER_TEMP/wasapi-loopback-recording.json"
cargo test --manifest-path engine/Cargo.toml -p oreach-host-windows `
  cloud_wasapi_loopback_records_stereo_test_tone -- --ignored --nocapture
if ($LASTEXITCODE -ne 0) { throw '真实 WASAPI loopback 录音失败' }
Get-Content $env:OREACH_WASAPI_EVIDENCE
```

保存测试日志与 JSON，核对 `source_sha`、`run_id`、`status=passed`、双声道、至少 500ms 帧和 `nonzero_capture_packets>0`。

### Windows SDL/Opus 音量

```powershell
python tests/media/windows/run_cloud.py `
  --build "$env:RUNNER_TEMP/oreach-volume103" `
  --prefix C:/cloud/media-prefix `
  --runtime-bin C:/msys64/ucrt64/bin `
  --output "$env:RUNNER_TEMP/oreach-volume103-evidence"
```

要求实际 SDL 设备播放、归零期间消费计数不增长、恢复音量后继续播放、旧 generation 拒绝及 stop/join 清理证据全部通过。若交付为 artifact，连同同 SHA 的 Windows DLL/EXE 与构建记录保存。

### 完整 Windows 构建

先等同 SHA 的 `Media Native Control2` producer 成功并产出 `media-windows-candidate-assets-<run>-<attempt>`，再在 GitHub hosted runner 运行 `Windows Control2`。它会生成该 producer 的 Kotlin bindings、运行 shared UI 检查、打包 EXE/便携镜像并执行 Windows smoke。不能把旧 SHA producer 传给新源码构建。

### 虚拟副屏真实设备验收

只有已签名 helper、与固定清单一致的官方驱动成员和签名 hash 位于 `$OREACH_MEDIA_INSTALL_ROOT/resources/media/virtual-display/` 后，才能在专用 GitHub hosted Windows 设备任务运行：

```powershell
$env:OREACH_VDD_RUN_DEVICE_TEST = 'true'
$env:OREACH_MEDIA_INSTALL_ROOT = 'C:/cloud/oreach-install'
$env:OREACH_VDD95_EVIDENCE = "$env:RUNNER_TEMP/vdd103-evidence.json"
cargo test --manifest-path engine/Cargo.toml -p oreach-ffi `
  cloud_signed_helper_adds_one_real_display_and_recovers_original_topology -- --ignored --nocapture
```

必须保存真实 helper/驱动签名与 hash、新增 display ID、恢复前后 GDI 列表、broker EOF 恢复与卸载结果。现有 helper workflow 只生成未签名 helper；在获得签名发行资产前，该命令预期会在提权前被可信资产检查拒绝，副屏状态保持待验。

## 结果边界

`0799d99` 已修正旧 Windows Kotlin BOOL 类型错误，且新近 `46294303680` Kotlin job通过。任务103补入了真实 WASAPI 录音回归与命令，但当前工作树按要求未提交，因此新代码还没有对应 hosted 编译或录音结果。Oreach 最新完整 gate `46294303680` 被 Windows native 来源归档、Sunshine 来源封存及其他失败 job 阻断；虚拟显示 `46294309255` 只证明 helper/驱动构建成功，未运行设备 job。声音与副屏能否在 Oreach 正式应用中工作，仍以同 SHA hosted 回录、正式 EXE 和签名设备恢复结果为准。
