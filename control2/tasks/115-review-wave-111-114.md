# 任务 115：独立审查 111–114 云端质量门禁修复

## 目的
只读审查最近的 111、112、113、114 四项实现，判断是否真正关闭 110 的两个 P2 误验收路径、是否有新误绿/丢证据/语义变化，并确认 113 的格式改动纯格式、未破坏Engine候选。使用其报告、真实 hosted 基线和临时数值/mock复现；不把静态结果当新SHA云端通过。

## 工作根与精确文件
根目录 `C:/Users/HEI/Desktop/MoFo-Remote(2)`；目标为同根下 `Chenova-Oreach`、`Chenova-Onexus`、`Chenova-Ornova` 的 `(2)` 对照工作区；不访问无 `(2)` 仓库。

重点读取：
- 111：`Chenova-Oreach/engine/host/windows/src/audio.rs`、`tests/media/windows/README.md`、`control2/reports/111-windows-wasapi-tone-verification.md`、`.local/control2-ci/wasapi-tone-111/simulate.py`
- 112/114：`Chenova-Oreach/tests/media/android-client/cloud_instrumentation.sh`、`control2/reports/112-android-failure-evidence-collection.md`、`114-android-evidence-gate-exit-code.md`、`.github/workflows/media-control2.yml` 的 android-client seal/upload 与最终 gate
- 113：十份 Engine rustfmt 文件（见 `control2/reports/113-oreach-engine-rustfmt-cloud.md`）、`control2/reports/113-oreach-engine-rustfmt-cloud.md`，以及 `.local/control2-ci/failure-triage-46294/engine.log` 的真实 Rustfmt 失败块
- 上轮审查证据：`control2/reports/110-review-wave-99-106.md` 与 `.local/control2-ci/review110/results.json`

## 写入范围
仅允许写 `control2/reports/115-review-wave-111-114.md` 和 scratch 文件 `.local/control2-ci/review115/**`。不得改任何源文件、报告111–114、workflow、Cargo锁、任务文件或仓库分支，不提交 Git，不联系/派生代理。

## 验证与审查门槛
务实只报现实风险，列优先级、精确路径/行号、触发条件、后果、证据与最小修复。独立重跑纯Python tone仿真；从数值/算法层检查偏移、SNR、频率和双声道条件；用任务114绝对路径 stub重新跑9种shell组合或至少全部关键组合，检查返回码、collection-status、manifest、SHA与错误分支；验证113修改前后非导入 token 一致（可用任务报告的临时审计或重新做token diff）。确认Android失败时保留原始失败码，测试成功但证据收集失败必然使step非零，collection-status与最终码一致；若manifest生成失败，没有伪有效哈希文件或状态。

本机只运行 Python纯数据、shell mock、Rustfmt静态检查；禁止真实adb、Gradle、Android/emulator、Cargo编译/测试、应用、Sunshine/Moonlight、驱动、媒体、网络服务。报告明确四项改动仍需同一新SHA GitHub-hosted CI运行。完成后给独立结论，并close自身不适用；不要要求用户确认。

## 115 实施状态

- 独立审查完成，完整结论见 `control2/reports/115-review-wave-111-114.md`。
- 确认一项 P2：WASAPI 编码目标音回归仍是 ignored 测试，未接入自动 hosted gate。
- 官方 PlaySound 文档核对确认 `SND_MEMORY | SND_ASYNC` 合法；空 sound 参数用于停止异步播放，现有局部 wave buffer 生命周期未发现现实缺陷。
- 纯 Python 仿真、8 组额外偏移、9+4 条 Android stub、manifest/hash 复算、113 token 等价审计通过；shell 语法及限定差异检查通过。
- 本地无真实设备或项目运行。111–114 的实现仍需同一新 SHA 的 GitHub-hosted 验收；具体证据要求与旧基线见报告。
