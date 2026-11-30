# 任务 116：Windows WASAPI 目标音回归接入 hosted 自动门禁

## 目标
接手独立审查115发现的 P2：`cloud_wasapi_loopback_records_stereo_test_tone` 是 `#[ignore]`，虽有强440Hz目标音匹配，但当前 `media-control2.yml` 没有执行该测试。把它接入自动 GitHub-hosted Windows CI，并确保实际回录 JSON 的 run/SHA/左右声道频率、幅度、编码相关、SNR与捕获时长门槛被验证，失败会让最终 `windows-media-gate` 失败，真实失败证据以 `if: always()` 上传。

## 必读与范围
工作根 `C:/Users/HEI/Desktop/MoFo-Remote(2)`，目标 Oreach `dev2`。读取任务111、报告111/115、`engine/host/windows/src/audio.rs` 的 ignored 测试与证据 schema、`.github/workflows/media-control2.yml` Windows job/gate、`tests/media/windows/README.md`、失败run `46294303680`及 root audio baseline `46287039506`。

独占写入：
- `Chenova-Oreach/.github/workflows/media-control2.yml`
- `Chenova-Oreach/tests/media/windows/README.md`（确需同步时）
- 本任务、`control2/reports/116-windows-audio-hosted-gate.md`

不得修改 `audio.rs`、Windows产品实现、Oreach Cargo.lock/manifest、Android、Engine其他代码、来源/签名、其他 agent 改动或 `engine-control2.yml`。不提交 Git、不联系/派生代理。

## 实施与验收要求
1. 在独立 `windows-2022` hosted job 执行固定 Rust 1.100.1、锁定依赖的 ignored WASAPI测试，不依赖 MSYS/Sunshine构建先成功；确保新job属于最终 `windows-media-gate` 的 `needs`，因此漏跑/失败均不能误绿。
2. 设置 `$RUNNER_TEMP/wasapi-loopback-recording.json`，无论成功或失败都保存 Rust测试日志、JSON（若已生成）和 BUILD-INFO/源码SHA/hash；上传使用 `if: always()`。只在 JSON schema和身份匹配 `github.sha/run_id/run_attempt`、两个独立声道全部满足440Hz±2、幅度≥0.01、相关≥0.92、SNR≥8dB、完整2秒捕获时通过；没有JSON/来源错误/哈希不符必须失败。
3. 完成 workflow YAML静态解析、`git diff --check`、UTF-8/LF和JSON-schema/fixture负例；本机可做纯Python静态/合同脚本，不执行 Rust/Cargo/音频。
4. 严禁本机 WASAPI、音频播放/录制、Sunshine/Moonlight、应用、驱动、Cargo/Gradle构建或项目测试。所有实际声音门禁必须由 GitHub-hosted Windows 执行。
5. 报告需列精确workflow job/needs、schema断言、artifact命名、原始已有失败/证据、静态结果和云端重跑命令，并明确当前仍无新SHA hosted音频回录结果。

## 实施状态
本地 workflow 接线、证据校验与任务报告已完成；尚无包含本次 workflow 改动的新 SHA hosted WASAPI 回录结果。实现与验证细节见 `control2/reports/116-windows-audio-hosted-gate.md`。
