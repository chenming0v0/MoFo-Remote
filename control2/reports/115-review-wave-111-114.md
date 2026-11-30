# 任务 115：111–114 独立审查报告

- 审查日期：2026-11-29
- 工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`
- 仓库：`Chenova-Oreach`，分支：`dev2`
- 目标：独立审查 111–114 的实现、纯数据与 mock 证据、Rustfmt 变更及 hosted 门禁；本次没有修改实现、workflow、锁文件或报告 111–114。

## 独立结论

确认 **1 项 P2 门禁缺口**：111 新增的真实 WASAPI 编码目标音测试标记为 `#[ignore]`，仓库的自动 workflow 没有执行它。常规 hosted CI 因此可以在没有实际验证这项双声道 440Hz 回录的情况下通过相关 job。应将测试与 run/SHA/声道阈值证据检查接入 GitHub-hosted Windows job。

对 `PlaySoundW` 的 API 组合和缓冲区生命周期进行了核对，没有确认实际生命周期缺陷。微软文档允许 `SND_MEMORY | SND_ASYNC`，并要求异步播放期间内存波形保持有效。当前两秒 WAV 保存在局部 `Vec` 中；成功路径至少收集三秒 loopback 数据，错误路径由后声明的 `StopTestTone` guard 在 `Vec` 释放前调用 `PlaySoundW`，传入 `pszSound = NULL`。微软将 `SND_PURGE` 标为不支持，但同时明确空 `pszSound` 是停止异步波形播放的方法，因此现有调用不构成已证实的提前释放问题。

112/114 的 Android 证据收集与退出码门禁，在 13 条独立绝对路径 stub 场景中通过；113 的十份格式差异在非导入 token 与导入树审计中保持等价。以上属于源码、纯 Python、shell mock 和静态证据，**不是新 SHA 的 GitHub-hosted 验收**。

## 发现

### R115-1 — P2：真实 WASAPI 目标音回录没有接入自动 hosted gate

**位置：** `Chenova-Oreach/engine/host/windows/src/audio.rs:741-744` 将 `cloud_wasapi_loopback_records_stereo_test_tone` 标为 `#[ignore]`。`Chenova-Oreach/.github/workflows/media-control2.yml:130-135` 的 Windows 原生 job 运行 `host_lifecycle` 并构建 host harness，没有执行该 ignored 测试。`Chenova-Oreach/.github/workflows/engine-control2.yml:105-106,173-174` 的 workspace 测试也没有 `--ignored`。对 Oreach 全部 workflow 的检索未发现该测试名或 `OREACH_WASAPI_EVIDENCE`。

README 中的 `Chenova-Oreach/tests/media/windows/README.md:21-31` 只提供手动重验入口，不能成为每次 push/PR 的自动门禁。触发条件是常规 CI 运行而没有额外手动执行该命令；结果是工作流可以在未回录并匹配编码 440Hz WAV 的情况下通过，后续回归仍可能漏检这项已知误验收路径。

**最小修复：** 在 GitHub-hosted Windows job 显式运行该 `--ignored` 测试；校验 evidence JSON 的 `status`、`source_sha`、`run_id` 和左右声道阈值；失败时令 job 失败，并通过 `if: always()` 上传录音与诊断证据。修复和新 SHA 云端结果待后续集成。

## PlaySoundW 组合与 wave buffer 生命周期

官方依据：微软 [PlaySound function](https://learn.microsoft.com/en-us/previous-versions/dd743680(v=vs.85)) 文档说明 `SND_MEMORY` 使用内存中的波形文件、可与 `SND_ASYNC` 配合，并要求该内存图像在异步播放完成前保持有效；对异步播放，设置 `pszSound` 为 `NULL` 可停止当前波形。微软 [Using PlaySound to Loop Sounds](https://learn.microsoft.com/en-us/windows/win32/multimedia/using-playsound-to-loop-sounds) 也使用空 sound 参数终止播放。该文档将 `SND_PURGE` 标注为不支持。

实现顺序为：在 `audio.rs:565` 创建两秒 WAV 的 `wave`，`566` 创建 `StopTestTone`，`567-568` 以 `SND_MEMORY | SND_ASYNC | SND_NODEFAULT` 播放。局部变量按反向声明顺序析构，因此退出时 guard 先于 `wave` 被销毁；guard 在 `audio.rs:112-117` 通过空 `PCWSTR` 调用 `PlaySoundW`。回录循环以三秒样本数为目标，超时期限为六秒（`audio.rs:582-585`）；普通成功和超时返回都晚于两秒 WAV 的播放时长。WASAPI 在循环中提前报错时，guard 的空 sound 调用先停止异步播放，再释放 Vec。

因此，`SND_MEMORY | SND_ASYNC` 合法，正常与早退路径均有对应的 buffer 生命周期管理。`SND_PURGE` 额外标志本身不受支持，但现有停止调用采用文档规定的空 `pszSound`；审查未发现其会造成真实未停止播放或悬空缓冲区的证据，本项不列缺陷。

## R110-1：目标音匹配回归

`audio.rs:397-475` 对捕获样本逐声道匹配带编码包络的正弦/余弦模板，要求频率误差不超过 2Hz、峰值振幅至少 0.01、SNR 至少 8dB、编码相关至少 0.92。`audio.rs:488-494,743-772` 要求双声道、完整两秒刺激和真实 `eMultimedia` WASAPI loopback。静态检查和纯数据仿真覆盖目标音、频率边界、静音、异频、未编码背景及缺失声道；没有发现这些样例中的新误通过。

独立运行 `.local/control2-ci/wasapi-tone-111/simulate.py` 通过：440Hz 目标音和 438.1/441.9Hz 内边界通过；437.9/442.1Hz 外边界、静音、编码 540/1000Hz 异音、未编码连续 440/1000Hz 背景及单声道/缺失右声道被拒绝。22.05、44.1、48kHz 的 53ms 异步启动样例通过。另以样本帧偏移独立复核 8 组 8kHz/48kHz 下的 2.5、7.5、52.5、97.5ms 起始偏移，全部通过，相关约 0.973、SNR 约 12.5dB。

**状态：** 匹配算法的静态与纯数据验证通过；真实 WASAPI 回录测试仍未纳入自动 workflow，故 R115-1 未闭合，也没有新 SHA 的云端音频结果。

## R110-2：Android 失败证据与误绿门禁

`tests/media/android-client/cloud_instrumentation.sh:28-100` 保存安装、instrumentation、logcat-clear 的退出码；即使 instrumentation 失败仍尝试 logcat 与设备 evidence 拉取。`125-152` 将 logcat/pull 失败和空 evidence 加入门禁，成功测试遇到收集失败会返回非零。`154-292` 生成 collection status 与 SHA 清单；生成失败时移除不完整的 `collection-manifest.json` 和 `SHA256SUMS`，写回 `manifest_generation_failed` 状态，同时保留先前的 setup 或 instrumentation 原始失败码。

独立执行 9 条原始绝对路径 stub 场景及 4 条 setup/JUnit 边界场景，共 13 条通过。结果包括：成功且证据完整返回 0；logcat/pull 失败或空 pull 返回 1；instrumentation 失败码 19 在 pull 或 manifest 同时失败时仍优先返回 19；安装失败码 23/24、logcat-clear 失败码 25 被保留；ADB 返回 0 但 JUnit 输出 `FAILURES!!!` 时返回 1。所有场景都通过 `BASH_ENV` 函数调用绝对路径 stub，测试 PATH 固定为 `/usr/bin:/bin`。

六个主场景和四个 setup/JUnit 成功生成的清单及 `SHA256SUMS` 均逐项复算匹配。三个 manifest generator 失败场景均没有遗留伪有效清单；回退状态记录错误码 73，并保留应优先的原始失败码。独立运行的 mock 脚本和 `android-independent-hash-review.json` 记录在 `.local/control2-ci/review115/`。

`media-control2.yml:337-350` 直接运行 runner，Seal 和 artifact upload 使用 `if: always()`；`417-435` 的 `windows-media-gate` 要求所有依赖 job 均成功。runner 非零会令 `android-client` 失败，同时尽量封存/上传已有诊断，最终 gate 也会失败。没有发现新的退出码丢失或伪有效 manifest 路径。

**状态：** 112/114 的脚本级误绿和证据丢失路径经 mock 与 workflow 结构验证通过。真实 hosted 新 SHA runner/artifact 验收仍待集成提交后执行。

## 113：Engine Rustfmt 纯格式复核

报告 113 列出的十个文件均为 hosted run `46294309310` 实际 Rustfmt 输出目标。对比 `HEAD` 与工作树的 Python token 审计结果为 10/10：非导入 token 序列相同，导入树在同层排序规范化后等价。`routes.rs` 仅为格式换行。重跑的 token 审计通过；任务留存的 exact-version Rustfmt 静态结果显示十个文件通过。本轮按当前限制没有运行 Rust、Cargo 或 Rustfmt。

真实 hosted run `46294309310` 在旧 SHA `7e098535ca24a7b35610494f42b936c0c611a193` 的 Static checks 阶段因格式失败，之后 tests、Clippy、build 均跳过；它不包含 113 的工作树修复，不能证明修复后 Engine pipeline 通过。另有任务 113 已记录的 Ornova manifest/lock revision 不一致，需要在新 SHA 完整验证前解决。

## 验证记录

| 检查 | 独立结果 |
| --- | --- |
| 111 Python 目标音数据仿真 | 目标、频率边界、静音、异音、背景、双声道条件均符合预期 |
| 异步起始偏移 | 53ms 多采样率样例及额外 8 组帧偏移样例全部通过 |
| Android 主 stub | 9/9 通过；包括退出码、收集状态、manifest 与 SHA 校验 |
| Android setup/JUnit stub | 4/4 通过；包括安装、logcat-clear 与 JUnit 输出故障 |
| manifest/hash | 10 组可生成清单全部复算匹配；3 个生成失败样例无残留 hash 文件 |
| 113 token 等价 | 10/10 文件非导入 token 相同、导入树等价 |
| Android shell / 差异 | `bash -n` 与 Oreach 限定目标 `git diff --check` 通过 |
| Rustfmt | 复核已有 exact-version 静态结果；本轮未执行 Rust/Rustfmt |
| GitHub hosted 新 SHA | 尚无；修复仍未提交，旧 run 不包含本轮工作树差异 |

证据目录为 `C:/Users/HEI/Desktop/MoFo-Remote(2)/.local/control2-ci/review115/`。scratch 总清单所列 277 个文件均逐一复核为摘要和字节长度匹配。没有运行真实 adb、Rust/Cargo/Rustfmt、Gradle、Android/emulator、应用、驱动、WASAPI、其他媒体程序、Sunshine 或 Moonlight。

## Hosted 基线与待验

复核记录显示本地 Oreach `dev2` HEAD 与 GitHub `dev2` 均为 `7e098535ca24a7b35610494f42b936c0c611a193`。该提交之后，111–114 的实现留在工作树而未提交，故：

- Media run [46294303680](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294303680) 是旧 SHA 基线：Android client 失败，Seal 与 artifact upload 成功，最终 `windows-media-gate` 失败；这证明旧 workflow 的失败传播/上传路径，不证明 112/114 修复已运行。
- Engine run [46294309310](https://github.com/chenming0v0/Chenova-Oreach/actions/runs/46294309310) 在旧 SHA 的 Rustfmt 静态门禁失败，测试、Clippy 和构建跳过；不证明 113 修复通过。

集成后需在同一新 SHA 上运行 Oreach `media-control2.yml`、`engine-control2.yml`，检查真实 WASAPI evidence 的 run/SHA 和左右声道结果、Android artifact 的 status/manifest/SHA 与最终 gate，再按任务 107 先解决 Ornova revision/lock 后验收 Engine。WASAPI 目标音测试还需按 R115-1 接入自动 hosted workflow。

## 最终状态

独立审查完成，确认 **1 项 P2：R115-1 WASAPI 编码目标音回归未接入自动 hosted gate**。PlaySound API 组合合法，buffer 生命周期未发现现实缺陷；Android 112/114 mock 与失败传播检查通过；113 的格式差异保持纯格式。四项实现的同一新 SHA GitHub-hosted 验收仍待集成，当前没有可据此宣称通过的云端结果。
