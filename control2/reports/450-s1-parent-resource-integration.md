# 450：Windows S1父集成及实际来源校验修复

已整合并推送Oreach dev 6568d45，真实Windows双JVM S1加入media-control2必过门槛，原13个业务job保持。完整视频/声音/输入/原始ACK及同批准双切仍待新候选实际云验。

## 提交与修复

- 443依赖d8e3bab（原5b7e895）拣入父ae8ab18；448自身ecbbf04拣入父e8070ce。448十四份文件已逐Git blob/hash复核，全文报告读取后关闭。
- 父6568d45：正式资源校验从旧integration1迁到当前Sunshine integration3，固定revision、EXE hash及全部运行资源检查保持。新增旧1/2、错误revision和错误EXE摘要拒绝回归。
- 父实际执行Git祖先检查发现443的RUNTIME=8bb3d55只在临时装配分支，非dev祖先；相同提交在dev为41b9ceee53c260c91729977fc1768ec90ad8fa28。两笔stable patch-id均1baabf06273b2527fe71eb5d370e1e32eb33781b，两份文件逐字节相同，修正引用后祖先检查通过。合同dc900a0保持。

## 实际验证

父定向Python文件/mock检查68项：打包14、原ACK27、双进程21、组合文件6，全部通过。另有engine447文件、manager77源文件静态、YAML保留原job/新增依赖、UTF-8/LF、git diff --check和实际Git ancestry校验。临时验证脚本为父scratch/verify_450.py，完整结果450-source-review.json。

此前91f3824同候选已通过核心36 Rust＋27证据、桌面输入10 Kotlin和三目标装配；ticketed-punch真实job143122450445也已成功。91f3824与本次6568d45是不同候选，后者新端点Rust方法、完整Engine/UniFFI/Kotlin/原生编译和S1音视频需要其自己的云端结果。

当前并行：442继续公共UI/预览/全截图验收；449（独立oreach-449-android-cloud树，基线91f3824）专责08fc完整媒体run46779059867及新候选Android实际证据、允许写集内真实失败修复。原08fc两ABI原生依赖已成功、android-abi已执行；本报告不将这些构建结果计为最新同批准媒体通过。

本机未编译、运行媒体或设备。原261/265 WIP保留，草稿PR不合并。完整上游来源、冻结ABI和原视频/音频/输入/停止断言持续保留。持续120FPS/VDD仍需对应真实云端硬件，见294报告。
