# 95：Windows 声音及副屏接手报告

## 交付状态

Windows 路径已接线到真实声音与 helper 生命周期：host 只在真实 WASAPI loopback 可初始化且可取得 `IAudioCaptureClient` 时宣告 stereo；client 同时核对本机 SDL/Opus 播放能力和本次可信 host offer，成立后协商 stereo；播放器通过 SDL 对 PCM 应用实时音量，音量归零立即静音并清除待播 Opus 与 PCM。被控端现在在本次授权后显式选择实际显示器或受控虚拟副屏；helper 返回的 GDI `display_id` 原样交 Sunshine，停止 host/route 并 join 后才关闭 helper lease 与恢复拓扑。驱动安装和卸载有各自的确认与 Windows UAC 动作。

**本机静态检查通过；本机未运行任何编译、应用、测试 runner、Sunshine/Moonlight、媒体、helper 或驱动。** 因此 WASAPI、SDL 输出、管理员 helper、签名链、设备枚举、虚拟显示创建和 CCD 恢复均没有真实运行通过结论。现有 `virtual-display/source-manifest.json` 仍将 `production_installable` 设为 `false`；随包 helper 尚无已验收的 Authenticode 签名发行物，签名 helper/驱动资产尚未接入安装包，故虚拟副屏生产安装仍被该真实发行条件阻塞。

## 实施前核对与方案

在编辑前已读取共同交接要求、`control2/CLOUD-ONLY.md`、任务92/95、报告66/74/77/81/84/85/86、`virtual-display/docs` 和冻结的 `contracts/media-v1.md`。任务92报告只有方案，任务95独占范围起初没有 diff；限定路径的 `git diff --check` 通过。初始检查确认：host 的音频探测只初始化 loopback，却在任何 mix-format 声道数下报告 stereo；共享 host 未准备时只提供 muted；client 的共享端口固定 muted，`setVolume` 返回 unsupported；桌面共享时 host 总选枚举首屏；helper 已具备长驻 `lease` JSONL、真实 GDI ID、`stop/restored` 与 `recover` 协议，但 FFI 没有持有它的受信 owner。

按授权完成四部分：以真实 endpoint/capture service 决定 WASAPI 能力，并让 host options、offer 和 client options使用同一 stereo 条件；把同进程 Windows sink 的音量设置按媒体 ID 与 generation 隔离；新增只在 Windows FFI 内使用的虚拟显示 package/broker/lease owner，管理员确认、hash/签名检查、取消和恢复都在该边界内完成；为真实音量、WASAPI 及显示拓扑恢复增加仅供 hosted Windows 使用的验证源码。

## 实现与接口

`engine/host/windows/src/audio.rs` 在当前线程初始化真实 COM/WASAPI，读取默认 render endpoint 的 mix format，要求至少双声道，初始化 shared loopback，取得 `IAudioCaptureClient`，再执行 Start/Stop。任一步失败均保留原生错误码并回退为只支持 muted。Windows host 尚未 prepare 时也走真实探测；正式 prepare 再探测一次，可信 offer 仅报告实际成功的能力。

client options 只在本机 SDL 音频设备、Opus stereo decoder 可用，且同 session、generation、host role 的可信 offer 同时声明 `system_capture=true` 与 stereo 时选择 stereo；否则选择 muted。`WindowsSinkFactory` 创建 owner 后，将默认音量设为 0。新的私有 Windows C ABI 按 `media_id + generation` 找当前 sink，再调用 SDL/Opus 音量边界；范围仅接受 0–100。增益作用于实际送入 SDL 的 float PCM。设为 0 时先更新原子增益、锁住 SDL 回调并清空 Opus 队列与 PCM 环形缓冲；回调输出静音，播放统计不增加。恢复音量后同一 sink 继续解码/播放。原 `stop → worker join → SDL close → Opus decoder destroy → queue clear → owner destroy → pin release` 次序保留。

桌面共享被控端现在显示本机实际 GDI 显示器列表，并加入明确的“创建受控虚拟副屏”选项。虚拟选项要求先完成独立的驱动安装；开始会话时，Windows FFI 验证随包资产、恢复旧 topology、获取新的管理员 helper lease，并只接受 helper 返回且已重新枚举的真实 `\\.\DISPLAYn` ID。该 ID 绑定到同一授权，host prepare 不接受别的 ID；显示列表的 `virtual_display` 也按当前 helper lease 的 GDI ID 精确标记，不再按 adapter 名称猜测。普通物理屏共享仍可独立使用。

helper 仅能从安装根下 `resources/media/virtual-display/` 启动。启动前核对 `asset-hashes.json` 中固定的 helper SHA-256、Windows Authenticode 状态、固定驱动 INF/DLL/CAT 的 SHA-256、CAT 的 Windows 信任状态及 SignPath signer 指纹；不合格资产不会提权或安装。驱动安装和卸载是 Windows 主窗口上两项单独操作，用户先确认，之后才调用 `ShellExecuteExW(runas)`。卸载脚本只接受唯一且 INF/DLL hash 匹配的目标包；现有其他驱动或不唯一结果会拒绝。应用启动、普通共享或 client 会话都不会安装或卸载驱动。

长驻 helper broker 以管理员身份托管原有 helper。应用进程持有随机命名的本机 named-pipe lease、helper stdout reader、broker 进程和私有恢复目录；拒绝远程 pipe 客户端，并核对连接 PID 是本次 broker。正常停止先等待 Engine 的 Sunshine/route/host stop 与 join，然后向 helper 发 `stop`，核对 `restored`、broker 退出和恢复目录清理成功，最后才释放 owner。取消通过关闭本机 pipe 让 helper stdin EOF 收尾；恢复失败、busy 或进程仍活动时保留同一 owner，授权释放可重试。下一次启动若发现旧 journal，则经管理员确认后调用 helper `recover`，最多等待恢复 lease 释放，不覆盖冲突 topology。

Windows FFI 在 `#[uniffi::export] impl Engine` 增加以下本机调用，未改 FFI `lib.rs`/`trusted.rs`，不改变 `media-v1`、Android、common 或网络协议：

```rust
media_set_volume(authorization_id: u64, media_id: u64, generation: u64, percent: i32) -> Result<(), EngineError>
media_virtual_display_start(authorization_id: u64, width: u32, height: u32, hz: u32) -> Result<String, EngineError>
media_virtual_display_driver_install(user_confirmed: bool) -> Result<(), EngineError>
media_virtual_display_driver_uninstall(user_confirmed: bool) -> Result<(), EngineError>
```

桌面共享 `SharedMediaBackend` 分别接入音量和虚拟屏 start；已有 common UI 音量控件现在能驱动原生 sink，仍从 0 开始。物理/副屏选择由 Windows 平台端口的本机对话框完成。司机管理在 Windows 设置入口上各有确认框和状态文字。

## 云端验证入口

**真实 Windows SDL/Opus 音量与静音清队列：**在主代理安排的 GitHub hosted Windows x64 runner、使用已有 Windows media prefix 运行：

```powershell
python tests/media/windows/run_cloud.py `
  --build "$env:RUNNER_TEMP/oreach-volume95" `
  --prefix C:/cloud/media-prefix `
  --runtime-bin C:/msys64/ucrt64/bin `
  --output "$env:RUNNER_TEMP/oreach-volume95-evidence"
```

该入口自身拒绝本机和非 hosted runner，构建 SDL/Opus 原生 sink/harness 后通过真实 SDL 设备播放，并检查归零前后播放计数、恢复音量、过期 generation、stop/join 和 cleanup。真实 WASAPI host 能力检查：

```powershell
cargo test --manifest-path engine/Cargo.toml -p oreach-host-windows `
  cloud_wasapi_loopback_exposes_real_stereo_capture -- --ignored
```

**真实副屏设备测试需要先满足签名发行输入。**随包安装根需要包含通过 Authenticode 的 `oreach-vdd.exe` 和与 `source-manifest.json` 完全匹配的 `official-driver/{MttVDD.inf,MttVDD.dll,mttvdd.cat}`；`asset-hashes.json` 需来自该同一发行包。任务77/84当前只提供未签名 helper 构建路径，故该云端测试在现状下会在 signature preflight 明确失败，不能将失败或缺包记为设备测试通过。签名发行资产提供后，才在专用、空闲的 GitHub hosted Windows 设备任务设置并执行：

```powershell
$env:OREACH_VDD_RUN_DEVICE_TEST = 'true'
$env:OREACH_MEDIA_INSTALL_ROOT = 'C:/cloud/oreach-install'
$env:OREACH_VDD95_EVIDENCE = "$env:RUNNER_TEMP/vdd95-evidence.json"
cargo test --manifest-path engine/Cargo.toml -p oreach-ffi `
  cloud_signed_helper_adds_one_real_display_and_recovers_original_topology -- --ignored
```

测试先拒绝已有 MttVDD 包/显示器，再验证 helper/驱动签名与 hash，在该专用测试中显式安装驱动，创建 lease，检查新增 GDI ID，正常 stop/恢复，随后断开 broker pipe 模拟应用取消/崩溃，检查 helper EOF 仍恢复相同 topology，最后只移除本次固定驱动包。必须归档 hosted run 的 SHA、driver/hash 证据、实际 ID、恢复前后显示清单及 uninstall 结果；没有这些结果时，副屏安装/设备恢复保持待验。

## 静态结果与精确文件

Rust `rustfmt --edition 2021 --config skip_children=true --check` 对全部改动 Rust 源码通过。指定 30 个 tracked/untracked 目标源码、测试和说明完成 UTF-8、无 BOM、LF、末尾换行、无尾随空白检查；新增 JSON 文件解析通过，Windows 云端 Python runner AST 解析通过。限定目录 `git diff --check` 无错误。没有构建/类型编译/测试执行、Git 写入、代理联系或外部写入。

Oreach 修改路径（均相对 `Chenova-Oreach/`）：

- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopEnginePort.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/DesktopWindow.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaBackend.kt`
- `desktopApp/src/main/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPort.kt`
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaFixture.kt`
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/SharedMediaMappingTest.kt`
- `desktopApp/src/test/kotlin/io/github/chenming0v0/oreach/desktop/media/shared/WindowsMediaPlatformPortTest.kt`
- `engine/ffi/src/assembly/api.rs`
- `engine/ffi/src/assembly/authorization.rs`
- `engine/ffi/src/assembly/mod.rs`
- `engine/ffi/src/assembly/windows.rs`
- `engine/ffi/src/virtual_display/mod.rs`
- `engine/ffi/src/virtual_display/admin.rs`
- `engine/ffi/src/virtual_display/process.rs`
- `engine/ffi/src/virtual_display/tests.rs`
- `engine/host/windows/src/audio.rs`
- `engine/host/windows/src/display.rs`
- `engine/host/windows/src/lib.rs`
- `engine/host/windows/src/worker.rs`
- `engine/client/windows/native/audio_opus.cpp`
- `engine/client/windows/native/audio_opus.h`
- `engine/client/windows/native/media_windows.cpp`
- `engine/client/windows/native/windows_control.h`
- `engine/client/windows/sources.json`
- `engine/client/windows/src/native.rs`
- `engine/client/windows/src/sink.rs`
- `tests/media/windows/CMakeLists.txt`
- `tests/media/windows/audio_volume_smoke.cpp`
- `tests/media/windows/run_cloud.py`
- `tests/media/windows/README.md`

本报告：`control2/reports/95-windows-takeover.md`。当前实际交付是源码接线和静态复核；真实云端测试及 Authenticode helper 发行资产仍由主流程后续提供。
