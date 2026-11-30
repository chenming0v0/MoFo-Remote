# 任务 116：Windows WASAPI 目标音 hosted 门禁

## 交付状态

实现已留在 `Chenova-Oreach` 的 `dev2` 工作树，没有暂存、提交或推送。改动限定在 `.github/workflows/media-control2.yml`、`tests/media/windows/README.md`、本报告和任务 116 状态。未修改 `audio.rs`、Cargo manifest/lock、产品逻辑、Android、其他 CI 或其他代理的改动。

独立审查 115 指出的 ignored WASAPI 440Hz 用例现已接入自动 GitHub-hosted Windows job。独立 job 不依赖 Sunshine/MSYS 原生构建，并被最终 `windows-media-gate` 列为必需 `needs`。门禁会逐声道检查证据 JSON 和实际指标；测试或 JSON 校验失败都会使该 job 失败，artifact 上传使用 `if: always()` 保存失败证据。

## workflow 实现

文件：`Chenova-Oreach/.github/workflows/media-control2.yml`

- 新增 `windows-wasapi-tone`，使用 `windows-2022`、45 分钟 job timeout，独立 checkout；不依赖 `windows-native`、`sources-and-sunshine` 或 MSYS。现有 push path 已覆盖 `engine/host/windows/**`，修改 workflow 本身也会触发 workflow。
- 固定安装 Rust `1.100.1` 的 `x86_64-pc-windows-msvc` target，执行：

  ```powershell
  cargo +1.100.1 test --manifest-path engine/Cargo.toml --locked --target x86_64-pc-windows-msvc -p oreach-host-windows cloud_wasapi_loopback_records_stereo_test_tone -- --ignored --nocapture
  ```

- 测试输出保存到 `wasapi-test.log`；原始 JSON 仍写入测试约定的 `$RUNNER_TEMP/wasapi-loopback-recording.json`。
- `BUILD-INFO.json` 记录 repository、checkout/GitHub source SHA、run ID、run attempt、ref、GitHub-hosted Windows 身份、Rust toolchain/target，以及 `audio.rs` 和 `engine/Cargo.lock` 的 SHA-256。Python 验证步骤会重新计算文件 hash 并执行 `git rev-parse HEAD`，确保它们与 `GITHUB_SHA` 一致。
- `Validate WASAPI evidence and bind it to this run attempt` 设置 `if: always()`。它同时检查 cargo step outcome 与退出码，并验证以下原始录音 JSON 字段：
  - `status=passed`、`run_id` 和 `source_sha` 必须等于当前 workflow 环境；`endpoint_role=eMultimedia`。
  - `target_hz=440`、`frequency_tolerance_hz=2`；采样率为正整数、声道数至少 2，`captured_frames >= sample_rate * 2`。
  - `channel_analysis` 必须恰有 channel 0/1 两条记录，且每条 `accepted=true`；`frequency_hz` 在 438–442Hz，`peak_amplitude >= 0.01`、`coded_waveform_correlation >= 0.92`、`snr_db >= 8`。
  - JSON 的 `thresholds` 必须与 Rust 报告值一致：0.01、0.92、8dB。指标通过但 cargo 测试失败、身份字段错配、证据缺失或畸形 JSON 均会令验证步骤返回非零。
- 原始录音 JSON 没有 `run_attempt` 字段。为避免修改超出授权范围的 Rust 测试，run attempt 由同一 artifact 中的 `BUILD-INFO.json` 和 `validation.json` 绑定；验证结果同时记录原始录音 JSON、BUILD-INFO 和测试日志 SHA-256，artifact 名包含同一 run ID/attempt。
- job 首步在 checkout 前创建带本次 run/SHA/attempt 的 `collection-state.json`。若 checkout 或工具链安装失败，后续 always-run 验证仍会将缺失项写为失败并更新 collection-state。
- `media-wasapi-tone-${{ github.run_id }}-${{ github.run_attempt }}` artifact 由 `if: always()` 上传，包含初始与最终 collection-state、BUILD-INFO、完整测试日志、可用的原始 JSON 和 `validation.json`。即使 Rust 测试未能写出录音 JSON，失败日志、退出码与失败验证结果仍可上传。artifact 上传动作失败会使 job 失败。
- `windows-media-gate.needs` 新增 `windows-wasapi-tone`。现有 gate 检查每个 need 的结果必须为 `success`，因此 ignored 测试跳过、执行失败、证据校验失败或 artifact 上传失败都会阻止 gate 通过。

## 既有云端证据与边界

任务 115 检查的 Oreach run `46294303680` 使用旧 SHA `7e098535ca24a7b35610494f42b936c0c611a193`。该 run 的 Android client 失败、最终 `windows-media-gate` 失败，且 Windows 原生构建在 MSYS 来源阶段失败。它发生在本任务改动前，不能证明本次 WASAPI 自动门禁已经运行。

root audio baseline run `46287039506` 的 `result.json`、`analysis.json` 与 `recording-files.json` 已复核：它属于 `github-hosted-windows-vb-cable-wasapi-environment`，顶层明确为 `media_e2e=not-run`；analysis 记录的是 NAudio 环境播放/回录的 6 个测试音。这证明该 hosted 环境/录音路径当时可用，但不是 Oreach Rust `cloud_wasapi_loopback_records_stereo_test_tone` 的证据。现有下载 JSON 中没有 Rust 测试专用 `channel_analysis`/`wasapi_loopback_recording` 结果，因此没有可冒充新门禁的历史回录数据。

## 静态验证

- workflow YAML 由 PyYAML 解析；同时检查 `windows-wasapi-tone` 使用 `windows-2022`、运行固定 toolchain 的 `--locked -- --ignored` 命令、包含 always-run artifact 上传，且 `windows-media-gate.needs` 引用了该 job。
- 从 workflow 的内嵌 Python 校验块提取源文本进行语法解析，并用纯 JSON 夹具核验：有效双声道样例通过，attempt/source/run 错配、缺少证据、缺少声道、频率越界、幅度/相关/SNR不足、捕获不足 2 秒及测试失败均拒绝，**12/12 预期结果正确**。此验证只运行 Python/YAML/JSON，不启动 Rust/Cargo/WASAPI/音频或应用。
- 限定路径 `git diff --check`、UTF-8/LF 与最终换行检查通过；根仓和 Oreach 其他并行差异保持原样。

## GitHub-hosted 重验

本地未提交改动不会触发 GitHub。将任务改动按既定流程进入 Oreach `dev2` 后，运行：

```powershell
gh workflow run media-control2.yml --repo chenming0v0/Chenova-Oreach --ref dev2
```

确认该次 run 的 `windows-wasapi-tone` 与 `windows-media-gate` 均为 success，并下载同次尝试的 artifact：

```powershell
gh run list --repo chenming0v0/Chenova-Oreach --workflow media-control2.yml --branch dev2 --limit 1
gh run download <run-id> --repo chenming0v0/Chenova-Oreach --name "media-wasapi-tone-<run-id>-<run-attempt>" --dir wasapi-tone-artifact
```

截至本报告生成时，尚无包含本次 workflow 的新 SHA hosted run，也没有新的真实 WASAPI 440Hz 回录 JSON；只有上述已有环境评估证据。新 SHA 的真实 Windows hosted 录音、指标与 artifact 成功上传仍待 GitHub 执行确认。
