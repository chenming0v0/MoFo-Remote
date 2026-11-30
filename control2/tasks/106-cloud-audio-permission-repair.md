# 任务 106：GitHub Windows 音频回录证据审计接手

## 目标
接手报告 81 并核验最新 `cloud-windows-audio-control2` 的真实 hosted 证据。根仓 run `46287039506` 的 job 已成功，artifact 声称六段 WASAPI 回录音均通过；先独立验证身份、六段频率/幅度/纯度/静音窗、nonce 和文件 SHA-256，再确认该证据属于临时 hosted 音频环境评估，而非产品端到端声音验收。只修查明的证据/流程缺陷，不重复改已通过链路，也不把 environment acceptance 写成 media E2E。

## 工作区
根目录：`C:/Users/HEI/Desktop/MoFo-Remote(2)`；分支 `dev2`。读取 `control2/reports/81-cloud-windows-audio-environment.md`、`.local/control2-ci/audio-*` 日志、`scripts/cloud_audio/Tools.ps1`、`Common.ps1` 以及对应 workflow。

## 独占写入范围
只允许修改：
- `scripts/cloud_audio/**`
- `.github/workflows/cloud-windows-audio-control2.yml`
- 本任务文件和 `control2/reports/106-cloud-audio-permission-repair.md`

不得修改产品 Windows 音频、Oreach、根发布脚本或其他代理范围；不要联系或派发代理。

## 验收要求
依据实际 SignTool 命令行和 Windows hosted 权限失败修复；保留官方固定签名、固定来源 hash、不改信任根、不分发驱动的约束。录音权限未能真实授予时，测试必须明确失败或静音降级，不可把设备枚举当音频通过。工作流应保留签名验收、回录分析、artifact 证据和清理。只在 GitHub hosted Windows 验证，本机不得安装 VB-CABLE、运行音频程序或执行项目编译。完成后写精确命令、原始失败和结果，不提交 Git、不询问用户。
