# 任务 110：99–106 独立审查报告

审查日期：2026-11-30
工作根：`C:/Users/HEI/Desktop/MoFo-Remote(2)`
审查仓库：`Chenova-Oreach`、`Chenova-Onexus`、`Chenova-Ornova`
审查范围：任务 99、100、101、102、103、104、106；不检查 105、107、108、109 的未完成改动。

## 独立结论

在任务 103、104 报告所描述的代码版本中，确认两项真实 P2：Windows WASAPI hosted 回录只证明 loopback 中有足够长的非零音频，未证明采到预期测试音；Android instrumentation pipeline 遇到命令级非零退出时会被 `set -euo pipefail` 提前终止，跳过 logcat 与设备证据拉取。两项问题分别会造成音频环境验收误通过、崩溃诊断材料丢失。

对照现有报告和所列静态/证据合同，未发现另外会实际影响本轮所审改动的缺陷。报告 99–106 对静态检查、旧 hosted 证据及待验条件的边界表述基本准确；其中多项 hosted job 尚未在包含该任务改动的新 SHA 上运行，不能据旧 run 将其记为已验收。

## 两项确认问题

### R110-1 — P2：WASAPI 回录没有识别目标测试音

**审查版本与位置：** `Chenova-Oreach/engine/host/windows/src/audio.rs`，任务 103 版本的 `write_recording_evidence` 接受条件（约第 205–219 行）及 `cloud_wasapi_loopback_records_stereo_test_tone` 的录音门槛（约第 257–273 行）；背景见 `control2/reports/103-windows-media-cloud-repair.md` 第 24–30 行。

**触发条件：** loopback 缓冲来自 `eMultimedia` render endpoint 的系统混音。任务 103 版本只要求双声道、采样率非零、累计至少 500ms，并至少有一个非零采样包；它没有对录音 PCM 做 440Hz、波形或挑战片段匹配。播放端构造 440Hz WAV，并不能单独证明同一信号进入了录音结果。

**独立复现与影响：** `.local/control2-ci/review110/review_wave_99_106.py` 构造 48kHz、双声道、24,000 帧、一个非零包且频率为 1kHz 的录音元数据。该样本满足旧接受谓词。若目标 WAV 未被 loopback 收到，但同一 render endpoint 在测试期间有其它非零系统声音，hosted 测试仍可能通过。没有证据表明 run 46287039506 实际发生了这种误通过；这是由接受条件确定的假阳性路径。

**最小修复建议：** 对两声道实际采样验证预期基频、合理幅度及纯度，或验证含 nonce 的已知音频片段相关性；保留静音、格式和最短时长门槛。

### R110-2 — P2：Android 命令级失败会跳过 logcat 与设备文件收集

**审查版本与位置：** `Chenova-Oreach/tests/media/android-client/cloud_instrumentation.sh`，旧版本第 3、18–27 行；对应的 Surface/失败快照背景见 `control2/reports/104-android-media-cloud-repair.md` 第 21–26 行。

**触发条件：** 在 `set -euo pipefail` 下，未受条件语句保护的 `adb shell am instrument ... | tee ...` pipeline 只要整体返回非零，Bash 就会退出脚本。instrumentation 崩溃或 adb 传输错误属于该路径。退出发生在 `adb logcat -d` 与 `adb pull .../media-evidence` 之前，脚本末尾检查 `INSTRUMENTATION_FAILED` 的代码也到不了。

**独立复现与影响：** 现有 Python 复现把 instrumentation pipeline 返回码设为 1，并按严格 shell 的失败语义模拟步骤；结果只包含 instrumentation，后续 logcat 和 pull 均未执行。普通 JUnit assertion 失败若 adb 命令仍返回 0，则可以继续采集并由输出检查失败；发现限定于命令自身非零退出。实际后果是最需要定位硬崩溃或连接中断的 logcat 和设备端快照会丢失。

**最小修复建议：** 暂存 instrumentation 退出码；即使其非零仍执行 logcat 与设备证据拉取；收集完成后按原 instrumentation 失败码或输出检查结果失败退出。

## 当前工作树与复跑结果

审查期间，两个目标路径出现了后续未提交差异。它们不属于报告 103/104 所描述的原审查快照，本审查没有修改这些差异：

- `engine/host/windows/src/audio.rs` 后续内容加入了编码音调、440Hz 与每声道分析，并包含 1kHz 合成输入拒绝断言。这些静态改动看起来针对 R110-1；本机未运行 Rust 测试，也没有新 SHA 的 hosted WASAPI 结果，故不据此宣布修复验收。
- `tests/media/android-client/cloud_instrumentation.sh` 后续内容暂存 instrumentation 退出码，并在最终返回失败状态前尝试 logcat 和设备证据拉取。这些静态改动看起来针对 R110-2；本机未运行 adb、Android 或 shell runner，也没有新 SHA 的 hosted instrumentation 结果，故不据此宣布修复验收。

现有 `results.json` 是审查快照结果：12 项检查全部为 `passed=true`，并记录 R110-1、R110-2。为避免覆盖该文件，复跑脚本时将输出定向到 fastctx 临时目录；原文件字节保持不变。复跑读取到后续工作树版本后退出码为 1：12 项中 11 项通过，唯一不匹配为 `task103_loopback_gate_and_sha_fields`。原因是检查器仍硬编码旧版本的 `frames >= sample_rate / 2` 与 `nonzero_packets > 0` 文本，而当前后续版本使用更长录音并调用信号分析。

复跑脚本还会继续报告旧的 1kHz 反例，因为它只在测试函数文本尾部查找少数关键词，没有检查定义在该函数之前的新分析逻辑；Android 失败流检查则按固定旧模型构造 `failure_flow`，不能验证后续 shell 控制流。因此，复跑生成的 findings 不能直接用来判定后续未提交改动仍有相同问题。该 Python 审查脚本对原快照的复现结果与代码逻辑吻合，但不具备对后续实现自动适配的能力。

## 其余审查项与证据边界

| 范围 | 复核结论 | 云端/证据边界 |
| --- | --- | --- |
| 99：QUIC 来源 SHA | workflow 与 `cloud_evidence.py` 的固定 Ornova SHA 为 `959f725ab9547e41a704ad4ebacf94ab6ae60847`；错配和缺失 checkout 的负例均被拒绝。 | 已有远端运行因旧 SHA 不同步而在静态检查前后停止；13 项 QUIC 与 4 项 PMTU 的新 SHA hosted 验收仍待执行。 |
| 100：Tailnet peer removal | 测试保留真实 `PeersRemoved`、入队回执、snapshot 删除、双端撤销，并要求 host/client 原因精确为 `identity_changed`；移除任一端的断言会被复现器识别。 | 旧 artifacts 证明 peer removal 与撤销曾通过，但不包含这次新增的双端原因断言；新 SHA 仍待 hosted 验证。 |
| 101：Onexus TURN/OpenAPI | 报告记载 OpenAPI、CF 合同和 WebUI 同步为 21 条路径、27 项操作；候选类型、relay 边界及 Python AST 静态检查通过。 | Rustfmt 修复之后尚无包含本次改动的新 hosted Rust/真实 TURN 结果；CF 静态与 hosted 状态按报告分别记录。 |
| 102：Ornova TURN | 8 个 runner 名称与 Rust 测试逐项匹配；345 秒双向刷新覆盖 60/125/330 秒标准状态期限，同时保留 600 秒普通 allocation 配置和 390 秒用例上限。 | 当前 Ornova 编译阻塞发生在范围外 `media_stream.rs` 的调用签名；TURN 专项 runner 尚未执行。 |
| 103：WASAPI | 原版本的 hosted gate、真实播放/loopback 采集、SHA/run 字段与静态检查存在；R110-1 是该测试的验证精度缺口。 | 原 WASAPI 增量没有对应的新 SHA hosted 运行。另有根仓 run 46287039506 的独立环境音频评估成功，但不能代替 Oreach 产品音频或本测试版本的 hosted 验收。 |
| 104：Android Surface | Surface 创建、尺寸、附着/可见检查，首帧、60 帧、48,000 音频帧及失败快照初始化门槛均在源码中；普通测试失败与命令级失败路径需区分。 | 新 instrumentation 改动没有对应 hosted 结果；旧 run 不能作为新 SHA 证据。 |
| 106：音频环境 Artifact | 保存的审计结果核对了 77 个 manifest 文件的大小/hash、18 个源码 hash、nonce/WAV hash 链、六段双声道音调测量和运行身份。 | Artifact 明确 `media_e2e=not-run`；只证明指定 hosted 环境评估，不证明 Sunshine、网络、Moonlight/Android 或产品会话端到端声音。 |

以上验证均为源代码、报告、静态合同和证据文件复核。未运行 Cargo、Rust/Kotlin/Gradle、Node、浏览器、应用、Sunshine/Moonlight、驱动、adb、媒体或网络服务。使用的复现脚本为纯 Python 标准库脚本。限定路径 `git diff --check` 通过；23 份目标文件与既有报告通过 UTF-8/LF、无 CRLF、无尾随空白核验。

## 最终状态

任务 110 的独立审查与报告已完成。R110-1、R110-2 是针对 103/104 审查快照确认的问题；当前工作树虽已出现看似对应的后续改动，但这些改动仍需各自完成代码审查和 GitHub-hosted 验收。报告不把静态代码变化或旧 SHA 结果当成修复通过。
