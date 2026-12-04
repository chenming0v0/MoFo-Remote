# 任务 111：Windows WASAPI 目标音匹配

## 交付状态

Oreach `dev2` 当前基线为 `7e098535ca24a7b35610494f42b936c0c611a193`。本轮修改范围限于 `Chenova-Oreach/engine/host/windows/src/audio.rs`、`Chenova-Oreach/tests/media/windows/README.md` 和本报告/任务状态；没有暂存、提交或推送。`audio.rs` 在开始时已包含任务 103 的未提交测试与生产探测改动，本轮只在该文件的 `#[cfg(test)]` 区域完善回录验证，生产静音 fallback 保持原样。

独立审查任务 110 的任务单已读取；其最终报告 `control2/reports/110-review-wave-99-106.md` 在本轮检查时尚未生成。任务 111 自身明确了实际误通过路径，任务 103 报告和源码确认旧门槛只检查非零 capture packet。

## 修复内容

- 保留真实 `eMultimedia` WASAPI render-loopback、GitHub-hosted runner 身份断言、run/SHA 环境证据与原双声道端点检查。仍播放 48kHz、16-bit、stereo、440Hz 的两秒 WAV；幅度使用固定 50 芯片伪随机包络，每片 40ms，强/弱幅度比约 6.67。
- 从 `IAudioClient::GetMixFormat` 解析实际 `WAVEFORMATEX` / `WAVEFORMATEXTENSIBLE`，接受常见 PCM 8/16/24/32-bit 和 IEEE float32/64；逐帧解码左右声道，静音 buffer 作为零值采样处理。未知子格式和不支持位深会令 hosted 验收失败。
- 对每个实际捕获声道，将原始采样按小块平均降至约8kHz以限制搜索量，再对带同一伪随机包络的正弦/余弦模板做最小二乘匹配。匹配会扫描完整回录中的启动偏移，粗搜 437–443Hz（0.5Hz），并在最佳相关峰周围以0.05Hz细搜；双正交基允许 WASAPI 的任意启动相位。
- 左右声道分别要求目标频率误差≤2Hz、拟合峰值振幅≥0.01、编码波形相关≥0.92、SNR≥8dB。整体还要求两个独立声道均通过、端点至少 stereo、捕获完整2秒刺激。证据记录实际格式、采样数、非零包数，以及每声道频率、振幅、RMS、SNR、相关和样本峰值/RMS。
- 增加纯信号测试源码：编码440Hz 双声道通过；438.1/441.9Hz 通过，437.9/442.1Hz 拒绝；静音、编码的540Hz与1000Hz、未编码的持续440Hz/1000Hz 背景拒绝；单声道和右声道静音拒绝。增加 PCM/float 常用样本解码回归。

生产 `probe()` 的错误路径仍返回 `AudioUnavailable`，由 Windows host 既有逻辑回落到 `muted_capabilities()`。测试音只在 ignored hosted test 中播放，不进入产品启动或生产探测。

## 静态与纯数据验证

- `rustfmt --edition 2021 --check engine/host/windows/src/audio.rs` 通过，作为 Rust 解析/格式静态检查；未运行 Cargo、编译器或 Rust 测试。
- 临时脚本 `.local/control2-ci/wasapi-tone-111/simulate.py` 通过 Python AST 检查和数据仿真。结果：准确编码目标音频的相关为1.0、SNR为120dB；50/53ms 异步启动偏移仍通过；22.05/44.1/48kHz mix rate 下53ms偏移样例相关均约0.967、SNR约11.5dB；无编码包络的持续440Hz背景相关约0.813、SNR约2.89dB，双门槛拒绝；静音、540Hz、1000Hz及频率容差内外边界均符合预期。单声道与缺失右声道的聚合条件拒绝。
- Oreach 限定路径 `git diff --check` 通过；`audio.rs` 和 README 为 UTF-8/LF、没有 CRLF/裸 CR、末尾换行完整。Python 仿真脚本的 AST 检查通过。
- 本机没有播放或录制音频，没有运行 WASAPI、Rust/Cargo、应用、Sunshine/Moonlight、驱动或媒体程序。

## GitHub-hosted 重验

只在 GitHub hosted Windows x64 runner 上，对含有本轮 `audio.rs` 与 README 的同一 SHA 执行；README 的重验入口现在还会核对 evidence 的 `run_id`/`source_sha` 和两条独立声道阈值：

```powershell
$env:OREACH_WASAPI_EVIDENCE = "$env:RUNNER_TEMP/wasapi-loopback-recording.json"
cargo test --manifest-path engine/Cargo.toml -p oreach-host-windows `
  cloud_wasapi_loopback_records_stereo_test_tone -- --ignored --nocapture
if ($LASTEXITCODE -ne 0) { throw '真实 WASAPI loopback 目标音验证失败' }
$evidence = Get-Content $env:OREACH_WASAPI_EVIDENCE -Raw | ConvertFrom-Json
if ($evidence.status -ne 'passed' -or $evidence.source_sha -ne $env:GITHUB_SHA -or $evidence.run_id -ne $env:GITHUB_RUN_ID) { throw 'WASAPI 证据状态或 SHA/run 绑定不匹配' }
if (@($evidence.channel_analysis).Count -ne 2) { throw '必须保留左右声道独立结果' }
foreach ($channel in $evidence.channel_analysis) {
  if (!$channel.accepted -or [math]::Abs($channel.frequency_hz - 440) -gt 2 -or $channel.peak_amplitude -lt 0.01 -or $channel.coded_waveform_correlation -lt 0.92 -or $channel.snr_db -lt 8) { throw "WASAPI 声道 $($channel.channel) 未通过目标音验证" }
}
```

截至报告编写时，没有包含本轮差异的新提交 SHA 或 hosted 运行结果；真实 WASAPI mix format 解码、目标音回录与云端 Rust 测试仍待同 SHA GitHub-hosted Windows 执行。
